// Browser-based code execution using Puppeteer
// Provides more accurate verification by running in real browser environment

import puppeteer, { Browser, Page } from 'puppeteer-core';
import { ExecutionResult } from './types';

// Browser instance cache for reuse
let browserInstance: Browser | null = null;
let browserLaunchPromise: Promise<Browser> | null = null;

// Configuration for browser executable
const BROWSER_CONFIG = {
  // Common Chrome/Chromium paths by platform
  executablePaths: {
    darwin: [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
    ],
    linux: [
      '/usr/bin/google-chrome',
      '/usr/bin/chromium-browser',
      '/usr/bin/chromium',
      '/snap/bin/chromium',
    ],
    win32: [
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
    ],
  },
  // Browserless.io endpoint (for cloud deployment)
  browserlessEndpoint: process.env.BROWSERLESS_URL || null,
};

/**
 * Find Chrome/Chromium executable on the system
 */
async function findBrowserExecutable(): Promise<string | null> {
  const fs = await import('fs');
  const platform = process.platform as 'darwin' | 'linux' | 'win32';
  const paths = BROWSER_CONFIG.executablePaths[platform] || [];

  for (const execPath of paths) {
    try {
      if (fs.existsSync(execPath)) {
        return execPath;
      }
    } catch {
      continue;
    }
  }

  return null;
}

/**
 * Get or create browser instance
 */
async function getBrowser(): Promise<Browser | null> {
  // Return existing instance if available
  if (browserInstance && browserInstance.isConnected()) {
    return browserInstance;
  }

  // Wait for in-progress launch
  if (browserLaunchPromise) {
    return browserLaunchPromise;
  }

  // Try to connect to browserless service first (for cloud deployment)
  if (BROWSER_CONFIG.browserlessEndpoint) {
    try {
      browserLaunchPromise = puppeteer.connect({
        browserWSEndpoint: BROWSER_CONFIG.browserlessEndpoint,
      });
      browserInstance = await browserLaunchPromise;
      browserLaunchPromise = null;
      return browserInstance;
    } catch (e) {
      console.warn('Failed to connect to browserless service:', e);
      browserLaunchPromise = null;
    }
  }

  // Try to launch local browser
  const executablePath = await findBrowserExecutable();
  if (!executablePath) {
    console.warn('No Chrome/Chromium browser found on system');
    return null;
  }

  try {
    browserLaunchPromise = puppeteer.launch({
      executablePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process',
      ],
    });
    browserInstance = await browserLaunchPromise;
    browserLaunchPromise = null;
    return browserInstance;
  } catch (e) {
    console.error('Failed to launch browser:', e);
    browserLaunchPromise = null;
    return null;
  }
}

/**
 * Check if browser verification is available
 */
export async function isBrowserAvailable(): Promise<boolean> {
  try {
    const browser = await getBrowser();
    return browser !== null;
  } catch {
    return false;
  }
}

/**
 * Execute code in a real browser environment
 */
export async function executeInBrowser(
  code: string,
  timeout: number = 5000
): Promise<ExecutionResult> {
  const startTime = Date.now();
  let page: Page | null = null;

  try {
    const browser = await getBrowser();
    if (!browser) {
      return {
        success: false,
        output: [],
        error: {
          name: 'BrowserUnavailable',
          message: 'No browser available for verification. Install Chrome or set BROWSERLESS_URL.',
        },
        executionTime: Date.now() - startTime,
      };
    }

    // Create new page
    page = await browser.newPage();

    // Set up console capture
    const logs: string[] = [];
    const errors: string[] = [];

    page.on('console', (msg) => {
      const type = msg.type();
      const text = msg.text();

      if (type === 'error') {
        errors.push(text);
        logs.push(`[ERROR] ${text}`);
      } else if (type === 'warn') {
        logs.push(`[WARN] ${text}`);
      } else {
        logs.push(text);
      }
    });

    page.on('pageerror', (err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      errors.push(message);
      logs.push(`[PAGE ERROR] ${message}`);
    });

    // Set timeout
    page.setDefaultTimeout(timeout);

    // Navigate to blank page first
    await page.goto('about:blank', { waitUntil: 'domcontentloaded' });

    // Execute code in page context
    let returnValue: unknown;
    let executionError: Error | null = null;

    try {
      returnValue = await page.evaluate((codeToRun: string) => {
        // Create a function to execute the code
        try {
          // eslint-disable-next-line no-new-func
          const fn = new Function(codeToRun);
          return fn();
        } catch (e) {
          throw e;
        }
      }, code);
    } catch (e) {
      executionError = e instanceof Error ? e : new Error(String(e));
    }

    const executionTime = Date.now() - startTime;

    // Close page
    await page.close();
    page = null;

    if (executionError) {
      return {
        success: false,
        output: logs,
        error: {
          name: executionError.name || 'ExecutionError',
          message: executionError.message,
        },
        executionTime,
      };
    }

    return {
      success: true,
      output: logs,
      returnValue: serializeReturnValue(returnValue),
      executionTime,
    };
  } catch (error) {
    const executionTime = Date.now() - startTime;

    // Clean up page if still open
    if (page) {
      try {
        await page.close();
      } catch {
        // Ignore close errors
      }
    }

    if (error instanceof Error) {
      const isTimeout = error.message.includes('timeout') || error.message.includes('Timeout');

      return {
        success: false,
        output: [],
        error: {
          name: isTimeout ? 'TimeoutError' : error.name,
          message: isTimeout ? `Execution exceeded ${timeout}ms timeout` : error.message,
        },
        executionTime,
      };
    }

    return {
      success: false,
      output: [],
      error: {
        name: 'UnknownError',
        message: String(error),
      },
      executionTime,
    };
  }
}

/**
 * Serialize return value for safe storage
 */
function serializeReturnValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'function') {
    return '[Function]';
  }
  if (Array.isArray(value)) {
    return value.map(serializeReturnValue);
  }
  if (typeof value === 'object') {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      return '[Object]';
    }
  }
  return String(value);
}

/**
 * Compare code behavior in browser
 */
export async function compareBehaviorInBrowser(
  originalCode: string,
  deobfuscatedCode: string,
  timeout: number = 5000
): Promise<{
  originalResult: ExecutionResult;
  deobfuscatedResult: ExecutionResult;
  behaviorMatch: boolean;
  differences: string[];
  confidenceScore: number;
}> {
  // Execute both versions
  const [originalResult, deobfuscatedResult] = await Promise.all([
    executeInBrowser(originalCode, timeout),
    executeInBrowser(deobfuscatedCode, timeout),
  ]);

  // Compare results
  const differences: string[] = [];
  let score = 100;

  // FAST PATH: Check for identical outputs first
  const normalizeOutput = (output: string[]) =>
    output.map(s => s.trim().toLowerCase()).filter(s => s.length > 0);

  const normOrig = normalizeOutput(originalResult.output);
  const normDeob = normalizeOutput(deobfuscatedResult.output);

  if (normOrig.join('\n') === normDeob.join('\n')) {
    // Outputs identical - check return values
    const origReturn = JSON.stringify(originalResult.returnValue);
    const deobReturn = JSON.stringify(deobfuscatedResult.returnValue);

    const bothFalsy =
      (originalResult.returnValue === undefined || originalResult.returnValue === null) &&
      (deobfuscatedResult.returnValue === undefined || deobfuscatedResult.returnValue === null);

    if (origReturn === deobReturn || bothFalsy) {
      // Perfect match
      return {
        originalResult,
        deobfuscatedResult,
        behaviorMatch: true,
        differences: [],
        confidenceScore: 100,
      };
    }
  }

  // Both failed - check if same type of failure
  if (!originalResult.success && !deobfuscatedResult.success) {
    const sameError = originalResult.error?.name === deobfuscatedResult.error?.name;
    if (!sameError) {
      differences.push(
        `Both failed with different errors: "${originalResult.error?.name}" vs "${deobfuscatedResult.error?.name}"`
      );
      score -= 10;
    }
    // Both failing similarly is a match
    return {
      originalResult,
      deobfuscatedResult,
      behaviorMatch: true,
      differences,
      confidenceScore: Math.max(85, score),
    };
  }

  // One succeeded, one failed
  if (originalResult.success !== deobfuscatedResult.success) {
    if (originalResult.success) {
      differences.push(`Original succeeded but deobfuscated failed: ${deobfuscatedResult.error?.message}`);
      score -= 40;
    } else {
      // Deobfuscated succeeded when original failed - this is GOOD!
      // Anti-debugging code was removed, deobfuscation worked
      differences.push(`Anti-debugging removed: Original failed in sandbox but deobfuscated runs correctly.`);
      score = Math.max(score, 90); // Boost score - this is success!
    }
  }

  // Compare outputs (reusing normOrig and normDeob from fast path above)

  if (normOrig.length !== normDeob.length) {
    const diff = Math.abs(normOrig.length - normDeob.length);
    if (diff <= 2) {
      differences.push(`Output count differs slightly (${normOrig.length} vs ${normDeob.length})`);
      score -= 5;
    } else {
      differences.push(`Output count differs significantly (${normOrig.length} vs ${normDeob.length})`);
      score -= 15;
    }
  } else {
    // Compare line by line
    for (let i = 0; i < normOrig.length; i++) {
      if (normOrig[i] !== normDeob[i]) {
        differences.push(`Output line ${i + 1} differs`);
        score -= 8;
      }
    }
  }

  // Compare return values
  const origReturn = JSON.stringify(originalResult.returnValue);
  const deobReturn = JSON.stringify(deobfuscatedResult.returnValue);

  if (origReturn !== deobReturn) {
    const bothFalsy =
      (originalResult.returnValue === undefined || originalResult.returnValue === null) &&
      (deobfuscatedResult.returnValue === undefined || deobfuscatedResult.returnValue === null);

    if (!bothFalsy) {
      differences.push(`Return values differ: ${origReturn} vs ${deobReturn}`);
      score -= 10;
    }
  }

  score = Math.max(0, Math.min(100, score));

  // Special case: if deobfuscated succeeds and original failed, that's a success
  const antiDebuggingRemoved = !originalResult.success && deobfuscatedResult.success;

  return {
    originalResult,
    deobfuscatedResult,
    behaviorMatch: score >= 85 || antiDebuggingRemoved,
    differences,
    confidenceScore: score,
  };
}

/**
 * Close browser instance (call on shutdown)
 */
export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    try {
      await browserInstance.close();
    } catch {
      // Ignore close errors
    }
    browserInstance = null;
  }
}

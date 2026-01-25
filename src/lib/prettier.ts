import * as prettier from 'prettier';

export async function formatCode(code: string): Promise<string> {
  try {
    const formatted = await prettier.format(code, {
      parser: 'babel',
      semi: true,
      singleQuote: true,
      tabWidth: 2,
      trailingComma: 'es5',
      printWidth: 100,
    });
    return formatted;
  } catch (error) {
    // If prettier fails (e.g., syntax error), return original code
    console.error('Prettier formatting failed:', error);
    return code;
  }
}

export async function isValidSyntax(code: string): Promise<{ valid: boolean; error?: string }> {
  try {
    await prettier.format(code, { parser: 'babel' });
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Unknown syntax error',
    };
  }
}

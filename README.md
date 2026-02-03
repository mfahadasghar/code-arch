# CodeArchaeologist

AI-powered JavaScript deobfuscator that transforms obfuscated code into clean, readable source code using Google Gemini 3's advanced reasoning capabilities, with autonomous verification to prove correctness.

**Built for the Google Gemini 3 Global Hackathon**

## Gemini 3 Integration Summary

CodeArchaeologist leverages Google Gemini 3's advanced capabilities through a multi-agent pipeline architecture with intelligent thinking level configuration.

**Thinking Levels:** Each agent uses an appropriate thinking depth—the Detective and Corrector agents use `high` thinking for complex pattern analysis and debugging, while the Decoder uses `low` for straightforward string transformations. The Renamer, Combined, and Tester agents use `medium` for balanced speed and quality. This optimizes both output quality and response latency.

**1M Context Window:** We leverage Gemini 3's million-token context to process large codebases. Files under 200k tokens are processed in a single pass; larger files use context-aware chunking where global patterns are extracted first, then applied consistently across chunks.

**Autonomous Verification Loop:** The system embodies the "Action Era" by autonomously verifying deobfuscation accuracy. The Tester agent generates test cases, the Executor compares behavior between original and deobfuscated code using VM sandboxing, and the Corrector self-fixes mismatches up to three times—all without human intervention.

**Thought Signatures:** The Corrector agent uses Gemini 3's Thought Signatures to maintain reasoning continuity across multiple correction attempts. Each correction builds upon the AI's previous analysis, enabling more effective debugging as the model learns from failed attempts.

**Real-time Thinking:** Users watch AI reasoning unfold in real-time through streaming, making the deobfuscation process transparent and educational.

**Voice Explanation (TTS):** After deobfuscation, users can click "Explain" to hear an AI-generated voice explanation of what the code does. This uses Gemini's native Text-to-Speech capabilities with multiple voice options, making the tool accessible and educational.

---

## Architecture

```mermaid
flowchart TB
    subgraph Input
        A[Obfuscated Code] --> B[Prettier Formatter]
    end

    subgraph "Gemini 3 Multi-Agent Pipeline"
        B --> C[Detective Agent<br/>thinking: HIGH]
        C -->|patterns| D[Decoder Agent<br/>thinking: LOW]
        D -->|decoded| E[Renamer Agent<br/>thinking: MEDIUM]

        subgraph "Large File Mode"
            B -.->|">200k tokens"| F[Context Extractor<br/>thinking: HIGH]
            F --> G[Chunked Processing<br/>with shared context]
            G --> H[Merge Chunks]
        end
    end

    subgraph "Autonomous Verification Loop"
        E --> I{Verification<br/>Enabled?}
        I -->|Yes| J[Tester Agent<br/>thinking: MEDIUM]
        J --> K[Executor Agent<br/>VM Sandbox]
        K --> L{Behavior<br/>Match?}
        L -->|No| M[Corrector Agent<br/>thinking: HIGH<br/>+ Thought Signatures]
        M -->|retry up to 3x<br/>with reasoning continuity| K
        L -->|Yes| N[Verified Output]
        I -->|No| O[Unverified Output]
    end

    subgraph Output
        N --> P[Clean Code + Confidence Score]
        O --> P
        P --> Q[Voice Explanation<br/>Gemini TTS]
    end
```

### Thinking Level Strategy

| Agent | Thinking Level | Purpose |
|-------|----------------|---------|
| **Detective** | `HIGH` | Deep pattern recognition for complex obfuscation |
| **Context Extractor** | `HIGH` | Comprehensive codebase structure analysis |
| **Corrector** | `HIGH` | Complex debugging and behavioral reasoning |
| **Renamer** | `MEDIUM` | Semantic understanding of variable purposes |
| **Combined** | `MEDIUM` | Balanced deobfuscation quality and speed |
| **Tester** | `MEDIUM` | Thoughtful test case generation |
| **Decoder** | `LOW` | Fast, straightforward string transformations |

---

## Features

- **Multi-Agent AI Pipeline** - Specialized AI agents analyze, decode, and rename obfuscated code
- **Gemini 3 Thinking Levels** - Configurable reasoning depth per agent for optimal results
- **1M Token Context** - Process entire codebases in a single pass (up to ~900k tokens)
- **Autonomous Verification** - Automatically verifies deobfuscated code behaves identically to original
- **Self-Correction Loop** - Automatically fixes issues when verification fails (up to 3 attempts) with Thought Signatures for reasoning continuity
- **Real-time Thinking Visualization** - Watch the AI reason through obfuscation patterns live
- **Smart Chunking** - Handles massive files by intelligently splitting code while maintaining context
- **Browser Verification** - Optional Puppeteer-based verification for accurate browser API testing
- **Voice Explanation** - AI-generated voice narration explaining what the deobfuscated code does (Gemini TTS)

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Code Editor**: Monaco Editor
- **AI Backend**: Google Gemini 3 Flash (with Gemini 2.5 fallback), Gemini TTS
- **Verification**: Node.js VM sandbox + Puppeteer (optional)
- **Formatting**: Prettier

## How It Works

### Core Pipeline

```
Input Code
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│  DETECTION PHASE                                            │
│  Detective Agent (thinking: HIGH)                           │
│  - Identifies obfuscation patterns                          │
│  - Creates deobfuscation strategy                           │
│  - Assigns complexity level                                 │
└─────────────────────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│  TRANSFORMATION PHASE                                       │
│  Decoder Agent (thinking: LOW)                              │
│  - Decodes hex, unicode, base64 strings                     │
│  - Resolves string array lookups                            │
│                                                             │
│  Renamer Agent (thinking: MEDIUM)                           │
│  - Analyzes variable usage patterns                         │
│  - Assigns semantic names                                   │
└─────────────────────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────────────────────┐
│  VERIFICATION PHASE (Optional)                              │
│                                                             │
│  Tester → Executor → Corrector (if needed)                  │
│                                                             │
│  - Generate test cases                                      │
│  - Execute both versions in sandbox                         │
│  - Compare outputs                                          │
│  - Self-correct up to 3 times                               │
└─────────────────────────────────────────────────────────────┘
    │
    ▼
Clean, Readable Code (with confidence score)
```

### Agent Details

| Agent | Thinking | Purpose |
|-------|----------|---------|
| **Detective** | HIGH | Analyzes obfuscation patterns and creates deobfuscation strategy |
| **Decoder** | LOW | Decodes hex strings, unicode escapes, Base64, and other encodings |
| **Renamer** | MEDIUM | Renames cryptic variables (`_0x1a2b`) to semantic names based on usage |
| **Tester** | MEDIUM | Generates test cases from deobfuscated code |
| **Executor** | - | Runs both versions in sandbox and compares behavior |
| **Corrector** | HIGH | Fixes deobfuscated code if verification fails |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Google AI Studio API Key ([Get one here](https://aistudio.google.com/apikey))
- Chrome/Chromium (optional, for browser verification)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/CodeArchaeologist.git
cd CodeArchaeologist
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Add your Gemini API key to `.env.local`:
```env
GEMINI_API_KEY=your_api_key_here
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google AI Studio API key | Yes |
| `BROWSERLESS_URL` | Browserless.io endpoint for cloud browser verification | No |

## Usage

1. **Paste Code** - Paste obfuscated JavaScript into the editor
2. **Enable Verification** (optional) - Toggle to verify behavior matches
3. **Enable Browser Verification** (optional) - Use real Chrome for verification
4. **Click Deobfuscate** - Watch the AI agents transform the code
5. **View Results** - See clean code with verification status
6. **Export** - Copy or download the deobfuscated code

## Verification System

The verification system ensures deobfuscated code behaves identically to the original:

### How It Works

1. **Test Generation** - AI generates test cases from the deobfuscated code
2. **Sandbox Execution** - Both versions run in isolated Node.js VM
3. **Behavior Comparison** - Outputs, return values, and errors are compared
4. **Self-Correction** - If mismatch detected, AI fixes the code (up to 3 attempts)

### Verification Modes

| Mode | Description |
|------|-------------|
| **VM Sandbox** | Fast, runs in Node.js VM with browser API shims |
| **Browser (Puppeteer)** | Accurate, runs in real Chrome for full browser API support |

### Confidence Scoring

- **100%** - Identical outputs
- **90%+** - High confidence match (Verified)
- **70-89%** - Partial match (may need review)
- **<70%** - Low confidence (manual review recommended)

## Project Structure

```
CodeArchaeologist/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Main UI
│   │   └── api/
│   │       └── deobfuscate/
│   │           └── route.ts         # Streaming API endpoint
│   ├── components/
│   │   ├── AgentThinkingPanel.tsx   # AI thinking visualization
│   │   ├── VerificationBadge.tsx    # Verification status badge
│   │   └── ExecutionPanel.tsx       # Execution comparison view
│   └── lib/
│       ├── gemini.ts                # Gemini 3 API client with thinking config
│       ├── chunker.ts               # Smart code chunking for large files
│       ├── agents/
│       │   ├── detective.ts         # Pattern detection (HIGH thinking)
│       │   ├── decoder.ts           # String decoding (LOW thinking)
│       │   ├── renamer.ts           # Identifier renaming (MEDIUM thinking)
│       │   ├── combined.ts          # Unified deobfuscation (MEDIUM thinking)
│       │   ├── context-extractor.ts # Large file analysis (HIGH thinking)
│       │   ├── tester.ts            # Test generation (MEDIUM thinking)
│       │   ├── executor.ts          # Behavior verification
│       │   └── corrector.ts         # Self-correction (HIGH thinking)
│       └── sandbox/
│           ├── executor.ts          # VM sandbox execution
│           ├── browser-executor.ts  # Puppeteer execution
│           └── types.ts             # Execution types
└── README.md
```

## Limitations

- JavaScript only (TypeScript support planned)
- Very large files (>900k tokens) will be chunked automatically
- Some sophisticated obfuscation may need manual review
- Browser verification requires Chrome/Chromium installed
- Gemini 3 may be rate-limited during high traffic (automatic fallback to Gemini 2.5)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Built with [Gemini 3](https://ai.google.dev/) by Google DeepMind
- Code editing powered by [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- Browser automation by [Puppeteer](https://pptr.dev/)

---

**Built for the Google Gemini 3 Global Hackathon 2025**

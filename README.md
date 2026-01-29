# CodeArchaeologist

AI-powered JavaScript deobfuscator that transforms obfuscated code into clean, readable source code using Gemini, with autonomous verification to prove correctness.

## Features

- **Multi-Agent AI Pipeline** - Specialized AI agents analyze, decode, and rename obfuscated code
- **Autonomous Verification** - Automatically verifies deobfuscated code behaves identically to original
- **Browser Verification** - Optional Puppeteer-based verification for accurate browser API testing
- **Self-Correction Loop** - Automatically fixes issues when verification fails (up to 3 attempts)
- **Real-time Thinking Visualization** - Watch the AI reason through obfuscation patterns live
- **Smart Chunking** - Handles large files by intelligently splitting code while maintaining context

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Code Editor**: Monaco Editor
- **AI Backend**: Google Gemini API
- **Verification**: Node.js VM sandbox + Puppeteer (optional)
- **Formatting**: Prettier

## How It Works

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        CodeArchaeologist Pipeline                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐            │
│   │ Formatter│ -> │ Detective│ -> │ Decoder  │ -> │ Renamer  │            │
│   │  Format  │    │ Patterns │    │ Strings  │    │ Variables│            │
│   └──────────┘    └──────────┘    └──────────┘    └────┬─────┘            │
│                                                        │                   │
│                                                        v                   │
│   ┌─────────────────────────────────────────────────────────────────────┐ │
│   │                    VERIFICATION (Optional)                           │ │
│   │  ┌────────┐    ┌──────────┐    ┌───────────┐                        │ │
│   │  │ Tester │ -> │ Executor │ -> │ Corrector │ (if needed)            │ │
│   │  │  Tests │    │  Verify  │    │   Fix     │                        │ │
│   │  └────────┘    └──────────┘    └───────────┘                        │ │
│   └─────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Core Agents

| Agent | Purpose |
|-------|---------|
| **Detective** | Analyzes obfuscation patterns and creates a deobfuscation strategy |
| **Decoder** | Decodes hex strings, unicode escapes, Base64, and other encodings |
| **Renamer** | Renames cryptic variables (`_0x1a2b`) to semantic names based on usage |

### Verification Agents (Optional)

| Agent | Purpose |
|-------|---------|
| **Tester** | Generates test cases from deobfuscated code |
| **Executor** | Runs both versions in sandbox and compares behavior |
| **Corrector** | Fixes deobfuscated code if verification fails |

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
- **90%+** - High confidence match
- **85%+** - Verified (minor differences tolerated)
- **<85%** - May need manual review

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
│       ├── gemini.ts                # Gemini API client
│       ├── agents/
│       │   ├── detective.ts         # Pattern detection
│       │   ├── decoder.ts           # String decoding
│       │   ├── renamer.ts           # Identifier renaming
│       │   ├── tester.ts            # Test generation
│       │   ├── executor.ts          # Behavior verification
│       │   └── corrector.ts         # Self-correction
│       └── sandbox/
│           ├── executor.ts          # VM sandbox execution
│           ├── browser-executor.ts  # Puppeteer execution
│           └── types.ts             # Execution types
└── README.md
```

## Limitations

- JavaScript only (TypeScript support planned)
- Large files (>50K tokens) may need multiple passes
- Some sophisticated obfuscation may need manual review
- Browser verification requires Chrome/Chromium installed

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Built with [Gemini](https://ai.google.dev/) by Google
- Code editing powered by [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- Browser automation by [Puppeteer](https://pptr.dev/)

---

Built for the Google AI Hackathon 2025

# CodeArchaeologist

AI-powered JavaScript deobfuscator that transforms minified and obfuscated code into clean, readable, and documented source code using Gemini 3.

## Features

- **Multi-Agent AI Pipeline** - Five specialized AI agents work together to analyze, decode, rename, simplify, and document code
- **Real-time Thinking Visualization** - Watch the AI reason through obfuscation patterns with live streaming
- **Smart Chunking** - Handles large files by intelligently splitting code while maintaining context
- **Model Fallback** - Automatic failover from Gemini 3 Flash to Gemma 3 for reliability
- **Side-by-Side Diff View** - Compare original and deobfuscated code with syntax highlighting
- **One-Click Copy & Download** - Export cleaned code instantly

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Code Editor**: Monaco Editor
- **AI Backend**: Google Gemini 3 Flash API (with Gemma 3 fallback)
- **Formatting**: Prettier
- **Deployment**: Vercel

## How It Works

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        CodeArchaeologist Pipeline                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────────┐     │
│   │ Prettier │ -> │ Detective│ -> │ Decoder  │ -> │   Renamer    │     │
│   │ Format   │    │ Patterns │    │ Strings  │    │ Identifiers  │     │
│   └──────────┘    └──────────┘    └──────────┘    └──────────────┘     │
│                                                          │              │
│                                                          v              │
│                   ┌──────────────┐    ┌──────────────────┐             │
│                   │  Documenter  │ <- │    Simplifier    │             │
│                   │  Add JSDoc   │    │  Control Flow    │             │
│                   └──────────────┘    └──────────────────┘             │
│                          │                                              │
│                          v                                              │
│                   ┌──────────────┐                                      │
│                   │ Clean Code   │                                      │
│                   └──────────────┘                                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Agent Descriptions

| Agent | Purpose |
|-------|---------|
| **Detective** | Analyzes obfuscation patterns, identifies encoding techniques, and creates a deobfuscation strategy |
| **Decoder** | Decodes hex strings, unicode escapes, Base64, and other encoded content |
| **Renamer** | Renames cryptic variables (`_0x1a2b`) to semantic names based on usage context |
| **Simplifier** | Simplifies control flow, removes dead code, and cleans up obfuscation artifacts |
| **Documenter** | Adds JSDoc comments and inline documentation to explain the code |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Google AI Studio API Key ([Get one here](https://aistudio.google.com/apikey))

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
| `GEMINI_API_KEY` | Google AI Studio API key for Gemini 3 | Yes |

## Deployment

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/CodeArchaeologist&env=GEMINI_API_KEY)

Or deploy manually:

```bash
npm install -g vercel
vercel
```

Set `GEMINI_API_KEY` in your Vercel project's environment variables.

## Usage

1. **Paste Code** - Paste obfuscated JavaScript into the left editor panel
2. **Click Deobfuscate** - Watch the AI agents analyze and transform the code
3. **View Results** - See the cleaned code in the right panel with diff highlighting
4. **Export** - Copy or download the deobfuscated code

## AI Model Configuration

CodeArchaeologist uses a dual-model architecture for reliability:

| Priority | Model | Description |
|----------|-------|-------------|
| Primary | `gemini-3-flash-preview` | Gemini 3 Flash - Fast, capable, latest features |
| Fallback | `gemma-3-27b-it` | Gemma 3 27B - Open model backup |

The system automatically switches to the fallback model if the primary is unavailable or rate-limited.

## Project Structure

```
CodeArchaeologist/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Main UI
│   │   ├── layout.tsx               # App layout
│   │   └── api/
│   │       └── deobfuscate/
│   │           └── route.ts         # Streaming API endpoint
│   ├── components/
│   │   ├── CodeEditor.tsx           # Monaco editor wrapper
│   │   ├── AgentThinkingPanel.tsx   # AI thinking visualization
│   │   └── ...
│   └── lib/
│       ├── gemini.ts                # Gemini API client
│       ├── chunker.ts               # Code chunking logic
│       ├── prettier.ts              # Code formatting
│       └── agents/
│           ├── detective.ts         # Pattern detection
│           ├── decoder.ts           # String decoding
│           ├── renamer.ts           # Identifier renaming
│           ├── simplifier.ts        # Code simplification
│           ├── documenter.ts        # Documentation
│           ├── combined.ts          # Chunk processing
│           └── context-extractor.ts # Context extraction
├── public/
├── package.json
└── README.md
```

## Gemini 3 Integration

CodeArchaeologist leverages **Gemini 3 Flash** as its primary AI backbone to transform obfuscated JavaScript into human-readable code through a sophisticated multi-agent pipeline.

**Key Gemini 3 Features Used:**

1. **Streaming Content Generation** - Real-time token streaming enables a "thinking" visualization where users watch the AI reason through obfuscation patterns in real-time.

2. **Structured Output Generation** - Each agent produces structured JSON responses, allowing precise parsing of analysis results, renamed identifiers, and documented code.

3. **Large Context Window** - Gemini 3's extended context handles complex obfuscated files by processing code chunks while maintaining awareness of global variables and patterns.

4. **Multi-turn Reasoning** - The pipeline passes context between agents, enabling collaborative analysis across the deobfuscation stages.

## Limitations

- Currently supports JavaScript only (TypeScript support planned)
- Very large files (>50K tokens) may require multiple processing passes
- Some highly sophisticated obfuscation patterns may require manual review
- API rate limits may affect processing speed for large files

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Built with [Gemini 3](https://ai.google.dev/) by Google
- Code editing powered by [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

---

Built for the Google AI Hackathon 2025

# CodeArchaeologist Implementation Plan

## Overview
Build an MVP of CodeArchaeologist - an AI-powered JavaScript deobfuscator using Gemini 3 API with Google AI Studio integration, deployed on Vercel.

**Timeline:** < 1 week (MVP focus)
**Deployment:** Vercel
**AI Backend:** Google AI Studio + Gemini 3 API

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Monaco      │  │ Control     │  │ Diff Viewer         │  │
│  │ Editor      │  │ Panel       │  │ (Original vs Clean) │  │
│  │ (Input)     │  │             │  │                     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Routes (Next.js)                      │
│  /api/analyze    /api/refactor    /api/verify               │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 Gemini 3 API (AI Studio)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Analyzer    │  │ Refactor    │  │ Verifier            │  │
│  │ Agent       │→ │ Agent       │→ │ Agent               │  │
│  │             │  │             │  │                     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
CodeArchaeologist/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main UI
│   │   ├── layout.tsx            # App layout
│   │   ├── globals.css           # Styles
│   │   └── api/
│   │       ├── analyze/route.ts  # Analyzer agent endpoint
│   │       ├── refactor/route.ts # Refactor agent endpoint
│   │       └── verify/route.ts   # Verification endpoint
│   ├── components/
│   │   ├── CodeEditor.tsx        # Monaco wrapper
│   │   ├── DiffViewer.tsx        # Side-by-side diff
│   │   ├── ControlPanel.tsx      # Actions & settings
│   │   ├── AnalysisPanel.tsx     # Shows AI explanation
│   │   └── ProgressStepper.tsx   # Pipeline progress
│   ├── lib/
│   │   ├── gemini.ts             # Gemini API client
│   │   ├── agents/
│   │   │   ├── analyzer.ts       # Analyzer prompt & logic
│   │   │   ├── refactor.ts       # Refactor prompt & logic
│   │   │   └── verifier.ts       # Verification prompt & logic
│   │   └── prettier.ts           # Code formatting utility
│   └── types/
│       └── index.ts              # TypeScript types
├── public/
│   └── samples/                  # Sample obfuscated files
├── package.json
├── tailwind.config.js
├── next.config.js
└── .env.local                    # GEMINI_API_KEY
```

---

## Implementation Checklist

### Phase 1: Project Setup ✅
- [x] Initialize Next.js 14 with App Router
- [x] Install dependencies (Monaco, react-diff-viewer, Prettier)
- [x] Set up Tailwind CSS
- [x] Create basic layout with split-pane editor
- [x] Configure environment variables for Gemini API

### Phase 2: Core UI ✅
- [x] Build CodeEditor component with Monaco
- [x] Build DiffViewer component
- [x] Build ControlPanel with "Deobfuscate" button
- [x] Build ProgressStepper showing pipeline stages
- [x] Build AnalysisPanel for AI explanations

### Phase 3: Gemini Integration ✅
- [x] Create Gemini API client wrapper
- [x] Implement Analyzer Agent with structured prompts
- [x] Implement Refactor Agent with code transformation prompts
- [x] Implement streaming responses for real-time feedback
- [x] Add "Thinking" display to show reasoning chain

### Phase 4: Pipeline Orchestration ✅
- [x] Wire up /api/analyze endpoint
- [x] Wire up /api/refactor endpoint
- [x] Wire up /api/verify endpoint
- [x] Create frontend state machine for pipeline flow
- [x] Add error handling and retry logic
- [x] Implement Prettier pre-processing step

### Phase 5: Verification & Polish ✅
- [x] Implement basic verification (AI-based comparison)
- [x] Add sample obfuscated files for demo
- [x] UI polish and loading states
- [x] Build passes successfully
- [ ] Deploy to Vercel

### Phase 6: Demo Prep ⬜
- [ ] Record 3-minute demo video
- [ ] Write 200-word Gemini integration description
- [ ] Create architecture diagram for submission
- [ ] Test with various obfuscated samples

---

## Agent Prompts (Core Logic)

### Analyzer Agent
```
You are a code analysis expert. Analyze this JavaScript code and provide:
1. HIGH-LEVEL SUMMARY: What does this code do? (2-3 sentences)
2. ARCHITECTURE: Key components, classes, or modules identified
3. OBFUSCATION PATTERNS: List specific obfuscation techniques detected
   - Variable mangling
   - String encoding
   - Control flow flattening
   - Dead code injection
4. KEY FUNCTIONS: List the most important functions and their purpose
5. DEPENDENCIES: External libraries or APIs used

Output as structured JSON.
```

### Refactor Agent
```
You are a code refactoring expert. Given:
- Original obfuscated code
- Analysis from the Analyzer

Your task:
1. Rename variables/functions to semantic names based on their behavior
2. Decode any encoded strings
3. Simplify control flow where obfuscated
4. Add brief comments explaining non-obvious logic
5. Preserve exact behavior - do not change functionality

Output the complete refactored code.
```

### Verifier Agent
```
Compare the original and refactored code:
1. Are there any behavioral differences?
2. List any functions that may have changed behavior
3. Confidence score (0-100) that behavior is preserved
4. Suggestions for manual review if confidence < 90

Output as structured JSON.
```

---

## Key Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "@google/generative-ai": "^0.21.0",
    "@monaco-editor/react": "^4.6.0",
    "react-diff-viewer-continued": "^3.4.0",
    "prettier": "^3.2.0",
    "@babel/parser": "^7.24.0",
    "tailwindcss": "^3.4.0"
  }
}
```

---

## Environment Variables

```env
GEMINI_API_KEY=your_api_key_here
```

---

## Files Created

| File | Purpose | Status |
|------|---------|--------|
| `src/app/page.tsx` | Main application UI | ✅ |
| `src/app/layout.tsx` | App layout | ✅ |
| `src/app/globals.css` | Global styles | ✅ |
| `src/app/api/analyze/route.ts` | Analyzer API endpoint | ✅ |
| `src/app/api/refactor/route.ts` | Refactor API endpoint | ✅ |
| `src/app/api/verify/route.ts` | Verify API endpoint | ✅ |
| `src/components/CodeEditor.tsx` | Monaco editor wrapper | ✅ |
| `src/components/DiffViewer.tsx` | Side-by-side comparison | ✅ |
| `src/components/ControlPanel.tsx` | Action buttons | ✅ |
| `src/components/AnalysisPanel.tsx` | AI explanation display | ✅ |
| `src/components/ProgressStepper.tsx` | Pipeline progress | ✅ |
| `src/lib/gemini.ts` | Gemini API client | ✅ |
| `src/lib/agents/analyzer.ts` | Analyzer agent logic | ✅ |
| `src/lib/agents/refactor.ts` | Refactor agent logic | ✅ |
| `src/lib/agents/verifier.ts` | Verifier agent logic | ✅ |
| `src/lib/prettier.ts` | Code formatting utility | ✅ |
| `src/types/index.ts` | TypeScript types | ✅ |
| `public/samples/sample1.js` | Sample obfuscated file | ✅ |
| `.env.example` | Environment template | ✅ |
| `.gitignore` | Git ignore file | ✅ |

---

## MVP Scope

**In Scope:**
- Paste/upload JavaScript code
- Prettier pre-formatting
- Analyzer agent (explanation + pattern detection)
- Refactor agent (rename + comments)
- Diff viewer
- Export cleaned code
- Vercel deployment

**Out of Scope (Future):**
- Sandbox execution verification
- TypeScript output conversion
- Multiple file support
- User accounts/history

---

## Commands to Run

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Deployment
```bash
vercel
```

---

## Current Progress

**Status:** ✅ Core Implementation Complete

**Completed:**
1. ✅ Next.js 14 project initialized
2. ✅ All dependencies installed
3. ✅ All components created
4. ✅ All API routes implemented
5. ✅ Gemini integration complete
6. ✅ Build passes successfully

**Next Steps:**
1. Add your Gemini API key to `.env.local`
2. Run `npm run dev` to test locally
3. Deploy to Vercel

---

## How to Run

1. **Set up environment:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your GEMINI_API_KEY
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   ```
   http://localhost:3000
   ```

4. **Test the app:**
   - Click "Load Sample" to load example obfuscated code
   - Click "Deobfuscate" to run the AI pipeline
   - View results in Editor or Diff view
   - Export cleaned code

---

## Notes

- Use `GEMINI_API_KEY` environment variable for API key
- Monaco Editor uses dynamic import with `ssr: false` in Next.js
- react-diff-viewer-continued is the maintained fork of react-diff-viewer
- Streaming is implemented for the refactor step for real-time feedback

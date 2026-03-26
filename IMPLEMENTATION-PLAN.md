# Meeting Bingo — Implementation Plan

**Status:** Ready to build
**Target:** 90-minute MVP
**Stack:** React 18 + TypeScript + Vite + Tailwind CSS + Web Speech API
**Linear Project:** [Meeting Bingo](https://linear.app/workshop2026/project/meeting-bingo-1393af09408d)

---

## What We're Building

A browser-based bingo game where the board auto-fills as buzzwords are spoken during a meeting. Zero backend. Audio never leaves the device. Deployable to Vercel in one command.

**Core loop:** Pick a category → Join meeting → App listens → Buzzwords auto-fill → BINGO!

---

## Project Structure

```
meeting-bingo/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types/
    │   └── index.ts
    ├── data/
    │   └── categories.ts
    ├── lib/
    │   ├── cardGenerator.ts
    │   ├── bingoChecker.ts
    │   ├── wordDetector.ts
    │   ├── shareUtils.ts
    │   └── utils.ts
    ├── hooks/
    │   ├── useSpeechRecognition.ts
    │   ├── useGame.ts
    │   ├── useBingoDetection.ts
    │   └── useLocalStorage.ts
    ├── context/
    │   └── GameContext.tsx
    └── components/
        ├── App.tsx
        ├── LandingPage.tsx
        ├── CategorySelect.tsx
        ├── GameBoard.tsx
        ├── BingoCard.tsx
        ├── BingoSquare.tsx
        ├── TranscriptPanel.tsx
        ├── GameControls.tsx
        ├── WinScreen.tsx
        └── ui/
            ├── Button.tsx
            ├── Card.tsx
            └── Toast.tsx
```

---

## Phase 1 — Foundation (Issues WOR-5 to WOR-7)

Start here. Nothing else compiles without these.

### WOR-5 · Project scaffold

```bash
npm create vite@latest meeting-bingo -- --template react-ts
cd meeting-bingo
npm install canvas-confetti clsx tailwind-merge
npm install -D tailwindcss postcss autoprefixer @types/canvas-confetti
npx tailwindcss init -p
```

**vite.config.ts**
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  build: { sourcemap: true },
})
```

**tailwind.config.js** — extend with custom animations:
```js
theme: {
  extend: {
    animation: {
      'bounce-in': 'bounceIn 0.4s ease-out',
      'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    }
  }
}
```

### WOR-6 · TypeScript type definitions (`src/types/index.ts`)

Key types to define:
- `CategoryId` — `'agile' | 'corporate' | 'tech'`
- `BingoSquare` — `{ id, word, isFilled, isAutoFilled, isFreeSpace, filledAt, row, col }`
- `BingoCard` — `{ squares: BingoSquare[][], words: string[] }`
- `GameStatus` — `'idle' | 'setup' | 'playing' | 'won'`
- `GameState` — full game snapshot including card, status, timings, winning line
- `WinningLine` — `{ type: 'row'|'column'|'diagonal', index, squares: string[] }`
- `SpeechRecognitionState` — `{ isSupported, isListening, transcript, interimTranscript, error }`
- `Toast` — `{ id, message, type, duration? }`

### WOR-7 · Buzzword category data (`src/data/categories.ts`)

Three categories, 40+ words each:

| Category | Sample words |
|----------|-------------|
| **Agile & Scrum** | sprint, backlog, standup, velocity, blocker, story points, kanban, burndown, CI/CD, scope creep, planning poker |
| **Corporate Speak** | synergy, leverage, circle back, take offline, low-hanging fruit, move the needle, north star, double-click, socialize |
| **Tech & Engineering** | API, microservices, kubernetes, docker, observability, postmortem, SLA, feature flag, A/B test, technical debt |

Each entry: `{ id, name, description, icon (emoji), color (Tailwind class), words[] }`

---

## Phase 2 — Core Logic (Issues WOR-8 to WOR-12)

Pure functions with no React dependencies. Write and unit-test these in isolation.

### WOR-8 · Card generator (`src/lib/cardGenerator.ts`)

```
generateCard(categoryId) → BingoCard
  1. Find category by id
  2. Fisher-Yates shuffle the word list
  3. Take first 24 words
  4. Build 5×5 grid of BingoSquare objects
  5. Set [2][2] as FREE space (isFreeSpace=true, isFilled=true)
  6. Return { squares[][], words[] }
```

### WOR-9 · Bingo checker (`src/lib/bingoChecker.ts`)

```
checkForBingo(card) → WinningLine[]
  Tests all 12 lines: 5 rows + 5 columns + 2 diagonals
  Returns all completed lines (may be >1)

countFilled(card) → number

getClosestToWin(card) → { line, filledCount }
  Returns the line with the most filled squares
  Used to show "one away" hint
```

### WOR-10 · Word detector (`src/lib/wordDetector.ts`)

```
detectWords(transcript, squares, alreadyFilled: Set<string>) → string[]
  - Single words: word-boundary regex /\bword\b/i
  - Multi-word phrases: substring match on lowercased transcript
  - Skip words already in alreadyFilled set
  - Return matched words only

WORD_ALIASES map (handles speech recognition variants):
  'ci/cd'       → ['ci cd', 'cicd', 'continuous integration']
  'kanban'      → ['kan ban']
  'kubernetes'  → ['kube', 'k8s']
  'a/b test'    → ['ab test', 'a b test']
```

### WOR-11 · Share utilities (`src/lib/shareUtils.ts`)

```
buildShareText(game) → string
  Generates Slack/Teams-optimised message:
  "🎉 BINGO! Meeting Bingo [Agile & Scrum]
   ⏱ Time to BINGO: 12:34
   🏆 Winning word: 'synergy'
   📊 23/25 squares filled"

shareResult(game) → Promise<void>
  1. Try navigator.share() (mobile native sheet)
  2. Fallback: copyToClipboard(buildShareText(game))
  3. Show toast confirming copy
```

### WOR-12 · `cn` utility (`src/lib/utils.ts`)

```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

## Phase 3 — React Hooks (Issues WOR-13 to WOR-17)

Build hooks after core logic is solid. Each hook has one job.

### WOR-13 · `useSpeechRecognition`

```ts
// Returns:
{
  isSupported: boolean       // false in Firefox
  isListening: boolean
  transcript: string         // accumulated final transcript
  interimTranscript: string  // current in-progress phrase
  startListening: () => void
  stopListening: () => void
  resetTranscript: () => void
}
```

**Critical details:**
- Use a `ref` for the recognition instance (not state) to avoid stale closures
- Auto-restart in `onend` handler only if `isListeningRef.current === true`
- Trim transcript to last 2000 chars to prevent unbounded growth
- Create `SpeechRecognition` inside a `useEffect` (not at module level) to avoid SSR issues
- Clean up `recognition.stop()` on unmount

### WOR-14 · `useLocalStorage<T>(key, initialValue)`

Generic hook mirroring `useState` API. Persists to localStorage as JSON. Catches parse errors and falls back to `initialValue`. Apply to:
- `'meeting-bingo-game'` — active game state (restore on refresh)
- `'meeting-bingo-stats'` — `{ gamesPlayed, bingoCount }`

### WOR-15 · `useGame`

Orchestrates the full game lifecycle:

```
generateNewCard(categoryId) — creates card, sets status='playing', records startedAt
toggleSquare(squareId)      — manual fill; runs win check after
handleWordDetected(word)    — auto-fill matching square; runs win check after
resetGame()                 — clears state back to 'idle'
```

Calls `checkForBingo` after every fill. Calls `onWin()` callback on first win detection.

### WOR-16 · `useBingoDetection`

```ts
// Input: current BingoCard
// Output:
{
  hasWon: boolean
  winningLines: WinningLine[]
  closestLine: { line, filledCount } | null
}
```

Runs on every card change via `useMemo`. Powers the "one away" banner in GameBoard.

### WOR-17 · `GameContext`

Wraps `useGame` in React Context. Provides game state and all mutators to the component tree without prop drilling. Export `useGameContext()` with an invariant check (`throw` if used outside `GameProvider`).

---

## Phase 4 — UI Components (Issues WOR-18 to WOR-27)

Build bottom-up: primitives → squares → card → screens → app shell.

### WOR-18 · Shared UI primitives

**Button** — variants: `primary | secondary | ghost`; sizes: `sm | md | lg`; `isLoading` spinner state
**Card** — rounded-xl shadow wrapper with padding variants
**Toast** — slide-in from bottom, auto-dismiss after 3s, stacks up to 3

### WOR-19 · LandingPage

Three sections:
1. **Hero** — title "Meeting Bingo", tagline, large "New Game" button
2. **How It Works** — 3 steps with icons: Pick category / Start meeting / Get BINGO
3. **Privacy badge** — "🔒 Audio never leaves your device"

### WOR-20 · CategorySelect

Three cards in a responsive grid. Each card shows:
- Emoji icon + category name
- One-line description
- 3 sample words as pill badges
- Hover: scale-105 + ring

Click → `onSelect(categoryId)`. Back button → `onBack()`.

### WOR-21 · BingoSquare

A `<button>` with `aspect-square` layout. State-driven Tailwind classes:

| State | Classes |
|-------|---------|
| Default | `bg-white hover:bg-slate-50 hover:scale-105` |
| Filled (manual) | `bg-green-500 text-white line-through` |
| Auto-filled (speech) | `bg-emerald-400 text-white` + mic icon |
| Free space | `bg-blue-500 text-white font-bold` |
| Winning | `bg-amber-400 text-white animate-pulse` |

### WOR-22 · BingoCard

- BINGO header row (5 styled letter cells)
- CSS `grid grid-cols-5 gap-1`
- Passes `isWinning={winningSquareIds.has(square.id)}` to each BingoSquare
- Keeps card square on all screen sizes using `aspect-square` or `max-w` constraint

### WOR-23 · TranscriptPanel

- Pulsing red dot when listening (`animate-pulse-slow`)
- Last 100 chars of confirmed transcript (monospace, small)
- Interim text in italic gray below
- Last 5 detected word badges (word + relative time)
- Empty state when not listening or not supported

### WOR-24 · GameControls

- **New Card** button — confirms if game in progress, calls `generateNewCard`
- **Start/Stop Listening** toggle — mic icon, disabled + tooltip when `!isSupported`
- "Manual mode only" label shown when `isSupported === false`

### WOR-25 · GameBoard

Main game screen. Layout (top to bottom):
1. BingoCard — takes majority of vertical space
2. "One away!" banner — shown when `closestLine.filledCount === 4`
3. TranscriptPanel — collapsible on mobile
4. GameControls

Wires speech transcript → `handleWordDetected` via `useEffect` on transcript changes.

### WOR-26 · WinScreen

On mount:
1. Fire confetti burst (see WOR-28)
2. Show winning card (static, winning line highlighted gold)
3. Stats panel: time-to-bingo (M:SS), winning word, auto-filled vs manual count
4. **Share Result** button → `shareResult(game)`
5. **Play Again** button → `onPlayAgain()` (back to CategorySelect)

### WOR-27 · App.tsx

Screen state machine: `'landing' | 'category' | 'game' | 'win'`

```
landing  →[New Game]→   category
category →[Select]→     game
game     →[BINGO!]→     win
win      →[Play Again]→ category
any      →[Home]→       landing
```

Wrap in `<GameProvider>`. Add a simple fade transition between screens.

---

## Phase 5 — Polish & Deployment (Issues WOR-28 to WOR-32)

### WOR-28 · Confetti animation

```ts
import confetti from 'canvas-confetti'

// In WinScreen useEffect on mount:
confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
setTimeout(() => {
  confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 } })
  confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 } })
}, 400)
```

Colors: green (`#22c55e`) and gold (`#f59e0b`).

### WOR-29 · Mobile responsive layout

Key breakpoints to audit:
- BingoCard text: `text-xs` on mobile, `text-sm sm:text-base`
- Touch targets: minimum 44×44px for all BingoSquare buttons
- TranscriptPanel: compact collapsed bar on `< sm`, expanded on `sm:`
- Test viewports: 320px (iPhone SE), 375px, 390px, 768px

### WOR-30 · Firefox fallback

Detect `!window.SpeechRecognition && !window.webkitSpeechRecognition`. Show persistent banner:

> "Voice detection isn't available in this browser — tap squares manually."

Disable listening toggle. Ensure the full game works in manual-only mode.

### WOR-31 · Vercel deployment

**vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

Steps:
1. Push to GitHub
2. Import repo in Vercel dashboard
3. Deploy (auto-detects Vite)
4. Verify: HTTPS works, hard refresh doesn't 404, mic permission prompt appears

### WOR-32 · QA sign-off checklist

- [ ] Speech detects "synergy", "circle back", "CI/CD" (via alias)
- [ ] BINGO triggers on row, column, and both diagonals
- [ ] FREE space counts toward winning lines
- [ ] Refreshing mid-game restores board state
- [ ] Share copies correctly formatted text to clipboard
- [ ] `navigator.share()` opens native sheet on iOS Safari
- [ ] Manual tapping works without mic permission
- [ ] Firefox shows fallback banner, game is playable
- [ ] 320px viewport: card fits without horizontal scroll
- [ ] All tap targets pass 44×44px minimum

---

## Known Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Speech API restarts race condition | Use `isListeningRef` (not state) to gate the auto-restart in `onend` |
| Transcript grows unbounded | Trim to last 2000 chars before storing in state |
| Multi-word phrases missed | `detectWordsWithAliases()` + substring match on full transcript |
| iOS Safari mic permission UX | Trigger `startListening()` only on user gesture (button tap) |
| Firefox has no SpeechRecognition | `isSupported` flag drives manual-only fallback UI |
| `cn` import missing at runtime | Install both `clsx` and `tailwind-merge` before any component work |

---

## Linear Issues Reference

| Phase | Issue | Title |
|-------|-------|-------|
| Foundation | WOR-5 | Project scaffold |
| Foundation | WOR-6 | TypeScript type definitions |
| Foundation | WOR-7 | Buzzword category data |
| Core Logic | WOR-8 | Card generator |
| Core Logic | WOR-9 | Bingo checker |
| Core Logic | WOR-10 | Word detector |
| Core Logic | WOR-11 | Share utilities |
| Core Logic | WOR-12 | cn utility helper |
| Hooks | WOR-13 | useSpeechRecognition |
| Hooks | WOR-14 | useLocalStorage |
| Hooks | WOR-15 | useGame |
| Hooks | WOR-16 | useBingoDetection |
| Hooks | WOR-17 | GameContext |
| Components | WOR-18 | Shared UI primitives |
| Components | WOR-19 | LandingPage |
| Components | WOR-20 | CategorySelect |
| Components | WOR-21 | BingoSquare |
| Components | WOR-22 | BingoCard |
| Components | WOR-23 | TranscriptPanel |
| Components | WOR-24 | GameControls |
| Components | WOR-25 | GameBoard |
| Components | WOR-26 | WinScreen |
| Components | WOR-27 | App.tsx root |
| Polish | WOR-28 | Confetti animation |
| Polish | WOR-29 | Mobile responsive layout |
| Polish | WOR-30 | Firefox fallback |
| Polish | WOR-31 | Vercel deployment |
| Polish | WOR-32 | QA sign-off |

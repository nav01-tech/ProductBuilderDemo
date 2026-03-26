# Meeting Bingo

Auto-fills your bingo card as buzzwords are spoken in your meeting. Zero backend. Audio never leaves your device.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Web Speech API · canvas-confetti

## Development

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy to Vercel

```bash
npm install -g vercel
vercel             # follow prompts, auto-detects Vite
```

Or import the repo at [vercel.com/new](https://vercel.com/new) — it picks up `vercel.json` automatically.

## Browser support

| Browser | Speech auto-fill | Manual tap |
|---------|-----------------|------------|
| Chrome 33+ | ✅ | ✅ |
| Edge 79+ | ✅ | ✅ |
| Safari 14.1+ | ✅ | ✅ |
| Mobile Chrome | ✅ | ✅ |
| Mobile Safari | ✅ | ✅ |
| Firefox | ❌ (manual only) | ✅ |

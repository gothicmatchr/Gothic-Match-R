# Chaos tests (5 Dec 2026)
Serve the repo first: `python3 -m http.server 8765` (from the repo root). Node + the pre-installed Playwright.
- `node monkey.js <sec> [urlSuffix...]` real-time touch monkey (swipes, multi-touch, holds, cancels, rotate, hide, reload, back) + bot moves + Skip.
- `node journey.js <runs> [greedy|weak|human|chain]` fast-clock bot plays a whole journey, clicking scenes/replies/roads/papers/merchant.
- `node resume.js <runs>` the same from the title, reloading at random moments and resuming through Continue; reports gold gained on reload.
- `node corrupt.js` junk in every gothicmatchr-* save key, then load and tap through.
- `node skipkill.js [prof]` every foe: Skip to 1 HP, then the bot finishes it.

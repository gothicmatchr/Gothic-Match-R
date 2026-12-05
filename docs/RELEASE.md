# Release checklist

Run top to bottom for every store release. Tick in the release's commit message or a copy of this list.

## 1. Code
- [ ] `git config core.hooksPath tools/hooks` is set in the working clone (pre-commit: parse + swallowed-comment check).
- [ ] `node tools/tests/smoke.js full` passes (every foe, one journey, corrupt saves; ~15 min).
- [ ] `node tools/tests/perf.js`: busy frames at CPU x4 stay near the last release (5 Dec: mean 22.8 ms, p95 33.4).
- [ ] Any save shape changed since the last release? Bump SAVE_VER in js/config.js and add the SAVE_MIG step; test an old save.
- [ ] `TEST_SLINGS` is false.

## 2. Version
- [ ] Bump GAME_VERSION (js/config.js) and the Android versionName to match; versionCode +1.
- [ ] CHANGELOG.md section written.
- [ ] Tag: `git tag vX.Y.Z && git push origin vX.Y.Z`.

## 3. Release build (not built yet: to do before v1)
- [ ] Ship only index.html, css, js, fonts, img and audio **without** audio/try* (the audition pages).
      Never docs, tools, art, AGENTS.md, CLAUDE.md.
- [ ] Test URL params off (fight, from, gold, hp, relics, five, teach, wx, tween, noassist, classic...) and the Skip button hidden (`release`).
- [ ] js bundled into one file, minified, no source maps; story text encoded; spoiler art packed.
- [ ] Portrait lock, `configChanges` for fold/rotate, bar insets (`--cap-sab`/`--cap-sat`) if the WebView reports none; target API 37.

## 4. Store
- [ ] Phone + foldable screenshots, icon, feature graphic (store/), privacy policy page, content rating, data safety form.
- [ ] docs/CREDITS.md current; the AHTu20 note there resolved.
- [ ] Closed test (15-20 testers, 14 days) before the first production release.

## 5. After a tester report
- Ask for Options > Battle log > Copy: it ends with the crash log of that phone (errlog.js), with build ids.

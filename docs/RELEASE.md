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

## 3. Android build (6 Dec 2026)
- tools/release/build.js makes app/www: only index.html, css, fonts, img, audio (no audio/try*), one minified script,
  `<meta name=release>` (no Skip, V2 forced), any URL query dropped (no test params). `cd app && npm install` first (Node 24).
- app/ = Capacitor 9 project (appId com.gothicmatchr.game: permanent once uploaded), target API 37, portrait, no permissions,
  back button = close panel / background the game (js/native.js). Icons: `python3 tools/release/icons.py`.
- Build on GitHub: Actions > Android app > Run workflow (main). Download the artifact: gothic-match-r.apk (install on a phone)
  and, once the 4 signing secrets are set, gothic-match-r.aab (upload to Play Console). versionCode = the run number.
- The upload key (gothic-match-r-upload.jks) is NOT in the repo: Jamil keeps it; Play App Signing holds the real app key, so a lost
  upload key can be reset through Play Console support.
- Not done (optional): story text encoding, spoiler art packing (the repo is public anyway).
- Test the release build in a browser: serve app/www, then `BASE=http://localhost:8766/ node tools/tests/chaos/journey.js 1`
  (symlink app/www/tools -> ../../tools while it runs).

## 4. Store
- [ ] Phone + foldable screenshots, icon, feature graphic (store/), privacy policy page, content rating, data safety form.
- [ ] docs/CREDITS.md current.
- [ ] Closed test: 12+ testers opted in for 14 days in a row (account made 6 Dec 2026, so required) before applying for production.
- [ ] Privacy policy URL: https://gothicmatchr.github.io/Gothic-Match-R/privacy.html

## 5. After a tester report
- Ask for Options > Battle log > Copy: it ends with the crash log of that phone (errlog.js), with build ids.

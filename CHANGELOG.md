# Changelog

Versions follow `GAME_VERSION` in js/config.js (shown on the title screen beside the build id).
Each release: bump GAME_VERSION, add a section here, tag the commit `vX.Y.Z` (see docs/RELEASE.md).

## Unreleased
- The game's full name is now "Gothic Match R: I Remember Your Name": title screen, page title, store feature graphic.

## 0.9.0 (5 Dec 2026, playtest build)
- The full story route: 13 fights from Jack to Zabulon, two branches, the secret island (Miguel) and secret Lorcan.
- Whole painted frames for every foe; GPT backdrops for every stage; HD-2D light, weather and ambience.
- Flurry, cleaves, Cross cleave, slingshot, Grow, Goblet; powers unlocked one per stop.
- Saves: mid-fight resume, decided results kept, a save version (SAVE_VER) with a migration table.
- The Long Night score mode once the story is beaten.
- Housekeeping before v1: pre-commit checks, crash log in the Battle log, stuck-board detector, smoke test, dead code removed.

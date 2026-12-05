# Credits and licences (what ships in the game)

Checked 5 Dec 2026. Update this file whenever an asset from outside the project is added.

| What | Where in the game | Source | Licence |
|---|---|---|---|
| Marcellus font | fonts/marcellus.woff2 | Google Fonts (Brian J. Bonislawsky) | SIL Open Font License 1.1, `fonts/OFL.txt` ships beside it |
| Sound effects (foley) | audio/sfx_gpt | Kenney: Impact Sounds, RPG Audio, Casino Audio, Interface Sounds | CC0 1.0 (`tools/music/foley_src/License-Kenney-*.txt`) |
| Sound effects (foley) | audio/sfx_gpt | Chris Lucas "oGnomo", LoFi LoFantasy pack | CC0 1.0 (`tools/music/foley_src/License-LoFi-LoFantasy.txt`) |
| Sound effects (foley) | audio/sfx_gpt | AHTu20, Fantasy SFX sampler | Free to use in games, **files may not be redistributed** (sources kept out of git in tools/music/foley_private) |
| Synth sounds | audio/sfx (caw, bark, hiss, poison) | made in code (tools/music) | own work |
| Music | audio/*.ogg | composed in code (tools/music/make_*.py), rendered with FluidSynth + the FluidR3 GM soundfont | own work; FluidR3_GM is MIT-licensed (a rendering tool, no credit required, credit kept here) |
| Art | img/ | painted with ChatGPT/Gemini from Claude's reference layouts, imported and repaired in code (tools/art) | own work (original IP) |
| Code | js/, css/, index.html | Jamil + Claude | own work |

## To check before v1
- **AHTu20 sampler:** the processed sounds ship in the game (allowed), but the public GitHub repo also serves them (audio/sfx_gpt).
  Read the pack's licence once more: if "no redistribution" covers a public repo, keep the repo private or move those clips out of it.
- Store listing: no credits screen is required by these licences; an in-game "Credits" line under Options is a nice touch (offered).

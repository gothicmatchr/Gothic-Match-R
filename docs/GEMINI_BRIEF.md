# Brief for Gemini — Gothic Match R (art + code)

Paste this whole file to Gemini, then attach the files it names.

## The game
A gothic match-3 battle game for Android phones. It's plain JavaScript, HTML and CSS drawn on a 2D canvas, with no build step and no frameworks. Each enemy stands on a stage above a 7×7 gem board. Their armour (pauldrons, helmet, faulds, cuirass) breaks off piece by piece as the player matches gems.

## Art rules (all assets)
- **Style:** gothic pixel art inspired by *Castlevania: Symphony of the Night*. Use moody, low-key lighting from the upper left. It must be original: no likeness of any existing game character.
- **Palette only:** every pixel must be a colour from `js/palette.js` (the `RAMPS` object: obsidian, midnight, moon, oxblood, gold, silver, verdigris, violet, skin, leather, rose, bone, sapphire, emerald, amethyst, garnet, pale, vsteel, osteel, flush). Use no other colours, no anti-aliasing, no gradients, no blur and no glow.
- **One pixel size:** don't mix pixel scales. Use clean, hard 1-pixel outlines in the darkest obsidian/midnight tones.
- **No blood, ever:** damage shows only as bruises, cuts as dark lines, dents and torn cloth. Don't put red fringes or red speckles on skin or cloth. Use red only where the design calls for it (crimson linings, a cockade, gems).
- **Background:** solid pure magenta (#FF00FF) behind everything, so it can be cut out. Don't let magenta or pink bleed into the edges.
- **Keep the layout:** use the attached reference sheet exactly. Every face, body and arm piece stays in the same place, size, pose and outline. Repaint them; don't move or resize them.

## Character sheets
For each character, attach `art/raw/<key>_sheet_ref.png` (for example `miguel_sheet_ref.png`). Return one PNG named `<key>_sheet.png` at the same size and layout:
- **Top row:** three faces (calm, hurt, threat). Same head and helmet outline in each, only the expression changes.
- **Middle left:** the body in full armour. **Middle right:** the same body without armour (bare, or in shirt and undergarments).
- **Bottom row:** four arm pieces (left upper arm, left forearm, right upper arm, right forearm with the weapon). Keep each piece inside its outline. The arms are rotated in game, so keep the detail chunky and readable. Arms must match the scale and bulk of the body; they can't be thinner or shorter than it.

Characters still to do:
- **Jack:** "Poor Jack", a beggar in rags with a crutch; later he's revealed as an occult captain.
- **Harrow:** "Grinnin' Harrow", a street-gang boss: bald and grinning, in a shirt and a leather vest.
- **Varro:** a vain highwayman in a plumed hat and polished steel.
- **August:** a hooded veteran swordsman with a long beard and dark plate armour.
- **Morwen:** a witch-nun in violet robes and silver.
- **Lorcan:** Jack Lorcan as his true self, in occult armour, carrying a war pick.
- **Isolde:** an occult fighter in leather with a mail coif and an eldritch short sword.
- **Miguel:** Miguel Alberto Ibarra, a Spaniard caught by surprise in an island fort, so he wears only a leather cuera (a long sleeveless leather coat). In the full-armour panel, paint the helmet, pauldrons and faulds as his own head, shoulders and hips, because those pieces never show in game. Dark hair, a short beard and a lean duellist's build. Paint his blade as a rapier (thin blade, swept hilt) inside the existing weapon outline.

Retries:
- **Oren arms:** bigger and thicker, to match his body.
- **Aisling arms.**
- **August3 face.**

## UI and icons
Same rules. Match the size of the existing file in `img/ui/` that you're replacing, and give each a magenta background.

## If Gemini writes code
- Plain browser JavaScript (classic scripts, no modules, no npm packages), keeping the existing style: compact, with short comments.
- Must run smoothly on weak phones (Mali-G57-class GPU): no `shadowBlur`, no CSS or canvas filters, and a cap on particle counts.
- Offline and no personal data: no network calls, no analytics.
- Hand back whole files, or exact find/replace snippets with the file name, so they can be checked and pushed.

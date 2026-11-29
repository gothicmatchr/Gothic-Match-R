"""One command per character after Jamil uploads art/raw/<key>_sheet.png (or .jpg) from Gemini: split the sheet, import
face, armour, body and arms, and record it in js/art_manifest.js (so the game uses it; ?classic shows the old art).
Usage: python3 tools/art/import_all.py Oren ramps.json
"""
import sys, json, os, re, subprocess
key, ramps = sys.argv[1], sys.argv[2]
low = key.lower()
src = next(p for p in (f'art/raw/{low}_sheet.png', f'art/raw/{low}_sheet.jpg') if os.path.exists(p))
run = lambda *a: subprocess.run(['python3', *a], check=True)
run('tools/art/split_sheet.py', src, low)
run('tools/art/import_face.py', f'art/raw/{low}_face.png', ramps, key, f'art/raw/{low}_face_ref.png')
run('tools/art/import_body.py', f'art/raw/{low}_body_armoured.png', ramps, key, f'art/raw/{low}_body_bare.png')
run('tools/art/import_arms.py', f'art/raw/{low}_arms.png', ramps, key)
m = open('js/art_manifest.js').read()
cur = json.loads(re.search(r'const ART_IMPORTED=(\{.*\});', m).group(1))
cur[key] = {'face': json.load(open(f'art/raw/{low}_face_ref.json'))['crop'], 'body': 1, 'arms': 1}
m = re.sub(r'const ART_IMPORTED=\{.*\};', 'const ART_IMPORTED=' + json.dumps(cur, separators=(',', ':')) + ';', m)
open('js/art_manifest.js', 'w').write(m)
print('imported', key)

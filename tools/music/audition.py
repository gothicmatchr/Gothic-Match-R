#!/usr/bin/env python3
"""Sound audition page (Jamil 5 Dec): candidate clips from the packs he uploaded, beside the game's current sound.
python3 tools/music/audition.py <pixelartvfx dir> <fantasy sampler dir> <kenney interface dir>
-> audio/try/*.ogg (mono, loudness matched to the group's current sound) + audio/try/groups.json; page = audio/try/index.html.
Licences: PixelArtVFX + Kenney = CC0; Fantasy SFX sampler (AHTu20) = free for games, no resale/redistribution as a pack."""
import sys,os,json,subprocess,glob
A,F,K=sys.argv[1:4];OUT='audio/try';os.makedirs(OUT,exist_ok=True)
def find(root,name):
    h=[p for p in glob.glob(root+'/**/'+name,recursive=True)];assert h,(root,name);return h[0]
SRC={'a':lambda n:find(A,'WAV/'+n+'.wav') if glob.glob(A+'/**/WAV/'+n+'.wav',recursive=True) else find(A,n+'.wav'),
     'f':lambda n:find(F,n+'.wav'),'k':lambda n:find(K,n+'.ogg')}
# group: label, what it is in the game, current files (audio/sfx_gpt or None), candidates (pack, name)
G=[('Smite and final blow','August smites Zabulon; a Final blow',['crush','boom'],[('a','critical-hit'),('f','explosion_big_01'),('a','big-explosion'),('a','fireball-impact'),('a','damage-thud')]),
   ('Foe blows','a foe hits you',['hit_a','hit_b','hit_c'],[('f','sword_hit_shield_01'),('f','sword_hit_shield_02'),('a','sword-hit_01'),('a','sword-hit_02'),('f','punch_01'),('a','punch_02')]),
   ('Ward block','your ward stops a blow',['ward_block'],[('a','parry'),('a','shield-block-clang'),('f','sword_hit_shield_03')]),
   ('Ward on','the ward plates slide down',['ward'],[('a','shield-equip')]),
   ('Heal','you heal (chalice, draught)',['heal'],[('f','heal_01'),('f','heal_02'),('f','heal_03'),('a','heal-chime'),('f','potion_drink_01'),('a','potion-pickup')]),
   ('Vial / poison','Dask\'s cult vial',['vial'],[('a','potion-shatter'),('a','poison-bubble'),('f','slime_01')]),
   ('Gold','gold gained',['gold_a','gold_b','gold_perfect'],[('f','coin_pickup_01'),('f','coin_pickup_02'),('f','coins_pouch_01'),('a','coin-pile'),('a','coin_01')]),
   ('Freeze','Aisling\'s frost on a cleave',['freeze'],[('f','ice_spell_01'),('f','ice_spell_02'),('a','ice-cast')]),
   ('Rage','a foe rages (Zabulon heals whole)',['eldritch'],[('f','monster_growl_01'),('f','monster_growl_02'),('f','monster_growl_03')]),
   ('Summon / portal','a summon arrives, a portal opens',['summon','portal'],[('a','charge-up'),('a','fireball-cast'),('f','lightning_01'),('a','power-up')]),
   ('Slingshot','the stone flies',['sling'],[('f','arrow_shot_01'),('f','sword_swing_02'),('a','sword-whoosh'),('a','dash')]),
   ('Fire in the room','fire crackle under the music (now synth)',[],[('a','torch-crackle-loop'),('f','lava_cave_loop_01')]),
   ('Buttons','menu taps (none now)',[],[('k','click_002'),('k','select_001'),('k','confirmation_002'),('k','toggle_001'),('a','click'),('f','click_soft_01')])]
def loud(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    v=[l for l in r.splitlines() if l.strip().startswith('I:')];return float(v[-1].split()[1]) if v else -20.0
out=[]
for lab,desc,cur,cands in G:
    ref=sum(loud('audio/sfx_gpt/'+c+'.ogg') for c in cur)/len(cur) if cur else -20.0
    row={'label':lab,'desc':desc,'cur':cur,'cands':[]}
    for pk,n in cands:
        s=SRC[pk](n);key=pk+'_'+n.replace('-','_');d=OUT+'/'+key+'.ogg'
        g=max(-24,min(12,ref-loud(s)))
        subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',s,'-ac','1','-af',f'volume={g:.1f}dB,alimiter=limit=0.95','-c:a','libvorbis','-q:a','4',d],check=True)
        row['cands'].append({'k':key,'n':n,'pack':{'a':'PixelArtVFX (CC0)','f':'Fantasy SFX sampler','k':'Kenney (CC0)'}[pk]})
    out.append(row)
json.dump(out,open(OUT+'/groups.json','w'),indent=1);print(sum(len(r['cands']) for r in out),'clips')

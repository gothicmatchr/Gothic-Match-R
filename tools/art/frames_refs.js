// Whole-frame refs (3 Dec 2026, roster rollout after Isolde): the foe at rest as the game draws it now, all armour on and
// all armour off, 180x159 (comp x 18..198, y 30..189), transparent. tools/art/make_frames_pack.py builds the GPT refs from them.
// Usage: python3 -m http.server 8765 &   node tools/art/frames_refs.js Jack 1   -> art/raw/<key>_rest_on.png, <key>_rest_off.png
const {chromium}=require('playwright'),fs=require('fs');
const KEY=process.argv[2],FIGHT=process.argv[3],OFF=(process.argv[4]||'0,1,2,3').split(',').map(Number);const NOW=(process.argv[5]||'').split(',').filter(x=>x).map(Number);  // 5th arg: slots this foe doesn't wear, off in the armoured ref too (Grey Men: 0)  // 4th arg: pieces off in the bare ref (August: 0, only his pauldrons break)
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:393,height:736}});
  await p.route(/_wings\.png/,r=>r.abort());  /* wings are their own layer (August3): never in the refs */
  await p.goto(`http://localhost:8765/?art=v2&notitle&fight=${FIGHT}&noprelude&noassist&fresh=${Date.now()}`);await p.waitForTimeout(6000);
  const out=await p.evaluate(([OFF,NOW])=>{const C=Comp;Comp.on=false;C.arm.forEach(a=>a&&a.classList.remove('cur','tgt'));document.getElementById('foe').classList.remove('down');Object.assign(Pose.cur,{lean:0,ty:0,sc:1});
    const grab=()=>{C.draw();const d=C.x.getImageData(18,30,180,159),o=document.createElement('canvas');o.width=180;o.height=159;o.getContext('2d').putImageData(d,0,0);return o.toDataURL()};
    for(let i=0;i<4;i++)delete C.falls[i];NOW.forEach(i=>C.falls[i]=1);const on=grab();OFF.forEach(i=>C.falls[i]=1);const off=grab();return[on,off]},[OFF,NOW]);
  ['on','off'].forEach((s,i)=>fs.writeFileSync(`art/raw/${KEY.toLowerCase()}_rest_${s}.png`,Buffer.from(out[i].split(',')[1],'base64')));
  await b.close()})();

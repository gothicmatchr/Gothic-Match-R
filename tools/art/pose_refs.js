// Pose-frame refs (Jamil 2 Dec 2026: the rotating arm rig is replaced by painted key frames per foe).
// Renders the foe's weapon-arm poses from the old rig as LAYOUT guides for GPT: magenta background, the body a flat
// green silhouette, the arms (and pauldrons) in colour. 2x2 grid of the stage view (comp x 18..198, y 30..189) at 4x.
// Writes art/refs/<key>_pose_ref.png (with pauldrons) and art/refs/<key>_pose_ref_bare.png (pauldrons off),
// plus art/refs/<key>_pose_now.png (the full-colour figure at rest, for the look).
// Usage: python3 -m http.server 8765 &   node tools/art/pose_refs.js Isolde 10   (add 2 for the second sheet, frames 4-7)
const {chromium}=require('playwright'),fs=require('fs');
const KEY=process.argv[2]||'Isolde',FIGHT=process.argv[3]||10;
const SET2=process.argv[4]==='2';  // second sheet (frames 4-7): no weapon arm in any panel, the prompt describes the poses; files <key>_pose2_ref*
const POSES=[  // rest, guard, pulled back, stab (the rig cannot foreshorten: the stab panel shows no weapon arm, the prompt describes it)
  {rU:5,rF:80,wr:0},{rU:-12,rF:-168,wr:-45},{rU:-30,rF:-190,lU:6,lF:10,wr:-45},{rU:5,rF:-345,lU:6,lF:10,wr:15,noR:1}];
if(SET2)POSES.splice(0,4,{rU:45,rF:100,wr:0},{rU:-25,rF:10,wr:0},{rU:-55,rF:85,wr:0},{rU:5,rF:80,wr:0,noR:1});  // cross load, cross cut, low coil, rising thrust (no arm: the rig can't foreshorten)
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:393,height:736}});
  await p.goto(`http://localhost:8765/?art=v2&notitle&fight=${FIGHT}&noprelude&noassist&fresh=${Date.now()}`);await p.waitForTimeout(6000);
  const out=await p.evaluate(POSES=>{const C=Comp,cur=Pose.cur,S=4,W=180,Y0=30,H=159,G=16;
    Comp.on=false;  // stop the frame loop redrawing under us
    C.frames=null;  // the rig body, not the painted pose frames (a foe that already has frames)
    const blank=c=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;o._rot={};return o};
    const keep={lU:C.lU,lF:C.lF,rU:C.rU,rF:C.rF};
    const grab=()=>C.x.getImageData(18,Y0,W,H).data.slice();
    const sheet=(bare)=>{const o=document.createElement('canvas');o.width=2*W*S+G;o.height=2*H*S+G;const x=o.getContext('2d');x.fillStyle='#ff00ff';x.fillRect(0,0,o.width,o.height);
      const p0=C.arm[0],off=p0.classList.contains('off');if(bare)C.falls[0]=1;else delete C.falls[0];
      POSES.forEach((q,i)=>{Object.assign(cur,{rU:0,rF:0,lU:0,lF:0,wr:0,lean:0,ty:0,sc:1},q);
        const kr=[C.rU,C.rF];if(q.noR){C.rU=blank(kr[0]);C.rF=blank(kr[1])}C.draw();const full=grab();C.rU=kr[0];C.rF=kr[1];Object.assign(C,{lU:blank(keep.lU),lF:blank(keep.lF),rU:blank(keep.rU),rF:blank(keep.rF)});
        const a0=C.arm[0];C.arm[0]=null;C.draw();const body=grab();C.arm[0]=a0;Object.assign(C,keep);
        const bl=new Uint8Array(W*H);for(let k=0;k<W*H;k++){const j=k*4;if(full[j+3]&&full[j+2]>full[j]+8&&full[j+2]>full[j+1]+8)bl[k]=1}
        const nearB=k=>{const X=k%W,Yy=(k/W)|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=X+dx,yy=Yy+dy;if(xx>=0&&yy>=0&&xx<W&&yy<H&&bl[yy*W+xx])return 1}return 0};
        const id=new ImageData(W,H);for(let k=0;k<W*H*4;k+=4){const L=full[k]*.3+full[k+1]*.59+full[k+2]*.11,blade=bl[k/4]||(L<45&&nearB(k/4)),  // the blade and its dark outline
armpx=!blade&&full[k+3]&&(full[k]!==body[k]||full[k+1]!==body[k+1]||full[k+2]!==body[k+2]||!body[k+3]);  // no weapon: GPT paints empty fists, the blades are drawn per frame
          if(armpx){id.data[k]=full[k];id.data[k+1]=full[k+1];id.data[k+2]=full[k+2];id.data[k+3]=255}
          else if(body[k+3]){id.data[k+1]=255;id.data[k+3]=255}}  // body: flat green
        const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(id,0,0);
        x.imageSmoothingEnabled=false;x.drawImage(t,(i%2)*(W*S+G),Math.floor(i/2)*(H*S+G),W*S,H*S)});
      delete C.falls[0];return o.toDataURL()};
    const a=sheet(false),bb=sheet(true);Object.assign(cur,POSES[0]);C.draw();
    const n=document.createElement('canvas');n.width=W*S;n.height=H*S;const nx=n.getContext('2d');nx.fillStyle='#ff00ff';nx.fillRect(0,0,n.width,n.height);nx.imageSmoothingEnabled=false;nx.drawImage(C.c,18,Y0,W,H,0,0,W*S,H*S);
    return [a,bb,n.toDataURL()]},POSES);
  const k=KEY.toLowerCase(),w=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
  const n=SET2?'pose2':'pose';w(`art/refs/${k}_${n}_ref.png`,out[0]);w(`art/refs/${k}_${n}_ref_bare.png`,out[1]);if(!SET2)w(`art/refs/${k}_pose_now.png`,out[2]);
  console.log('wrote art/refs/'+k+(SET2?'_pose2_ref(.png,_bare.png)':'_pose_ref(.png,_bare.png,_now.png)'));await b.close()})();

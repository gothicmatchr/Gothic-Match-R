// Export every Gemini reference for one or more enemies into art/raw/: <key>_face_ref (3 expressions), body armoured/bare,
// piece and base masks, arm pieces, and the all-in-one <key>_sheet_ref.png (+ .json layouts) that Jamil sends to Gemini.
// Usage: node tools/art/export_refs.js Oren Dask ...   (no args: every FOES key except aliases)
// NOHELM=1: faces without the helm (when Gemini painted the bare head, as for Harrow)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..','..');
(async()=>{const b=await chromium.launch();const p0=await b.newPage();await p0.goto('file://'+ROOT+'/index.html?art=v2&notitle&noprelude&classic');
  await p0.waitForTimeout(1200);let keys=process.argv.slice(2);if(!keys.length)keys=await p0.evaluate(()=>FOES.map(f=>f.key).filter(k=>!ART_ALIAS[k]));await p0.close();
  for(const key of keys){const p=await b.newPage();
    const n=await p.evaluate?0:0;await p.goto('file://'+ROOT+'/index.html?art=v2&notitle&noprelude&classic&fight='+(await (async()=>{const q=await b.newPage();await q.goto('file://'+ROOT+'/index.html?art=v2&notitle&noprelude&classic');await q.waitForTimeout(600);const i=await q.evaluate(k=>FOES.findIndex(f=>f.key===k),key);await q.close();return i+1})()));
    await p.waitForTimeout(2200);
    const r=await p.evaluate(NOHELM=>{const fig=document.querySelector('#foe .fig'),base=fig.querySelector('.basec'),arm=q=>fig.querySelector('.arm[data-p="'+q+'"]');
      const url=c=>c.toDataURL(),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return[c,x]};
      // faces: 3 expressions of the head crop, at 8x
      const X0=50,Y0=Math.max(0,Math.round((foe.headDy||0)*PS)),W=80,H=72,S=8,G=20;
      const[fc,fx]=mk((W*S+G)*3-G,H*S);fx.fillStyle='#ff00ff';fx.fillRect(0,0,fc.width,fc.height);
      ['fn','ff','fa'].forEach((k,i)=>{const[t,tx]=mk(W,H);tx.drawImage(base,-X0,-Y0);const e=fig.querySelector('.'+k);if(e)tx.drawImage(e,-X0,-Y0);if(arm(1)&&!NOHELM)tx.drawImage(arm(1),-X0,-Y0);fx.drawImage(t,i*(W*S+G),0,W*S,H*S)});
      // bodies at 6x
      const body=(armoured)=>{const[c,x]=mk(180*6,153*6);x.fillStyle='#ff00ff';x.fillRect(0,0,c.width,c.height);const[t,tx]=mk(180,153);tx.drawImage(base,0,0);const e=fig.querySelector('.fn');if(e)tx.drawImage(e,0,0);
        if(armoured){for(const q of(foe.shirtOver?[3,2,1]:[2,3,1]))if(arm(q))tx.drawImage(arm(q),0,0);if(arm(0))tx.drawImage(arm(0),0,0)}x.drawImage(t,0,0,1080,918);return url(c)};
      const[pc,px]=mk(720,153);for(const q of[0,1,2,3])if(arm(q))px.drawImage(arm(q),q*180,0);
      // arms: cropped pieces at 8x
      const parts={lU:Comp.lU,lF:Comp.lF,rU:Comp.rU,rF:Comp.rF},PAD=3,AG=10,AS=8,info={};let AW=AG,AH=0;
      for(const k in parts){const c=parts[k],d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
        for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
        if(x1<0){x0=y0=0;x1=y1=1}info[k]={x:x0-PAD,y:y0-PAD,w:x1-x0+1+2*PAD,h:y1-y0+1+2*PAD,cw:c.width,ch:c.height};AW+=info[k].w+AG;AH=Math.max(AH,info[k].h)}
      AH+=2*AG;const[ac,ax]=mk(AW*AS,AH*AS);ax.fillStyle='#ff00ff';ax.fillRect(0,0,ac.width,ac.height);
      let X=AG;for(const k of['lU','lF','rU','rF']){const c=parts[k],I=info[k];I.sx=X;I.sy=AG;ax.drawImage(c,I.x,I.y,I.w,I.h,X*AS,AG*AS,I.w*AS,I.h*AS);X+=I.w+AG}
      return{face:url(fc),faceMeta:{crop:[X0,Y0,W,H],scale:S,gap:G},arm:body(true),bare:body(false),pieces:url(pc),base:url(base),arms:url(ac),armsMeta:{scale:AS,sheet:[AW,AH],parts:info}}},!!process.env.NOHELM);
    const low=key.toLowerCase(),out=(n,d)=>fs.writeFileSync(path.join(ROOT,'art/raw',low+'_'+n),Buffer.from(d.split(',')[1],'base64'));
    out('face_ref.png',r.face);fs.writeFileSync(path.join(ROOT,'art/raw',low+'_face_ref.json'),JSON.stringify(r.faceMeta));
    out('body_armoured_ref.png',r.arm);out('body_bare_ref.png',r.bare);out('pieces_ref.png',r.pieces);out('base_ref.png',r.base);
    out('arms_ref.png',r.arms);fs.writeFileSync(path.join(ROOT,'art/raw',low+'_arms_ref.json'),JSON.stringify(r.armsMeta));
    await p.close();console.log('exported',key)}
  await b.close()})();

// Export Gemini references for the side characters: Mutt (5 poses, 51x36 each) and Andressa (Varro's archer, one bust).
// Writes art/raw/mutt_sheet_ref.png and andressa_sheet_ref.png (+ .json layouts) on magenta, at 8x.
// Usage: node tools/art/export_extras.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..','..');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+ROOT+'/index.html?art=v2&notitle&noprelude&classic');await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const S=8,G=6;
    const sheet=(cs,names)=>{const w=cs.reduce((a,c)=>a+c.width+G,G),h=Math.max(...cs.map(c=>c.height))+2*G;
      const c=document.createElement('canvas');c.width=w*S;c.height=h*S;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#ff00ff';x.fillRect(0,0,c.width,c.height);
      const lay={scale:S,size:[w,h],parts:{}};let X=G;cs.forEach((k,i)=>{x.drawImage(k,X*S,G*S,k.width*S,k.height*S);lay.parts[names[i]]=[X,G,k.width,k.height];X+=k.width+G});
      return{png:c.toDataURL(),lay}};
    const poses=['stand','run1','run2','leap','bite'];
    return{mutt:sheet(poses.map(q=>JackArt.dog(q)),poses),andressa:sheet([archerArt()],['bust'])}});
  for(const k of['mutt','andressa']){fs.writeFileSync(path.join(ROOT,'art/raw',k+'_sheet_ref.png'),Buffer.from(r[k].png.split(',')[1],'base64'));
    fs.writeFileSync(path.join(ROOT,'art/raw',k+'_sheet_ref.json'),JSON.stringify(r[k].lay));console.log(k,r[k].lay.size)}
  await b.close()})();

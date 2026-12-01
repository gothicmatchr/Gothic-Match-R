// Usage: node tools/tests/swallowed_code.js js/*.js   (needs acorn; in the cloud container it is under /opt/node-tools)
// Finds // line comments whose text parses as real code (statements swallowed by a comment), using acorn's comment list.
const acorn=require('/opt/node-tools/node_modules/acorn'),fs=require('fs');
const looksCode=t=>{t=t.trim();if(!/[;=(){}]/.test(t))return false;
  // try every split point after ; or } : does the tail parse as JS with an assignment, call or declaration?
  const cuts=[0];for(let i=0;i<t.length;i++)if(t[i]===';'||t[i]==='}'||t[i]===' ')cuts.push(i+1);
  for(const c of cuts){const tail=t.slice(c).trim();if(tail.length<6)continue;
    if(!/^(const |let |var |if\(|for\(|[A-Za-z_$][\w$.]*(=[^=]|\(|\+\+|\+=|-=))/.test(tail)||!/[;)]\s*$|;/.test(tail))continue;
    try{acorn.parse(tail,{ecmaVersion:'latest',allowReturnOutsideFunction:true});return tail}catch(e){}}
  return false};
for(const f of process.argv.slice(2)){const src=fs.readFileSync(f,'utf8'),cm=[];
  try{acorn.parse(src,{ecmaVersion:'latest',onComment:cm,allowReturnOutsideFunction:true})}catch(e){console.log(f,'PARSE ERROR',e.message);continue}
  for(const c of cm){if(c.type!=='Line')continue;const hit=looksCode(c.value);if(hit){const ln=src.slice(0,c.start).split('\n').length;console.log(f+':'+ln+'  //'+c.value.slice(0,160))}}}

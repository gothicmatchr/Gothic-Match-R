// Release build (6 Dec 2026): makes app/www, the files the Android app ships, from the repo.
//  - only index.html, css, fonts, img, audio (without the audition pages audio/try*), and ONE minified script
//  - release mode: <meta name=release> (Skip button gone), any URL query dropped before a script reads it (no test params)
//  - version: GAME_VERSION from js/config.js stamped as the build id and cache key
// Usage (repo root): node tools/release/build.js     Needs: cd app && npm install (terser lives there)
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..','..'),OUT=path.join(ROOT,'app','www');
const {minify}=require(path.join(ROOT,'app','node_modules','terser'));
const VER=(fs.readFileSync(path.join(ROOT,'js','config.js'),'utf8').match(/GAME_VERSION='([^']+)'/)||[])[1];
if(!VER)throw new Error('GAME_VERSION not found in js/config.js');
(async()=>{
  fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
  for(const d of['css','fonts','img'])fs.cpSync(path.join(ROOT,d),path.join(OUT,d),{recursive:true});
  fs.cpSync(path.join(ROOT,'audio'),path.join(OUT,'audio'),{recursive:true,filter:s=>!/[\\/]audio[\\/]try\d*([\\/]|$)/.test(s)});
  let html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  const srcs=[...html.matchAll(/<script src="(js\/[^"?]+)\?v=dev"><\/script>\n?/g)];
  if(srcs.length!==fs.readdirSync(path.join(ROOT,'js')).filter(f=>f.endsWith('.js')).length)throw new Error('index.html script tags do not match js/');
  // classic scripts share one global scope, so joined in load order they behave the same; ';' guards a file without a final one
  const code=srcs.map(m=>'/* '+m[1]+' */\n'+fs.readFileSync(path.join(ROOT,m[1]),'utf8')).join('\n;\n');
  const min=await minify(code,{ecma:2020,compress:{passes:2},mangle:true,toplevel:false,format:{comments:false}});  // globals keep their names (other scripts and HTML use them)
  fs.mkdirSync(path.join(OUT,'js'));fs.writeFileSync(path.join(OUT,'js','game.min.js'),min.code.replace(/\?v=dev/g,'?v='+VER));
  html=html.replace(srcs[0][0],'<script src="js/game.min.js?v='+VER+'"></script>\n');for(const m of srcs.slice(1))html=html.replace(m[0],'');
  html=html.replace(/\?v=dev/g,'?v='+VER).replace('name="build" content="dev"','name="build" content="'+VER+'"')
    .replace('<link rel="stylesheet"','<meta name="release" content="1">\n<script>if(location.search)history.replaceState(null,"",location.pathname+location.hash)</script>\n<link rel="stylesheet"');
  if(!html.includes('name="release"'))throw new Error('release meta not injected');
  fs.writeFileSync(path.join(OUT,'index.html'),html);
  for(const f of fs.readdirSync(path.join(OUT,'css')))if(f.endsWith('.css'))fs.writeFileSync(path.join(OUT,'css',f),fs.readFileSync(path.join(OUT,'css',f),'utf8').replace(/\?v=dev/g,'?v='+VER));
  const kb=d=>{let n=0;for(const f of fs.readdirSync(d,{withFileTypes:true}))n+=f.isDirectory()?kb(path.join(d,f.name)):fs.statSync(path.join(d,f.name)).size;return n};
  console.log('app/www built: v'+VER+', '+srcs.length+' scripts -> js/game.min.js ('+Math.round(min.code.length/1024)+' KB), total '+Math.round(kb(OUT)/1048576)+' MB')})()
  .catch(e=>{console.error(e.message);process.exit(1)});

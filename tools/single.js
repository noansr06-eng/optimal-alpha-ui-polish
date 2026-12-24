// Builds the whole app into one HTML file: styles, font, scripts and pictures inside it.
//   node tools/single.js          dist/single/index.html   everything. This is what the hosted app is
//   node tools/single.js --light  dist/light/index.html    code only: drawings instead of 3D pictures, the device's font. For AI assistants, which read a file as text
// The app's code comes first and the pictures last, so the app opens while they are still arriving.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),read=(f,e='utf8')=>fs.readFileSync(path.join(root,f),e);
const light=process.argv.includes('--light'),out=path.join(root,'dist',light?'light':'single');
const swap=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Expected once in the source: '+a);return s.replace(a,()=>b)};

// Runs in the page before the app. art.js asks it for every picture.
const pack=()=>{const url={},done={};window.PACK={
  // What to write in an <img>: the picture, or its name while it has not arrived. 
  at(n){const u=url[n];return u?`src="${u}"`:done.all&&!n.endsWith('-m')?`src="pics/${n}.webp"`:`data-pic="${n}"`},
  add(o){for(const n in o)url[n]=URL.createObjectURL(new Blob([Uint8Array.from(atob(o[n]),c=>c.charCodeAt(0))],{type:'image/webp'}));this.fill();document.currentScript?.remove()},
  // The end of the file. A picture that never came fails to load now, and the drawing takes over.
  end(){done.all=true;this.fill()},
  fill(){for(const i of document.querySelectorAll('img[data-pic]')){const t=document.createElement('template');t.innerHTML=`<img ${this.at(i.dataset.pic)}>`;const s=t.content.firstChild.getAttribute('src');if(s){i.removeAttribute('data-pic');i.src=s}}}}};

// The light copy has no pictures: every exercise uses its drawing, and there is no muscle map.
const drawn=s=>swap(swap(s,'const is3d=e=>','const is3d=e=>false&&'),"function body(level,label=''){","function body(level,label=''){\n  return''; // light copy");
const inline=(name,code)=>{if(/<\/script|<!--/i.test(code))throw Error(name+' holds text that would end its script tag');return`<script>\n// ===== ${name} =====\n${code}\n</script>`};
let html=read('index.html');
html=swap(html,'<html lang="en"><head>',`<!--
OPTIMAL as one file. Open it in a browser: it is the whole app and needs nothing else.
The code is readable: styles, then the page, then each script under its own name.
${light?`This copy holds code only, so that it can be read whole. Three things differ from the real app on purpose: exercises show line drawings
instead of 3D pictures, the muscle map is left out, and the text is in the device's font. The last line of the file says END OF OPTIMAL.
If you do not see that line, you were given only part of the file.`:'The long lines at the end are the pictures. Skip them when reading.'}
Built with tools/single.js from https://github.com/noansr06-eng/optimal-alpha-ui-polish
-->
<html lang="en"><head>`);
html=swap(html,'<link rel="preload" href="fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>\n','');
html=swap(html,'<link rel="stylesheet" href="styles.css">',`<style>\n${light?read('styles.css').replace(/@font-face\{[^}]*\}\n/,''):swap(read('styles.css'),'url(fonts/mona-sans.woff2)',`url(data:font/woff2;base64,${read('fonts/mona-sans.woff2','base64')})`)}\n</style>`);
html=swap(html,'<div id="app">','<noscript><p class="boot">This preview cannot run the app. Open the file in a browser such as Safari or Chrome.</p></noscript>\n<div id="app">');
html=html.replace(/<script src="([\w.]+)"><\/script>/g,(_,f)=>(f==='data.js'&&!light?inline('picture loader',`(${pack})();`)+'\n':'')+inline(f,light&&f==='art.js'?drawn(read(f)):read(f)));
if(/<script src=/.test(html))throw Error('A script was left out');

if(light)html=html.trimEnd()+'\n<!-- END OF OPTIMAL -->\n';
else{const all=fs.readdirSync(path.join(root,'pics')).filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5)),kind=n=>n.endsWith('-t')?0:n.startsWith('body-')?1:n.endsWith('-m')?3:2;
const names=all.sort((a,b)=>kind(a)-kind(b)),parts=[];let o={},size=0;
for(const n of names){const b=read(`pics/${n}.webp`,'base64');o[n]=b;if((size+=b.length)>4e5){parts.push(o);o={};size=0}}parts.push(o);
html=swap(html,'</body></html>',parts.map(p=>`<script>PACK.add(${JSON.stringify(p)})</script>`).join('\n')+'\n<script>PACK.end()</script>\n</body></html>')}
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'index.html'),html);
console.log(`${path.relative(root,out)}/index.html: ${(Buffer.byteLength(html)/1e6).toFixed(2)} MB`);

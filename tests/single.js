// The one-file builds, used the way a download is: opened from disk with nothing beside them, and over a slow connection.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'pass ':'FAIL ')+n+(c?'':' '+x))};
const names=exports.names=['full','light','slow'],root=path.join(__dirname,'..');
const file=k=>path.join(root,'dist',k==='light'?'light':'single','index.html');
const phone={viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1};
async function disk(k){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'optimal-')),f=path.join(dir,'OPTIMAL.html');fs.copyFileSync(file(k),f); // alone in an empty folder
  const b=await chromium.launch(),ctx=await b.newContext(phone),p=await ctx.newPage(),errs=[],out=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('request',r=>/^(https?|file):/.test(r.url())&&out.push(r.url()));
  await p.goto('file://'+f);await p.waitForSelector('.up .btn');
  T('it needs no other file and no connection',out.length===1,out.slice(1,4).join());
  if(k==='light'){const s=fs.readFileSync(f,'utf8');T('it holds code only, and ends with its mark',s.length<3e5&&!/base64/.test(s)&&s.endsWith('<!-- END OF OPTIMAL -->\n'),String(s.length))}
  else T('own font is used',await p.evaluate(async()=>{await document.fonts.ready;return document.fonts.check('16px "Mona Sans"')&&[...document.fonts].some(f=>f.status==='loaded')}));
  for(const t of['library','workout','progress','coach','home']){const q=p.locator(`#nav [data-v=${t}]`);T('tab '+t,await q.count()===1);await q.click();await p.waitForTimeout(150);T(t+' has content',(await p.textContent('#view')).trim().length>60)}
  await p.click('#nav [data-v=library]');await p.waitForTimeout(200);
  if(k==='light')T('every exercise has its drawing',await p.locator('.exc svg.art').count()===await p.evaluate(()=>LIBRARY.length));
  else T('every list picture shows',await p.evaluate(async()=>{const l=[...document.querySelectorAll('.exc img')];await Promise.all(l.map(i=>i.decode().catch(()=>{})));return l.length>30&&l.every(i=>i.naturalWidth>0)}));
  await p.fill('#q','lat pull');await p.click('[data-a=exd]');await p.waitForTimeout(700);
  const shown=()=>p.evaluate(()=>{const o=document.querySelector('.demo .on');return{tag:o?.tagName,f:o?.dataset.f,w:o?.naturalWidth||o?.width}}),a=await shown();
  if(k==='light'){const d=()=>p.innerHTML('.demo .art'),seen=new Set;for(const t0=Date.now();seen.size<5&&Date.now()-t0<5000;){seen.add(await d());await p.waitForTimeout(60)}T('the exercise drawing moves',seen.size>=5,String(seen.size))}
  else{const seen=new Set;// a rep takes 3.4 s and pauses at both ends, so watch up to a whole one
    for(const t0=Date.now();seen.size<5&&Date.now()-t0<5000;){seen.add((await shown()).f);await p.waitForTimeout(60)}T('the exercise page moves',a.tag==='CANVAS'&&seen.size>=5,JSON.stringify([a,...seen]))}
  if(k!=='light')T('the muscle map shows',await p.evaluate(()=>{const l=[...document.querySelectorAll('.body3 img')];return l.length>=2&&l.every(i=>i.naturalWidth>0)}));
  await p.click('.shead [data-a=back]');await p.click('#nav [data-v=home]');await p.click('[data-a=startNext]');await p.click('.focus [data-a=tick]');
  const id=await p.evaluate(()=>active().id);await p.reload();await p.waitForFunction(()=>typeof active==='function'&&document.querySelector('#view .top,#view h1,#view .focus'));
  T('a logged set is still there after closing and opening',await p.evaluate(i=>active()?.id===i&&active().items.some(x=>x.sets.some(s=>s.ok||s.done)),id));
  T('no errors',!errs.length,errs.join(' | '));
  const js=await b.newContext({...phone,javaScriptEnabled:false}),q=await js.newPage();await q.goto('file://'+f);T('a preview that runs no code says what to do',/Open the file in a browser/.test(await q.innerText('body')));
  await b.close();fs.rmSync(dir,{recursive:true});
}
async function slow(){ // the pictures at the end of the file are held back
  const all=fs.readFileSync(file('full')),cut=all.indexOf('<script>PACK.add(');let go;const held=new Promise(r=>go=r);
  const srv=http.createServer(async(q,r)=>{if(q.url!=='/'){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html'});r.write(all.subarray(0,cut));await held;r.end(all.subarray(cut))}).listen(0);
  const b=await chromium.launch(),p=await(await b.newContext(phone)).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:'+srv.address().port+'/',{waitUntil:'commit'});await p.waitForSelector('.up .btn',{timeout:8000});
  T('the code comes before the pictures and is small',cut<6e5,String(cut));
  await p.click('#nav [data-v=library]');T('the app can be used before the pictures arrive',await p.locator('.exc').count()>30&&await p.locator('.exc img[data-pic]').count()>30);
  go();await p.waitForFunction(()=>!document.querySelector('.exc img[data-pic]'),null,{timeout:15000});
  T('they appear in the open list by themselves',await p.evaluate(async()=>{const l=[...document.querySelectorAll('.exc img')];await Promise.all(l.map(i=>i.decode().catch(()=>{})));return l.length>30&&l.every(i=>i.naturalWidth>0)}));
  T('no errors',!errs.length,errs.join(' | '));await b.close();srv.close();
}
if(require.main===module)(async()=>{const k=process.argv[2];try{await(k==='slow'?slow():disk(k))}catch(e){T('ran to the end',false,e.stack)}console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0)})();

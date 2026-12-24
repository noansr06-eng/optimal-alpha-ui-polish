const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
// What is tested: the source, or with APP=dist/single the one-file build.
exports.dir=path.resolve(__dirname,'..',process.env.APP||'.');
// Fake host: private db kept in memory across reloads, and a scripted "sample" that records what it was sent.
// peer: another launch's state. Both then use the same account, and each write reaches the other device live.
// state.slow delays each write, state.refuse(id) rejects single records, __snapErr() in the page ends the listener.
// state.dbDown (or down at launch) cuts one device off from the account; state.up() reconnects it.
exports.launch=async(dir,{docs={},reply='ok',vw=390,vh=844,noClaude=false,dsf=1,peer=null,down=false}={})=>{
  const srv=http.createServer((q,r)=>{const f=path.join(dir,q.url==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
    r.writeHead(200,{'content-type':{'.html':'text/html','.css':'text/css','.js':'text/javascript'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
  const P=process.env.HTTPS_PROXY;const b=await chromium.launch(P?{proxy:{server:P,bypass:'localhost,127.0.0.1'}}:{});
  const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,isMobile:true,deviceScaleFactor:dsf,ignoreHTTPSErrors:true});
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/404|ERR_/.test(m.text())&&errs.push(m.text()));
  const db=peer?peer.db:JSON.parse(JSON.stringify(docs)),hub=peer?peer.hub:[],state={reply,asked:[],db,errs,hub,dbDown:down};
  state.push=()=>state.dbDown?null:p.evaluate(a=>window.__snap?.(a),db).catch(()=>{});state.up=()=>{state.dbDown=false;return state.push()};hub.push(state);
  await ctx.exposeFunction('__set',async(id,v)=>{if(state.slow)await new Promise(r=>setTimeout(r,state.slow));if(state.dbDown||state.refuse?.(id))throw Error('down');db[id]=v;for(const x of hub)x.push()});await ctx.exposeFunction('__all',()=>state.dbDown?null:db);
  await ctx.exposeFunction('__ask',m=>{state.asked.push(m);return typeof state.reply==='function'?state.reply():state.reply});
  if(!noClaude)await ctx.addInitScript(()=>{window.claude={use:async n=>{
    if(n==='user')return{id:async()=>'me'};
    if(n==='db')return{collection:()=>({doc:id=>({set:v=>__set(id,v)}),onSnapshot:async(cb,err)=>{window.__subs=(window.__subs||0)+1;window.__snapErr=err;window.__snap=a=>cb({metadata:{fromCache:false},docs:Object.entries(a).map(([id,d])=>({id,data:()=>d}))});const a=await __all();if(a)__snap(a)}})};
    if(n==='sample')return async(m,o)=>{const r=await __ask(m);if(r.error)throw{code:r.error};const t=r;for(let i=1;i<=6;i++){if(o.signal?.aborted)throw{code:'cancelled',text:t.slice(0,t.length*i/6)};o.onText({text:t.slice(0,Math.ceil(t.length*i/6))});await new Promise(r=>setTimeout(r,60))}return{text:t}}}}});
  const url='http://localhost:'+srv.address().port+'/';await p.goto(url);await p.waitForSelector('#nav button',{state:'attached'});await p.waitForTimeout(250);
  return{p,ctx,state,url,close:async()=>{hub.splice(hub.indexOf(state),1);await b.close();srv.close()}}};
exports.real=()=>{const u=Date.now()-1e6;const plan={name:'Lower body, glute focus',items:[['hip-thrust','Barbell hip thrust','Glutes','Barbell',3,6,10,150,2,'Hardest glute loading at the top, and stable to push close to failure.'],['rdl','Romanian deadlift','Hamstrings','Barbell',3,8,10,150,2,'Loads glutes and hamstrings in the stretch; you did 155x10 last time.'],['hack','Hack squat','Quads','Machine',3,8,12,120,2,'Go deep with feet slightly higher and wider to bring the glutes in.'],['abduction','Machine hip abduction','Glutes','Machine',2,12,20,75,1,'Adds upper glute work with little fatigue.'],['seated-curl','Seated leg curl','Hamstrings','Machine',2,10,12,90,1,'Keeps hamstrings trained without taxing your lower back.']].map(([ex,name,muscle,equip,sets,lo,hi,rest,rir,why])=>({ex,name,muscle,equip,sets,lo,hi,rest,rir,why}))};
  return{active:{u,v:{id:'w-old',items:[],name:'Workout',rot:null,start:u,unit:'lb'}},rotation:{u,v:{next:{},split:'ul'}},chat:{u,v:[{me:true,text:'Create a lower-body workout that emphasizes glutes'},{me:false,text:"I'm reading sample data. Your rotation has Upper A next, so this is an extra glute-focused lower session.",plan}]}}};
exports.MD=`## Your next session

Your **incline press** is *moving well*. Use \`2 RIR\` as the cap.

1. Add a rep on set two
2. Keep rest at 2:30

| Exercise | Sets | Reps |
|---|---|---|
| Incline press | 3 | 6-10 |
| Cable fly | 2 | 10-15 |

---
> Stop if a shoulder hurts.

See [this guide](https://x.com).`;

// Goes to a tab the way a person does: during a workout the tabs are hidden, so the arrow at the top is tapped first.
exports.tab=async(p,v)=>{if(!await p.locator('#nav').isVisible()){if(v==='workout')return;await p.click('[data-a=hide]')}await p.click(`#nav [data-v=${v}]`)};

// A sheet that is still sliding in measures 43.99997px instead of 44. Sizes are read once every movement that ends has ended.
exports.still=p=>p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getComputedTiming().endTime<Infinity).map(a=>a.finished.catch(()=>{}))).then(()=>{}));

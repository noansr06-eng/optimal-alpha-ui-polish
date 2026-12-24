// Screens and interaction. State lives in Store; this file draws it and handles taps.
const $=s=>document.querySelector(s),view=$('#view'),sheetEl=$('#sheet'),restEl=$('#rest');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const I=(d,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ico={
 home:I('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),lift:I('<path d="M2.500 12h19M6.500 6v12M17.500 6v12M10 9v6M14 9v6"/>'),lib:I('<path d="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v5H4zM14 15h6v5h-6z"/>'),chart:I('<path d="M4 20h16M7 16v-4M12 16V5M17 16V9"/>'),cd:I('<path d="M6 9l6 6 6-6"/>',18),cu:I('<path d="M6 15l6-6 6 6"/>',18),coach:I('<path d="M4 5h16v11H11l-5 4v-4H4z"/>'),
 idea:I('<path d="M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0v0H8.500z"/>',18),
 gear:I('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>'),
 back:I('<path d="M15 5l-7 7 7 7"/>'),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),ck:I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),plus:I('<path d="M12 5v14M5 12h14"/>'),
 next:I('<path d="M9 5l7 7-7 7"/>',18),up:I('<path d="M12 19V5M6 11l6-6 6 6"/>',18),down:I('<path d="M12 5v14M6 13l6 6 6-6"/>',18),
 star:I('<path d="M12 4l2.500 5.200 5.700.7-4.200 3.900 1.100 5.700-5.100-2.800-5.100 2.800L8 13.800 3.800 9.900l5.700-.7z"/>'),
 starOn:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.900 6 6.600.8-4.900 4.500 1.300 6.600L12 17.700 6.100 20.900l1.300-6.600L2.500 9.800 9.100 9z"/></svg>',
 more:I('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'),swap:I('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',18),
 pause:I('<path d="M8 5v14M16 5v14"/>'),play:I('<path d="M7 4l12 8-12 8z"/>'),reset:I('<path d="M4 12a8 8 0 1 0 3-6.200L4 8M4 3v5h5"/>'),send:I('<path d="M12 20V5M5 12l7-7 7 7"/>'),stop:I('<path d="M7 7h10v10H7z"/>')};

// x and s: the exercise and set opened by hand (null = follow the workout, x -1 = all closed)
let ui={tab:'home',stack:[],x:null,s:null,opts:false,draft:'',lib:{type:'library',q:'',m:null,e:''},metric:'sets'};
let just=null; // the set ticked off a moment ago, for its small confirmation
let busy=null,cache=null; // busy: a coach reply being written

/* ---------- state helpers ---------- */
const profile=()=>Store.get('profile',{unit:'lb',sound:true});
const unit=()=>profile().unit||'lb';
const splits=()=>Store.get('splits',SPLITS);
const rotation=()=>Store.get('rotation',{split:'ppl',next:{}});
const curSplit=()=>splits().find(s=>s.id===rotation().split)||splits()[0];
const nextDay=(s=curSplit())=>s.days.find(d=>d.id===rotation().next[s.id])||s.days[0];
const active=()=>Store.get('active',null);
const favs=()=>Store.get('favs',[]);
const saved=()=>Store.get('saved',[]);
const chat=()=>Store.get('chat',[]);
// Check-ins by day, the last 60 kept. A day can also be {skip:true}.
const checkins=()=>Store.get('readiness',{days:{}}).days||{};
const today=()=>checkins()[dayKey(Date.now())]||null;
function checkin(patch){const k=dayKey(Date.now()),days={...checkins(),[k]:patch&&{...today(),skip:false,...patch}};if(!patch)delete days[k];put('readiness',{days:Object.fromEntries(Object.entries(days).sort().slice(-60))})}
function lib(archived){const own=Store.get('exercises',[]),m=new Map(LIBRARY.map(e=>[e.id,e]));own.forEach(e=>m.set(e.id,e));return[...m.values()].filter(e=>archived||!e.off).sort((a,b)=>a.name.localeCompare(b.name))}
const EX=id=>lib(true).find(e=>e.id===id)||{id,name:'Removed exercise',muscle:'',second:[],equip:'',cat:'',rest:120};
const tile=(e,c='',over='')=>`<span class="tile ${c}">${Art.thumb(e)}${over}</span>`;
const picOf=i=>i.ex?EX(i.ex):i;
const isBW=id=>EX(id).equip==='Bodyweight';
const varOf=d=>d.vars.find(v=>v.id===rotation().vars?.[d.id])||d.vars[0];
const setVar=(day,v)=>put('rotation',{...rotation(),vars:{...rotation().vars,[day]:v}});
const rootOf=w=>w.root||w.id; // copies of one workout, made by continuing it on another device, share a root
const realWorkouts=()=>Object.keys(Store.docs).filter(k=>k.startsWith('w-')&&Store.docs[k].v).map(k=>Store.docs[k].v);
function all(){ // every workout in the display unit, sample ones included until cleared
  if(cache)return cache;
  const real=realWorkouts(),u=unit();
  const demo=profile().demo===false?[]:demoWorkouts(Math.min(Date.now(),...real.map(w=>w.start),active()?.start||Infinity));
  return cache=[...real,...demo].map(w=>w.unit===u?w:{...w,unit:u,items:w.items.map(i=>({...i,sets:i.sets.map(s=>({...s,w:cv(s.w,w.unit,u),...(s.alt?{alt:s.alt.map(q=>({...q,w:cv(q.w,w.unit,u)}))}:{})}))}))}).sort((a,b)=>b.start-a.start);
}
// Workouts open on other devices. They are shown, never written to.
function elsewhere(){
  const ids=new Set([active()?.id]);
  return Object.keys(Store.docs).filter(k=>k.startsWith('active-')).sort().map(k=>({k,v:Store.docs[k].v})).filter(({v})=>{
    if(!v?.items?.length||v.edit||movedTo(v)||Store.docs[v.id]||ids.has(v.id))return false;ids.add(v.id);return true}).sort((a,b)=>b.v.start-a.v.start);
}
const movedTo=a=>a&&!a.edit?Store.get('moved-'+a.id,null):null;
// Everything entered in a workout, to tell whether two copies differ. Timers and notes do not count.
const entered=a=>JSON.stringify(a.items.map(i=>[i.ex,i.sets.map(s=>[s.t,s.w,s.r,s.rir??null,!!s.fail,!!s.done])]));
// Continued on another device and nothing newer here: let go of this copy. Otherwise the Workout tab asks.
function settle(){
  let a=active();if(a?.items.some(i=>!i.k||i.sets.some(s=>!s.k))){put('active',withKeys(a));a=active()}
  const m=movedTo(a);if(!m||m.has!==entered(a))return;
  put('active',null);follow();closeAll();if(!dlg.hidden)closeDlg();toast(`${a.name} is now open on your other device`);
}
// Finished copies of one workout become a single one in history. Nothing is dropped: see combineWorkouts.
// Every device does this the same way, so it does not matter which one gets there first.
function reconcile(){
  const by=new Map();for(const w of realWorkouts())by.set(rootOf(w),[...(by.get(rootOf(w))||[]),w]);
  let msg='';const a=active();
  for(const l of by.values()){
    if(l.length<2||(a?.edit&&l.some(w=>w.id===a.id)))continue; // being edited here: wait until it is saved
    l.sort((x,y)=>x.id<y.id?-1:1);const w={...l.reduce(combineWorkouts),joined:1};put(w.id,w);
    for(const x of l.slice(1)){put(x.id,null);for(const s of ui.stack)if(s.type==='detail'&&s.id===x.id)s.id=w.id}
    const n=nAlt(w);msg=`${w.name} was finished on two devices. It is now one workout${n?` with ${plural(n,'set')} to check`:''}.`;
  }
  return msg;
}
const nAlt=w=>w.items.reduce((a,i)=>a+i.sets.filter(s=>s.alt).length,0);
const nDone=a=>a.items.reduce((k,i)=>k+i.sets.filter(s=>s.done).length,0); // ticked off, also when a number needs fixing
const nLogged=a=>build(a).items.reduce((k,i)=>k+i.sets.length,0);
const elseCard=()=>elsewhere().map(({k,v})=>`<div class="else"><div><b>${esc(v.name)} is open on another device</b><span class="mute">${plural(nLogged(v),'logged set')}, started ${lago(v.start)}. It stays safe there.</span></div><button class="btn alt" data-a="take" data-v="${esc(k)}">Continue here</button></div>`).join('');
function put(id,v){Store.put(id,v);cache=null;saveNote()}
// Tells the lifter whether the workout is really being kept.
const SYNC={
  synced:['Synced','Everything is in your Claude account.'],
  syncing:['Syncing…','Saved on this device. Copying it to your Claude account now.'],
  local:['Saved on device','Your training is saved on this device only. Open OPTIMAL inside Claude, signed in, to keep a copy in your account.'],
  offline:['Waiting to sync','Saved on this device. It copies to your Claude account by itself once you are back online.'],
  failed:['Sync failed','Saved on this device, but your Claude account could not be reached. It tries again by itself.'],
  unsaved:['Not saving','This device is not keeping data and your account doesn’t have the latest changes. Keep this page open until it says Synced.']};
const syncIn=()=>`<i></i>${SYNC[Store.phase()][0]}`;
const syncPill=(id='')=>`<button ${id?`id="${id}"`:''} class="sync ${Store.phase()}" data-a="sync" data-sync aria-label="Saving: ${SYNC[Store.phase()][0]}">${syncIn()}</button>`;
function saveNote(){const p=Store.phase();for(const e of document.querySelectorAll('[data-sync]')){e.className='sync '+p;e.innerHTML=syncIn();e.setAttribute('aria-label','Saving: '+SYNC[p][0])}}
const p2=n=>String(n).padStart(2,'0');
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return s>=3600?`${Math.floor(s/3600)}:${p2(Math.floor(s%3600/60))}:${p2(s%60)}`:`${Math.floor(s/60)}:${p2(s%60)}`};
const mins=s=>s>=3600?`${Math.floor(s/3600)} h ${Math.round(s%3600/60)} min`:`${Math.max(1,Math.round(s/60))} min`;
const ago=t=>{const a=new Date(t),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);const d=Math.round((b-a)/DAY);return d<=0?'Today':d===1?'Yesterday':d<7?`${d} days ago`:a.toLocaleDateString(undefined,{month:'short',day:'numeric',year:a.getFullYear()===b.getFullYear()?undefined:'numeric'})};
const lago=t=>ago(t).replace(/^(T|Y)/,c=>c.toLowerCase());
const wt=(w,ex)=>isBW(ex)?(w?'+'+w:'BW'):w;
const setTxt=(s,ex)=>`${wt(s.w,ex)} × ${s.r}`;
const tagTxt=s=>[s.t==='drop'?'drop set':s.t==='rp'?'rest-pause':s.t==='warm'?'warm-up':'',s.fail?'to failure':s.rir!=null?`${s.rir===4?'4+':s.rir} RIR`:''].filter(Boolean).join(', ');
const nSets=w=>w.items.reduce((a,i)=>a+i.sets.filter(isWork).length,0),vol=w=>w.items.reduce((a,i)=>a+volume(i.sets),0);
const big=n=>n>=10000?r1(n/1000)+'k':Math.round(n).toLocaleString();
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const setsIn=l=>l.reduce((a,i)=>a+i.sets,0);
const about=l=>planMinutes(l)+' min';
const dose=i=>`${i.sets} × ${i.lo===i.hi?i.lo:i.lo+'–'+i.hi}`;

let toastT;function toast(msg,undo){const t=$('#toast');t.textContent='';t.append(msg);if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{undo();t.className=''};t.append(b)}t.className='on';clearTimeout(toastT);toastT=setTimeout(()=>t.className='',undo?6000:2800)}

/* ---------- drawing ---------- */
const TABS=[['home','Today',ico.home],['library','Exercises',ico.lib],['workout','Workout',ico.lift],['progress','Progress',ico.chart],['coach','Coach',ico.coach]];
function render(){
  settle();keepPlace();
  const y=view.scrollTop,same=view.dataset.tab===ui.tab;
  const a=active(),nav=$('#nav'),mini=$('#mini');
  // An open workout fills the screen. Everywhere else it is one tap away, in the bar above the tabs.
  app.dataset.tab=ui.tab;app.classList.toggle('training',!!a&&ui.tab==='workout');app.classList.toggle('live',!!a&&ui.tab!=='workout');
  nav.innerHTML=TABS.map(([id,l,i])=>`<button data-a="tab" data-v="${id}" ${ui.tab===id?'aria-current="page"':''}>${i}<span>${l}</span></button>`).join('');
  mini.classList.toggle('new',mini.hidden&&!!a&&booted);mini.hidden=!a;mini.innerHTML=a?miniIn(a):'';
  view.innerHTML=({home,library:libTab,workout,progress,coach}[ui.tab]||home)();
  view.classList.toggle('turn',!same);view.dataset.tab=ui.tab;view.scrollTop=same?y:0;
  if(ui.tab==='coach'){const l=$('#log');if(l&&chat().length)l.scrollTop=l.scrollHeight;grow($('#ask'))}
  drawAsk();drawRest();sheet();
}
// Workout time on the tab bar: 24:10, then 1:24 h.
const navT=a=>{const s=Math.max(0,(Date.now()-a.start)/1000);return s>6*3600?'Open':s<3600?fmtT(s):Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+' h'};
const app=$('#app');
const setCount=a=>{const W=a.items.flatMap(i=>i.sets.filter(isWork));return W.length?`${W.filter(s=>s.done).length} of ${plural(W.length,'set')}`:'No exercises yet'};
const miniTxt=a=>a.edit?'Editing '+lago(a.start):a.timer?`Rest ${fmtT(left(a.timer))}`:setCount(a);
const miniIn=a=>`<span class="chev">${ico.cu}</span><span class="grow"><b>${esc(a.name)}</b><span class="mute num" id="ministat">${miniTxt(a)}</span></span>${a.edit?'':`<time id="nclock" aria-label="Workout time">${navT(a)}</time>`}`;
let sheetKey='';
function sheet(){
  const s=ui.stack.at(-1);$('#app').inert=!!s;
  if(!s){sheetEl.hidden=true;sheetEl.innerHTML='';sheetKey='';return}
  const key=ui.stack.length+s.type,same=key===sheetKey,y=same?$('.sbody')?.scrollTop:0;
  const o=SHEETS[s.type](s);
  sheetEl.innerHTML=`<header class="shead"><button class="ic" data-a="back" aria-label="Back">${ui.stack.length>1?ico.back:ico.x}</button><h2>${esc(o.title)}</h2>${o.act||''}</header><div class="sbody">${o.body}</div>${o.foot?`<footer class="sfoot">${o.foot}</footer>`:''}`;
  sheetEl.hidden=false;sheetEl.setAttribute('aria-label',o.title);
  if(!same){sheetEl.classList.remove('in');void sheetEl.offsetWidth;sheetEl.classList.add('in');sheetEl.querySelector('.ic').focus({preventScroll:true})}
  sheetKey=key;$('.sbody').scrollTop=y||0;if(s.type==='exercise')playDemo(s.id);
}
// The moving figure on the exercise page. It stops by itself when the page closes, and waits for a tap if motion is reduced.
const calm=matchMedia('(prefers-reduced-motion:reduce)');let demoOn=null,demoRun=0,demoAt=0;
function playDemo(id){
  const run=++demoRun,e=EX(id);if(!(demoOn??!calm.matches)||!Art.has(e))return;let last='';const t0=performance.now()-demoAt;
  const draw=t=>{if(run!==demoRun)return;const g=$('.demo .art');if(!g||cur()?.id!==id)return;demoAt=t-t0;const f=Art.step(e,demoAt);if(f!==last&&Art.show(g,e,f))last=f;requestAnimationFrame(draw)};requestAnimationFrame(draw);
}
const open=s=>{ui.stack.push(s);sheet()};
const pop=()=>{ui.stack.pop();render()};
function back(){ // leaving an edited workout never drops the edits silently
  const s=ui.stack.at(-1);if(s?.type!=='plan'||!s.dirty)return pop();
  if(s.src.ai){const at=chat().findIndex(m=>m.plan&&JSON.stringify(m.plan)===s.src.ai);if(at>=0){const c=clone(chat());c[at].plan={name:s.name.trim()||'Workout',items:s.items};put('chat',c);pop();return toast('Your changes are kept in the chat')}}
  dialog('Save your changes?',`You edited ${s.name||'this workout'}.`,[[s.src.day||s.src.saved?'Save changes':'Save for later',()=>{A.planSave();pop()},'main'],['Discard changes',pop,'danger'],['Keep editing',()=>{}]]);
}
const dlg=$('#dlg');let dlgActs=[],dlgFrom=null;
function dialog(title,text,acts){
  $('#toast').className='';dlgActs=acts;dlgFrom=document.activeElement;
  dlg.innerHTML=`<div class="dbox"><h2 id="dlgt">${esc(title)}</h2>${text?`<p class="mute">${esc(text)}</p>`:''}${acts.map(([l,,k],i)=>`<button class="btn ${k==='main'?'':'alt'} ${k==='danger'?'danger':''}" data-a="dlg" data-v="${i}">${esc(l)}</button>`).join('')}</div>`;
  dlg.hidden=false;$('#app').inert=sheetEl.inert=true;dlg.querySelector('button').focus({preventScroll:true});
}
function closeDlg(){dlg.hidden=true;dlg.innerHTML='';sheetEl.inert=false;$('#app').inert=!!ui.stack.length;if(dlgFrom?.isConnected)dlgFrom.focus({preventScroll:true})}
const closeAll=()=>{ui.stack=[]};

const lastDone=d=>all().find(w=>w.rot?w.rot.day===d.id:w.name===d.name);
function track(s,d){
  const n=s.days.length,at=s.days.indexOf(d);
  return`<div class="bar" role="group" aria-label="Your rotation" style="--n:${n}">${s.days.map((x,i)=>{const next=x===d,l=lastDone(x),sub=next?'Up next':n>1&&i===(at+1)%n?'Then':l?ago(l.start):'Not yet';
    return`<button class="day ${next?'next':''}" data-a="day" data-v="${esc(x.id)}"><b>${esc(x.name)}</b><span class="sub">${sub}</span></button>`}).join('')}</div>`;
}
// This week beside the one before, in words.
const compare=(sets,was,v,vw)=>!was?'':(sets===was?'Same number of sets as the week before':`${plural(Math.abs(sets-was),'set')} ${sets>was?'more':'fewer'} than the week before`)+(!vw?'':Math.abs(v-vw)/vw<.01?', at about the same volume':`, with ${Math.round(Math.abs(v-vw)/vw*100)}% ${v>vw?'more':'less'} volume`)+'.';
function week(ws){
  const now=Date.now(),in7=(w,k)=>now-w.start<7*DAY*(k+1)&&now-w.start>=7*DAY*k,cur=ws.filter(w=>in7(w,0)),old=ws.filter(w=>in7(w,1));
  const sum=(l,f)=>l.reduce((a,w)=>a+f(w),0),sets=sum(cur,nSets),was=sum(old,nSets),v=sum(cur,vol),vw=sum(old,vol);
  const more=compare(sets,was,v,vw);
  const days=Array.from({length:7},(_,i)=>{const t=new Date();t.setDate(t.getDate()-6+i);return t});
  return`<section class="sec"><h2>Last 7 days</h2><div class="card week"><div class="days">${days.map((t,i)=>{const on=cur.find(w=>new Date(w.start).toDateString()===t.toDateString());return`<div class="${on?'on':''} ${i===6?'today':''}"><i>${on?ico.ck:''}</i><span aria-label="${t.toLocaleDateString(undefined,{weekday:'long'})}${on?', trained':''}">${t.toLocaleDateString(undefined,{weekday:'narrow'})}</span></div>`}).join('')}</div>
  <dl class="nums"><div><dt>${cur.length===1?'Workout':'Workouts'}</dt><dd class="num">${cur.length}</dd></div><div><dt>Working sets</dt><dd class="num">${sets}</dd></div><div><dt>Volume, ${unit()}</dt><dd class="num">${big(v)}</dd></div></dl>
  ${more?`<p class="mute">${more}</p>`:''}</div></section>`;
}
function home(){
  const p=profile(),s=curSplit(),d=nextDay(),v=varOf(d),ws=all(),a=active()?.items.length?active():null,h=new Date().getHours(),its=v.items,cutAt=its.length>6?5:its.length,shown=ui.full?its:its.slice(0,cutAt);
  const hi=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(p.name?', '+esc(p.name):'');
  const lead=its[0]&&EX(its[0].ex);
  return`<header class="top"><div class="logo">OPTIMAL</div><span class="grow"></span>${syncPill()}<button class="ic" data-a="settings" aria-label="Profile and settings">${ico.gear}</button></header>
  <section class="hero"><div><h1>Today</h1><p class="mute">${hi}</p></div><button class="link" data-a="splits">${esc(s.name)} ${ico.next}</button></section>
  <section class="up">${lead?`<div class="fig">${Art.hero(lead)}</div>`:''}<div class="upin"><div class="uptop"><div class="grow"><h2>${esc(d.name)}</h2><p class="mute">${its.length?`${plural(its.length,'exercise')}, ${plural(setsIn(its),'set')}, about ${about(its)}`:'No exercises yet. Tap Edit to add some.'}</p></div><button class="link" data-a="day" data-v="${esc(d.id)}" aria-label="Edit ${esc(d.name)}">Edit</button></div>
  ${d.vars.length>1?`<div class="chips" role="group" aria-label="Workout variation">${d.vars.map(x=>`<button class="chip" data-a="var" data-d="${esc(d.id)}" data-v="${esc(x.id)}" aria-pressed="${x.id===v.id}">${esc(x.name)}</button>`).join('')}</div>`:''}
  ${a?`<button class="btn" data-a="tab" data-v="workout">Continue ${esc(a.name)}</button>`:`<button class="btn" data-a="startNext" ${its.length?'':'disabled'}>Start ${esc(d.name)}</button>`}</div></section>
  ${!a&&elsewhere().length?`<section class="sec gap8">${elseCard()}</section>`:''}
  ${track(s,d)}
  ${readyCard()}
  ${its.length?`<section class="sec"><h2>${esc(d.name)} exercises</h2><ul class="exl">${shown.map(i=>`<li><button data-a="exd" data-v="${esc(i.ex)}">${tile(EX(i.ex))}<span class="grow"><b>${esc(EX(i.ex).name)}</b><span class="mute">${esc(EX(i.ex).muscle)}</span></span><span class="num">${dose(i)}</span></button></li>`).join('')}</ul>
  ${its.length>cutAt||ui.full&&its.length>6?`<button class="link" data-a="full">${ui.full?'Show less':`Show ${its.length-cutAt} more`}</button>`:''}</section>`:''}
  ${week(ws)}
  ${ws.some(w=>w.demo)?`<div class="sec" style="padding-top:12px"><div class="note">This includes sample history so you can explore. <button class="link" data-a="clearDemo">Clear it and start fresh</button></div></div>`:''}
  <section class="sec last"><div class="row sp"><h2>Recent workouts</h2>${ws.length?'<button class="link" data-a="tab" data-v="progress">See progress</button>':''}</div>${ws.length?`<div class="list">${ws.slice(0,3).map(wrow).join('')}</div>`:'<p class="mute">Your finished workouts appear here.</p>'}</section>`;
}
function wrow(w){const n=workoutPRs(all(),w,isBW).length;return`<button class="li" data-a="wo" data-v="${esc(w.id)}"><span class="grow"><b>${esc(w.name)}${w.demo?' <span class="tag">Sample</span>':''}</b><span class="mute">${ago(w.start)}, ${plural(nSets(w),'set')}, ${mins(w.dur)}</span></span>${nAlt(w)?`<span class="pr chk">Check ${plural(nAlt(w),'set')}</span>`:n?`<span class="pr">${plural(n,'PR')}</span>`:''}${ico.next}</button>`}

/* readiness: one short optional check-in a day */
const muscleOf=id=>{const e=EX(id);return{muscle:e.muscle,second:e.second}};
const changesToday=()=>suggestChanges(varOf(nextDay()).items,today(),muscleOf);
function readyCard(){
  const r=today(),R=readiness(r);
  if(r?.skip&&!R)return'';
  if(!R)return`<section class="sec"><div class="card ready"><div><b>How recovered are you today?</b><span class="mute">Optional, takes a few taps. The coach uses it.</span></div><div class="row"><button class="btn alt" data-a="skipReady">Skip today</button><button class="btn alt lead" data-a="checkin">Check in</button></div></div></section>`;
  const n=active()?.items.length||r.kept?0:changesToday().length;
  return`<section class="sec"><div class="card ready"><div class="row sp"><div class="grow"><b>${READY_TEXT[R.level][0]}</b><span class="mute">${r.kept?'You’re keeping the planned workout.':READY_TEXT[R.level][1]}</span></div>${meter(R.level)}</div><div class="row">${n?`<button class="btn alt lead" data-a="adjust">${plural(n,'suggestion')}</button>`:''}<button class="${n?'btn alt':'link'}" data-a="checkin">Change check-in</button></div></div></section>`;
}
const meter=l=>{const n={low:1,some:2,good:3}[l];return`<span class="meter" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`};

/* plan checks */
const issues=items=>reviewPlan(items.map(i=>i.ex?{...i,name:EX(i.ex).name,muscle:EX(i.ex).muscle}:i),{limits:planLimits(profile()),log:all(),ready:today(),muscle:id=>EX(id).muscle});
const issueBox=(l,act='')=>l.length?`<div class="check"><b>${l.length===1?'One thing':'Some things'} to check</b><ul>${l.map(x=>`<li><b>${esc(x.title)}.</b> ${esc(x.why)}</li>`).join('')}</ul><p class="mute">Nothing was changed. You decide.</p>${act}</div>`:'';

/* workout tab */
function hist(ex,a=active()){return sessions(all(),ex,a?{before:a.start,not:a.id}:{})}
// Last time for this block: the 2nd bench block looks at earlier 2nd bench blocks. If there are none, the closest
// earlier block is used and n differs from block, so the screen can say so.
function blockHist(it,a=active()){
  const same=a.items.filter(q=>q.ex===it.ex),block=it.n??Math.max(0,same.findIndex(q=>q===it||(it.k&&q.k===it.k)));
  for(let n=block;n>=0;n--){const h=sessions(all(),it.ex,{before:a.start,not:a.id,block:n});if(h.length&&(n===0||!h[0].demo))return{h,n,block}}
  return{h:[],n:block,block};
}
const num=(v,f='w')=>readEntry(v,f,a_unit()).n;
// Why a box can't be used as it is, or ''. Numbers confirmed earlier (old workouts, say) are never refused.
const entryErr=(s,f)=>s.ok&&s.ok===s.w+'x'+s.r?'':readEntry(s[f],f,a_unit()).why||'';
// Grey numbers shown in empty boxes: last session's set, or this session's weight if it was changed.
function ghost(it,si){
  const h=blockHist(it).h[0]?.sets||[],s=it.sets[si],pick=t=>h.filter(x=>t?x.t==='warm':isWork(x));
  if(s.t==='warm'){const wi=it.sets.slice(0,si).filter(x=>x.t==='warm').length,p=pick(true)[wi];if(p)return{w:p.w,r:p.r,prev:p};const top=pick(false)[0]?.w;return top?{w:Math.round(top*[.5,.7,.85][Math.min(wi,2)]/5)*5,r:[10,5,3][Math.min(wi,2)]}:{w:null,r:10}}
  const k=it.sets.slice(0,si).filter(isWork).length,H=pick(false),p=H[k],before=it.sets.slice(0,si).filter(isWork).at(-1),bg=before&&ghost(it,it.sets.indexOf(before));
  const bw=before&&num(before.w),changed=bw!=null&&bw!==H[k-1]?.w;
  return{w:changed?bw:p?.w??H.at(-1)?.w??(isBW(it.ex)?0:bg?.w??null),r:p?.r??it.t.lo,prev:p};
}
/* Which exercise and set are open. By default: the first set not done yet. */
const left0=it=>it.sets.some(s=>!s.done);
const openX=a=>ui.x!=null&&(ui.x<0||a.items[ui.x])?ui.x:a.edit?0:a.items.findIndex(left0);
const openS=it=>ui.s!=null&&it.sets[ui.s]?ui.s:it.sets.findIndex(s=>!s.done);
const follow=()=>{ui.x=ui.s=null;ui.opts=false};
const logged=s=>s.done&&(num(s.r,'r')??(entryErr(s,'r')?0:Number(s.r)))>0;
// The numbers of a logged set as they will be saved.
const shownSet=s=>({w:num(s.w)??(entryErr(s,'w')?0:Number(s.w)||0),r:num(s.r,'r')??(entryErr(s,'r')?0:Number(s.r)||0)});
const setLab=(it,i)=>({warm:'W',work:it.sets.slice(0,i+1).filter(isWork).length,drop:'D',rp:'RP'})[it.sets[i].t];
const rirTxt=s=>s.fail?'Fail':s.rir==null?'':s.rir===4?'4+':String(s.rir);
const clockTxt=a=>a.edit?'Editing '+lago(a.start):Date.now()-a.start>6*36e5?'Started '+lago(a.start):fmtT((Date.now()-a.start)/1000);
// Smallest useful jump: finer steps for light weights.
const stepOf=w=>a_unit()==='kg'?(w<15?1:2.5):w<30?2.5:5;
function workout(){
  const a=active();if(!a)return idle();
  const W=a.items.flatMap(i=>i.sets.filter(isWork)),n=W.filter(s=>s.done).length,X=openX(a),all0=W.length&&!a.items.some(left0);
  return`<header class="whead"><button class="ic hide" data-a="hide" aria-label="Back to the tabs. The workout stays open">${ico.cd}</button><div class="grow"><h2>${esc(a.name)}</h2><p class="mute num"><span id="clock">${clockTxt(a)}</span>${W.length?`<span>${n} of ${plural(W.length,'set')}</span>`:''}</p></div>${syncPill('sv')}<button class="btn ${all0?'':'alt'}" data-a="finish">${a.edit?'Save':'Finish'}</button><div class="prog"><i style="width:${W.length?n/W.length*100:0}%"></i></div></header>
  ${movedTo(a)?`<div class="pad" style="padding-bottom:0"><div class="else"><div><b>This was continued on another device</b><span class="mute">This device has entries that never reached it. Keep going here and both copies become one workout when you finish.</span></div><div class="row"><button class="btn alt" data-a="dropCopy">Drop this copy</button><button class="btn" data-a="keepCopy">Keep going here</button></div></div></div>`:''}
  ${a.items.map((it,x)=>exBlock(it,x,x===X)).join('')||`<div class="pad gap8" style="padding-bottom:0"><h1>Nothing here yet</h1><p class="mute">Add your first exercise, or start ${esc(nextDay().name)} from your split instead.</p></div>`}
  <div class="pad gap8">${all0&&!a.edit?'<button class="btn" data-a="finish">Finish workout</button>':''}<button class="btn ${a.items.length?'alt':''}" data-a="pick" data-v="active">${ico.plus} Add exercise</button>${a.items.length?'':`<button class="btn alt" data-a="startNext">Start ${esc(nextDay().name)}</button>`}<button class="link danger" style="justify-content:center" data-a="discard">${a.edit?'Cancel editing':'Discard workout'}</button></div>`;
}
function exBlock(it,x,op){
  const e=EX(it.ex),B=blockHist(it),h=B.h,rec=records(hist(it.ex)),done=it.sets.filter(s=>s.done),wk=it.sets.filter(isWork),wd=wk.filter(s=>s.done),full=wk.length&&!left0(it);
  const sub=done.length?`${wd.length} of ${plural(wk.length,'set')} done${wd.length?', '+wd.map(s=>setTxt(shownSet(s),it.ex)).join(', '):''}`:`${dose(it.t)} at ${it.t.rir} RIR`;
  const head=`<div class="exh"><button class="exname" data-a="toggleEx" data-x="${x}" aria-expanded="${op}">${tile(e,'',full?`<span class="full">${ico.ck}</span>`:'')}<span class="grow"><b>${esc(e.name)}</b><span class="mute num">${sub}</span></span></button><button class="ic" data-a="exMenu" data-x="${x}" aria-label="More for ${esc(e.name)}">${ico.more}</button></div>`;
  if(!op)return`<section class="ex" data-x="${x}">${head}</section>`;
  const S=openS(it);let grp='';
  return`<section class="ex open" data-x="${x}">${head}
  <p class="tip">${h.length&&B.n!==B.block?'First time doing this exercise again later in a workout. The numbers shown are from your earlier block.':esc(suggest(h,it.t,a_unit(),e.equip))}</p>
  ${it.sets.map((s,i)=>{const g=ghost(it,i),k=x+'-'+i,ty=s.t==='warm'?'Warm-up':'Working sets',lab=setLab(it,i),hd=ty===grp?'':`<div class="grp"><b>${grp=ty}</b>${i===0?`<span>${h[0]?(h[0].demo?'Sample':ago(h[0].date)):'Last'}</span><span>RIR</span>`:''}</div>`;
    if(i===S)return hd+focus(it,x,i,g,lab);
    const pr=logged(s)&&setPR(rec,{t:s.t,...shownSet(s)},isBW(it.ex));
    return`${hd}<div class="set ${s.t} ${s.done?'done':''} ${s.done&&s.k===just?'just':''}"><button class="setrow num" data-a="focus" data-x="${x}" data-s="${i}" aria-label="Open set ${lab}"><span class="badge">${lab}</span><span id="v${k}" class="now">${nowTxt(it,i,g)}</span>${pr?`<span class="pr" title="${pr}">PR</span>`:''}<span class="prev">${g.prev?setTxt(g.prev,it.ex):'–'}</span><span class="rr">${rirTxt(s)||'–'}</span></button><button class="ck" data-a="tick" data-x="${x}" data-s="${i}" aria-label="${s.done?`Set ${lab} done, undo`:`Mark set ${lab} done`}" aria-pressed="${s.done}">${ico.ck}</button></div>`}).join('')}
  <div class="exft"><button data-a="addWarm" data-x="${x}">+ Warm-up</button><button data-a="addSet" data-x="${x}">+ Set</button><button data-a="swap" data-x="${x}">Swap</button><button data-a="restGo" data-x="${x}">Rest ${fmtT(it.t.rest)}</button></div></section>`;
}
const nowTxt=(it,i,g=ghost(it,i))=>{const s=it.sets[i];if(s.done)return entryErr(s,'w')||entryErr(s,'r')?'Needs a fix':setTxt(shownSet(s),it.ex);const w=num(s.w)??g.w,r=num(s.r,'r')??g.r;return w==null?`${r??'–'} reps`:setTxt({w,r:r??'–'},it.ex)};
// The set being worked on: large controls, everything needed to log it in one place.
function focus(it,x,i,g,lab){
  const s=it.sets[i],k=x+'-'+i,D=`data-x="${x}" data-s="${i}"`,warm=s.t==='warm',nw=it.sets.filter(isWork).length;
  const inp=(f,l,mode,ph)=>`<div class="big2"><label for="${f+k}">${l}</label><div><button data-a="bump" data-f="${f}" data-v="-1" ${D} aria-label="Less: ${l}">−</button><input id="${f+k}" data-i="${f}" aria-describedby="e${f+k}" aria-invalid="${!!entryErr(s,f)}" ${D} inputmode="${mode}" autocomplete="off" enterkeyhint="${f==='w'?'next':'done'}" value="${esc(s[f])}" placeholder="${ph}"><button data-a="bump" data-f="${f}" data-v="1" ${D} aria-label="More: ${l}">+</button></div></div>`;
  return`<div class="focus ${s.t}"><div class="row sp"><b>${warm?'Warm-up set':s.t==='work'?`Set ${lab} of ${nw}`:s.t==='drop'?'Drop set':'Rest-pause set'}</b><span class="mute num">${g.prev?`Last: ${setTxt(g.prev,it.ex)}${tagTxt(g.prev)&&!warm?', '+tagTxt(g.prev):''}`:`Target ${it.t.lo===it.t.hi?it.t.lo:it.t.lo+'–'+it.t.hi} reps`}</span></div>
  <div class="pair">${inp('w',isBW(it.ex)?`Added ${a_unit()}`:`Weight, ${a_unit()}`,'decimal',g.w==null?'–':g.w)}${inp('r','Reps','numeric',g.r??'–')}</div>
  ${['w','r'].map(f=>`<p class="err" role="alert" id="e${f+k}" ${entryErr(s,f)?'':'hidden'}>${esc(entryErr(s,f))}</p>`).join('')}
  ${warm?'':`<div class="rirs"><span class="lab">Reps in reserve<span class="mute">Target ${it.t.rir}</span></span><div class="opts"><button data-a="rir" ${D} data-v="f" aria-pressed="${s.fail}">Fail</button>${[0,1,2,3,4].map(v=>`<button data-a="rir" ${D} data-v="${v}" class="${v===it.t.rir?'aim':''}" aria-pressed="${!s.fail&&s.rir===v}">${v===4?'4+':v}</button>`).join('')}</div></div>`}
  ${s.done?`<div class="row"><button class="btn alt" data-a="tick" ${D}>Not done</button><button class="btn" data-a="unfocus">Update set</button></div>`:`<button class="btn" data-a="tick" ${D}>${ico.ck} Log ${warm?'warm-up':'set'}</button>`}
  <button class="link" data-a="opts" aria-expanded="${!!ui.opts}">Set type and options</button>
  ${ui.opts?`<div class="opts ty">${[['warm','Warm-up'],['work','Working'],['drop','Drop set'],['rp','Rest-pause']].map(([t,l])=>`<button data-a="type" ${D} data-v="${t}" aria-pressed="${s.t===t}">${l}</button>`).join('')}</div><button class="link danger" data-a="rmSet" ${D}>Remove this set</button>`:''}</div>`;
}
const a_unit=()=>active()?.unit||unit();
function idle(){
  const s=curSplit(),d=nextDay(),sv=saved(),ok=varOf(d).items.length;
  return`<header class="phead"><h1>Workout</h1></header><div class="pad stack" style="padding-top:16px">${elseCard()}<button class="btn" data-a="startNext" ${ok?'':'disabled'}>Start ${esc(d.name)}</button><button class="btn alt" data-a="startEmpty">Start an empty workout</button></div>
  <section class="sec" style="padding-top:12px"><div class="row sp"><h2>${esc(s.name)}</h2><button class="link" data-a="editSplit" data-v="${esc(s.id)}">Edit split</button></div><div class="list">${s.days.map(x=>{const l=varOf(x).items,q=lastDone(x);return`<button class="li" data-a="day" data-v="${esc(x.id)}">${tile(l[0]?EX(l[0].ex):{equip:''})}<span class="grow"><b>${esc(x.name)}</b><span class="mute">${plural(l.length,'exercise')}, ${x===d?'up next':q?'last done '+lago(q.start):'not done yet'}</span></span>${ico.next}</button>`}).join('')}
  <button class="li" data-a="splits"><span class="grow"><b>All training splits</b><span class="mute">Switch, customize or build one</span></span>${ico.next}</button></div><p class="mute" style="margin-top:10px">Tap a day to preview, edit or start it. Extra workouts never change what comes next.</p></section>
  <section class="sec last"><h2>Saved workouts</h2>${sv.length?`<div class="list">${sv.map(w=>`<button class="li" data-a="saved" data-v="${esc(w.id)}">${tile(w.items[0]?EX(w.items[0].ex):{equip:''})}<span class="grow"><b>${esc(w.name)}</b><span class="mute">${plural(w.items.length,'exercise')}</span></span>${ico.next}</button>`).join('')}</div>`:'<p class="mute">Workouts you save from the coach appear here.</p>'}</section>`;
}
function libTab(){const s=ui.lib;return`<header class="phead"><h1>Exercises</h1><button class="link" data-a="exNew">${ico.plus} New</button></header>${libTop(s)}<div class="pad" style="padding-top:4px" id="libl">${libList(s)}</div>`}

/* coach tab */
const PROMPTS=['Should I adjust today’s workout for how recovered I am?','What should I focus on in my next workout?','Build me a complete chest and triceps workout','I want a shorter workout today because I’m fatigued','Create a lower-body workout that emphasizes glutes','Give me a science-based core workout'];
const TWEAKS=['Make it shorter','Use machines and cables only','Use dumbbells only','Make it harder'];
const wcard=(m,i)=>{const l=m.plan.items;if(m.no)return`<div class="wcard row sp"><span class="mute">${esc(m.plan.name)}, turned down</span><button class="link" data-a="planNo" data-v="${i}">Show again</button></div>`;return`<div class="wcard"><h3>${esc(m.plan.name)}</h3><p class="mute">${plural(l.length,'exercise')}, ${plural(setsIn(l),'set')}, about ${about(l)}</p><p class="from">${ico.idea}<span>The coach’s suggestion. Your plan stays as it is unless you save or start this.</span></p>
  ${m.plan.adj?`<p class="note">${m.plan.adj.map(esc).join(' ')}</p>`:''}${issueBox(issues(l),busy?'':`<button class="btn alt" data-a="fixPlan" data-v="${i}">Ask the coach to adjust it</button>`)}
  <ul class="wl">${l.map(x=>`<li>${tile(picOf(x),'sm')}<div class="grow"><div class="row sp"><b>${esc(iname(x))}</b><b class="num">${dose(x)}</b></div><div class="meta num"><span>${esc(x.muscle)}</span><span>Rest ${fmtT(x.rest)}</span><span>${x.rir} RIR</span></div></div></li>`).join('')}</ul>
  ${l.some(x=>x.why)?`<details><summary>Why these exercises</summary>${l.filter(x=>x.why).map(x=>`<p><b>${esc(iname(x))}.</b> ${esc(x.why)}</p>`).join('')}</details>`:''}
  <div class="row"><button class="btn alt" data-a="review" data-v="${i}">Review and edit</button><button class="btn" data-a="planGo" data-v="${i}">Start</button></div><button class="link no" data-a="planNo" data-v="${i}">Not for me</button></div>`};
function coach(){
  const c=chat();
  return`<div id="coach"><header class="phead"><h1>Coach</h1>${c.length?`<button class="link" data-a="newChat">New chat</button>`:''}</header>
  <div id="log">${c.length?c.map((m,i)=>`<div class="msg ${m.me?'me':''}">${m.me?esc(m.text):md(m.text)}${m.plan?wcard(m,i):''}${m.err&&i===c.length-1&&!busy?'<button class="btn alt retry" data-a="retry">Try again</button>':''}</div>`).join('')+(c.at(-1).plan&&!busy?`<div class="chips" role="group" aria-label="Change this workout">${TWEAKS.map(t=>`<button class="chip" data-a="prompt" data-v="${t}">${t}</button>`).join('')}</div>`:''):`<div class="stack"><h2 class="ask1">Ask about your training or get a workout built.</h2><p class="mute">Answers come from Claude, using your logged sets, records and split. The first question asks your permission and counts toward your Claude usage.</p><div class="list">${PROMPTS.map(p=>`<button class="li" data-a="prompt" data-v="${esc(p)}"><span class="grow">${esc(p)}</span>${ico.next}</button>`).join('')}</div></div>`}${busy?`<div class="msg" id="live">${liveHTML()}</div>`:''}</div>
  <div class="uses"><span class="mute">${answered(today())?`Uses your log and today’s check-in`:'Uses your log. No check-in today'}</span><button class="link" data-a="checkin">${answered(today())?'Change':'Check in'}</button></div>
  <form class="ask" data-f="ask"><textarea id="ask" data-i="draft" rows="1" aria-label="Message the coach" placeholder="Ask the coach">${esc(ui.draft)}</textarea>${busy?`<button type="button" class="btn alt" data-a="stop" aria-label="Stop">${ico.stop}</button>`:`<button class="btn" aria-label="Send">${ico.send}</button>`}</form></div>`;
}
const liveHTML=()=>{const p=parseReply(busy.text,[],false);return(p.text?md(p.text,true):'')+(p.building?'<p class="mute">Building your workout…</p>':p.text?'':'<p class="mute">Reading your log…</p>')};
const grow=t=>{if(t){t.style.height='auto';t.style.height=t.scrollHeight+2+'px'}};
async function ask(text){
  text=text.trim();if(!text)return;if(busy)return toast('The coach is still answering');
  ui.draft='';ui.tab='coach';closeAll();const token=busy={text:''};
  put('chat',[...chat(),{me:true,text}].slice(-40));render();
  let m;
  try{
    const ctx=coachContext({profile:profile(),unit:unit(),all:all(),split:curSplit(),next:nextDay(),lib:lib(),active:active(),favs:favs(),plan:varOf(nextDay()).items,ready:today(),past:Object.entries(checkins()).filter(([k,r])=>k<dayKey(Date.now())&&k>=dayKey(Date.now()-7*DAY)&&answered(r)).reverse()});
    const r=await Coach.ask(chat(),ctx,t=>{if(busy!==token)return;busy.text=t;const el=$('#live'),l=$('#log');if(el){const end=l.scrollHeight-l.scrollTop-l.clientHeight<90;el.innerHTML=liveHTML();if(end)l.scrollTop=l.scrollHeight}});
    m=parseReply(r.text,lib(),true);if(r.truncated&&!m.plan)m.text+='\n\n(Cut short. Ask for less at a time.)';
  }catch(e){
    const part=e?.text?parseReply(e.text,lib(),false).text:'';
    m={err:e?.code!=='cancelled',text:(part+(e?.code==='cancelled'?(part?'':'Stopped.'):'\n\n'+(COACH_ERR[e?.code]||(e?.code==='none'?e.message:'The coach could not answer just now. Check your connection and try again. Logging still works.')))).trim()};
  }
  if(busy!==token)return;
  busy=null;put('chat',[...chat(),{me:false,text:m.text,...(m.plan?{plan:m.plan}:{}),...(m.err?{err:true}:{})}].slice(-40));
  const typing=document.activeElement?.matches?.('input,textarea')&&document.activeElement.id!=='ask';if(!typing)render();
}

/* ---------- sheets ---------- */
// One set with different numbers from two devices. All versions are stored until one is picked.
function altCard(it,x,i){
  const s=it.sets[i],l=[s,...s.alt],D=`data-a="pickAlt" data-x="${x}" data-s="${i}"`,full=l.some((q,n)=>l.findIndex(z=>z.w===q.w&&z.r===q.r)!==n);
  const lab=q=>setTxt(q,it.ex)+(full&&tagTxt(q)?', '+tagTxt(q):'');
  return`<div class="loose alt2"><div><b>${setName(it,i)} was logged differently on each device</b><span class="mute">Pick the right one, or keep both if you did both. Until then ${lab(s)} counts.</span></div><div class="row wrap">${l.map((q,n)=>`<button class="chip num" ${D} data-v="${n}">${lab(q)}</button>`).join('')}<button class="chip" ${D} data-v="all">Keep ${l.length>2?'all':'both'}</button></div></div>`;
}
const stepper=(l,v,f,i,a='step')=>`<div class="step"><span>${l}</span><div><button data-a="${a}" data-f="${f}" data-n="${i}" data-v="-1" aria-label="Less: ${l}">−</button><output class="num">${v}</output><button data-a="${a}" data-f="${f}" data-n="${i}" data-v="1" aria-label="More: ${l}">+</button></div></div>`;
const iname=i=>i.ex?EX(i.ex).name:i.name;
const srcDay=s=>{const sp=splits().find(x=>x.id===s.split);return sp?.days.find(d=>d.id===s.day)};
const SHEETS={
  plan(s){ // review and edit any workout before starting it
    const d=s.src.day&&srcDay(s.src),nx=d&&s.src.split===rotation().split&&nextDay().id===d.id;
    const body=`<div class="stack"><p class="mute">${plural(s.items.length,'exercise')}, ${plural(setsIn(s.items),'set')}${s.items.length?`, about ${about(s.items)}`:''}. Tap an exercise to change it.</p>${s.src.today?'<p class="note">Adjusted for today only. Your split stays as it is.</p>':''}${issueBox(issues(s.items))}<label class="field">Workout name<input id="pname" data-i="pname" maxlength="50" value="${esc(s.name)}"></label>
    ${d?`<div class="chips">${d.vars.map(v=>`<button class="chip" data-a="planVar" data-v="${esc(v.id)}" aria-pressed="${v.id===s.src.vr}">${esc(v.name)}</button>`).join('')}<button class="chip" data-a="addVar">+ Variation</button></div>${s.src.vr!==d.vars[0].id?`<div class="row"><label class="field grow">Variation name<input id="vname" data-i="vname" maxlength="30" value="${esc(s.vname)}"></label><button class="link danger" data-a="rmVar" style="align-self:end">Delete variation</button></div>`:''}`:''}
    <div class="list">${s.items.map((i,n)=>`<div class="pi"><button class="li" data-a="planOpen" data-n="${n}" aria-expanded="${s.open===n}">${tile(picOf(i))}<span class="grow"><b>${esc(iname(i))}</b><span class="mute num">${dose(i)}, rest ${fmtT(i.rest)}, ${i.rir} RIR</span></span>${s.open===n?ico.cu:ico.cd}</button>
    ${s.open===n?`<div class="ed">${i.why?`<p class="small">${esc(i.why)}</p>`:''}${stepper('Sets',i.sets,'sets',n)}${stepper('Lowest reps',i.lo,'lo',n)}${stepper('Highest reps',i.hi,'hi',n)}${stepper('Rest',fmtT(i.rest),'rest',n)}${stepper('Reps in reserve',i.rir,'rir',n)}<div class="row sp"><div class="row"><button class="link" data-a="planSwap" data-n="${n}">${ico.swap} Swap</button><button class="ic" data-a="move" data-n="${n}" data-v="-1" aria-label="Move up" ${n?'':'disabled'}>${ico.up}</button><button class="ic" data-a="move" data-n="${n}" data-v="1" aria-label="Move down">${ico.down}</button></div><button class="link danger" data-a="planRm" data-n="${n}">Remove</button></div></div>`:''}</div>`).join('')||'<p class="mute" style="padding:12px 0">No exercises yet.</p>'}</div>
    <button class="btn alt" data-a="pick" data-v="plan">${ico.plus} Add exercise</button>
    ${d&&!nx?`<button class="link" data-a="makeNext">Make this next in my rotation</button>`:''}${d&&!nx?'<p class="mute">Starting it now counts as an extra workout. Your rotation stays where it is.</p>':''}
    ${s.src.saved?'<button class="link danger" data-a="rmSaved">Delete saved workout</button>':''}</div>`;
    const canSave=s.dirty||(!d&&!s.src.saved);
    return{title:s.name||'Workout',body,foot:`${canSave?`<button class="btn alt" data-a="planSave">${d||s.src.saved?'Save changes':'Save for later'}</button>`:''}<button class="btn" data-a="planStart" ${s.items.length?'':'disabled'}>Start</button>`};
  },
  splits(){const r=rotation();return{title:'Training splits',body:`<div class="list">${splits().map(s=>`<div class="rw"><button class="li" data-a="useSplit" data-v="${esc(s.id)}" aria-pressed="${s.id===curSplit().id}"><span style="color:var(--done);width:22px">${s.id===curSplit().id?ico.ck:''}</span><span class="grow"><b>${esc(s.name)}</b><span class="mute">${esc(s.days.map(d=>d.name).join(', '))}</span></span></button><button class="link" data-a="editSplit" data-v="${esc(s.id)}">Edit</button></div>`).join('')}</div><p class="mute" style="margin:12px 0">Tap a split to use it. Each one remembers where you left off.</p><button class="btn alt" data-a="newSplit">${ico.plus} New split</button>`}},
  split(s){const x=splits().find(q=>q.id===s.id);if(!x)return{title:'Split',body:''};return{title:'Edit split',body:`<div class="stack"><label class="field">Split name<input id="sname" data-i="sname" maxlength="40" value="${esc(x.name)}"></label><div class="list">${x.days.map((d,i)=>`<div class="rw"><button class="li" data-a="dayOf" data-v="${esc(d.id)}"><span class="grow"><b>${esc(d.name)}</b><span class="mute">${plural(d.vars[0].items.length,'exercise')}, ${plural(d.vars.length,'variation')}</span></span></button><button class="ic" data-a="dayMove" data-v="${esc(d.id)}" aria-label="Move ${esc(d.name)} earlier" ${i?'':'disabled'}>${ico.up}</button><button class="ic mute" data-a="dayRm" data-v="${esc(d.id)}" aria-label="Remove ${esc(d.name)}">${ico.x}</button></div>`).join('')}</div><button class="btn alt" data-a="dayAdd">${ico.plus} Add day</button>${splits().length>1?'<button class="link danger" data-a="rmSplit">Delete split</button>':''}</div>`}},
  library(s){return{title:s.not?`Swap ${EX(s.not).name}`:'Add exercise',act:`<button class="link" data-a="exNew">New</button>`,body:`${libTop(s)}<div id="libl">${libList(s)}</div>`}},
  exercise(s){
    const e=EX(s.id),h=sessions(all(),s.id),r=records(h),bw=isBW(s.id),fav=favs().includes(s.id),u=unit();
    const reps=Object.entries(r.reps).map(([w,n])=>[+w,n]).sort((a,b)=>b[0]-a[0]).slice(0,6);
    const g=Art.has(e)&&GUIDES[e.id],mv=demoOn??!calm.matches;
    return{title:e.name,act:`<button class="ic star" data-a="fav" data-v="${esc(e.id)}" aria-pressed="${fav}" aria-label="Favorite">${fav?ico.starOn:ico.star}</button>`,
    body:`<div class="demo" role="img" aria-label="${g?`Picture of the ${esc(e.name.toLowerCase())}`:`${esc(e.equip)} exercise. No picture yet`}">${Art.hero(e,mv?demoAt:null)}</div><div class="stack">${g?`<div class="row sp" style="margin-bottom:-8px"><span class="mute">${esc(g.gear)}</span><button class="link" data-a="demo">${mv?'Pause':'Play'}</button></div>`:'<p class="mute">Your own exercises show their equipment. Pictures cover the built-in library.</p>'}
    <dl class="facts"><div><dt>Equipment</dt><dd>${esc(e.equip)}</dd></div><div><dt>Type</dt><dd>${esc(e.cat)}</dd></div><div><dt>Usual rest</dt><dd class="num">${fmtT(e.rest)}</dd></div></dl>
    ${e.note?`<p class="note">${esc(e.note)}</p>`:''}
    ${g?`<h2>How to do it</h2><ol class="steps">${g.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="cue">${esc(g.cue)}</p>`:''}
    <h2>Muscles worked</h2><div class="musc"><div class="stage">${Art.body(m=>m===e.muscle?1:e.second?.includes(m)?.45:0,'Muscles worked, front and back')}</div><div class="key"><div><span class="kl"><i></i>Primary</span><b>${esc(e.muscle)}</b></div>${e.second?.length?`<div class="sec2"><span class="kl"><i></i>Also works</span><b>${esc(e.second.join(', '))}</b></div>`:''}</div></div>
    <h2 id="log2">Your numbers</h2>
    ${h.length?`<p class="tip">${esc(suggest(h,{sets:0,hi:planFor(s.id)?.hi||12,lo:8},u,e.equip))}</p>${lineChart(s.id)}<h2>Records${h[0].demo?' <span class="tag">Sample</span>':''}</h2><div class="recs"><div><b class="num">${setTxt(r.heavy,s.id)}</b><span>Heaviest weight, ${lago(r.heavy.date)}</span></div><div><b class="num">${bw?'–':r.one?Math.round(r.one.v)+' '+u:'–'}</b><span>${bw?'1RM estimates need full load':'Estimated one-rep max'}</span></div><div><b class="num">${r.vol?big(r.vol.v)+' '+u:'–'}</b><span>Best session volume${bw?' (added load only)':''}</span></div><div>${reps.length?`<b class="num">${reps[0][1]} reps</b><span>Best at ${wt(reps[0][0],s.id)}${reps[0][0]?' '+u:''}</span>`:''}</div></div>
    ${reps.length>1?`<p class="small num">Most reps at each weight: ${reps.map(([w,n])=>`${wt(w,s.id)} × ${n}`).join(', ')}</p>`:''}
    <h2>History</h2><div class="list">${h.slice(0,20).map(x=>`<div class="li block"><b>${ago(x.date)}</b><div class="sets">${x.sets.map(q=>`<div class="row sp small num"><span>${setTxt(q,s.id)}</span><span class="mute">${tagTxt(q)}</span></div>`).join('')}</div></div>`).join('')}</div>`:'<p class="mute">No sets logged yet. Your records and history appear here.</p>'}
    ${h.length?`<button class="btn alt" data-a="askEx" data-v="${esc(e.id)}">Ask the coach about my progress</button>`:''}<button class="link" data-a="exEdit" data-v="${esc(e.id)}">Edit exercise</button></div>`};
  },
  exform(s){const f=s.f,sel=(k,l,o)=>`<label class="field">${l}<select id="f-${k}" data-i="f" data-k="${k}">${o.map(x=>`<option ${x===f[k]?'selected':''}>${x}</option>`).join('')}</select></label>`;
    return{title:s.id?'Edit exercise':'New exercise',body:`<div class="stack"><label class="field">Name<input id="f-name" data-i="f" data-k="name" maxlength="60" placeholder="Incline press, Hammer Strength" value="${esc(f.name)}"></label><p class="mute">Give each machine its own name so its history and records stay separate.</p>${sel('muscle','Primary muscle',MUSCLES)}<div class="field">Secondary muscles<div class="row wrap" style="gap:6px">${MUSCLES.filter(m=>m!==f.muscle).map(m=>`<button class="chip" data-a="second" data-v="${m}" aria-pressed="${f.second.includes(m)}">${m}</button>`).join('')}</div></div>${sel('equip','Equipment',EQUIP)}${sel('cat','Category',['Compound','Isolation'])}<label class="field">Notes (seat height, setup)<input id="f-note" data-i="f" data-k="note" maxlength="200" value="${esc(f.note||'')}"></label>${s.id?'<button class="link danger" data-a="exOff">Remove from library</button>':''}</div>`,foot:'<button class="btn" data-a="exSave">Save exercise</button>'}},
  history(){return{title:'All workouts',body:'<div class="list">'+all().slice(0,s_limit()).map(wrow).join('')+'</div>'+(all().length>s_limit()?'<button class="btn alt" data-a="more">Show more</button>':'')}},
  detail(s){
    const w=all().find(x=>x.id===s.id);if(!w)return{title:'Workout',body:''};const prs=workoutPRs(all(),w,isBW);
    return{title:w.name,body:`<div class="stack"><p class="mute">${new Date(w.start).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}${w.demo?', sample workout':''}</p><div class="recs"><div><b class="num">${nSets(w)}</b><span>working ${nSets(w)===1?'set':'sets'}</span></div><div><b class="num">${big(vol(w))} ${unit()}</b><span>working volume</span></div></div>${w.joined?`<p class="note">This was saved on two devices, so both copies were combined into one workout. Every logged set is here.${nAlt(w)?` ${plural(nAlt(w),'set')} below ${nAlt(w)===1?'needs':'need'} your choice.`:''}</p>`:''}${w.note?`<p class="big">${esc(w.note)}</p>`:''}
    <div class="list exs">${w.items.map((i,x)=>{const p=w.items.findIndex(q=>q.ex===i.ex)===x&&prs.find(q=>q.ex===i.ex);return`<div class="li block"><button class="woex" data-a="exd" data-v="${esc(i.ex)}">${tile(EX(i.ex),'sm')}<b>${esc(EX(i.ex).name)}</b></button>${p?`<div class="row wrap" style="gap:4px;margin-top:6px">${p.kinds.map(k=>`<span class="pr">${k}</span>`).join(' ')}</div>`:''}<div class="sets">${i.sets.map((q,n)=>q.alt?altCard(i,x,n):`<div class="row sp small num"><span>${setTxt(q,i.ex)}</span><span class="mute">${tagTxt(q)}</span></div>`).join('')}</div></div>`}).join('')}</div>${w.demo?'':`<div class="row sp"><button class="link" data-a="editWo">Edit workout</button><button class="link danger" data-a="rmWo">Delete workout</button></div>`}</div>`,foot:'<button class="btn" data-a="repeat">Do this workout again</button>'};
  },
  finish(s){
    const a=active();if(!a)return{title:'Finish',body:''};const inc=s.inc=s.inc||{},L=loose(a),B=broken(a),w=build(taken(a,inc)),open=a.items.reduce((n,i)=>n+i.sets.filter(x=>!x.done).length,0)-L.length,prs=workoutPRs(all(),toUnit(w),isBW);
    return{title:a.edit?'Save changes':'Finish workout',body:w.items.length||L.length||B.length?`<div class="stack"><h1>${esc(a.name)}</h1>${B.length?brokenList(a,B):''}${L.length?looseList(a,L,inc):''}<div class="recs"><div><b class="num">${nSets(w)}</b><span>working ${nSets(w)===1?'set':'sets'}</span></div><div><b class="num">${big(vol(w))} ${a.unit}</b><span>working volume</span></div><div><b class="num">${mins(w.dur)}</b><span>duration</span></div><div><b class="num">${prs.length}</b><span>${prs.length===1?'exercise':'exercises'} with a record</span></div></div>
    ${w.items.length?`<div class="list exs">${w.items.map((i,x)=>{const p=w.items.findIndex(q=>q.ex===i.ex)===x&&prs.find(q=>q.ex===i.ex);return`<div class="li">${tile(EX(i.ex))}<div class="grow"><b>${esc(EX(i.ex).name)}</b><span class="mute num">${i.sets.map(q=>(q.t==='warm'?'warm-up ':'')+setTxt(q,i.ex)).join(', ')}</span>${p?`<div class="row wrap" style="gap:4px;margin-top:5px">${p.kinds.map(k=>`<span class="pr">${k}</span>`).join('')}</div>`:''}</div></div>`}).join('')}</div>`:''}
    ${open?`<p class="note">${plural(open,L.length?'other set':'set')} not ticked off. ${open===1?'It':'They'} won’t be saved.</p>`:''}<label class="field">Notes<textarea id="fnote" data-i="note" rows="3" maxlength="500" placeholder="Energy, pain, seat settings">${esc(a.note||'')}</textarea></label></div>`:'<p class="big">No sets are ticked off yet. Go back and tap the check mark beside each set you finish.</p>',foot:w.items.length||L.length||B.length?`<button class="btn" data-a="save">Save workout</button>`:''};
  },
  checkin(){
    const r=today()||{},R=readiness(r);
    const q=k=>`<div class="field" role="group" aria-label="${READY[k].q}">${READY[k].q}<div class="opts">${READY[k].o.map(([v,l])=>`<button data-a="ready" data-k="${k}" data-v="${v}" aria-pressed="${r[k]===v}">${l}</button>`).join('')}</div></div>`;
    return{title:'Today’s check-in',body:`<div class="stack"><p class="mute">Answer what you like and leave the rest. It is saved with your training log, and the coach sees it when you ask something.</p>${Object.keys(READY).map(k=>q(k)+(k==='soreness'&&r.soreness?`<div class="field" role="group" aria-label="Which muscles are sore">Which muscles?<div class="row wrap" style="gap:8px">${MUSCLES.map(m=>`<button class="chip" data-a="sore" data-v="${m}" aria-pressed="${!!r.sore?.includes(m)}">${m}</button>`).join('')}</div></div>`:'')).join('')}
    ${R?`<div class="card"><h2>${READY_TEXT[R.level][0]}</h2><p class="mute">${R.why.length?`Because of ${esc(R.why.join(', '))}. `:''}${READY_TEXT[R.level][1]}</p></div>`:''}<p class="mute">This is a training guide, not medical advice. If something hurts sharply or doesn’t settle, stop that movement and see a professional.</p>${answered(r)?'<button class="link danger" data-a="clearReady">Clear today’s check-in</button>':''}</div>`,foot:'<button class="btn" data-a="back">Done</button>'};
  },
  adjust(s){ // each suggestion can be taken or left; nothing changes until the workout is started
    const d=nextDay(),its=varOf(d).items,R=readiness(today()),ch=changesToday(),off=s.off=s.off||{},n=ch.filter(c=>!off[c.i]).length;
    return{title:'Suggestions for today',body:R&&ch.length?`<div class="stack"><p>You reported ${esc((R.why.length?R.why:['sore muscles']).join(', '))}. These changes would make ${esc(d.name)} easier to recover from. Take the ones you agree with.</p>${ch.map(c=>{const i=its[c.i],on=!off[c.i];return`<div class="card sug"><b>${esc(EX(i.ex).name)}</b><p class="num">${[c.sets!==i.sets?`${i.sets} → ${plural(c.sets,'set')}`:'',c.rir!==i.rir?`${i.rir} → ${c.rir} reps in reserve`:''].filter(Boolean).join(', ')}</p><p class="mute">${esc(c.why)}</p><div class="opts"><button data-a="sug" data-v="${c.i}" data-k="1" aria-pressed="${on}">Use it</button><button data-a="sug" data-v="${c.i}" data-k="" aria-pressed="${!on}">Keep as planned</button></div></div>`}).join('')}</div>`:'<p class="big">No changes to suggest. Train as planned.</p>',
      foot:ch.length?`<button class="btn alt" data-a="keepPlan">Keep my plan</button><button class="btn" data-a="useSug" ${n?'':'disabled'}>Review workout</button>`:''};
  },
  sync(){
    const p=Store.phase(),n=Store.waiting(),row=(ok,b,t)=>`<div class="li"><span class="dot ${ok?'full':''}">${ok?ico.ck:''}</span><span class="grow"><b>${b}</b><span class="mute">${t}</span></span></div>`;
    return{title:'Saving and sync',body:`<div class="stack"><div class="card"><h2>${SYNC[p][0].replace('…','')}</h2><p class="mute">${SYNC[p][1]}</p></div><div class="card list">${row(Store.localOK!==false,'On this device',Store.localOK!==false?'Saved after every change, also without a connection':'This device is not keeping data')}${row(p==='synced','In your Claude account',p==='synced'?`Up to date${Store.last?', confirmed '+new Date(Store.last).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):''}`:p==='local'?'Not connected':n?`${plural(n,'change')} not there yet`:'Checking for changes from your other devices')}</div>
    ${['offline','failed','unsaved'].includes(p)&&Store.host?'<button class="btn" data-a="syncNow">Try again now</button>':''}<p class="mute">If two devices change the same workout, both versions are kept and combined. You choose when the numbers differ.</p></div>`};
  },
  settings(){const p=profile(),lim=planLimits(p);return{title:'Profile and settings',body:`<div class="stack"><label class="field">Name<input id="p-name" data-i="p" data-k="name" maxlength="30" autocomplete="given-name" value="${esc(p.name||'')}"></label>
    <label class="field">Main goal<select id="p-goal" data-i="p" data-k="goal"><option value="">Choose</option>${['Build muscle','Get stronger','Muscle and strength','Lose fat, keep muscle','General fitness'].map(x=>`<option ${x===p.goal?'selected':''}>${x}</option>`).join('')}</select></label>
    <label class="field">Experience<select id="p-level" data-i="p" data-k="level"><option value="">Choose</option>${['Under 1 year','1 to 3 years','3 to 5 years','Over 5 years'].map(x=>`<option ${x===p.level?'selected':''}>${x}</option>`).join('')}</select></label>
    <label class="field">Equipment and preferences for the coach<textarea id="p-gym" data-i="p" data-k="gym" rows="4" maxlength="1500" placeholder="Machines my gym has, exercises I like or avoid, time per session">${esc(p.gym||'')}</textarea></label>
    <div class="card"><h2>Workout plan limits</h2><p class="mute">You get a note when a plan goes over them, and the coach plans within them. ${p.limits?'Set by you.':'Based on your experience.'}</p>${stepper('Working sets',lim.sets,'sets','','limit')}${stepper('Exercises',lim.exercises,'exercises','','limit')}${stepper('Minutes',lim.minutes,'minutes','','limit')}${p.limits?'<button class="link" data-a="limitReset">Use the suggested limits</button>':''}</div>
    <div class="field">Units<div class="seg">${['lb','kg'].map(u=>`<button data-a="unit" data-v="${u}" aria-pressed="${unit()===u}">${u==='lb'?'Pounds (lb)':'Kilograms (kg)'}</button>`).join('')}</div></div>
    <div class="field">Rest timer sound<div class="seg">${[[1,'On'],[0,'Off']].map(([v,l])=>`<button data-a="sound" data-v="${v}" aria-pressed="${(p.sound!==false)===!!v}">${l}</button>`).join('')}</div></div>
    ${p.demo===false?'<button class="link" data-a="showDemo">Show sample history again</button>':'<button class="link" data-a="clearDemo">Clear sample history</button>'}
    <button class="li" data-a="sync"><span class="grow"><b>Saving and sync</b><span class="mute">${SYNC[Store.phase()][1]}</span></span>${ico.next}</button><claude-share></claude-share></div>`}}
};
let histN=60;const s_limit=()=>histN;
const planFor=ex=>{for(const s of[curSplit(),...splits()])for(const d of s.days)for(const v of d.vars){const i=v.items.find(i=>i.ex===ex);if(i)return i}};
// Search, muscle and equipment. The Exercises tab and the picker share this and the list below.
const libTop=s=>`<div class="libtop"><input class="search" id="q" data-i="q" type="search" placeholder="Search exercises" aria-label="Search by name, muscle or equipment" value="${esc(s.q||'')}"><div class="chips" role="group" aria-label="Muscle">${['Favorites',...MUSCLES].map(m=>`<button class="chip" data-a="filter" data-v="${m}" aria-pressed="${s.m===m}">${m}</button>`).join('')}</div></div>`;
const libS=()=>cur()?.type==='library'?cur():ui.lib;
function libList(s){
  const q=(s.q||'').toLowerCase().split(/\s+/).filter(Boolean),f=favs();
  const l=lib().filter(e=>e.id!==s.not&&(!s.m||(s.m==='Favorites'?f.includes(e.id):e.muscle===s.m))&&(!s.e||e.equip===s.e)&&q.every(t=>[e.name,e.muscle,e.equip,...(e.second||[])].join(' ').toLowerCase().includes(t)));
  const star=e=>`<button class="ic star" data-a="fav" data-v="${esc(e.id)}" aria-label="Favorite ${esc(e.name)}" aria-pressed="${f.includes(e.id)}">${f.includes(e.id)?ico.starOn:ico.star}</button>`;
  const card=e=>`<div class="exc"><button data-a="exd" data-v="${esc(e.id)}">${tile(e)}<span class="cap"><b>${esc(e.name)}</b><span class="mute">${esc(s.m&&s.m!=='Favorites'?e.equip:e.muscle+', '+e.equip.toLowerCase())}</span></span></button>${star(e)}</div>`;
  const line=e=>`<div class="rw"><button class="li" data-a="choose" data-v="${esc(e.id)}">${tile(e)}<span class="grow"><b>${esc(e.name)}</b><span class="mute">${esc(e.muscle)}, ${esc(e.equip.toLowerCase())}</span></span></button>${star(e)}</div>`;
  const bar=`<div class="libbar"><span class="cnt">${plural(l.length,'exercise')}</span><label class="pick"><select data-i="eq" aria-label="Equipment"><option value="">All equipment</option>${EQUIP.map(x=>`<option ${x===s.e?'selected':''}>${x}</option>`).join('')}</select>${ico.cd}</label></div>`;
  const none=`<p class="mute" style="padding:16px 0">${s.m==='Favorites'&&!q.length&&!s.e?'Tap a star to keep an exercise here.':'Nothing matches. Clear a filter, or tap New to add it.'}</p>`;
  if(!l.length)return bar+none;if(s.pick)return`${bar}<div class="picks">${l.map(line).join('')}</div>`;
  // Everything at once is grouped by muscle; a search or filter gives one plain grid.
  const grid=x=>`<div class="grid">${x.map(card).join('')}</div>`;
  return bar+(q.length||s.m||s.e?grid(l):MUSCLES.map(m=>{const x=l.filter(e=>e.muscle===m);return x.length?`<h2 class="gh">${m}</h2>${grid(x)}`:''}).join(''));
}

/* ---------- checks before a set or workout is saved ---------- */
const junk=(s,f)=>!!entryErr(s,f);
// Logged sets that were changed to something that can't be saved. They have to be put right first: nothing is dropped or saved as 0.
const broken=a=>a.items.flatMap((it,x)=>it.sets.flatMap((s,i)=>{if(!s.done)return[];const e=['w','r'].map(f=>[f,entryErr(s,f)||(f==='r'&&!logged(s)?'Enter the reps':f==='w'&&!String(s.w).trim()&&!isBW(it.ex)?'Enter the weight':'')]).find(q=>q[1]);return e?[{x,i,f:e[0],why:e[1]}]:[]}));
const brokenList=(a,B)=>`<div class="gap8"><h2>${B.length===1?'One set needs':'Some sets need'} a correction</h2><p class="mute">${B.length===1?'It is':'They are'} still here. Fix ${B.length===1?'it':'them'} and then save.</p>${B.map(b=>`<div class="loose"><div><b>${esc(EX(a.items[b.x].ex).name)}</b><span>${setName(a.items[b.x],b.i)}: ${esc(b.why)}.</span></div><div class="row"><button class="chip" data-a="fillSet" data-x="${b.x}" data-s="${b.i}" data-f="${b.f}">Fix ${b.f==='w'?'weight':'reps'}</button></div></div>`).join('')}</div>`;
const fullTxt=(w,r,ex)=>`${isBW(ex)?(w?`+${w} ${a_unit()}`:'Bodyweight'):`${w} ${a_unit()}`} × ${r}`;
const setName=(it,i)=>({warm:'Warm-up set',work:`Set ${setLab(it,i)}`,drop:'Drop set',rp:'Rest-pause set'})[it.sets[i].t];
// Compares a set with the lifter's own history (never the sample one) and today's other sets.
function oddSet(a,x,i,w,r){
  const it=a.items[x],s=it.sets[i];if(s.ok===w+'x'+r)return null;
  const past=sessions(all().filter(q=>!q.demo),it.ex,{before:a.start,not:a.id}).flatMap(q=>q.sets.filter(isWork)).map(q=>({w:cv(q.w,unit(),a.unit),r:q.r}));
  const now=a.items.filter(q=>q.ex===it.ex).flatMap(q=>q.sets).filter(q=>q!==s&&logged(q)).map(shownSet);
  return unusual({t:s.t,w,r},past,now,a.unit,EX(it.ex).equip);
}
const odds=a=>a.items.flatMap((it,x)=>it.sets.flatMap((s,i)=>{if(!logged(s)||junk(s,'w'))return[];const{w,r}=shownSet(s),o=oddSet(a,x,i,w,r);return o?[{x,i,w,r,ex:it.ex,...o}]:[]}));
function askOdd(x,i,w,r,o,yes,label){
  dialog('Is that right?',`${fullTxt(w,r,active().items[x].ex)} on ${EX(active().items[x].ex).name}. ${o.why}`,[[label,yes,'main'],['Change it',()=>{const e=$(`#${o.f}${x}-${i}`);e?.focus();e?.select()}]]);
}
// Sets with something typed in them that were never logged. need: the box that must be filled before it can be included.
const loose=a=>a.items.flatMap((it,x)=>it.sets.flatMap((s,i)=>{
  if(s.done||!(String(s.w).trim()||String(s.r).trim()))return[];
  const w=junk(s,'w')?null:num(s.w)??ghost(it,i).w,r=num(s.r,'r')??0;
  return[{x,i,k:x+'-'+i,w,r,why:entryErr(s,'w')||entryErr(s,'r'),guess:!String(s.w).trim()&&!isBW(it.ex),need:w==null?'w':r<1?'r':''}]}));
const taken=(a,inc)=>{const b=clone(a);for(const l of loose(a))if(inc[l.k]&&!l.need)Object.assign(b.items[l.x].sets[l.i],{w:String(l.w),r:String(l.r),done:true});return b};
const looseList=(a,L,inc)=>`<div class="gap8"><h2>Entered but not logged</h2><p class="mute">Choose what to do with ${L.length===1?'this set':'each of these sets'}.</p>${L.map(l=>{const it=a.items[l.x],D=`data-x="${l.x}" data-s="${l.i}"`,yes=inc[l.k]===true,no=inc[l.k]===false;
  const v=l.why?`${esc(l.why)}.`:l.need==='w'?`no weight${l.r?` × ${l.r}`:''}`:l.need?`${fullTxt(l.w,'',it.ex).replace(' × ','')}, no reps`:fullTxt(l.w,l.r,it.ex)+(l.guess?' (suggested weight)':'');
  return`<div class="loose"><div><b>${esc(EX(it.ex).name)}</b><span class="num">${setName(it,l.i)}: ${v}</span></div><div class="row">${l.need?`<button class="chip" data-a="fillSet" ${D} data-f="${l.need}">${l.why?'Fix':'Add'} ${l.need==='w'?'weight':'reps'}</button>`:`<button class="chip" data-a="inc" data-k="${l.k}" data-v="1" aria-pressed="${yes}">Include</button>`}<button class="chip" data-a="inc" data-k="${l.k}" data-v="0" aria-pressed="${no}">Discard</button></div></div>`}).join('')}</div>`;

/* ---------- workout actions ---------- */
const blank=t=>({k:newKey(),t,w:'',r:'',rir:null,fail:false,done:false});
const mkItem=i=>({k:newKey(),ex:i.ex,t:{sets:i.sets,lo:i.lo,hi:i.hi,rest:i.rest,rir:i.rir},sets:Array.from({length:i.sets},()=>blank('work'))});
const exItem=id=>{const e=EX(id),p=planFor(id);return p?{...p}:{ex:id,sets:3,lo:e.cat==='Compound'?6:10,hi:e.cat==='Compound'?10:15,rir:e.cat==='Compound'?2:1,rest:e.rest}};
// Exercises the coach proposed that are not in the library yet are added to it here.
function materialize(items){
  let own=null;const out=items.map(i=>{if(i.ex)return i;const known=[...(own||[]),...lib()].find(e=>e.name.toLowerCase()===i.name.toLowerCase());let id=known?.id;
    if(!id){own=own||clone(Store.get('exercises',[]));id='c-'+uid();own.push({id,name:i.name,muscle:i.muscle,second:[],equip:i.equip,cat:i.rest>=110?'Compound':'Isolation',rest:i.rest})}
    return{...i,ex:id}});
  if(own)put('exercises',own);return out;
}
function start(name,items,rot){
  const a=active(),n=a?nDone(a):0,k=a?loose(a).length:0;name=name||'Workout';
  const go=()=>{put('active',{id:'w-'+uid(),dev:Store.dev,name,start:Date.now(),unit:unit(),rot:rot||null,items:materialize(items).map(mkItem)});show()};
  const show=()=>{closeAll();if(ui.tab!=='workout')ui.from=ui.tab;ui.tab='workout';follow();render();view.scrollTop=0};
  if(!a||(!a.items.length&&!a.edit)){ // an empty workout has nothing to lose
    const o=elsewhere().find(({v})=>Date.now()-(v.last||v.start)<DAY/2);if(!o)return go();
    return dialog(`${o.v.name} is open on another device`,`It has ${plural(nLogged(o.v),'logged set')}. Starting ${name} here won’t change it.`,[[`Continue ${o.v.name} here`,()=>A.take({v:o.k}),'main'],[`Start ${name} separately`,go],['Not now',()=>{}]]);
  }
  if(a.edit)return dialog(`You are editing ${a.name}`,'Save or cancel those edits before starting another workout.',[['Go to it',show,'main'],['Not now',()=>{}]]);
  dialog(`${a.name} is still open`,n||k?`It has ${[n?plural(n,'logged set'):'',k?`${plural(k,'set')} entered but not logged`:''].filter(Boolean).join(' and ')}.`:'No sets are logged in it yet.',[
    n||k?[`Save it and start ${name}`,()=>{if(k||odds(a).length||broken(a).length)return open({type:'finish',then:go});saveActive();go()},'main']:[`Replace it with ${name}`,go,'main'],
    ...(items.length?[['Add these exercises to it',()=>{const add=materialize(items).map(mkItem);mut(a=>a.items.push(...add),false);show();toast('Exercises added')}]]:[]),
    [`Go back to ${a.name}`,show],['Not now',()=>{}]]);
}
// Files the open workout under history, moves the split on if it was the next day, and returns the message to show.
function saveActive(){
  const a=active(),w=build(a);
  // Only the device that started a workout may save it under its own id, and only once. Any other copy gets a new id.
  if(!a.edit&&(a.dev!==Store.dev||Store.docs[w.id])){w.root=rootOf(a);w.id='w-'+uid()}
  put(w.id,w);let msg='Workout saved';
  const s=a.rot&&!a.edit&&splits().find(x=>x.id===a.rot.split);
  if(s&&nextDay(s).id===a.rot.day){const n=s.days[(s.days.findIndex(d=>d.id===a.rot.day)+1)%s.days.length];put('rotation',{...rotation(),next:{...rotation().next,[s.id]:n.id}});if(s.id===curSplit().id)msg+=`. Next up: ${n.name}`}
  put('active',null);return reconcile()||msg;
}
function mut(fn,draw=true){const a=clone(active());fn(a);put('active',a);if(draw)render()}
const blockNo=(a,i,x)=>i.n!=null?{n:i.n}:a.items.filter(q=>q.ex===i.ex).length>1?{n:a.items.slice(0,x).filter(q=>q.ex===i.ex).length}:{};
function build(a){
  return{id:a.id,name:a.name,start:a.start,dur:a.dur??Math.min(6*3600,Math.round(((a.last&&Date.now()-a.last>27e5?a.last:Date.now())-a.start)/1000)) /* left open for hours: count to the last set */,unit:a.unit,note:a.note||'',rot:a.rot||null,...(a.root?{root:a.root}:{}),...(a.joined?{joined:1}:{}),
    items:a.items.map((i,x)=>({k:i.k,ex:i.ex,...blockNo(a,i,x),sets:i.sets.filter(logged).map(s=>({k:s.k,...(s.alt?{alt:s.alt}:{}),t:s.t,...shownSet(s),rir:s.t==='warm'?null:s.rir,fail:s.fail}))})).filter(i=>i.sets.length)};
}
const toUnit=w=>w.unit===unit()?w:{...w,items:w.items.map(i=>({...i,sets:i.sets.map(s=>({...s,w:cv(s.w,w.unit,unit())}))}))};
function planSheet(src,name,items,vname){open({type:'plan',src,name,vname,items:clone(items),open:null,dirty:false})}
function daySheet(split,id,vr){const d=split.days.find(x=>x.id===id),v=d.vars.find(x=>x.id===vr)||varOf(d);planSheet({split:split.id,day:d.id,vr:v.id},d.name,v.items,v.name)}
const cur=()=>ui.stack.at(-1);
function editSplits(fn){const s=clone(splits());fn(s);put('splits',s)}
function saveDay(s){const items=materialize(s.items).map(({ex,sets,lo,hi,rir,rest})=>({ex,sets,lo,hi,rir,rest}));s.items=items;editSplits(all=>{const d=all.find(x=>x.id===s.src.split).days.find(x=>x.id===s.src.day);d.name=s.name.trim()||d.name;const v=d.vars.find(x=>x.id===s.src.vr);v.items=items;v.name=(s.vname||'').trim()||v.name});s.dirty=false}

/* One-tap RIR for the set just logged. The set carries the question, so it survives a refresh and reordering. */
function drawAsk(){
  const el=$('#rirask'),a=ui.tab==='workout'?active():null;let x=-1,i=-1;
  a?.items.forEach((it,n)=>it.sets.forEach((s,m)=>{if(s.ask&&s.done){x=n;i=m}}));
  el.hidden=x<0;if(x<0){el.innerHTML='';return}
  const it=a.items[x],D=`data-a="askRir" data-x="${x}" data-s="${i}"`;
  el.innerHTML=`<div class="row sp"><b id="rirq">${setName(it,i)} logged. Reps left?</b><button class="link" ${D} data-v="skip">Skip</button></div><div class="opts">${['f',0,1,2,3,4].map(v=>`<button ${D} data-v="${v}" class="${v===it.t.rir?'aim':''}" aria-label="${v==='f'?'To failure':`${v===4?'4 or more':v} in reserve`}">${v==='f'?'Fail':v===4?'4+':v}</button>`).join('')}</div>`;
}

/* rest timer: based on clock time, so it stays right if the screen sleeps */
let ac;const audio=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}};
function beep(){if(profile().sound===false||!ac)return;try{for(const t of[0,.25]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.2);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.2)}}catch{}}
const timer=()=>active()?.timer;
const left=t=>t.end?(t.end-Date.now())/1000:t.left;
function setTimer(t){const a=clone(active());if(!a)return;a.timer=t;put('active',a);drawRest()}
function startRest(x,secs){const a=active();setTimer({x,dur:secs,end:Date.now()+secs*1000,name:EX(a.items[x].ex).name})}
function drawRest(){
  const t=timer();restEl.hidden=!t;if(!t){restEl.innerHTML='';return}
  const a=active(),x=openX(a),it=a.items[x],i=it?openS(it):-1;
  restEl.innerHTML=`<div class="fill"></div><div class="in"><div class="grow"><time aria-label="Rest left"></time><span>${it&&i>=0?`Next: ${it.sets[i].t==='warm'?'warm-up':'set '+setLab(it,i)}, ${esc(EX(it.ex).name)}`:'Rest'}</span></div><button data-a="restAdj" data-v="-15" aria-label="15 seconds less">−15</button><button data-a="restAdj" data-v="15" aria-label="15 seconds more">+15</button><button data-a="restPause" aria-label="${t.end?'Pause':'Resume'}">${t.end?ico.pause:ico.play}</button><button data-a="restReset" aria-label="Restart rest">${ico.reset}</button><button data-a="restEnd" aria-label="Skip rest">${ico.x}</button></div>`;tick();
}
function tick(){
  const a=active();if(!a)return;const c=$('#clock'),nc=$('#nclock'),ms=$('#ministat');if(nc&&!a.edit)nc.textContent=navT(a);if(ms)ms.textContent=miniTxt(a);if(c&&!a.edit)c.textContent=clockTxt(a);
  const t=a.timer;if(!t)return;const l=left(t),tm=restEl.querySelector('time');if(!tm)return;
  if(l<=0){if(t.end){if(l>-3)beep();setTimer(null);toast('Rest over. Next set.')}return}
  tm.textContent=fmtT(l);restEl.querySelector('.fill').style.transform=`scaleX(${Math.min(1,l/t.dur)})`;
}
setInterval(tick,250);

/* ---------- taps ---------- */
// Redraws the open library in place and keeps the row of muscles where it was.
const libBox=q=>(cur()?.type==='library'?sheetEl:view).querySelector(q);
function libDraw(){const x=libBox('.chips').scrollLeft;if(cur()?.type==='library')sheet();else render();libBox('.chips').scrollLeft=x}
const A={
  hide(){ui.tab=ui.from||'home';render()},tab(d){const again=ui.tab===d.v;if(ui.tab!=='workout')ui.from=ui.tab;ui.tab=d.v;ui.wk=null;render();if(again)view.scrollTop=0},back,settings(){open({type:'settings'})},sync(){open({type:'sync'})},syncNow(){Store.retry()},
  // readiness
  checkin(){open({type:'checkin'})},skipReady(){checkin({skip:true});render();toast('Skipped for today',()=>{checkin(null);render()})},
  ready(d){const v=+d.v,r=today()||{};checkin({[d.k]:r[d.k]===v?null:v,kept:false});sheet();sheetEl.querySelector(`[data-a=ready][data-k=${d.k}][data-v="${v}"]`)?.focus({preventScroll:true})},
  sore(d){const l=today()?.sore||[];checkin({sore:l.includes(d.v)?l.filter(m=>m!==d.v):[...l,d.v],kept:false});sheet()},
  clearReady(){const old=today();checkin(null);pop();toast('Check-in cleared',()=>{checkin(old);render()})},
  adjust(){open({type:'adjust'})},sug(d){cur().off[d.v]=!d.k;sheet()},
  keepPlan(){checkin({kept:true});pop();toast('Keeping your plan')},
  useSug(){const s=cur(),x=nextDay(),v=varOf(x),items=applyChanges(v.items,changesToday().filter(c=>!s.off[c.i]));ui.stack.pop();planSheet({today:{split:curSplit().id,day:x.id}},x.name,items)},
  limit(d){const p=profile(),[lo,hi,by]=LIMIT_RANGE[d.f];put('profile',{...p,limits:{...p.limits,[d.f]:Math.min(hi,Math.max(lo,planLimits(p)[d.f]+by*d.v))}});sheet();sheetEl.querySelector(`[data-a=limit][data-f=${d.f}][data-v="${d.v}"]`)?.focus({preventScroll:true})},
  limitReset(){const{limits,...p}=profile();put('profile',p);sheet()},splits(){open({type:'splits'})},library(){ui.tab='library';render()},metric(d){ui.metric=d.v;render()},wk(d){ui.wk=+d.v;render()},allLifts(){ui.allLifts=!ui.allLifts;render()},demo(){demoOn=!(demoOn??!calm.matches);sheet()},history(){histN=60;open({type:'history'})},more(){histN+=60;sheet()},
  day(d){daySheet(curSplit(),d.v)},var(d){setVar(d.d,d.v);render()},
  startNext(){const s=curSplit(),x=nextDay(),v=varOf(x);start(x.name,v.items,{split:s.id,day:x.id})},startEmpty(){start('Workout',[])},
  exd(d){demoAt=0;open({type:'exercise',id:d.v});if(d.to)$('#log2').scrollIntoView({block:'start'})},wo(d){open({type:'detail',id:d.v})},
  clearDemo(){put('profile',{...profile(),demo:false});render();toast('Sample history cleared',()=>{put('profile',{...profile(),demo:true});render()})},
  showDemo(){put('profile',{...profile(),demo:true});render()},
  unit(d){if(d.v===unit())return;if(active())return toast('Finish your workout before changing units');put('profile',{...profile(),unit:d.v});render()},
  sound(d){put('profile',{...profile(),sound:!!+d.v});sheet()},
  // sets
  dlg(d){const f=dlgActs[d.v][1];closeDlg();f()},
  full(){ui.full=!ui.full;render()},
  toggleEx(d){const same=openX(active())===+d.x;follow();ui.x=same?-1:+d.x;render()},
  focus(d){ui.x=+d.x;ui.s=+d.s;ui.opts=false;render()},
  opts(){ui.opts=!ui.opts;render()},
  unfocus(){const a=active(),x=openX(a),i=openS(a.items[x]),s=a.items[x].sets[i];
    const need=(f,m)=>{$('#toast').className='';fieldErr(f,x,i,m);$(`#${f}${x}-${i}`).focus()};
    if(junk(s,'r'))return need('r',entryErr(s,'r'));
    if(!logged(s))return need('r','Enter the reps first');
    if(junk(s,'w'))return need('w',entryErr(s,'w'));
    if(!String(s.w).trim()&&!isBW(a.items[x].ex))return need('w','Enter the weight first');
    const{w,r}=shownSet(s),o=oddSet(a,x,i,w,r);
    if(o)return askOdd(x,i,w,r,o,()=>{mut(a=>{a.items[x].sets[i].ok=w+'x'+r},false);A.unfocus()},'Yes, update it');
    ui.x=x;ui.s=null;ui.opts=false;render()},
  bump(d){
    const el=$(`#${d.f}${d.x}-${d.s}`),it=active().items[d.x],g=ghost(it,+d.s),v=num(el.value,d.f)??g[d.f]??0,k=+d.v,max=d.f==='r'?ENTRY_MAX.r:ENTRY_MAX.w[a_unit()];
    const st=d.f==='r'?1:stepOf(k<0?v-.01:v),n=Math.min(max,Math.max(d.f==='r'?1:0,d.f==='r'?v+k:Math.round((v+k*st)*100)/100));
    el.value=n;mut(a=>{a.items[d.x].sets[d.s][d.f]=String(n)},false);fieldErr(d.f,d.x,d.s,'');refreshRows(+d.x)},
  exMenu(d){const x=+d.x,a=active(),it=a.items[x],n=a.items.length,mv=k=>()=>{ui.x=ui.s=null;mut(a=>{a.items.splice(x+k,0,...a.items.splice(x,1));if(a.timer)a.timer.x=a.timer.x===x?x+k:a.timer.x===x+k?x:a.timer.x})};
    dialog(EX(it.ex).name,'',[['History and records',()=>A.exd({v:it.ex,to:'log'})],['Swap for another exercise',()=>A.swap({x})],...(x?[['Move up',mv(-1)]]:[]),...(x<n-1?[['Move down',mv(1)]]:[]),['Remove from workout',()=>A.rmEx({x}),'danger'],['Close',()=>{}]])},
  swap(d){const id=active().items[d.x].ex;open({type:'library',pick:'swap',x:+d.x,not:id,m:EX(id).muscle||null})},
  planSwap(d){const i=cur().items[d.n];open({type:'library',pick:'planSwap',x:+d.n,not:i.ex,m:i.ex?EX(i.ex).muscle:i.muscle})},
  tick(d){
    audio();const x=+d.x,i=+d.s,a=active(),it=a.items[x],s=it.sets[i];
    if(s.done){ui.x=x;ui.s=i;return mut(a=>{const q=a.items[x].sets[i];q.done=false;delete q.ask})}
    const g=ghost(it,i),conf=s.ok&&s.ok===s.w+'x'+s.r,w=num(s.w)??(conf?Number(s.w):g.w),r=num(s.r,'r')??(conf?Number(s.r):g.r),need=(f,m)=>{ui.x=x;ui.s=i;render();$('#toast').className='';fieldErr(f,x,i,m);$(`#${f}${x}-${i}`).focus()};
    for(const f of['w','r'])if(junk(s,f))return need(f,entryErr(s,f));
    if(w==null)return need('w','Enter the weight first');
    if(!r||r<1)return need('r','Enter the reps first');
    const wr=w+'x'+Math.round(r),o=d.sure===wr?null:oddSet(a,x,i,w,Math.round(r));
    if(o){ui.x=x;ui.s=i;render();return askOdd(x,i,w,Math.round(r),o,()=>A.tick({x,s:i,sure:wr}),'Yes, log it')}
    // Stay on this exercise until it is finished, then open the next one with sets left.
    const rest=it.sets.some((q,j)=>j!==i&&!q.done),L=a.items,nx=rest?x:L.findIndex((q,j)=>j>x&&left0(q)),to=nx>=0?nx:L.findIndex((q,j)=>j!==x&&left0(q));
    ui.x=a.edit?x:to;ui.s=null;ui.opts=false;just=s.k;
    mut(a=>{const q=a.items[x].sets[i];q.w=String(w);q.r=String(Math.round(r));q.done=true;if(d.sure)q.ok=wr;for(const l of a.items)for(const z of l.sets)delete z.ask;if(!a.edit){if(q.t!=='warm'&&q.rir==null&&!q.fail)q.ask=1;a.last=Date.now();const more=a.items.some(left0),secs=q.t==='warm'?Math.min(60,it.t.rest):it.t.rest;a.timer=more?{x,dur:secs,end:Date.now()+secs*1000,name:EX(it.ex).name}:null}});
    const smooth=calm.matches?'auto':'smooth';just=null;
    // The next thing to do is always in view, above the rest timer and the question about the last set.
    if(to!==x&&to>=0)$('.ex.open')?.scrollIntoView({block:'start',behavior:smooth});else $('.focus [data-a=tick]')?.scrollIntoView({block:'nearest',behavior:smooth});
    const pr=setPR(records(hist(it.ex)),{t:s.t,w,r},isBW(it.ex));if(pr)toast(`${pr}: ${wt(w,it.ex)} × ${r}`);
  },
  askRir(d){mut(a=>{const s=a.items[d.x].sets[d.s];delete s.ask;if(d.v==='f'){s.fail=true;s.rir=0}else if(d.v!=='skip')s.rir=+d.v})},
  rir(d){mut(a=>{const s=a.items[d.x].sets[d.s];delete s.ask;if(d.v==='f'){s.fail=!s.fail;s.rir=s.fail?0:null}else{s.rir=!s.fail&&s.rir===+d.v?null:+d.v;s.fail=false}})},
  type(d){mut(a=>{const s=a.items[d.x].sets[d.s];s.t=d.v;if(d.v==='warm'){delete s.ask;s.rir=null;s.fail=false}})},
  rmSet(d){const old=active();ui.x=+d.x;ui.s=null;ui.opts=false;mut(a=>a.items[d.x].sets.splice(d.s,1));toast('Set removed',()=>{put('active',old);render()})},
  addSet(d){ui.x=+d.x;ui.s=null;mut(a=>a.items[d.x].sets.push(blank('work')))},
  addWarm(d){ui.x=+d.x;ui.s=null;mut(a=>{const l=a.items[d.x].sets;let n=l.findIndex(s=>s.t!=='warm');l.splice(n<0?l.length:n,0,blank('warm'))})},
  rmEx(d){const old=active();follow();mut(a=>{a.items.splice(d.x,1);a.timer=null});toast('Exercise removed',()=>{put('active',old);render()})},
  restGo(d){audio();startRest(+d.x,active().items[d.x].t.rest)},
  restAdj(d){const t={...timer()},v=+d.v;t.dur=Math.max(15,t.dur+v);if(t.end)t.end+=v*1000;else t.left=Math.max(1,t.left+v);const a=clone(active());a.timer=t;const it=a.items[t.x];if(it&&it.sets.some(s=>s.done&&isWork(s))&&t.dur>=30)it.t.rest=t.dur;put('active',a);drawRest();const b=view.querySelector(`[data-a=restGo][data-x="${t.x}"]`);if(b&&it)b.textContent='Rest '+fmtT(it.t.rest)},
  restPause(){audio();const t={...timer()};if(t.end){t.left=left(t);t.end=0}else t.end=Date.now()+t.left*1000;setTimer(t)},
  restReset(){const t={...timer()};if(t.end)t.end=Date.now()+t.dur*1000;else t.left=t.dur;setTimer(t)},
  restEnd(){setTimer(null)},
  finish(){open({type:'finish'})},
  discard(){
    const old=active(),n=nDone(old);
    const go=()=>{put('active',null);follow();render();toast(old.edit?'Edit cancelled':'Workout discarded',()=>{put('active',old);render()})};
    if(old.edit)return dialog('Cancel editing?','The saved workout stays as it was.',[['Keep editing',()=>{},'main'],['Cancel editing',go,'danger']]);
    if(!n)return go();
    dialog(`Discard ${old.name}?`,`${plural(n,'logged set')} will be deleted.`,[['Keep workout',()=>{},'main'],['Discard it',go,'danger']]);
  },
  inc(d){cur().inc[d.k]=d.v==='1';sheet()},
  fillSet(d){closeAll();ui.tab='workout';A.focus(d);$(`#${d.f}${d.x}-${d.s}`)?.focus()},
  save(){
    const s=cur(),a=active(),L=loose(a),b=taken(a,s.inc);
    if(broken(a).length){$('.sbody').scrollTop=0;return toast('Fix the marked sets first')}
    if(L.some(l=>s.inc[l.k]==null)){$('.sbody').scrollTop=0;return toast('Include or discard the unlogged sets first')}
    if(!build(b).items.length)return toast('Include at least one set, or go back and log one');
    const fin=()=>{put('active',b);const msg=saveActive();closeAll();follow();Store.later(50);if(s.then)s.then();else{ui.tab='home';render();view.scrollTop=0}toast(msg)};
    const O=odds(b);if(!O.length)return fin();
    dialog('Is that right?',O.slice(0,3).map(o=>`${fullTxt(o.w,o.r,o.ex)} on ${EX(o.ex).name}. ${o.why}`).join(' ')+(O.length>3?` And ${O.length-3} more like this.`:''),[['Yes, save',fin,'main'],['Go back',()=>{}]]);
  },
  // open workouts on several devices
  take(d){
    const o=elsewhere().find(o=>o.k===d.v);if(!o){render();return toast('That workout is no longer open there')}
    if(active()?.items.length)return toast('Finish your current workout first');
    // A new id, so the two copies can never replace each other. The shared root lets them be combined once finished.
    const v=withKeys(o.v);v.root=rootOf(v);v.id='w-'+uid();v.dev=Store.dev;put('active',v);put('moved-'+o.v.id,{to:v.id,has:entered(o.v)});if(o.k==='active-old')put('active-old',null);
    closeAll();ui.tab='workout';follow();render();view.scrollTop=0;Store.later(50);toast('Continuing here')},
  keepCopy(){mut(a=>{a.root=rootOf(a);a.id='w-'+uid();a.dev=Store.dev});toast('Kept. Both copies will be combined.')},
  dropCopy(){const old=active();put('active',null);follow();render();toast('Copy dropped',()=>{put('active',old);render()})},
  // past workouts
  rmWo(){
    const id=cur().id,old=Store.docs[id].v;if(!old)return back();
    dialog(`Delete ${old.name}?`,`${new Date(old.start).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}, ${plural(nSets(old),'working set')}. It will be removed from your history and records on all your devices.`,
      [['Keep workout',()=>{},'main'],['Delete workout',()=>{put(id,null);back();toast('Workout deleted',()=>{put(id,old);render()})},'danger']])},
  pickAlt(d){
    const id=cur().id,old=Store.docs[id].v,w=clone(old),l=w.items[d.x].sets,s=l[d.s],{alt,...main}=s;if(!alt)return sheet();
    if(d.v==='all')l.splice(d.s,1,main,...alt.map(q=>({k:newKey(),...q})));else l[d.s]=+d.v?{...main,...alt[d.v-1]}:main;
    put(id,w);render();toast(d.v==='all'?'Kept as separate sets':'Set updated',()=>{put(id,old);render()})},
  editWo(){const w=withKeys(Store.docs[cur().id].v);if(active()?.items.length)return toast('Finish your current workout first');follow();ui.x=0;
    put('active',{id:w.id,name:w.name,start:w.start,dur:w.dur,unit:w.unit,note:w.note,rot:w.rot,root:w.root,joined:w.joined,edit:true,items:w.items.map(i=>({k:i.k,n:i.n,ex:i.ex,t:(({sets,lo,hi,rest,rir})=>({sets,lo,hi,rest,rir}))(exItem(i.ex)),sets:i.sets.map(s=>({...s,w:String(s.w),r:String(s.r),done:true,ok:s.w+'x'+s.r}))}))});closeAll();ui.tab='workout';render()},
  repeat(){const w=all().find(x=>x.id===cur().id);planSheet({},w.name,w.items.map(i=>({...exItem(i.ex),sets:i.sets.filter(isWork).length||1})))},
  // library
  pick(d){open({type:'library',pick:d.v})},
  choose(d){
    const p=cur(),to=p.pick;ui.stack.pop();
    if(to==='active'){const n=active().items.length;ui.x=active().items.some(left0)?ui.x:n;mut(a=>a.items.push(mkItem(exItem(d.v))))}
    else if(to==='swap'){ // sets already logged stay with the exercise they were done on
      const old=active();follow();ui.x=p.x;
      mut(a=>{const it=a.items[p.x],done=it.sets.filter(s=>s.done),n=Math.max(1,it.sets.filter(s=>!s.done&&isWork(s)).length),nw=mkItem({...it.t,ex:d.v,sets:n,rest:EX(d.v).rest||it.t.rest});
        if(done.length){it.sets=done;a.items.splice(p.x+1,0,nw);ui.x=p.x+1}else a.items[p.x]=nw});
      return toast(`Swapped to ${EX(d.v).name}`,()=>{follow();put('active',old);render()})}
    else{const s=cur();if(to==='planSwap'){const i=s.items[p.x];s.items[p.x]={sets:i.sets,lo:i.lo,hi:i.hi,rir:i.rir,rest:EX(d.v).rest||i.rest,ex:d.v,name:EX(d.v).name,muscle:EX(d.v).muscle,equip:EX(d.v).equip}}else s.items.push({...clone(exItem(d.v)),name:EX(d.v).name,muscle:EX(d.v).muscle,equip:EX(d.v).equip});s.dirty=true;sheet()}
    toast(EX(d.v).name+(to==='planSwap'?' swapped in':' added'))},
  filter(d){const s=libS();s.m=s.m===d.v?null:d.v;libDraw()},
  fav(d){const f=favs();put('favs',f.includes(d.v)?f.filter(x=>x!==d.v):[...f,d.v]);if(cur()?.type==='library'||(!cur()&&ui.tab==='library'))libDraw();else{if(ui.tab==='library')$('#libl').innerHTML=libList(ui.lib);sheet()}},
  exNew(){const s=libS(),m=s.m;open({type:'exform',f:{name:s.q||'',muscle:MUSCLES.includes(m)?m:'Chest',second:[],equip:'Machine',cat:'Compound',note:''}})},
  exEdit(d){const e=EX(d.v);open({type:'exform',id:e.id,f:clone({note:'',...e,second:e.second||[]})})},
  second(d){const f=cur().f;f.second=f.second.includes(d.v)?f.second.filter(x=>x!==d.v):[...f.second,d.v];sheet()},
  exSave(){const s=cur(),f=s.f;f.name=f.name.trim();if(!f.name)return toast('Give it a name');if(lib().some(e=>e.id!==s.id&&e.name.toLowerCase()===f.name.toLowerCase()))return toast('That name is taken. Use a distinct one.');
    const id=s.id||'c-'+uid(),own=clone(Store.get('exercises',[])).filter(e=>e.id!==id);own.push({...f,id,second:f.second.filter(m=>m!==f.muscle),rest:s.id?EX(id).rest:f.cat==='Compound'?150:90});put('exercises',own);
    ui.stack.pop();if(!s.id&&cur()?.pick)return A.choose({v:id});render();toast('Exercise saved')},
  exOff(){const s=cur(),old=Store.get('exercises',[]);put('exercises',[...old.filter(e=>e.id!==s.id),{...EX(s.id),off:true}]);ui.stack.pop();ui.stack.pop();render();toast('Removed. Its history is kept.',()=>{put('exercises',old);render()})},
  // splits
  useSplit(d){put('rotation',{...rotation(),split:d.v});render()},
  editSplit(d){open({type:'split',id:d.v})},
  newSplit(){const id='s-'+uid();editSplits(s=>s.push({id,name:'My split',days:[{id:'d-'+uid(),name:'Day 1',vars:[{id:'v-'+uid(),name:'Standard',items:[]}]}]}));open({type:'split',id})},
  dayOf(d){daySheet(splits().find(s=>s.id===cur().id),d.v)},
  dayMove(d){const id=cur().id;editSplits(a=>{const l=a.find(s=>s.id===id).days,i=l.findIndex(x=>x.id===d.v);if(i>0)l.splice(i-1,0,...l.splice(i,1))});sheet()},
  dayAdd(){const id=cur().id;editSplits(a=>{const s=a.find(s=>s.id===id);s.days.push({id:'d-'+uid(),name:'Day '+(s.days.length+1),vars:[{id:'v-'+uid(),name:'Standard',items:[]}]})});sheet()},
  dayRm(d){const id=cur().id,old=splits();if(old.find(s=>s.id===id).days.length<2)return toast('A split needs at least one day');editSplits(a=>{const s=a.find(s=>s.id===id);s.days=s.days.filter(x=>x.id!==d.v)});sheet();toast('Day removed',()=>{put('splits',old);render()})},
  rmSplit(){const id=cur().id,old=splits();put('splits',old.filter(s=>s.id!==id));back();toast('Split deleted',()=>{put('splits',old);render()})},
  // plan editor
  planOpen(d){const s=cur();s.open=s.open===+d.n?null:+d.n;sheet()},
  step(d){const s=cur(),i=s.items[d.n],v=+d.v,f=d.f;s.dirty=true;
    if(f==='rest')i.rest=Math.min(480,Math.max(15,i.rest+15*v));else i[f]=Math.min({sets:10,lo:50,hi:60,rir:5}[f],Math.max(f==='rir'?0:1,i[f]+v));
    if(f==='lo'&&i.hi<i.lo)i.hi=i.lo;if(f==='hi'&&i.lo>i.hi)i.lo=i.hi;
    sheet();sheetEl.querySelector(`[data-a=step][data-f=${f}][data-v="${v}"]`)?.focus({preventScroll:true})},
  move(d){const s=cur(),n=+d.n,m=n+ +d.v;if(m<0||m>=s.items.length)return;s.items.splice(m,0,...s.items.splice(n,1));s.open=m;s.dirty=true;sheet()},
  planRm(d){const s=cur(),old=clone(s.items);s.items.splice(d.n,1);s.open=null;s.dirty=true;sheet();toast('Removed',()=>{s.items=old;sheet()})},
  planVar(d){const s=cur();if(s.dirty)saveDay(s);const x=srcDay(s.src),v=x.vars.find(v=>v.id===d.v);setVar(x.id,v.id);Object.assign(s,{src:{...s.src,vr:v.id},items:clone(v.items),vname:v.name,open:null});sheet()},
  addVar(){const s=cur();if(s.dirty)saveDay(s);const id='v-'+uid();editSplits(a=>{const x=a.find(q=>q.id===s.src.split).days.find(q=>q.id===s.src.day);x.vars.push({id,name:'Variation '+(x.vars.length+1),items:clone(s.items)})});A.planVar({v:id});toast('Copied. Change anything you like.')},
  rmVar(){const s=cur(),old=splits(),vr=s.src.vr;editSplits(a=>{const x=a.find(q=>q.id===s.src.split).days.find(q=>q.id===s.src.day);x.vars=x.vars.filter(v=>v.id!==vr)});s.dirty=false;A.planVar({v:srcDay(s.src).vars[0].id});toast('Variation deleted',()=>{put('splits',old);render()})},
  makeNext(){const s=cur().src;put('rotation',{...rotation(),split:s.split,next:{...rotation().next,[s.split]:s.day}});render();toast('Next up: '+srcDay(s).name)},
  planSave(){const s=cur();
    if(s.src.day)saveDay(s);else{const items=materialize(s.items),id=s.src.saved||'t-'+uid();s.items=items;put('saved',[...saved().filter(x=>x.id!==id),{id,name:s.name||'Workout',items}]);s.src={saved:id,...(s.src.today?{today:s.src.today}:{})};s.dirty=false}
    sheet();toast(s.src.saved?'Saved. Find it in the Workout tab.':'Changes saved')},
  planStart(){const s=cur(),nx=s.src.day&&s.src.split===rotation().split&&nextDay().id===s.src.day;start(s.name.trim(),s.items,nx?{split:s.src.split,day:s.src.day}:s.src.today||null)},
  saved(d){const w=saved().find(x=>x.id===d.v);planSheet({saved:w.id},w.name,w.items)},
  rmSaved(){const id=cur().src.saved,old=saved();put('saved',old.filter(x=>x.id!==id));pop();toast('Deleted',()=>{put('saved',old);render()})},
  // coach
  prompt(d){ask(d.v)},stop(){Coach.ctl?.abort()},askEx(d){ask(`How am I progressing on ${EX(d.v).name}, and what should I aim for next time?`)},
  newChat(){const old=chat();Coach.ctl?.abort();busy=null;put('chat',[]);render();toast('Chat cleared',()=>{put('chat',old);render()})},
  review(d){const p=chat()[d.v].plan;planSheet({ai:JSON.stringify(p)},p.name,p.items)},
  planGo(d){const p=chat()[d.v].plan,l=issues(p.items),go=()=>start(p.name,p.items,null);if(!l.length)return go();
    dialog('Start this workout as it is?',l.slice(0,3).map(x=>x.title+'.').join(' ')+(l.length>3?` And ${l.length-3} more.`:''),[['Review and edit',()=>A.review(d),'main'],['Start anyway',go],['Not now',()=>{}]])},
  planNo(d){const c=clone(chat()),m=c[d.v];if(m.no)delete m.no;else m.no=true;put('chat',c);render()},
  fixPlan(d){const p=chat()[d.v].plan;ask(`Please adjust "${p.name}". These points came up: ${issues(p.items).map(x=>x.title).join('; ')}. Tell me what you changed and why.`)},
  retry(){const c=chat(),i=c.findLastIndex(m=>m.me);if(i<0||busy)return;const t=c[i].text;put('chat',c.slice(0,i));ask(t)}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.({...b.dataset})});
dlg.addEventListener('click',e=>{if(e.target===dlg)closeDlg()});
view.addEventListener('scroll',()=>app.classList.toggle('scrolled',view.scrollTop>24),{passive:true});
document.addEventListener('submit',e=>{e.preventDefault();ask($('#ask').value)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!dlg.hidden)closeDlg();else if(ui.stack.length)back()}
  if(e.target.id==='ask'&&e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();ask(e.target.value)}
  if(e.key==='Enter'&&e.target.dataset?.i==='w'){e.preventDefault();$('#r'+e.target.id.slice(1)).focus()}
  else if(e.key==='Enter'&&e.target.dataset?.i==='r')e.target.blur();
});
document.addEventListener('focusin',e=>{if(e.target.matches?.('.focus input'))e.target.select()});
// While typing, a message goes away as soon as the entry is right. New ones wait until the box is left.
function entry(e,d,f){if(!active())return render(); // finished or dropped in another window meanwhile
  mut(a=>{a.items[d.x].sets[d.s][f]=e.value},false);if(!entryErr(active().items[d.x].sets[d.s],f))fieldErr(f,d.x,d.s,'')}
function fieldErr(f,x,i,msg){const p=$(`#e${f}${x}-${i}`),e=$(`#${f}${x}-${i}`);if(!p||!e)return;p.textContent=msg;p.hidden=!msg;e.setAttribute('aria-invalid',!!msg)}
const IN={
  w(e,d){entry(e,d,'w')},r(e,d){entry(e,d,'r')},
  draft(e){ui.draft=e.value;grow(e)},q(e){libS().q=e.value;libBox('#libl').innerHTML=libList(libS())},eq(e){libS().e=e.value;libDraw()},
  pname(e){cur().name=e.value;touch()},vname(e){cur().vname=e.value;touch()},f(e,d){cur().f[d.k]=e.value;if(d.k==='muscle')sheet()},
  sname(e){const id=cur().id;editSplits(a=>{a.find(s=>s.id===id).name=e.value||'My split'})},
  p(e,d){put('profile',{...profile(),[d.k]:e.value})},note(e){mut(a=>{a.note=e.value},false)}
};
function touch(){const s=cur();if(s.dirty)return;s.dirty=true;const f=$('.sfoot');if(!f.querySelector('[data-a=planSave]'))f.insertAdjacentHTML('afterbegin','<button class="btn alt" data-a="planSave">Save changes</button>')}
document.addEventListener('input',e=>{const f=IN[e.target.dataset?.i];if(f)f(e.target,e.target.dataset)});
// Updates the later sets' suggested numbers in place, so the keyboard and the tapped button survive.
function refreshRows(x){const it=active()?.items[x];it?.sets.forEach((_,i)=>{const e=$(`#v${x}-${i}`);if(e)e.textContent=nowTxt(it,i)})}
document.addEventListener('change',e=>{if(e.target.matches?.('.focus input')){const{i:f,x,s}=e.target.dataset,q=active()?.items[x]?.sets[s];if(q)fieldErr(f,x,s,entryErr(q,f));refreshRows(+x)}});

/* ---------- keyboard ---------- */
// iOS lays the keyboard over the page. The app is resized to what is left, and the box being typed in stays in view.
function fit(){
  const v=window.visualViewport,r=document.documentElement;if(!v||v.scale>1.05)return;
  const typing=document.activeElement?.matches?.('input,textarea'),kb=typing&&(innerHeight-v.height>120||innerHeight<tall-120),was=r.classList.contains('kb');
  if(!typing)tall=Math.max(innerHeight,v.height);
  r.classList.toggle('kb',!!kb);
  if(innerHeight-v.height>120){r.style.setProperty('--h',v.height+'px');r.style.setProperty('--top',v.offsetTop+'px')}else{r.style.removeProperty('--h');r.style.removeProperty('--top')}
  if(kb&&!was)document.activeElement.closest('.big2,.field,.ask,.search')?.scrollIntoView({block:'nearest'});
}
let tall=innerHeight;
for(const e of['resize','scroll'])window.visualViewport?.addEventListener(e,fit);
addEventListener('orientationchange',()=>{tall=0});document.addEventListener('focusout',()=>setTimeout(fit,60));

/* ---------- start ---------- */
// Which exercise and set were open, kept on this device only, so a refresh returns to the same spot.
const PLACE='optimal.place';let place='';
function keepPlace(){const a=active(),p=a?JSON.stringify({id:a.id,x:ui.x,s:ui.s}):'';if(p!==place)try{localStorage.setItem(PLACE,place=p)}catch{}}
function resume(){
  const a=active();if(!a?.items.length)return false;
  ui.tab='workout';try{const p=JSON.parse(localStorage.getItem(PLACE)||'{}');if(p.id===a.id&&p.x>=0&&a.items[p.x]){ui.x=p.x;ui.s=p.s}}catch{}
  return true;
}
let booted=false;
function go(){booted=true;render()}
function boot(d){
  if(d?.ui)ui={...ui,...d.ui,stack:(d.ui.stack||[]).filter(s=>SHEETS[s.type])};
  Store.load();Store.clash=combineWorkouts;
  const back=!d?.ui&&resume();
  Store.onRemote=()=>{cache=null;const said=reconcile();if(said)setTimeout(()=>toast(said));const f=document.activeElement;if(booted&&f?.matches?.('input,textarea,select'))return;go()};
  Store.onStatus=()=>{saveNote();if(['settings','sync'].includes(cur()?.type)&&!document.activeElement?.matches?.('input,textarea,select'))sheet()};
  if(!Store.fresh||!window.claude?.use){go();if(back)$('.ex.open')?.scrollIntoView({block:'start'})}else setTimeout(()=>{if(!booted)go()},10000);
  Store.connect();
}
window.claude?.hot?.snapshot?.(()=>({ui:clone(ui)}));
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);

// Screens and interaction. State lives in Store; this file draws it and handles taps.
const $=s=>document.querySelector(s),view=$('#view'),sheetEl=$('#sheet'),restEl=$('#rest');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const I=(d,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ico={
 home:I('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),lift:I('<path d="M2 12h20M6 6v12M18 6v12M9.500 8.500v7M14.500 8.500v7"/>'),coach:I('<path d="M4 5h16v11H11l-5 4v-4H4z"/>'),
 gear:I('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>'),
 back:I('<path d="M15 5l-7 7 7 7"/>'),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),ck:I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),plus:I('<path d="M12 5v14M5 12h14"/>'),
 next:I('<path d="M9 5l7 7-7 7"/>',18),up:I('<path d="M12 19V5M6 11l6-6 6 6"/>',18),down:I('<path d="M12 5v14M6 13l6 6 6-6"/>',18),
 star:I('<path d="M12 4l2.500 5.200 5.700.7-4.200 3.900 1.100 5.700-5.100-2.800-5.100 2.800L8 13.800 3.800 9.900l5.700-.7z"/>'),
 starOn:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.900 6 6.600.8-4.900 4.500 1.300 6.600L12 17.700 6.100 20.900l1.300-6.600L2.500 9.800 9.100 9z"/></svg>',
 pause:I('<path d="M8 5v14M16 5v14"/>'),play:I('<path d="M7 4l12 8-12 8z"/>'),reset:I('<path d="M4 12a8 8 0 1 0 3-6.200L4 8M4 3v5h5"/>'),send:I('<path d="M12 20V5M5 12l7-7 7 7"/>'),stop:I('<path d="M7 7h10v10H7z"/>')};

let ui={tab:'home',stack:[],strip:null,draft:'',vars:{}};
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
function lib(archived){const own=Store.get('exercises',[]),m=new Map(LIBRARY.map(e=>[e.id,e]));own.forEach(e=>m.set(e.id,e));return[...m.values()].filter(e=>archived||!e.off).sort((a,b)=>a.name.localeCompare(b.name))}
const EX=id=>lib(true).find(e=>e.id===id)||{id,name:'Removed exercise',muscle:'',second:[],equip:'',cat:'',rest:120};
const isBW=id=>EX(id).equip==='Bodyweight';
const varOf=d=>d.vars.find(v=>v.id===ui.vars[d.id])||d.vars[0];
const realWorkouts=()=>Object.keys(Store.docs).filter(k=>k.startsWith('w-')&&Store.docs[k].v).map(k=>Store.docs[k].v);
function all(){ // every workout in the display unit, sample ones included until cleared
  if(cache)return cache;
  const real=realWorkouts(),u=unit();
  const demo=profile().demo===false?[]:demoWorkouts(Math.min(Date.now(),...real.map(w=>w.start),active()?.start||Infinity));
  return cache=[...real,...demo].map(w=>w.unit===u?w:{...w,unit:u,items:w.items.map(i=>({...i,sets:i.sets.map(s=>({...s,w:cv(s.w,w.unit,u)}))}))}).sort((a,b)=>b.start-a.start);
}
function put(id,v){Store.put(id,v);cache=null}
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const mins=s=>s>=3600?`${Math.floor(s/3600)} h ${Math.round(s%3600/60)} min`:`${Math.max(1,Math.round(s/60))} min`;
const ago=t=>{const a=new Date(t),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);const d=Math.round((b-a)/DAY);return d<=0?'Today':d===1?'Yesterday':d<7?`${d} days ago`:a.toLocaleDateString(undefined,{month:'short',day:'numeric',year:a.getFullYear()===b.getFullYear()?undefined:'numeric'})};
const lago=t=>ago(t).replace(/^(T|Y)/,c=>c.toLowerCase());
const wt=(w,ex)=>isBW(ex)?(w?'+'+w:'BW'):w;
const setTxt=(s,ex)=>`${wt(s.w,ex)} × ${s.r}`;
const tagTxt=s=>[s.t==='drop'?'drop set':s.t==='rp'?'rest-pause':s.t==='warm'?'warm-up':'',s.fail?'to failure':s.rir!=null?`${s.rir===4?'4+':s.rir} RIR`:''].filter(Boolean).join(', ');
const nSets=w=>w.items.reduce((a,i)=>a+i.sets.filter(isWork).length,0),vol=w=>w.items.reduce((a,i)=>a+volume(i.sets),0);
const big=n=>n>=10000?r1(n/1000)+'k':Math.round(n).toLocaleString();
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const dose=i=>`${i.sets} × ${i.lo===i.hi?i.lo:i.lo+'–'+i.hi}`;

let toastT;function toast(msg,undo){const t=$('#toast');t.textContent='';t.append(msg);if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{undo();t.className=''};t.append(b)}t.className='on';clearTimeout(toastT);toastT=setTimeout(()=>t.className='',undo?6000:2800)}

/* ---------- drawing ---------- */
const TABS=[['home','Home',ico.home],['workout','Workout',ico.lift],['coach','Coach',ico.coach]];
function render(){
  const y=view.scrollTop,same=view.dataset.tab===ui.tab;
  $('#nav').innerHTML=TABS.map(([id,l,i])=>`<button data-a="tab" data-v="${id}" ${ui.tab===id?'aria-current="page"':''}>${i}${l}</button>`).join('');
  view.innerHTML={home,workout,coach}[ui.tab]();
  view.dataset.tab=ui.tab;view.scrollTop=same?y:0;
  if(ui.tab==='coach'){const l=$('#log');if(l&&chat().length)l.scrollTop=l.scrollHeight;grow($('#ask'))}
  drawRest();sheet();
}
let sheetKey='';
function sheet(){
  const s=ui.stack.at(-1);$('#app').inert=!!s;
  if(!s){sheetEl.hidden=true;sheetEl.innerHTML='';sheetKey='';return}
  const key=ui.stack.length+s.type,same=key===sheetKey,y=same?$('.sbody')?.scrollTop:0;
  const o=SHEETS[s.type](s);
  sheetEl.innerHTML=`<header class="shead"><button class="ic" data-a="back" aria-label="Back">${ui.stack.length>1?ico.back:ico.x}</button><h2>${esc(o.title)}</h2>${o.act||''}</header><div class="sbody">${o.body}</div>${o.foot?`<footer class="sfoot">${o.foot}</footer>`:''}`;
  sheetEl.hidden=false;sheetEl.setAttribute('aria-label',o.title);
  if(!same){sheetEl.classList.remove('in');void sheetEl.offsetWidth;sheetEl.classList.add('in');sheetEl.querySelector('.ic').focus({preventScroll:true})}
  sheetKey=key;$('.sbody').scrollTop=y||0;
}
const open=s=>{ui.stack.push(s);sheet()};
const back=()=>{ui.stack.pop();render()};
const closeAll=()=>{ui.stack=[]};

function home(){
  const p=profile(),s=curSplit(),d=nextDay(),v=varOf(d),ws=all(),wk=ws.filter(w=>Date.now()-w.start<7*DAY),a=active(),h=new Date().getHours();
  const hi=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(p.name?', '+esc(p.name):'');
  return`<section class="hero">
  <div class="row sp"><div class="logo"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="8" fill="none" stroke="#fff" stroke-width="5.500"/></svg>OPTIMAL</div><button class="ic" data-a="settings" aria-label="Profile and settings">${ico.gear}</button></div>
  <p class="greet">${hi}</p>
  <div class="bar" role="group" aria-label="Your rotation" style="--w:${60+s.days.length*52}px">${s.days.map(x=>`<button class="plate ${x.id===d.id?'next':''}" data-a="day" data-v="${esc(x.id)}" aria-label="${esc(x.name)}${x.id===d.id?', next up':''}">${esc(x.name)}</button>`).join('')}</div>
  <h1>Next up: ${esc(d.name)}</h1>
  <button class="row" data-a="splits" style="min-height:44px;color:#e6ecff">${esc(s.name)} split ${ico.next}</button>
  ${d.vars.length>1?`<div class="chips" role="group" aria-label="Workout variation">${d.vars.map(x=>`<button class="chip" data-a="var" data-d="${esc(d.id)}" data-v="${esc(x.id)}" aria-pressed="${x.id===v.id}">${esc(x.name)}</button>`).join('')}</div>`:''}
  <ul class="exl">${v.items.map(i=>`<li><span>${esc(EX(i.ex).name)}</span><span class="num">${dose(i)}</span></li>`).join('')||'<li>No exercises yet. Tap the plate to add some.</li>'}</ul>
  ${a?`<button class="btn white" data-a="tab" data-v="workout">Continue ${esc(a.name)}</button>`:`<button class="btn white" data-a="startNext" ${v.items.length?'':'disabled'}>Start workout</button>`}
  </section>
  <section class="stats" aria-label="Last 7 days"><div><b class="num">${wk.length}</b><span>workouts, 7 days</span></div><div><b class="num">${wk.reduce((x,w)=>x+nSets(w),0)}</b><span>working sets</span></div><div><b class="num">${big(wk.reduce((x,w)=>x+vol(w),0))}</b><span>${unit()} lifted</span></div></section>
  ${ws.some(w=>w.demo)?`<div class="pad" style="padding-bottom:0"><div class="note">Showing sample history so you can explore. <button class="link" data-a="clearDemo">Clear it and start fresh</button></div></div>`:''}
  <section class="sec"><div class="row sp"><h2>Recent workouts</h2>${ws.length>4?'<button class="link" data-a="history">See all</button>':''}</div>${ws.length?ws.slice(0,4).map(wrow).join(''):'<p class="mute">Your finished workouts appear here.</p>'}</section>
  <section class="sec" style="padding-bottom:28px"><h2>Browse</h2>
  <button class="li" data-a="library"><span class="grow"><b>Exercise library</b><span class="mute">${lib().length} exercises, ${plural(favs().length,'favorite')}</span></span>${ico.next}</button>
  <button class="li" data-a="day" data-v="${esc(d.id)}"><span class="grow"><b>Workout variations</b><span class="mute">Edit ${esc(d.name)} or add your own version</span></span>${ico.next}</button>
  <button class="li" data-a="splits"><span class="grow"><b>Training splits</b><span class="mute">Switch, customize or build one</span></span>${ico.next}</button></section>`;
}
function wrow(w){const n=workoutPRs(all(),w,isBW).length;return`<button class="li" data-a="wo" data-v="${esc(w.id)}"><span class="grow"><b>${esc(w.name)}${w.demo?' <span class="mute" style="font-weight:500">sample</span>':''}</b><span class="mute">${ago(w.start)}, ${plural(nSets(w),'set')}, ${mins(w.dur)}</span></span>${n?`<span class="pr">${plural(n,'PR')}</span>`:''}${ico.next}</button>`}

/* workout tab */
function hist(ex,a=active()){return sessions(all(),ex,a?{before:a.start,not:a.id}:{})}
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return Number.isFinite(n)&&n>=0?n:null};
// Grey numbers shown in empty boxes: last session's set, or this session's weight if it was changed.
function ghost(it,si){
  const h=hist(it.ex)[0]?.sets||[],s=it.sets[si],pick=t=>h.filter(x=>t?x.t==='warm':isWork(x));
  if(s.t==='warm'){const wi=it.sets.slice(0,si).filter(x=>x.t==='warm').length,p=pick(true)[wi];if(p)return{w:p.w,r:p.r,prev:p};const top=pick(false)[0]?.w;return top?{w:Math.round(top*[.5,.7,.85][Math.min(wi,2)]/5)*5,r:[10,5,3][Math.min(wi,2)]}:{w:null,r:10}}
  const k=it.sets.slice(0,si).filter(isWork).length,H=pick(false),p=H[k],before=it.sets.slice(0,si).filter(isWork).at(-1),bg=before&&ghost(it,it.sets.indexOf(before));
  const bw=before&&num(before.w),changed=bw!=null&&bw!==H[k-1]?.w;
  return{w:changed?bw:p?.w??H.at(-1)?.w??(isBW(it.ex)?0:bg?.w??null),r:p?.r??it.t.lo,prev:p};
}
function workout(){
  const a=active();if(!a)return idle();
  return`<header class="whead"><div class="grow"><h2>${esc(a.name)}</h2><span class="mute num" id="clock">${a.edit?'Editing '+ago(a.start):fmtT((Date.now()-a.start)/1000)}</span></div><button class="btn" data-a="finish">${a.edit?'Save':'Finish'}</button></header>
  ${a.items.map(exBlock).join('')}
  <div class="pad gap8"><button class="btn alt" data-a="pick" data-v="active">${ico.plus} Add exercise</button><button class="link danger" style="justify-content:center" data-a="discard">${a.edit?'Cancel editing':'Discard workout'}</button></div>`;
}
function exBlock(it,x){
  const e=EX(it.ex),h=hist(it.ex),rec=records(h);let n=0;
  return`<section class="ex" data-x="${x}"><div class="row sp"><button class="exname grow" data-a="exd" data-v="${esc(it.ex)}">${esc(e.name)}</button><button class="ic mute" data-a="rmEx" data-x="${x}" aria-label="Remove ${esc(e.name)}">${ico.x}</button></div>
  <p class="mute">Target ${dose(it.t)} at ${it.t.rir} RIR${h[0]?`. Last time: ${lago(h[0].date)}${h[0].demo?' (sample)':''}`:''}</p>
  <p class="tip">${esc(suggest(h,it.t,a_unit(),e.equip))}</p>
  <div class="sethd"><span>Set</span><span>Last</span><span>${a_unit()}</span><span>Reps</span><span>RIR</span><span></span></div>
  ${it.sets.map((s,i)=>{const g=ghost(it,i),wk=isWork(s);if(wk)n++;const lab={warm:'W',work:n,drop:'D',rp:'RP'}[s.t];
    const val={t:s.t,w:num(s.w)??0,r:num(s.r)??0},pr=s.done&&setPR(rec,val,isBW(it.ex)),k=x+'-'+i,op=ui.strip===k;
    return`<div class="set ${s.t} ${s.done?'done':''}"><button class="badge" data-a="strip" data-k="${k}" aria-label="Set ${lab}, change type" aria-expanded="${op}">${lab}</button><span class="prev num">${pr?`<span class="pr" title="${pr}">PR</span>`:g.prev?setTxt(g.prev,it.ex):'–'}</span>
    <input id="w${k}" data-i="w" data-x="${x}" data-s="${i}" inputmode="decimal" autocomplete="off" enterkeyhint="next" aria-label="Weight" value="${esc(s.w)}" placeholder="${g.w==null?'–':wt(g.w,it.ex)}">
    <input id="r${k}" data-i="r" data-x="${x}" data-s="${i}" inputmode="numeric" autocomplete="off" enterkeyhint="done" aria-label="Reps" value="${esc(s.r)}" placeholder="${g.r??'–'}">
    <button class="rir" data-a="strip" data-k="${k}" aria-label="Reps in reserve">${s.fail?'Fail':s.rir==null?'<span class="mute">–</span>':s.rir===4?'4+':s.rir}</button>
    <button class="ck" data-a="tick" data-x="${x}" data-s="${i}" aria-label="${s.done?'Set done, undo':'Mark set done'}" aria-pressed="${s.done}">${ico.ck}</button></div>
    ${op?`<div class="strip">${s.t==='warm'?'':`<span class="small">How many more reps could you have done?</span><div class="opts"><button data-a="rir" data-x="${x}" data-s="${i}" data-v="f" aria-pressed="${s.fail}">Failure</button>${[0,1,2,3,4].map(v=>`<button data-a="rir" data-x="${x}" data-s="${i}" data-v="${v}" aria-pressed="${!s.fail&&s.rir===v}">${v===4?'4+':v}</button>`).join('')}</div>`}
    <div class="opts">${[['warm','Warm-up'],['work','Working'],['drop','Drop set'],['rp','Rest-pause']].map(([t,l])=>`<button data-a="type" data-x="${x}" data-s="${i}" data-v="${t}" aria-pressed="${s.t===t}">${l}</button>`).join('')}</div><button class="danger" data-a="rmSet" data-x="${x}" data-s="${i}">Remove this set</button></div>`:''}`}).join('')}
  <div class="exft"><button data-a="addWarm" data-x="${x}">+ Warm-up</button><button data-a="addSet" data-x="${x}">+ Set</button><button data-a="restGo" data-x="${x}">Rest ${fmtT(it.t.rest)}</button></div></section>`;
}
const a_unit=()=>active()?.unit||unit();
function idle(){
  const d=nextDay(),sv=saved(),ws=all();
  return`<div class="pad stack"><h1>Workout</h1><button class="btn" data-a="startNext" ${varOf(d).items.length?'':'disabled'}>Start ${esc(d.name)}</button><button class="btn alt" data-a="startEmpty">Start an empty workout</button><p class="mute">Extra workouts never change what comes next in your split.</p></div>
  <section class="sec"><h2>Saved workouts</h2>${sv.map(w=>`<button class="li" data-a="saved" data-v="${esc(w.id)}"><span class="grow"><b>${esc(w.name)}</b><span class="mute">${plural(w.items.length,'exercise')}</span></span>${ico.next}</button>`).join('')||'<p class="mute">Workouts you save from the coach appear here.</p>'}</section>
  <section class="sec" style="padding-bottom:28px"><h2>History</h2>${ws.slice(0,30).map(wrow).join('')||'<p class="mute">Finish a workout and it appears here.</p>'}${ws.length>30?'<button class="link" data-a="history">See all</button>':''}</section>`;
}

/* coach tab */
const PROMPTS=['What should I focus on in my next workout?','Build me a complete chest and triceps workout','I want a shorter workout today because I’m fatigued','Create a lower-body workout that emphasizes glutes','Give me a science-based core workout'];
const md=t=>{let o='',ul=false;for(const l of esc(t).split('\n')){const b=l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/),f=(b?b[1]:l).replace(/^#+\s*/,'').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');if(b){if(!ul)o+='<ul>';ul=true;o+=`<li>${f}</li>`}else{if(ul)o+='</ul>';ul=false;if(f.trim())o+=`<p>${f}</p>`}}return o+(ul?'</ul>':'')};
const wcard=(m,i)=>`<div class="wcard"><h3>${esc(m.plan.name)}</h3><ol>${m.plan.items.map(x=>`<li><div class="row sp"><b>${esc(x.name)}</b><span class="num">${dose(x)}</span></div><p class="mute">${esc(x.muscle)}. Rest ${fmtT(x.rest)}, ${x.rir} RIR</p>${x.why?`<p class="small">${esc(x.why)}</p>`:''}</li>`).join('')}</ol><button class="btn" data-a="review" data-v="${i}">Review and start</button></div>`;
function coach(){
  const c=chat();
  return`<div id="coach"><header class="whead"><h2 class="grow">Coach</h2>${c.length?`<button class="link" data-a="newChat">New chat</button>`:''}</header>
  <div id="log">${c.length?c.map((m,i)=>`<div class="msg ${m.me?'me':''}">${m.me?esc(m.text):md(m.text)}${m.plan?wcard(m,i):''}</div>`).join(''):`<div class="stack"><h1>Ask about your training or get a workout built.</h1><p class="mute">Answers come from Claude, using your logged sets, records and split. The first question asks your permission and counts toward your Claude usage.</p><div>${PROMPTS.map(p=>`<button class="li" data-a="prompt" data-v="${esc(p)}"><span class="grow">${esc(p)}</span>${ico.next}</button>`).join('')}</div></div>`}${busy?`<div class="msg" id="live">${liveHTML()}</div>`:''}</div>
  <form class="ask" data-f="ask"><textarea id="ask" data-i="draft" rows="1" aria-label="Message the coach" placeholder="Ask the coach">${esc(ui.draft)}</textarea>${busy?`<button type="button" class="btn alt" data-a="stop" aria-label="Stop">${ico.stop}</button>`:`<button class="btn" aria-label="Send">${ico.send}</button>`}</form></div>`;
}
const liveHTML=()=>{const p=parseReply(busy.text,[],false);return(p.text?md(p.text):'')+(p.building?'<p class="mute">Building your workout…</p>':p.text?'':'<p class="mute">Reading your log…</p>')};
const grow=t=>{if(t){t.style.height='auto';t.style.height=t.scrollHeight+2+'px'}};
async function ask(text){
  text=text.trim();if(!text||busy)return;
  ui.draft='';ui.tab='coach';closeAll();const token=busy={text:''};
  put('chat',[...chat(),{me:true,text}].slice(-40));render();
  let m;
  try{
    const ctx=coachContext({profile:profile(),unit:unit(),all:all(),split:curSplit(),next:nextDay(),lib:lib(),active:active(),favs:favs()});
    const r=await Coach.ask(chat(),ctx,t=>{if(busy!==token)return;busy.text=t;const el=$('#live'),l=$('#log');if(el){const end=l.scrollHeight-l.scrollTop-l.clientHeight<90;el.innerHTML=liveHTML();if(end)l.scrollTop=l.scrollHeight}});
    m=parseReply(r.text,lib(),true);if(r.truncated&&!m.plan)m.text+='\n\n(Cut short. Ask for less at a time.)';
  }catch(e){
    const part=e?.text?parseReply(e.text,lib(),false).text:'';
    m={text:(part+(e?.code==='cancelled'?(part?'':'Stopped.'):'\n\n'+(COACH_ERR[e?.code]||(e?.code==='none'?e.message:'The coach could not answer just now. Check your connection and try again. Logging still works.')))).trim()};
  }
  if(busy!==token)return;
  busy=null;put('chat',[...chat(),{me:false,text:m.text,...(m.plan?{plan:m.plan}:{})}].slice(-40));
  const typing=document.activeElement?.closest?.('.ex');if(ui.tab==='coach'||!typing)render();
}

/* ---------- sheets ---------- */
const stepper=(l,v,f,i)=>`<div class="step"><span>${l}</span><div><button data-a="step" data-f="${f}" data-n="${i}" data-v="-1" aria-label="Less: ${l}">−</button><output class="num">${v}</output><button data-a="step" data-f="${f}" data-n="${i}" data-v="1" aria-label="More: ${l}">+</button></div></div>`;
const iname=i=>i.ex?EX(i.ex).name:i.name;
const srcDay=s=>{const sp=splits().find(x=>x.id===s.split);return sp?.days.find(d=>d.id===s.day)};
const SHEETS={
  plan(s){ // review and edit any workout before starting it
    const d=s.src.day&&srcDay(s.src),nx=d&&s.src.split===rotation().split&&nextDay().id===d.id;
    const body=`<div class="stack"><label class="field">Workout name<input id="pname" data-i="pname" maxlength="50" value="${esc(s.name)}"></label>
    ${d?`<div class="chips">${d.vars.map(v=>`<button class="chip" data-a="planVar" data-v="${esc(v.id)}" aria-pressed="${v.id===s.src.vr}">${esc(v.name)}</button>`).join('')}<button class="chip" data-a="addVar">+ Variation</button></div>${s.src.vr!==d.vars[0].id?`<div class="row"><label class="field grow">Variation name<input id="vname" data-i="vname" maxlength="30" value="${esc(s.vname)}"></label><button class="link danger" data-a="rmVar" style="align-self:end">Delete variation</button></div>`:''}`:''}
    <div>${s.items.map((i,n)=>`<div class="pi"><button class="li" style="border:0;padding:4px 0" data-a="planOpen" data-n="${n}" aria-expanded="${s.open===n}"><span class="grow"><b>${esc(iname(i))}</b><span class="mute num">${dose(i)}, rest ${fmtT(i.rest)}, ${i.rir} RIR</span></span>${s.open===n?I('<path d="M6 15l6-6 6 6"/>',18):I('<path d="M6 9l6 6 6-6"/>',18)}</button>
    ${s.open===n?`<div class="ed">${i.why?`<p class="small">${esc(i.why)}</p>`:''}${stepper('Sets',i.sets,'sets',n)}${stepper('Lowest reps',i.lo,'lo',n)}${stepper('Highest reps',i.hi,'hi',n)}${stepper('Rest',fmtT(i.rest),'rest',n)}${stepper('Reps in reserve',i.rir,'rir',n)}<div class="row sp"><div class="row"><button class="ic" data-a="move" data-n="${n}" data-v="-1" aria-label="Move up" ${n?'':'disabled'}>${ico.up}</button><button class="ic" data-a="move" data-n="${n}" data-v="1" aria-label="Move down">${ico.down}</button></div><button class="link danger" data-a="planRm" data-n="${n}">Remove</button></div></div>`:''}</div>`).join('')||'<p class="mute">No exercises yet.</p>'}</div>
    <button class="btn alt" data-a="pick" data-v="plan">${ico.plus} Add exercise</button>
    ${d&&!nx?`<button class="link" data-a="makeNext">Make this next in my rotation</button>`:''}${d&&!nx?'<p class="mute">Starting it now counts as an extra workout. Your rotation stays where it is.</p>':''}
    ${s.src.saved?'<button class="link danger" data-a="rmSaved">Delete saved workout</button>':''}</div>`;
    const canSave=s.dirty||(!d&&!s.src.saved);
    return{title:s.name||'Workout',body,foot:`${canSave?`<button class="btn alt" data-a="planSave">${d||s.src.saved?'Save changes':'Save for later'}</button>`:''}<button class="btn" data-a="planStart" ${s.items.length?'':'disabled'}>Start</button>`};
  },
  splits(){const r=rotation();return{title:'Training splits',body:`<div>${splits().map(s=>`<div class="row" style="border-bottom:1px solid var(--line)"><button class="li" style="border:0" data-a="useSplit" data-v="${esc(s.id)}" aria-pressed="${s.id===curSplit().id}"><span style="color:var(--link);width:22px">${s.id===curSplit().id?ico.ck:''}</span><span class="grow"><b>${esc(s.name)}</b><span class="mute">${esc(s.days.map(d=>d.name).join(', '))}</span></span></button><button class="link" data-a="editSplit" data-v="${esc(s.id)}">Edit</button></div>`).join('')}</div><p class="mute" style="margin:12px 0">Tap a split to use it. Each one remembers where you left off.</p><button class="btn alt" data-a="newSplit">${ico.plus} New split</button>`}},
  split(s){const x=splits().find(q=>q.id===s.id);if(!x)return{title:'Split',body:''};return{title:'Edit split',body:`<div class="stack"><label class="field">Split name<input id="sname" data-i="sname" maxlength="40" value="${esc(x.name)}"></label><div>${x.days.map((d,i)=>`<div class="row" style="border-bottom:1px solid var(--line);gap:0"><button class="li" style="border:0" data-a="dayOf" data-v="${esc(d.id)}"><span class="grow"><b>${esc(d.name)}</b><span class="mute">${plural(d.vars[0].items.length,'exercise')}, ${plural(d.vars.length,'variation')}</span></span></button><button class="ic" data-a="dayMove" data-v="${esc(d.id)}" aria-label="Move ${esc(d.name)} earlier" ${i?'':'disabled style="opacity:.25"'}>${ico.up}</button><button class="ic mute" data-a="dayRm" data-v="${esc(d.id)}" aria-label="Remove ${esc(d.name)}">${ico.x}</button></div>`).join('')}</div><button class="btn alt" data-a="dayAdd">${ico.plus} Add day</button>${splits().length>1?'<button class="link danger" data-a="rmSplit">Delete split</button>':''}</div>`}},
  library(s){return{title:s.pick?'Add exercise':'Exercise library',act:`<button class="link" data-a="exNew">New</button>`,body:`<div class="gap8"><input class="search" id="q" data-i="q" type="search" placeholder="Search name, muscle or equipment" aria-label="Search exercises" value="${esc(s.q||'')}"><div class="chips">${['Favorites',...MUSCLES].map(m=>`<button class="chip" data-a="filter" data-v="${m}" aria-pressed="${s.m===m}">${m}</button>`).join('')}</div><div id="libl">${libList(s)}</div></div>`}},
  exercise(s){
    const e=EX(s.id),h=sessions(all(),s.id),r=records(h),bw=isBW(s.id),fav=favs().includes(s.id),u=unit();
    const reps=Object.entries(r.reps).map(([w,n])=>[+w,n]).sort((a,b)=>b[0]-a[0]).slice(0,6);
    return{title:e.name,act:`<button class="ic" data-a="fav" data-v="${esc(e.id)}" aria-pressed="${fav}" aria-label="Favorite" style="color:var(--link)">${fav?ico.starOn:ico.star}</button>`,
    body:`<div class="stack"><p class="big">${esc(e.muscle)}${e.second?.length?`, also works ${esc(e.second.join(', ').toLowerCase())}`:''}.<br>${esc(e.equip)}, ${esc((e.cat||'').toLowerCase())}, usual rest ${fmtT(e.rest)}.${e.note?'<br>'+esc(e.note):''}</p>
    ${h.length?`<p class="tip">${esc(suggest(h,{sets:0,hi:planFor(s.id)?.hi||12,lo:8},u,e.equip))}</p><h2>Records${h[0].demo?' (sample data)':''}</h2><div class="recs"><div><b class="num">${setTxt(r.heavy,s.id)}</b><span>Heaviest weight, ${lago(r.heavy.date)}</span></div><div><b class="num">${bw?'–':r.one?Math.round(r.one.v)+' '+u:'–'}</b><span>${bw?'1RM estimates need full load':'Estimated one-rep max'}</span></div><div><b class="num">${r.vol?big(r.vol.v)+' '+u:'–'}</b><span>Best session volume${bw?' (added load only)':''}</span></div><div>${reps.length?`<b class="num">${reps[0][1]} reps</b><span>Best at ${wt(reps[0][0],s.id)}${reps[0][0]?' '+u:''}</span>`:''}</div></div>
    ${reps.length>1?`<p class="small num">Most reps at each weight: ${reps.map(([w,n])=>`${wt(w,s.id)} × ${n}`).join(', ')}</p>`:''}
    <h2>History</h2><div>${h.slice(0,20).map(x=>`<div class="li" style="display:block"><b>${ago(x.date)}</b>${x.sets.map(q=>`<div class="row sp small num"><span>${setTxt(q,s.id)}</span><span class="mute">${tagTxt(q)}</span></div>`).join('')}</div>`).join('')}</div>`:'<p class="mute">No sets logged yet. Your records and history appear here.</p>'}
    ${h.length?`<button class="btn alt" data-a="askEx" data-v="${esc(e.id)}">Ask the coach about my progress</button>`:''}<button class="link" data-a="exEdit" data-v="${esc(e.id)}">Edit exercise</button></div>`};
  },
  exform(s){const f=s.f,sel=(k,l,o)=>`<label class="field">${l}<select id="f-${k}" data-i="f" data-k="${k}">${o.map(x=>`<option ${x===f[k]?'selected':''}>${x}</option>`).join('')}</select></label>`;
    return{title:s.id?'Edit exercise':'New exercise',body:`<div class="stack"><label class="field">Name<input id="f-name" data-i="f" data-k="name" maxlength="60" placeholder="Incline press, Hammer Strength" value="${esc(f.name)}"></label><p class="mute">Give each machine its own name so its history and records stay separate.</p>${sel('muscle','Primary muscle',MUSCLES)}<div class="field">Secondary muscles<div class="row wrap" style="gap:6px">${MUSCLES.filter(m=>m!==f.muscle).map(m=>`<button class="chip" data-a="second" data-v="${m}" aria-pressed="${f.second.includes(m)}">${m}</button>`).join('')}</div></div>${sel('equip','Equipment',EQUIP)}${sel('cat','Category',['Compound','Isolation'])}<label class="field">Notes (seat height, setup)<input id="f-note" data-i="f" data-k="note" maxlength="200" value="${esc(f.note||'')}"></label>${s.id?'<button class="link danger" data-a="exOff">Remove from library</button>':''}</div>`,foot:'<button class="btn" data-a="exSave">Save exercise</button>'}},
  history(){return{title:'All workouts',body:all().slice(0,s_limit()).map(wrow).join('')+(all().length>s_limit()?'<button class="btn alt" data-a="more">Show more</button>':'')}},
  detail(s){
    const w=all().find(x=>x.id===s.id);if(!w)return{title:'Workout',body:''};const prs=workoutPRs(all(),w,isBW);
    return{title:w.name,body:`<div class="stack"><p class="mute">${new Date(w.start).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}${w.demo?', sample workout':''}</p><div class="recs"><div><b class="num">${nSets(w)}</b><span>working sets</span></div><div><b class="num">${big(vol(w))} ${unit()}</b><span>working volume</span></div></div>${w.note?`<p class="big">${esc(w.note)}</p>`:''}
    <div>${w.items.map(i=>{const p=prs.find(q=>q.ex===i.ex);return`<div class="li" style="display:block"><button data-a="exd" data-v="${esc(i.ex)}" style="text-align:left;min-height:36px"><b>${esc(EX(i.ex).name)}</b></button>${p?`<div>${p.kinds.map(k=>`<span class="pr">${k}</span>`).join(' ')}</div>`:''}${i.sets.map(q=>`<div class="row sp small num"><span>${setTxt(q,i.ex)}</span><span class="mute">${tagTxt(q)}</span></div>`).join('')}</div>`}).join('')}</div>${w.demo?'':`<div class="row sp"><button class="link" data-a="editWo">Edit workout</button><button class="link danger" data-a="rmWo">Delete workout</button></div>`}</div>`,foot:'<button class="btn" data-a="repeat">Do this workout again</button>'};
  },
  finish(s){
    const a=active();if(!a)return{title:'Finish',body:''};const w=build(a),open=a.items.reduce((n,i)=>n+i.sets.filter(x=>!x.done).length,0),prs=workoutPRs(all(),toUnit(w),isBW);
    return{title:a.edit?'Save changes':'Finish workout',body:w.items.length?`<div class="stack"><h1>${esc(a.name)}</h1><div class="recs"><div><b class="num">${nSets(w)}</b><span>working sets</span></div><div><b class="num">${big(vol(w))} ${a.unit}</b><span>working volume</span></div><div><b class="num">${mins(w.dur)}</b><span>duration</span></div><div><b class="num">${prs.length}</b><span>exercises with a record</span></div></div>
    ${prs.length?`<div>${prs.map(p=>`<div class="li" style="display:block"><b>${esc(EX(p.ex).name)}</b>${p.kinds.map(k=>`<span class="pr">${k}</span>`).join(' ')}</div>`).join('')}</div>`:''}
    ${open?`<p class="note">${plural(open,'set')} not ticked off. ${open===1?'It':'They'} won’t be saved.</p>`:''}<label class="field">Notes<textarea id="fnote" data-i="note" rows="3" maxlength="500" placeholder="Energy, pain, seat settings">${esc(a.note||'')}</textarea></label></div>`:'<p class="big">No sets are ticked off yet. Go back and tap the check mark beside each set you finish.</p>',foot:w.items.length?`<button class="btn" data-a="save">Save workout</button>`:''};
  },
  settings(){const p=profile();return{title:'Profile and settings',body:`<div class="stack"><label class="field">Name<input id="p-name" data-i="p" data-k="name" maxlength="30" autocomplete="given-name" value="${esc(p.name||'')}"></label>
    <label class="field">Main goal<select id="p-goal" data-i="p" data-k="goal"><option value="">Choose</option>${['Build muscle','Get stronger','Muscle and strength','Lose fat, keep muscle','General fitness'].map(x=>`<option ${x===p.goal?'selected':''}>${x}</option>`).join('')}</select></label>
    <label class="field">Experience<select id="p-level" data-i="p" data-k="level"><option value="">Choose</option>${['Under 1 year','1 to 3 years','3 to 5 years','Over 5 years'].map(x=>`<option ${x===p.level?'selected':''}>${x}</option>`).join('')}</select></label>
    <label class="field">Equipment and preferences for the coach<textarea id="p-gym" data-i="p" data-k="gym" rows="4" maxlength="1500" placeholder="Machines my gym has, exercises I like or avoid, time per session">${esc(p.gym||'')}</textarea></label>
    <div class="field">Units<div class="row">${['lb','kg'].map(u=>`<button class="chip" data-a="unit" data-v="${u}" aria-pressed="${unit()===u}">${u==='lb'?'Pounds (lb)':'Kilograms (kg)'}</button>`).join('')}</div></div>
    <div class="field">Rest timer sound<div class="row">${[[1,'On'],[0,'Off']].map(([v,l])=>`<button class="chip" data-a="sound" data-v="${v}" aria-pressed="${(p.sound!==false)===!!v}">${l}</button>`).join('')}</div></div>
    ${p.demo===false?'<button class="link" data-a="showDemo">Show sample history again</button>':'<button class="link" data-a="clearDemo">Clear sample history</button>'}
    <p class="note">${Store.status==='synced'?'Everything is saved to your Claude account and on this device.':Store.localOK===false?'This device is not keeping data and your account can’t be reached. Keep this page open until you are back online.':'Saved on this device. It copies to your Claude account when connected.'}</p><claude-share></claude-share></div>`}}
};
let histN=60;const s_limit=()=>histN;
const planFor=ex=>{for(const s of[curSplit(),...splits()])for(const d of s.days)for(const v of d.vars){const i=v.items.find(i=>i.ex===ex);if(i)return i}};
function libList(s){
  const q=(s.q||'').toLowerCase().split(/\s+/).filter(Boolean),f=favs();
  const l=lib().filter(e=>(!s.m||(s.m==='Favorites'?f.includes(e.id):e.muscle===s.m))&&q.every(t=>[e.name,e.muscle,e.equip,...(e.second||[])].join(' ').toLowerCase().includes(t)));
  return l.map(e=>`<div class="row" style="border-bottom:1px solid var(--line);gap:0"><button class="li" style="border:0" data-a="${s.pick?'choose':'exd'}" data-v="${esc(e.id)}"><span class="grow"><b>${esc(e.name)}</b><span class="mute">${esc(e.muscle)}, ${esc(e.equip.toLowerCase())}</span></span></button><button class="ic" style="color:var(--link)" data-a="fav" data-v="${esc(e.id)}" aria-label="Favorite ${esc(e.name)}" aria-pressed="${f.includes(e.id)}">${f.includes(e.id)?ico.starOn:ico.star}</button></div>`).join('')||`<p class="mute" style="padding:16px 0">${s.m==='Favorites'&&!q.length?'Tap a star to keep an exercise here.':'Nothing matches. Tap New to add it.'}</p>`;
}

/* ---------- workout actions ---------- */
const blank=t=>({t,w:'',r:'',rir:null,fail:false,done:false});
const mkItem=i=>({ex:i.ex,t:{sets:i.sets,lo:i.lo,hi:i.hi,rest:i.rest,rir:i.rir},sets:Array.from({length:i.sets},()=>blank('work'))});
const exItem=id=>{const e=EX(id),p=planFor(id);return p?{...p}:{ex:id,sets:3,lo:e.cat==='Compound'?6:10,hi:e.cat==='Compound'?10:15,rir:e.cat==='Compound'?2:1,rest:e.rest}};
// Exercises the coach proposed that are not in the library yet are added to it here.
function materialize(items){
  let own=null;const out=items.map(i=>{if(i.ex)return i;const known=[...(own||[]),...lib()].find(e=>e.name.toLowerCase()===i.name.toLowerCase());let id=known?.id;
    if(!id){own=own||clone(Store.get('exercises',[]));id='c-'+uid();own.push({id,name:i.name,muscle:i.muscle,second:[],equip:i.equip,cat:i.rest>=110?'Compound':'Isolation',rest:i.rest})}
    return{...i,ex:id}});
  if(own)put('exercises',own);return out;
}
function start(name,items,rot){
  if(active()){closeAll();ui.tab='workout';render();return toast('Finish or discard this workout first')}
  put('active',{id:'w-'+uid(),name:name||'Workout',start:Date.now(),unit:unit(),rot:rot||null,items:materialize(items).map(mkItem)});
  closeAll();ui.tab='workout';ui.strip=null;render();
}
function mut(fn,draw=true){const a=clone(active());fn(a);put('active',a);if(draw)render()}
function build(a){
  return{id:a.id,name:a.name,start:a.start,dur:a.dur??Math.min(6*3600,Math.round((Date.now()-a.start)/1000)),unit:a.unit,note:a.note||'',rot:a.rot||null,
    items:a.items.map(i=>({ex:i.ex,sets:i.sets.filter(s=>s.done).map(s=>({t:s.t,w:num(s.w)??0,r:Math.round(num(s.r)??0),rir:s.t==='warm'?null:s.rir,fail:s.fail}))})).filter(i=>i.sets.length)};
}
const toUnit=w=>w.unit===unit()?w:{...w,items:w.items.map(i=>({...i,sets:i.sets.map(s=>({...s,w:cv(s.w,w.unit,unit())}))}))};
function planSheet(src,name,items,vname){open({type:'plan',src,name,vname,items:clone(items),open:null,dirty:false})}
function daySheet(split,id,vr){const d=split.days.find(x=>x.id===id),v=d.vars.find(x=>x.id===vr)||varOf(d);planSheet({split:split.id,day:d.id,vr:v.id},d.name,v.items,v.name)}
const cur=()=>ui.stack.at(-1);
function editSplits(fn){const s=clone(splits());fn(s);put('splits',s)}
function saveDay(s){const items=materialize(s.items).map(({ex,sets,lo,hi,rir,rest})=>({ex,sets,lo,hi,rir,rest}));s.items=items;editSplits(all=>{const d=all.find(x=>x.id===s.src.split).days.find(x=>x.id===s.src.day);d.name=s.name.trim()||d.name;const v=d.vars.find(x=>x.id===s.src.vr);v.items=items;v.name=(s.vname||'').trim()||v.name});s.dirty=false}

/* rest timer: based on clock time, so it stays right if the screen sleeps */
let ac;const audio=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}};
function beep(){if(profile().sound===false||!ac)return;try{for(const t of[0,.25]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.25,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.2);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.2)}}catch{}}
const timer=()=>active()?.timer;
const left=t=>t.end?(t.end-Date.now())/1000:t.left;
function setTimer(t){const a=clone(active());if(!a)return;a.timer=t;put('active',a);drawRest()}
function startRest(x,secs){const a=active();setTimer({x,dur:secs,end:Date.now()+secs*1000,name:EX(a.items[x].ex).name})}
function drawRest(){
  const t=timer();restEl.hidden=!t;if(!t){restEl.innerHTML='';return}
  restEl.innerHTML=`<div class="fill"></div><div class="in"><time aria-label="Rest left"></time><button data-a="restAdj" data-v="-15" aria-label="15 seconds less">−15</button><button data-a="restAdj" data-v="15" aria-label="15 seconds more">+15</button><button data-a="restPause" aria-label="${t.end?'Pause':'Resume'}">${t.end?ico.pause:ico.play}</button><button data-a="restReset" aria-label="Reset">${ico.reset}</button><button data-a="restEnd" aria-label="Close timer">${ico.x}</button></div>`;tick();
}
function tick(){
  const a=active();if(!a)return;const c=$('#clock');if(c&&!a.edit)c.textContent=fmtT((Date.now()-a.start)/1000);
  const t=a.timer;if(!t)return;const l=left(t),tm=restEl.querySelector('time');if(!tm)return;
  if(l<=0){if(t.end){if(l>-3)beep();setTimer(null);toast('Rest over. Next set.')}return}
  tm.textContent=fmtT(l);restEl.querySelector('.fill').style.transform=`scaleX(${Math.min(1,l/t.dur)})`;
}
setInterval(tick,250);

/* ---------- taps ---------- */
const A={
  tab(d){ui.tab=d.v;render()},back,settings(){open({type:'settings'})},splits(){open({type:'splits'})},library(){open({type:'library'})},history(){histN=60;open({type:'history'})},more(){histN+=60;sheet()},
  day(d){daySheet(curSplit(),d.v)},var(d){ui.vars[d.d]=d.v;render()},
  startNext(){const s=curSplit(),x=nextDay(),v=varOf(x);start(x.name,v.items,{split:s.id,day:x.id})},startEmpty(){start('Workout',[])},
  exd(d){open({type:'exercise',id:d.v})},wo(d){open({type:'detail',id:d.v})},
  clearDemo(){put('profile',{...profile(),demo:false});render();toast('Sample history cleared',()=>{put('profile',{...profile(),demo:true});render()})},
  showDemo(){put('profile',{...profile(),demo:true});render()},
  unit(d){if(d.v===unit())return;if(active())return toast('Finish your workout before changing units');put('profile',{...profile(),unit:d.v});render()},
  sound(d){put('profile',{...profile(),sound:!!+d.v});sheet()},
  // sets
  strip(d){ui.strip=ui.strip===d.k?null:d.k;render()},
  tick(d){
    audio();const x=+d.x,i=+d.s,a=active(),it=a.items[x],s=it.sets[i];
    if(s.done)return mut(a=>{a.items[x].sets[i].done=false});
    const g=ghost(it,i),w=num(s.w)??g.w,r=num(s.r)??g.r;
    if(w==null){toast('Enter the weight first');return $(`#w${x}-${i}`).focus()}
    if(!r||r<1){toast('Enter the reps first');return $(`#r${x}-${i}`).focus()}
    const ask=s.t!=='warm'&&s.rir==null&&!s.fail;
    ui.strip=ask?x+'-'+i:null;
    mut(a=>{const q=a.items[x].sets[i];q.w=String(w);q.r=String(Math.round(r));q.done=true;if(!a.edit){const secs=q.t==='warm'?Math.min(60,it.t.rest):it.t.rest;a.timer={x,dur:secs,end:Date.now()+secs*1000}}});
    const pr=setPR(records(hist(it.ex)),{t:s.t,w,r},isBW(it.ex));if(pr)toast(`${pr}: ${wt(w,it.ex)} × ${r}`);
  },
  rir(d){ui.strip=null;mut(a=>{const s=a.items[d.x].sets[d.s];if(d.v==='f'){s.fail=!s.fail;s.rir=s.fail?0:null}else{s.fail=false;s.rir=+d.v}})},
  type(d){mut(a=>{const s=a.items[d.x].sets[d.s];s.t=d.v;if(d.v==='warm'){s.rir=null;s.fail=false}})},
  rmSet(d){const old=active();ui.strip=null;mut(a=>a.items[d.x].sets.splice(d.s,1));toast('Set removed',()=>{put('active',old);render()})},
  addSet(d){mut(a=>a.items[d.x].sets.push(blank('work')))},
  addWarm(d){ui.strip=null;mut(a=>{const l=a.items[d.x].sets;let n=l.findIndex(s=>s.t!=='warm');l.splice(n<0?l.length:n,0,blank('warm'))})},
  rmEx(d){const old=active();ui.strip=null;mut(a=>{a.items.splice(d.x,1);a.timer=null});toast('Exercise removed',()=>{put('active',old);render()})},
  restGo(d){audio();startRest(+d.x,active().items[d.x].t.rest)},
  restAdj(d){const t={...timer()},v=+d.v;t.dur=Math.max(15,t.dur+v);if(t.end)t.end+=v*1000;else t.left=Math.max(1,t.left+v);const a=clone(active());a.timer=t;const it=a.items[t.x];if(it&&t.dur>60)it.t.rest=t.dur;put('active',a);drawRest();const b=view.querySelector(`[data-a=restGo][data-x="${t.x}"]`);if(b&&it)b.textContent='Rest '+fmtT(it.t.rest)},
  restPause(){audio();const t={...timer()};if(t.end){t.left=left(t);t.end=0}else t.end=Date.now()+t.left*1000;setTimer(t)},
  restReset(){const t={...timer()};if(t.end)t.end=Date.now()+t.dur*1000;else t.left=t.dur;setTimer(t)},
  restEnd(){setTimer(null)},
  finish(){open({type:'finish'})},
  discard(){const old=active();put('active',null);ui.strip=null;render();toast(old.edit?'Edit cancelled':'Workout discarded',()=>{put('active',old);render()})},
  save(){
    const a=active(),w=build(a);if(!w.items.length)return;put(a.id,w);
    const s=a.rot&&!a.edit&&splits().find(x=>x.id===a.rot.split);let msg='Workout saved';
    if(s&&nextDay(s).id===a.rot.day){const n=s.days[(s.days.findIndex(d=>d.id===a.rot.day)+1)%s.days.length];put('rotation',{...rotation(),next:{...rotation().next,[s.id]:n.id}});if(s.id===curSplit().id)msg+=`. Next up: ${n.name}`}
    put('active',null);closeAll();ui.strip=null;ui.tab='home';render();view.scrollTop=0;Store.later(50);toast(msg);
  },
  // past workouts
  rmWo(){const id=cur().id,old=Store.docs[id].v;put(id,null);back();toast('Workout deleted',()=>{put(id,old);render()})},
  editWo(){const w=Store.docs[cur().id].v;if(active())return toast('Finish your current workout first');
    put('active',{id:w.id,name:w.name,start:w.start,dur:w.dur,unit:w.unit,note:w.note,rot:w.rot,edit:true,items:w.items.map(i=>({ex:i.ex,t:(({sets,lo,hi,rest,rir})=>({sets,lo,hi,rest,rir}))(exItem(i.ex)),sets:i.sets.map(s=>({...s,w:String(s.w),r:String(s.r),done:true}))}))});closeAll();ui.tab='workout';render()},
  repeat(){const w=all().find(x=>x.id===cur().id);planSheet({},w.name,w.items.map(i=>({...exItem(i.ex),sets:i.sets.filter(isWork).length||1})))},
  // library
  pick(d){open({type:'library',pick:d.v})},
  choose(d){const to=cur().pick;ui.stack.pop();if(to==='active')mut(a=>a.items.push(mkItem(exItem(d.v))));else{const s=cur();s.items.push(clone(exItem(d.v)));s.dirty=true;sheet()}toast(EX(d.v).name+' added')},
  filter(d){const s=cur();s.m=s.m===d.v?null:d.v;const x=$('.sbody .chips').scrollLeft;sheet();$('.sbody .chips').scrollLeft=x},
  fav(d){const f=favs();put('favs',f.includes(d.v)?f.filter(x=>x!==d.v):[...f,d.v]);if(cur()?.type==='library'){const x=$('.sbody .chips').scrollLeft;sheet();$('.sbody .chips').scrollLeft=x}else sheet()},
  exNew(){const m=cur().m;open({type:'exform',f:{name:cur().q||'',muscle:MUSCLES.includes(m)?m:'Chest',second:[],equip:'Machine',cat:'Compound',note:''}})},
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
  planVar(d){const s=cur();if(s.dirty)saveDay(s);const x=srcDay(s.src),v=x.vars.find(v=>v.id===d.v);ui.vars[x.id]=v.id;Object.assign(s,{src:{...s.src,vr:v.id},items:clone(v.items),vname:v.name,open:null});sheet()},
  addVar(){const s=cur();if(s.dirty)saveDay(s);const id='v-'+uid();editSplits(a=>{const x=a.find(q=>q.id===s.src.split).days.find(q=>q.id===s.src.day);x.vars.push({id,name:'Variation '+(x.vars.length+1),items:clone(s.items)})});A.planVar({v:id});toast('Copied. Change anything you like.')},
  rmVar(){const s=cur(),old=splits(),vr=s.src.vr;editSplits(a=>{const x=a.find(q=>q.id===s.src.split).days.find(q=>q.id===s.src.day);x.vars=x.vars.filter(v=>v.id!==vr)});s.dirty=false;A.planVar({v:srcDay(s.src).vars[0].id});toast('Variation deleted',()=>{put('splits',old);render()})},
  makeNext(){const s=cur().src;put('rotation',{split:s.split,next:{...rotation().next,[s.split]:s.day}});render();toast('Next up: '+srcDay(s).name)},
  planSave(){const s=cur();
    if(s.src.day)saveDay(s);else{const items=materialize(s.items),id=s.src.saved||'t-'+uid();s.items=items;put('saved',[...saved().filter(x=>x.id!==id),{id,name:s.name||'Workout',items}]);s.src={saved:id};s.dirty=false}
    sheet();toast(s.src.saved?'Saved. Find it in the Workout tab.':'Changes saved')},
  planStart(){const s=cur(),nx=s.src.day&&s.src.split===rotation().split&&nextDay().id===s.src.day;start(s.name.trim(),s.items,nx?{split:s.src.split,day:s.src.day}:null)},
  saved(d){const w=saved().find(x=>x.id===d.v);planSheet({saved:w.id},w.name,w.items)},
  rmSaved(){const id=cur().src.saved,old=saved();put('saved',old.filter(x=>x.id!==id));back();toast('Deleted',()=>{put('saved',old);render()})},
  // coach
  prompt(d){ask(d.v)},stop(){Coach.ctl?.abort()},askEx(d){ask(`How am I progressing on ${EX(d.v).name}, and what should I aim for next time?`)},
  newChat(){const old=chat();Coach.ctl?.abort();busy=null;put('chat',[]);render();toast('Chat cleared',()=>{put('chat',old);render()})},
  review(d){const p=chat()[d.v].plan;planSheet({ai:true},p.name,p.items)}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.({...b.dataset})});
document.addEventListener('submit',e=>{e.preventDefault();ask($('#ask').value)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&ui.stack.length)back();
  if(e.target.id==='ask'&&e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();ask(e.target.value)}
  if(e.key==='Enter'&&e.target.dataset?.i==='w'){e.preventDefault();$('#r'+e.target.id.slice(1)).focus()}
  else if(e.key==='Enter'&&e.target.dataset?.i==='r')e.target.blur();
});
document.addEventListener('focusin',e=>{if(e.target.matches?.('.set input'))e.target.select()});
const IN={
  w(e,d){mut(a=>{a.items[d.x].sets[d.s].w=e.value},false)},r(e,d){mut(a=>{a.items[d.x].sets[d.s].r=e.value},false)},
  draft(e){ui.draft=e.value;grow(e)},q(e){cur().q=e.value;$('#libl').innerHTML=libList(cur())},
  pname(e){cur().name=e.value;touch()},vname(e){cur().vname=e.value;touch()},f(e,d){cur().f[d.k]=e.value;if(d.k==='muscle')sheet()},
  sname(e){const id=cur().id;editSplits(a=>{a.find(s=>s.id===id).name=e.value||'My split'})},
  p(e,d){put('profile',{...profile(),[d.k]:e.value})},note(e){mut(a=>{a.note=e.value},false)}
};
function touch(){const s=cur();if(s.dirty)return;s.dirty=true;const f=$('.sfoot');if(!f.querySelector('[data-a=planSave]'))f.insertAdjacentHTML('afterbegin','<button class="btn alt" data-a="planSave">Save changes</button>')}
document.addEventListener('input',e=>{const f=IN[e.target.dataset?.i];if(f)f(e.target,e.target.dataset)});
document.addEventListener('change',e=>{if(e.target.matches?.('.set input')&&!e.relatedTarget){ // refresh the grey numbers in later sets without touching the keyboard
  const x=+e.target.dataset.x,it=active()?.items[x];if(!it)return;it.sets.forEach((s,i)=>{const g=ghost(it,i),w=$(`#w${x}-${i}`);if(w)w.placeholder=g.w==null?'–':wt(g.w,it.ex)})}});

/* ---------- start ---------- */
let booted=false;
function go(){booted=true;render()}
function boot(d){
  if(d?.ui)ui={...ui,...d.ui};
  Store.load();
  Store.onRemote=()=>{cache=null;const f=document.activeElement;if(booted&&f?.matches?.('input,textarea,select'))return;go()};
  Store.onStatus=()=>{if(cur()?.type==='settings'&&!document.activeElement?.matches?.('input,textarea,select'))sheet()};
  if(!Store.fresh||!window.claude?.use)go();else setTimeout(()=>{if(!booted)go()},10000);
  Store.connect();
}
window.claude?.hot?.snapshot?.(()=>({ui:clone(ui)}));
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);

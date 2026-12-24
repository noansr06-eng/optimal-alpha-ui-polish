// The Progress tab and the charts. Reads finished workouts only; nothing here changes data.
const WEEKS=8,METRICS=[['sets','Sets'],['vol','Volume'],['n','Workouts']];
const tidy=n=>Math.round(n*10)/10;
// Rolling 7-day blocks, oldest first, so the last one matches "Last 7 days" on Today.
function weekly(ws,now=Date.now()){
  return Array.from({length:WEEKS},(_,i)=>{const k=WEEKS-1-i,l=ws.filter(w=>now-w.start>=7*DAY*k&&now-w.start<7*DAY*(k+1));
    return{from:now-7*DAY*(k+1)+DAY,sets:l.reduce((a,w)=>a+nSets(w),0),vol:l.reduce((a,w)=>a+vol(w),0),n:l.length}});
}
const shortDay=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const metricTxt=(m,v)=>m==='vol'?`${big(v)} ${unit()}`:m==='n'?plural(v,'workout'):plural(v,'working set');
// One number per session that shows strength on an exercise: estimated 1RM, most reps without load, or volume when reps are too high to estimate.
function trend(ex){
  const h=sessions(all(),ex).slice().reverse(),bw=isBW(ex),one=h.map(s=>Math.max(0,...s.sets.filter(straight).map(e1rm)));
  if(bw)return{label:'Most reps in a set',short:'Best reps',unit:'reps',pts:h.map(s=>({t:s.date,v:Math.max(0,...s.sets.filter(isWork).map(x=>x.r))}))};
  if(one.filter(Boolean).length*2>h.length)return{label:'Estimated one-rep max',short:`Est. 1RM, ${unit()}`,unit:unit(),pts:h.map((s,i)=>({t:s.date,v:Math.round(one[i])})).filter(p=>p.v)};
  return{label:'Session volume',short:`Volume, ${unit()}`,unit:unit(),pts:h.map(s=>({t:s.date,v:Math.round(volume(s.sets))})).filter(p=>p.v)};
}
const scale=pts=>{const v=pts.map(p=>p.v),lo=Math.min(...v),hi=Math.max(...v),pad=(hi-lo||hi*.1||1)*.18;return[Math.max(0,lo-pad),hi+pad]};
function spark(pts){
  const l=pts.slice(-10),[lo,hi]=scale(l),xy=l.map((p,i)=>[l.length<2?68:4+i*64/(l.length-1),28-(p.v-lo)/(hi-lo)*24]);
  return`<svg class="spark" viewBox="0 0 72 32" aria-hidden="true">${xy.length>1?`<polyline points="${xy.map(p=>p.map(tidy).join()).join(' ')}"/>`:''}<circle cx="${tidy(xy.at(-1)[0])}" cy="${tidy(xy.at(-1)[1])}" r="3.5"/></svg>`;
}
// Line of the last 12 sessions. Touching it reads out the nearest session; the same numbers are listed in the history below it.
const LW=320,LH=140;
function lineChart(ex){
  const T=trend(ex),l=T.pts.slice(-12);if(l.length<2)return'';
  const[lo,hi]=scale(l),y=v=>10+(hi-v)/(hi-lo)*(LH-36),x=i=>8+i*(LW-52)/(l.length-1),P=l.map((p,i)=>[tidy(x(i)),tidy(y(p.v))]),mx=Math.max(...l.map(p=>p.v)),mn=Math.min(...l.map(p=>p.v)),last=l.length-1;
  return`<div class="card"><p class="mute">${T.label}</p><div class="linec" data-l="${esc(JSON.stringify(l.map((p,i)=>[...P[i],shortDay(p.t),big(p.v)+' '+T.unit])))}"><p class="lead" style="margin-top:2px"><b class="num">${big(l[last].v)} ${T.unit}</b><span class="mute">${shortDay(l[last].t)}</span></p>
  <svg viewBox="0 0 ${LW} ${LH}" role="img" aria-label="${T.label} over the last ${l.length} sessions, from ${l[0].v} to ${l[last].v} ${T.unit}"><line x1="0" x2="${LW-36}" y1="${tidy(y(mx))}" y2="${tidy(y(mx))}"/><text x="${LW}" y="${tidy(y(mx)+4)}" text-anchor="end">${big(mx)}</text>${mn<mx?`<line x1="0" x2="${LW-36}" y1="${tidy(y(mn))}" y2="${tidy(y(mn))}"/><text x="${LW}" y="${tidy(y(mn)+4)}" text-anchor="end">${big(mn)}</text>`:''}
  <polyline points="${P.map(p=>p.join()).join(' ')}"/>${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4"/>`).join('')}<circle class="now2" cx="${P[last][0]}" cy="${P[last][1]}" r="5.500"/><text x="0" y="${LH-2}">${shortDay(l[0].t)}</text><text x="${LW-36}" y="${LH-2}" text-anchor="end">${shortDay(l[last].t)}</text></svg></div></div>`;
}
function readLine(e){
  const c=e.target.closest?.('.linec svg');if(!c)return;const r=c.getBoundingClientRect(),k=Math.min(r.width/LW,r.height/LH),x=(e.clientX-r.left-(r.width-LW*k)/2)/k,l=JSON.parse(c.parentElement.dataset.l);
  const p=l.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a),m=c.querySelector('.now2'),t=c.parentElement.querySelector('.lead');
  m.setAttribute('cx',p[0]);m.setAttribute('cy',p[1]);t.children[0].textContent=p[3];t.children[1].textContent=p[2];
}
document.addEventListener('pointerdown',readLine);document.addEventListener('pointermove',readLine);

function progress(){
  const ws=all(),head='<header class="phead"><h1>Progress</h1></header>';
  if(!ws.length)return`${head}<div class="empty">${Art.hero(EX('squat'))}<h2>Your progress starts with one workout</h2><p class="mute">Finish a workout and your weekly training, strength trends and history appear here.</p><button class="btn" data-a="tab" data-v="workout">Go to Workout</button></div>`;
  const W=weekly(ws),m=ui.metric||'sets',at=ui.wk??WEEKS-1,top=Math.max(1,...W.map(w=>w[m])),w=W[at];
  const now=Date.now(),by={};for(const q of ws)if(now-q.start<7*DAY)for(const i of q.items){const g=EX(i.ex).muscle;if(g)by[g]=(by[g]||0)+i.sets.filter(isWork).length}
  const mus=MUSCLES.filter(g=>by[g]).sort((a,b)=>by[b]-by[a]),most=Math.max(1,...Object.values(by)),none=MUSCLES.filter(g=>!by[g]);
  const seen=[...new Set(ws.flatMap(q=>q.items.map(i=>i.ex)))].map(id=>({id,T:trend(id)})).filter(q=>q.T.pts.length>1),lifts=ui.allLifts?seen:seen.slice(0,5);
  const recs=ws.slice(0,12).flatMap(q=>workoutPRs(ws,q,isBW).map(p=>({...p,t:q.start}))).slice(0,4);
  const [old,now7]=W.slice(-2),say=compare(now7.sets,old.sets,now7.vol,old.vol);
  return`${head}<p class="say">${plural(now7.sets,'working set')} in the last 7 days.${say?` <span>${say}</span>`:''}</p>
  ${ws.some(q=>q.demo)?'<div class="pad" style="padding-block:10px 0"><p class="note">These charts include sample history. You can clear it on Today.</p></div>':''}
  <section class="sec"><h2>Weekly training</h2><div class="card">
   <div class="seg" role="group" aria-label="Show">${METRICS.map(([v,l])=>`<button data-a="metric" data-v="${v}" aria-pressed="${m===v}">${l}</button>`).join('')}</div>
   <p class="lead"><b class="num">${m==='vol'?big(w.vol):w[m]}</b><span class="mute">${m==='vol'?unit()+' lifted':m==='n'?(w.n===1?'workout':'workouts'):'working sets'}, ${at===WEEKS-1?'last 7 days':'week of '+shortDay(w.from)}</span></p>
   <div class="bars">${W.map((q,i)=>`<button data-a="wk" data-v="${i}" aria-pressed="${i===at}" aria-label="Week of ${shortDay(q.from)}: ${metricTxt(m,q[m])}"><i style="height:${tidy(q[m]/top*100)}%"></i><span>${i===WEEKS-1?'Now':i%2?shortDay(q.from):''}</span></button>`).join('')}</div></div></section>
  <section class="sec trained"><h2>Muscles, last 7 days</h2>${mus.length?`<div class="card">${Art.body(g=>(by[g]||0)/most,'Muscles trained in the last 7 days')}<div class="mus" role="list">${mus.slice(0,6).map(g=>`<div role="listitem"><span>${g}</span><b class="num">${by[g]}</b><i style="width:${tidy(by[g]/most*100)}%"></i></div>`).join('')}</div></div><p class="mute" style="margin-top:12px">The brighter the red, the more sets. Working sets, counted for the main muscle.${mus.length>6?` Also ${mus.slice(6).map(g=>`${g.toLowerCase()} ${by[g]}`).join(', ')}.`:''}${none.length?` Not trained: ${none.join(', ').toLowerCase()}.`:''}</p>`:'<p class="mute">No sets in the last 7 days.</p>'}</section>
  <section class="sec"><h2>Strength</h2>${lifts.length?`<div class="list">${lifts.map(({id,T})=>{const l=T.pts.slice(-10),a=l[0].v,b=l.at(-1).v,d=b-a;return`<button class="li" data-a="exd" data-v="${esc(id)}" data-to="log">${tile(EX(id))}<span class="grow"><b>${esc(EX(id).name)}</b><span class="mute">${T.short}</span></span>${spark(T.pts)}<span class="st num"><b>${big(b)}</b><span class="${d>0?'upv':''}">${d?`${d>0?'+':'−'}${big(Math.abs(d))}`:'Same'}</span></span></button>`}).join('')}</div>${seen.length>5?`<button class="link" data-a="allLifts">${ui.allLifts?'Show fewer':`Show all ${seen.length}`}</button>`:''}<p class="mute">Change across the last 10 sessions of each exercise.</p>`:'<p class="mute">Log an exercise in two workouts and its trend appears here.</p>'}</section>
  ${recs.length?`<section class="sec"><h2>Latest records</h2><div class="list">${recs.map(r=>`<button class="li" data-a="exd" data-v="${esc(r.ex)}" data-to="log">${tile(EX(r.ex))}<span class="grow"><b>${esc(EX(r.ex).name)}</b><span class="mute">${ago(r.t)}</span><span class="row wrap" style="gap:4px;margin-top:5px">${r.kinds.map(k=>`<span class="pr">${k}</span>`).join('')}</span></span></button>`).join('')}</div></section>`:''}
  <section class="sec last"><div class="row sp"><h2>History</h2>${ws.length>8?'<button class="link" data-a="history">See all</button>':''}</div><div class="list">${ws.slice(0,8).map(wrow).join('')}</div></section>`;
}

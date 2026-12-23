// Pure training maths: records, history and progression. Works with no internet and no AI.
const DAY=864e5;
const r1=n=>Math.round(n*10)/10;
const isWork=s=>s.t!=='warm';                 // drop and rest-pause sets count as working sets
const straight=s=>s.t==='work';               // only straight sets feed rep records, est. 1RM and progression
const cv=(w,from,to)=>from===to||!w?w:to==='kg'?Math.round(w/2.20462*2)/2:Math.round(w*2.20462*2)/2;
const e1rm=s=>s.w>0&&s.r>0&&s.r<=12?(s.r===1?s.w:s.w*(1+s.r/30)):0;   // Epley; unreliable past 12 reps
const volume=sets=>sets.filter(isWork).reduce((a,s)=>a+s.w*s.r,0);

/* ---------- reading typed numbers ---------- */
// The highest values accepted at all. Below them, unlikely entries are still questioned: see unusual().
const ENTRY_MAX={w:{lb:3000,kg:1400},r:500};
// Reads the whole text or nothing: "12abc", "1e3" and "1,350" are refused, never cut down to 12, 1 or 1.35.
// A dot, a comma and the Arabic separator all work as the decimal mark, and so do Arabic and Persian digits.
// f: 'w' for a weight, 'r' for reps. Returns {n} (null when empty), or {n:null, why} when it cannot be used.
function readEntry(v,f='w',unit='lb'){
  const bad=why=>({n:null,why}),what=f==='r'?'reps':'weight';
  let n=v;
  if(typeof v==='number'){
    if(!Number.isFinite(v))return bad(`Enter the ${what} as a number`);
    if(v<0)return bad(`The ${what} can’t be a negative number`);
  }else{
    const t=String(v??'').trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-0x660).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-0x6f0).replace(/٫/g,'.');
    if(!t)return{n:null};
    if(/^[-−–]\s*[\d.,]+$/.test(t))return bad(`The ${what} can’t be a negative number`);
    if(/^\d{1,3}([.,]\d{3})+$/.test(t)&&!/^0/.test(t))return bad(f==='r'?'Enter the reps as a whole number':`Is that ${t.replace(/[.,]/g,'')}? Enter the weight as a number without a thousands mark`);
    if(!/^(\d+([.,]\d*)?|[.,]\d+)$/.test(t))return bad(`Enter the ${what} as a number, like ${f==='r'?'8':'62.5'}`);
    n=Number(t.replace(',','.'));
  }
  // The same rules for typed text and for numbers.
  if(f==='r'&&!Number.isInteger(n))return bad('Enter the reps as a whole number');
  const max=f==='r'?ENTRY_MAX.r:ENTRY_MAX.w[unit]||ENTRY_MAX.w.lb;
  if(n>max)return bad(`Enter ${max.toLocaleString('en-US')}${f==='r'?' reps':' '+unit} or less`);
  if(f==='w'&&(/[.,]\d{3,}\s*$/.test(v)||Math.round(n*100)/100!==n))return bad('Enter the weight as a number with at most two decimals');
  return{n};
}

function demoWorkouts(anchor){
  return DEMO.map(([d,name,exs],i)=>{const t=new Date(anchor-d*DAY);t.setHours(18,5,0,0);
    return{id:'demo-'+i,demo:true,name,start:+t,dur:3300+i*60,unit:'lb',items:Object.entries(exs).map(([ex,str])=>({ex,sets:str.split(' ').map(q=>{
      const warm=q[0]==='w',[wr,rir]=q.replace('w','').split('@'),[w,r]=wr.split('x').map(Number);
      return{t:warm?'warm':'work',w,r,rir:rir==null?null:+rir,fail:false}})}))}});
}
// Sessions of one exercise, newest first. Real sessions replace sample ones as soon as there is one.
// An exercise can appear in several blocks of a workout. By default they count as one session; block picks the 1st (0),
// 2nd (1)... block only. A saved block keeps its number in n, because an earlier block may have been skipped that day.
function sessions(all,ex,{before=Infinity,not,block}={}){
  const l=[];for(const w of all)if(w.id!==not&&w.start<before){
    let its=w.items.filter(it=>it.ex===ex&&it.sets.some(isWork));if(block!=null)its=its.filter((it,j)=>(it.n??j)===block);
    if(its.length)l.push({id:w.id,date:w.start,demo:!!w.demo,sets:its.flatMap(it=>it.sets)})}
  const real=l.filter(s=>!s.demo);return(real.length?real:l).sort((a,b)=>b.date-a.date);
}
function records(ss){
  let heavy=null,one=null,vol=null;const reps={};
  for(const s of ss){const v=volume(s.sets);if(v&&(!vol||v>vol.v))vol={v,date:s.date};
    for(const x of s.sets){if(!isWork(x)||!x.r)continue;
      if(!heavy||x.w>heavy.w||(x.w===heavy.w&&x.r>heavy.r))heavy={w:x.w,r:x.r,date:s.date};
      if(!straight(x))continue;
      if(!reps[x.w]||x.r>reps[x.w])reps[x.w]=x.r;
      const e=e1rm(x);if(e&&(!one||e>one.v))one={v:e,w:x.w,r:x.r,date:s.date}}}
  return{heavy,one,vol,reps};
}
// Which records a set beats, given earlier sessions. No earlier session means no record.
function setPR(rec,s,bw){
  if(!isWork(s)||!s.r||!rec.heavy)return null;
  if(s.w>rec.heavy.w)return'Heaviest weight';
  if(straight(s)&&rec.reps[s.w]&&s.r>rec.reps[s.w])return'Most reps at this weight';
  if(!bw&&straight(s)&&rec.one&&e1rm(s)>rec.one.v+.05)return'Best estimated 1RM';
  return null;
}
function workoutPRs(all,w,bw){
  const out=[];for(const ex of new Set(w.items.map(i=>i.ex))){
    const it={ex,sets:w.items.filter(i=>i.ex===ex).flatMap(i=>i.sets)},ss=sessions(all,it.ex,{before:w.start,not:w.id});if(!ss.length)continue;
    const rec=records(ss),kinds=new Set();
    for(const s of it.sets){const k=setPR(rec,s,bw(it.ex));if(k)kinds.add(k)}
    if(rec.vol&&volume(it.sets)>rec.vol.v)kinds.add('Most volume in a session');
    if(kinds.size)out.push({ex:it.ex,kinds:[...kinds]})}
  return out;
}
// Progression suggestion from recent sessions. Always advice: it never changes the numbers being logged.
function suggest(ss,t,unit,equip,now=Date.now()){
  if(!ss.length)return`First time logging this. Pick a weight that leaves about ${t.rir??2} ${t.rir===1?'rep':'reps'} in reserve.`;
  const bw=equip==='Bodyweight',W=w=>bw?(w?`+${w} ${unit}`:'bodyweight'):`${w} ${unit}`;
  const L=ss[0].sets.filter(straight);if(!L.length)return'No straight sets last time. Set a clean baseline today.';
  const top=Math.max(...L.map(s=>s.w)),at=L.filter(s=>s.w===top);
  const gap=Math.floor((now-ss[0].date)/DAY);
  if(gap>21)return`It has been ${gap} days. Start a little lighter than ${W(top)} and rebuild over a session or two.`;
  const score=s=>{const q=s.sets.filter(straight),m=q.map(x=>x.w*(1+x.r/30)||x.r);return m.length?m.reduce((a,b)=>a+b)/m.length:0};
  const [a,b,c]=ss.map(score);
  if(c&&a<b*.985&&b<c*.985)return`Performance has dipped two sessions running. Hold ${W(top)} or go slightly lighter, and check sleep, food and total volume.`;
  const hard=s=>s.fail||s.rir===0;
  if(at.length===L.length&&L.length>=(t.sets||1)&&L.every(s=>s.r>=t.hi)){
    if(L.filter(hard).length>=Math.ceil(L.length/2))return`You hit ${t.hi} reps on every set, but mostly at failure. Repeat ${W(top)} and aim for the same reps with 1 in reserve.`;
    const inc=unit==='kg'?2.5:5;
    return bw&&!top?`You hit ${t.hi} reps on every set. Consider adding a little weight or slowing the lowering phase.`:`You hit ${t.hi} reps on every set. If form was solid, consider ${W(top+inc)}, or the next small step up.`;
  }
  const same=c&&[0,1,2].every(i=>JSON.stringify(ss[i].sets.filter(straight).map(s=>[s.w,s.r]))===JSON.stringify(L.map(s=>[s.w,s.r])));
  if(same)return`Three matching sessions at ${W(top)}. Focus on execution: control the lowering and pause in the stretch, then add a rep.`;
  const i=L.findIndex(s=>s.r<t.hi&&!hard(s));
  if(i<0)return`You were at or near failure last time. Match ${W(top)} for ${L.map(s=>s.r).join(', ')} with cleaner reps.`;
  const ord=['first','second','third','fourth','fifth','sixth'][i]||'last';
  return`Try for ${L[i].r+1} reps at ${W(L[i].w)} on your ${ord} set today.`;
}
// Is this set unlikely enough to double-check? Returns the field and the reason, or null. It never blocks anything.
// past: real working sets from earlier sessions. now: the other sets logged today, so a confirmed weight is not questioned again.
function unusual(s,past,now,unit,equip){
  const kg=unit==='kg',seen=[...past,...now],max=(l,f)=>Math.max(0,...l.map(x=>x[f])),step=kg?10:25;
  const top=max(seen,'w'),most=max(seen,'r'),was=max(past,'w'),cap=({Dumbbell:200,Cable:400,Bodyweight:300}[equip]||1000)/(kg?2:1);
  if(!s.w&&equip!=='Bodyweight'&&!seen.some(x=>!x.w))return{f:'w',why:'No weight is entered.'};
  if(s.w>top){
    if(top&&s.w>top*1.5&&s.w-top>step)return{f:'w',why:`The most you have logged on it is ${top} ${unit}.`};
    if(s.w>cap)return{f:'w',why:`That is a lot of weight for this exercise.`};
  }
  if(s.t==='work'&&s.w<was*.35&&was-s.w>step&&!seen.some(x=>x.w<=s.w))return{f:'w',why:`You have logged up to ${was} ${unit} on it.`};
  if(s.r>most&&(s.r>50||(most&&s.r>25&&s.r>most*2)))return{f:'r',why:most?`The most reps you have logged on it is ${most}.`:'That is a lot of reps for one set.'};
  return null;
}

/* ---------- two copies of one workout ---------- */
// Blocks and sets carry a key (k) from the moment they are planned, so the same set can be recognised in both copies.
// Older data has none: its position is used instead.
const newKey=()=>Math.random().toString(36).slice(2,8);
const withKeys=w=>{const c=JSON.parse(JSON.stringify(w));c.items.forEach((it,x)=>{it.k=it.k??'p'+x;it.sets.forEach((s,i)=>{s.k=s.k??'p'+i})});return c};
// Everything in either list, in planned order: what only b has goes in front of the next thing both share.
function mergeList(a,b,key,join){
  const out=[...a];b.forEach((y,j)=>{const i=out.findIndex(x=>key(x)===key(y));if(i>=0){out[i]=join(out[i],y);return}
    const next=b.slice(j+1).map(z=>out.findIndex(x=>key(x)===key(z))).find(n=>n>=0);out.splice(next??out.length,0,y)});
  return out;
}
// The same set logged on both. Equal numbers are one set; different ones are all kept in alt until the lifter chooses.
function mergeSet(a,b){
  const rated=s=>s.rir!=null||s.fail,vals=s=>[{t:s.t,w:s.w,r:s.r,rir:s.rir??null,fail:!!s.fail},...(s.alt||[])],list=vals(a);
  for(const v of vals(b)){
    const i=list.findIndex(x=>x.t===v.t&&x.w===v.w&&x.r===v.r&&(!rated(x)||!rated(v)||(x.rir===v.rir&&x.fail===v.fail)));
    if(i<0)list.push(v);else if(!rated(list[i]))list[i]=v}
  const{alt,...o}=a;return{...o,...list[0],...(list.length>1?{alt:list.slice(1)}:{})};
}
function combineWorkouts(a,b){
  if(!a||!b)return a||b||null;
  const p=withKeys(a),q=withKeys(b);
  if(q.unit!==p.unit)for(const it of q.items)for(const s of it.sets)for(const v of[s,...(s.alt||[])])v.w=cv(v.w,q.unit,p.unit);
  const items=mergeList(p.items,q.items,i=>i.k+'|'+i.ex,(x,y)=>({...x,sets:mergeList(x.sets,y.sets,s=>s.k,mergeSet)}));
  const m=p.note||'',n=q.note||'',start=Math.min(p.start,q.start),out={...a,start,dur:Math.max(p.start+p.dur*1000,q.start+q.dur*1000)/1000-start/1000,note:m.includes(n)?m:n.includes(m)?n:m+'\n'+n};
  if(JSON.stringify(items)===JSON.stringify(p.items)&&out.dur===a.dur&&out.note===m&&start===a.start)return a;
  return{...out,items,...(JSON.stringify(items)===JSON.stringify(p.items)&&!a.joined?{}:{joined:1})};
}

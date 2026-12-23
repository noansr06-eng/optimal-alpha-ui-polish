// Readiness check-in and plan checks. Pure rules: they only ever suggest, and never change a plan by themselves.

/* ---------- limits: change them here, or per person in Settings ---------- */
// Most working sets, exercises and minutes in one workout, and most sets for one muscle in it, by experience.
const PLAN_LIMITS={
  'Under 1 year':{sets:18,exercises:7,minutes:75,muscle:10},
  '1 to 3 years':{sets:22,exercises:8,minutes:90,muscle:12},
  '3 to 5 years':{sets:25,exercises:9,minutes:105,muscle:14},
  'Over 5 years':{sets:28,exercises:10,minutes:120,muscle:16}};
const PLAN_RULES={
  same:4,          // more exercises than this for one muscle is probably repetition
  jump:1.5,least:6,// a sudden increase: this many times the usual amount, and at least this many sets more
  lowShare:.75,    // on a low recovery day, suggest at most this share of the set limit
  week:6};         // workouts in 7 days before asking about rest
const LIMIT_RANGE={sets:[6,40,1],exercises:[2,16,1],minutes:[20,180,5]};
const planLimits=p=>({...(PLAN_LIMITS[p?.level]||PLAN_LIMITS['1 to 3 years']),...(p?.limits||{})});
// Rough length: 45 seconds a set, the planned rests and 2 minutes to set up each exercise, to the nearest 5 minutes.
const planMinutes=l=>Math.max(5,Math.round(l.reduce((a,i)=>a+i.sets*(i.rest+45)+120,0)/300)*5);

/* ---------- readiness ---------- */
// Every question is optional. sleep: hours. quality, energy, work: 1 to 4. soreness: 0 to 3, sore: muscles.
const READY={
  sleep:{q:'Sleep last night',o:[[4,'<5 h'],[5,'5'],[6,'6'],[7,'7'],[8,'8'],[9,'9+ h']]},
  quality:{q:'Sleep quality',o:[[1,'Poor'],[2,'Fair'],[3,'Good'],[4,'Great']]},
  energy:{q:'Energy',o:[[1,'Low'],[2,'Fair'],[3,'Good'],[4,'High']]},
  soreness:{q:'Muscle soreness',o:[[0,'None'],[1,'Mild'],[2,'Moderate'],[3,'High']]},
  work:{q:'Physical work or activity',o:[[1,'Light'],[2,'Medium'],[3,'Heavy'],[4,'Very heavy']]}};
const dayKey=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const answered=r=>!!r&&Object.keys(READY).some(k=>r[k]!=null);
// good, some (fatigue) or low (recovery), with the reasons in plain words. Null without answers.
function readiness(r){
  if(!answered(r))return null;
  const why=[];let n=0;const add=(k,t)=>{n+=k;why.push(t)};
  if(r.sleep!=null&&r.sleep<=5)add(2,r.sleep<5?'under 5 hours of sleep':'about 5 hours of sleep');else if(r.sleep===6)add(1,'about 6 hours of sleep');
  if(r.quality===1)add(1,'poor sleep quality');
  if(r.energy===1)add(2,'low energy');else if(r.energy===2)add(1,'only fair energy');
  if(r.soreness===3)add(1,'high muscle soreness');
  if(r.work===4)add(2,'very heavy physical work, which adds to overall fatigue');else if(r.work===3)add(1,'heavy physical work, which adds to overall fatigue');
  return{level:n>=3?'low':n?'some':'good',why};
}
const READY_TEXT={good:['Good recovery','Train as planned.'],some:['Some fatigue','Your plan should be fine. If sets feel heavier than usual, leave an extra rep in reserve.'],low:['Low recovery','A lighter version of today’s workout may serve you better. It’s your call.']};
// Suggested changes to a workout, one per exercise at most, each with its reason. Exercises are never removed.
// muscleOf(ex) gives {muscle, second}.
function suggestChanges(items,r,muscleOf){
  const R=readiness(r);if(!R)return[];
  const sore=r.soreness>=2?r.sore||[]:[],out=[];
  items.forEach((it,i)=>{
    const m=muscleOf(it.ex),hit=sore.includes(m.muscle),also=sore.find(s=>(m.second||[]).includes(s));let sets=it.sets,rir=it.rir,why='';
    if(hit){sets--;if(r.soreness===3)rir++;why=`Your ${m.muscle.toLowerCase()} ${/s$/.test(m.muscle)?'are':'is'} sore, so a little less work there leaves room to recover.`}
    else if(also&&r.soreness===3){rir++;why=`It also works your ${also.toLowerCase()}, which you marked as very sore.`}
    if(R.level==='low'){if(!hit&&it.sets>2)sets--;if(rir===it.rir)rir++;why=[why,why?'':`You reported ${R.why.slice(0,2).join(' and ')}. Stopping a rep earlier${sets<it.sets?' and doing one set less':''} keeps the quality up with less fatigue.`].filter(Boolean).join(' ')}
    sets=Math.max(1,sets);rir=Math.max(it.rir,Math.min(4,rir));
    if(sets!==it.sets||rir!==it.rir)out.push({i,sets,rir,why});
  });
  return out;
}
const applyChanges=(items,ch)=>items.map((it,i)=>{const c=ch.find(c=>c.i===i);return c?{...it,sets:c.sets,rir:c.rir}:{...it}});

/* ---------- plan checks ---------- */
// Points out what is unusually large, repeated or sudden about a plan. items need ex or name, muscle, sets, rest.
// log: the person's own finished workouts, with muscle(ex) to look an exercise up. Returns [{kind, title, why}].
function reviewPlan(items,{limits:L,log=[],ready=null,muscle=()=>'',now=Date.now()}){
  const out=[],add=(kind,title,why)=>out.push({kind,title,why}),sets=items.reduce((a,i)=>a+i.sets,0),mins=planMinutes(items),count=w=>w.items.reduce((a,i)=>a+i.sets.filter(isWork).length,0);
  if(items.length>L.exercises)add('exercises',`${items.length} exercises`,`Your limit is ${L.exercises}. The last ones usually get tired, low-quality sets.`);
  if(sets>L.sets)add('sets',`${sets} working sets`,`Your limit is ${L.sets} in one workout. Beyond that, more sets mostly add fatigue.`);
  if(items.length&&mins>L.minutes)add('time',`About ${mins} minutes`,`Your limit is ${L.minutes} minutes.`);
  const seen=new Map(),by=new Map();
  for(const i of items){const k=i.ex||i.name;seen.set(k,[...(seen.get(k)||[]),i]);if(i.muscle)by.set(i.muscle,[...(by.get(i.muscle)||[]),i])}
  for(const l of seen.values())if(l.length>1)add('repeat',`${l[0].name} is in here ${l.length===2?'twice':l.length+' times'}`,'Keep it if that is on purpose. Otherwise put the sets in one place.');
  for(const[m,l]of by){const n=l.reduce((a,i)=>a+i.sets,0);
    if(l.length>PLAN_RULES.same&&n<=L.muscle)add('same',`${l.length} exercises for ${m.toLowerCase()}`,'Several of them do much the same job. Fewer, done well, is usually enough.');
    if(n>L.muscle)add('muscle',`${n} sets for ${m.toLowerCase()}`,`That is a lot for one muscle in one workout${l.length>PLAN_RULES.same?`, and ${l.length} exercises repeat much the same job`:''}. Around ${L.muscle} is a sensible top.`)}
  // sudden increases, only against enough real history
  const mine=log.filter(w=>!w.demo&&w.start<=now),recent=mine.filter(w=>now-w.start<28*DAY),big=(n,usual)=>n>=usual*PLAN_RULES.jump&&n-usual>=PLAN_RULES.least;
  if(recent.length>=3){const avg=recent.reduce((a,w)=>a+count(w),0)/recent.length;if(big(sets,avg))add('jump',`${sets} sets, up from about ${Math.round(avg)}`,'That is a big step from your recent workouts. Adding a few sets at a time is easier to recover from.')}
  const first=Math.min(...mine.map(w=>w.start)),weeks=Math.min(4,Math.floor((now-first)/(7*DAY))-1);
  if(weeks>=1)for(const[m,l]of by){
    const inWeek=(a,b)=>mine.filter(w=>now-w.start>=a*DAY&&now-w.start<b*DAY).reduce((n,w)=>n+w.items.filter(i=>muscle(i.ex)===m).reduce((k,i)=>k+i.sets.filter(isWork).length,0),0);
    const usual=inWeek(7,7+weeks*7)/weeks,week=inWeek(0,7)+l.reduce((a,i)=>a+i.sets,0);
    if(usual&&big(week,usual))add('week',`${week} sets for ${m.toLowerCase()} in 7 days`,`You usually do about ${Math.round(usual)} a week. A smaller step up is easier to recover from.`)}
  const n=mine.filter(w=>now-w.start<7*DAY).length;
  if(n>=PLAN_RULES.week)add('often',`${n} workouts in the last 7 days`,'A rest day or a shorter workout may do more for you today.');
  if(readiness(ready)?.level==='low'&&sets>L.sets*PLAN_RULES.lowShare)add('ready','A full workout on a low recovery day',`You reported ${readiness(ready).why.slice(0,2).join(' and ')}. Consider fewer sets today.`);
  return out;
}

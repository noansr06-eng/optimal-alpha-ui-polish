// The pure logic, run without a browser: node --test tests/unit.test.js
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const files=['data.js','engine.js','plans.js','markdown.js','coach.js'].map(f=>path.join(__dirname,'..',f)).filter(fs.existsSync);
const ctx=vm.createContext({console});vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n'),ctx);
const X=code=>vm.runInContext(code,ctx),J=code=>JSON.parse(X(`JSON.stringify(${code}??null)`));
const read=(v,f='w',u='lb')=>J(`readEntry(${JSON.stringify(v)},'${f}','${u}')`);

test('weights: whole and decimal numbers with any decimal mark',()=>{
  for(const[v,n]of[['60',60],['62.5',62.5],['62,5',62.5],['1.25',1.25],[' 45 ',45],['.5',.5],[',5',.5],['60.',60],['0',0],['007',7],['٦٢٫٥',62.5],['۶۰',60]])assert.equal(read(v).n,n,String(v));
});
test('weights: anything that is not wholly a number is refused, never cut short',()=>{
  for(const v of['12abc','abc','1e3','5 0','62.5.5','1..5','50lb','--5','+5','0x10','Infinity','NaN','.',',','5/2','62.555']){const r=read(v);assert.equal(r.n,null,v);assert.match(r.why,/number/,v)}
});
test('weights: a thousands mark is not read as a decimal',()=>{
  const r=read('1,350');assert.equal(r.n,null);assert.match(r.why,/Is that 1350\?/);assert.equal(read('1.350').n,null);
});
test('negative and impossible values are refused with a reason',()=>{
  assert.match(read('-20').why,/negative/);assert.match(read('−20').why,/negative/);assert.match(read('-5','r').why,/negative/);
  assert.match(read('3001').why,/3,000 lb or less/);assert.equal(read('3000').n,3000);assert.match(read('1401','w','kg').why,/1,400 kg/);assert.match(read('501','r').why,/500 reps or less/);
});
test('reps are whole numbers',()=>{assert.equal(read('8','r').n,8);assert.equal(read('8.0','r').n,8);for(const v of['8.5','8,5','8-10','8x','1,200'])assert.equal(read(v,'r').n,null,v)});
test('empty is empty, not an error',()=>{for(const v of['','  ',null,undefined]){const r=read(v);assert.equal(r.n,null);assert.equal(r.why,undefined)}});
// Numbers are evaluated in the page's own code: JSON can't carry NaN, Infinity or -0.
const readNum=(code,f='w',u='lb')=>J(`readEntry(${code},'${f}','${u}')`);
test('numeric inputs: valid weights and reps are kept as they are',()=>{
  for(const n of[0,2.5,45,62.5,61.25,1350,3000])assert.deepEqual(readNum(n),{n},String(n));
  for(const n of[0,1,8,30,500])assert.deepEqual(readNum(n,'r'),{n},String(n));
  assert.deepEqual(readNum(1400,'w','kg'),{n:1400});assert.equal(readNum('-0').n,0);
});
test('numeric inputs: fractional reps are refused',()=>{for(const n of[8.5,.5,7.999,1.125]){const r=readNum(n,'r');assert.equal(r.n,null,String(n));assert.match(r.why,/whole number/)}});
test('numeric inputs: out-of-range values are refused with the limit',()=>{
  assert.match(readNum(3000.5).why,/3,000 lb or less/);assert.match(readNum(1e21).why,/3,000 lb or less/);assert.match(readNum(1400.5,'w','kg').why,/1,400 kg or less/);assert.match(readNum(501,'r').why,/500 reps or less/);
  for(const[v,f]of[[-20,'w'],[-.5,'w'],[-5,'r'],[-1e-7,'w'],[-1e21,'w']]){const r=readNum(v,f);assert.equal(r.n,null);assert.match(r.why,/negative/,String(v))}
  for(const v of['NaN','Infinity','-Infinity'])for(const f of['w','r'])assert.equal(readNum(v,f).n,null,v);
});
test('numeric and typed inputs get the same answer',()=>{
  for(const f of['w','r'])for(const u of['lb','kg'])for(const n of[0,1,8,8.5,45,62.5,61.25,-3,-2.5,499,500,501,1400,1401,3000,3001])assert.deepEqual(readNum(n,f,u),read(String(n),f,u),`${n} ${f} ${u}`);
  // Three decimals are refused either way. Only typed text can be a thousands mark, so only there is it asked about.
  for(const n of[1.125,62.555]){assert.match(readNum(n).why,/two decimals/);assert.match(read(String(n)).why,/thousands/)}
  assert.match(read('99999999999999999999999').why,/3,000 lb or less/);
});
test('unusual but possible entries are still questioned',()=>{
  assert.equal(X("unusual({t:'work',w:1350,r:8},[{w:135,r:10}],[],'lb','Barbell').f"),'w');assert.equal(X("unusual({t:'work',w:140,r:8},[{w:135,r:10}],[],'lb','Barbell')"),null);
});

/* readiness */
test('readiness: no answers means no verdict',()=>{for(const r of['null','{}','{skip:true}','{sore:["Chest"]}'])assert.equal(X(`readiness(${r})`),null)});
test('readiness: good, some fatigue and low recovery, always with reasons',()=>{
  const R=r=>J(`readiness(${JSON.stringify(r)})`);
  assert.deepEqual(R({sleep:8,quality:3,energy:3,soreness:0,work:1}),{level:'good',why:[]});
  assert.equal(R({sleep:6,energy:3}).level,'some');
  const low=R({sleep:4,energy:1});assert.equal(low.level,'low');assert.equal(low.why.length,2);
  const work=R({sleep:7,energy:2,work:4});assert.equal(work.level,'low');assert.match(work.why.join(),/physical work, which adds to overall fatigue/);
});
const MO="id=>{const e=LIBRARY.find(e=>e.id===id);return{muscle:e.muscle,second:e.second}}",PUSH="SPLITS[0].days[0].vars[0].items";
test('suggestions: only the sore muscle when otherwise recovered',()=>{
  const c=J(`suggestChanges(${PUSH},{sleep:8,energy:3,soreness:2,sore:['Shoulders']},${MO})`);assert.equal(c.length,1);assert.equal(c[0].i,3);assert.equal(c[0].sets,2);assert.match(c[0].why,/shoulders are sore/);
});
test('suggestions: never remove an exercise, add sets or ask for more effort',()=>{
  for(let sleep=4;sleep<10;sleep++)for(let energy=1;energy<5;energy++)for(let soreness=0;soreness<4;soreness++){
    const r=JSON.stringify({sleep,energy,soreness,work:energy,sore:['Chest','Back','Quads']});
    assert.ok(X(`SPLITS.every(s=>s.days.every(d=>d.vars.every(v=>{const c=suggestChanges(v.items,${r},${MO}),n=applyChanges(v.items,c);return n.length===v.items.length&&n.every((x,i)=>x.sets>=1&&x.sets<=v.items[i].sets&&x.rir>=v.items[i].rir&&x.rir<=4)&&c.every(q=>q.why.length>20)})))`),r)}
});
test('suggestions: none when recovered, none without a check-in',()=>{assert.deepEqual(J(`suggestChanges(${PUSH},{sleep:8,energy:4,soreness:1,sore:['Chest']},${MO})`),[]);assert.deepEqual(J(`suggestChanges(${PUSH},null,${MO})`),[])});

/* plan checks */
const it=(ex,sets=3,rest=120)=>({ex,sets,lo:6,hi:10,rest,rir:2});
const kinds=(items,o={},level)=>J(`reviewPlan(${JSON.stringify(items)}.map(i=>({...i,...(({name,muscle})=>({name,muscle}))(LIBRARY.find(e=>e.id===i.ex))})),{limits:planLimits(${JSON.stringify({level,...(o.limits?{limits:o.limits}:{})})}),muscle:id=>LIBRARY.find(e=>e.id===id)?.muscle,log:${JSON.stringify(o.log||[])},ready:${JSON.stringify(o.ready||null)}})`).map(x=>x.kind);
const past=(ago,ex,n,demo)=>({id:'w'+ago,demo,start:Date.now()-ago*864e5,items:[{ex,sets:Array.from({length:n},()=>({t:'work',w:100,r:8}))}]});
test('every starter workout is within the limits at every level',()=>{
  for(const l of[undefined,'Under 1 year','1 to 3 years','3 to 5 years','Over 5 years'])for(const v of J('SPLITS.flatMap(s=>s.days.flatMap(d=>d.vars.map(v=>v.items)))'))assert.deepEqual(kinds(v,{},l),[]);
});
test('long, big and repeated plans are pointed out',()=>{
  assert.ok(kinds(['bench','squat','cs-row','ohp','rdl','cable-curl','pushdown','stand-calf','leg-raise'].map(x=>it(x,2,60))).includes('exercises'));
  assert.ok(kinds(['bench','squat','cs-row','ohp','rdl'].map(x=>it(x,5,60))).includes('sets'));
  assert.deepEqual(kinds(['bench','squat','cs-row','ohp','rdl'].map(x=>it(x,4,300))),['time']);
  assert.deepEqual(kinds([it('bench'),it('cs-row'),it('bench')]),['repeat']);
  assert.ok(kinds([it('bench',7),it('incline-db',7)]).includes('muscle'));
  assert.deepEqual(kinds(['bench','incline-db','chest-press','cable-fly','pec-deck'].map(x=>it(x,2,60))),['same']);
});
test('limits follow experience and can be set by the person',()=>{
  const p=['bench','squat','cs-row','ohp'].map(x=>it(x,5,60));assert.deepEqual(kinds(p,{},'Under 1 year'),['sets']);assert.deepEqual(kinds(p,{},'Over 5 years'),[]);assert.deepEqual(kinds(p,{limits:{sets:12}},'Over 5 years'),['sets']);assert.deepEqual(kinds(p,{limits:{sets:30}},'Under 1 year'),[]);
});
test('sudden increases are judged against real history only',()=>{
  const p=['bench','squat','cs-row','ohp'].map(x=>it(x,4,60)),log=[2,4,6].map(d=>past(d,'pushdown',6));
  assert.deepEqual(kinds(p,{log}),['jump']);assert.deepEqual(kinds(p,{log:log.slice(1)}),[]);assert.deepEqual(kinds(p,{log:log.map(w=>({...w,demo:true}))}),[]);
  const weekly=[1,10,17,24,31].map(d=>past(d,'bench',4));assert.deepEqual(kinds([it('incline-db',8)],{log:weekly}),['week']);assert.deepEqual(kinds([it('incline-db',4)],{log:weekly}),[]);
});
test('a big workout on a low recovery day is pointed out',()=>{const p=['bench','squat','cs-row','ohp'].map(x=>it(x,5,60));assert.deepEqual(kinds(p,{ready:{sleep:4,energy:1}}),['ready']);assert.deepEqual(kinds(p,{ready:{sleep:8,energy:4}}),[])});
test('coach workouts: nothing is cut or changed silently',()=>{
  const P=j=>J(`cleanPlan(${JSON.stringify(j)},LIBRARY)`),many=n=>({name:'x',items:Array.from({length:n},(_,i)=>({id:null,name:'Move '+i,sets:3,lo:5,hi:8}))});
  assert.equal(P(many(20)).items.length,20);assert.equal(P(many(20)).adj,undefined);assert.equal(P(many(34)).items.length,30);assert.match(P(many(34)).adj[0],/first 30 of 34/);
  const big=P({name:'x',items:[{id:'bench',sets:25,lo:5,hi:8}]});assert.equal(big.items[0].sets,10);assert.match(big.adj[0],/Barbell bench press: 25 sets changed to 10/);
  assert.equal(P({name:'x',items:[null,{id:'bench',sets:'3-4',lo:'a',hi:-5}]}).items[0].sets,3);assert.throws(()=>P({name:'x',items:'no'}));
});

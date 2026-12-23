// The pure logic, run without a browser: node --test tests/unit.test.js
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const files=['data.js','engine.js','plans.js','markdown.js','coach.js'].map(f=>path.join(__dirname,'..',f)).filter(fs.existsSync);
const ctx=vm.createContext({console});vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n'),ctx);
const X=code=>vm.runInContext(code,ctx),J=code=>JSON.parse(X(`JSON.stringify(${code}??null)`));
const read=(v,f='w',u='lb')=>J(`readEntry(${JSON.stringify(v)},'${f}','${u}')`);

test('weights: whole and decimal numbers with any decimal mark',()=>{
  for(const[v,n]of[['60',60],['62.5',62.5],['62,5',62.5],['1.25',1.25],[' 45 ',45],['.5',.5],[',5',.5],['60.',60],['0',0],['007',7],['٦٢٫٥',62.5],['۶۰',60],[61.234,61.234]])assert.equal(read(v).n,n,String(v));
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
test('unusual but possible entries are still questioned',()=>{
  assert.equal(X("unusual({t:'work',w:1350,r:8},[{w:135,r:10}],[],'lb','Barbell').f"),'w');assert.equal(X("unusual({t:'work',w:140,r:8},[{w:135,r:10}],[],'lb','Barbell')"),null);
});

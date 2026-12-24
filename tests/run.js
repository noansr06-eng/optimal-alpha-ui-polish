// Runs every test and fails if any check fails, any part crashes, or any part reports no checks at all.
// node tests/run.js [--browser] [name...]   e.g. node tests/run.js safety:odd stage3:sync
const {spawn}=require('child_process'),os=require('os'),path=require('path');
const PARTS={test:['1','2','3','4'],safety:['rir','odd','open','devices','upgrade','offline','delete','layout','combine','edits','recover','blocks'],stage3:require('./stage3.js').names,stage4:require('./stage4.js').names,single:require('./single.js').names};
const args=process.argv.slice(2),only=args.filter(a=>!a.startsWith('--'));
let jobs=Object.entries(PARTS).flatMap(([f,l])=>l.map(k=>({name:f+':'+k,cmd:[path.join(__dirname,f+'.js'),k]})));
if(!args.includes('--browser'))jobs.unshift({name:'unit',cmd:['--test','--test-reporter=tap',path.join(__dirname,'unit.test.js')]});
if(only.length)jobs=jobs.filter(j=>only.some(o=>j.name===o||j.name.startsWith(o+':')));
if(!jobs.length){console.log('No such test. Names: unit '+Object.entries(PARTS).flatMap(([f,l])=>l.map(k=>f+':'+k)).join(' '));process.exit(1)}
if(process.env.APP)jobs=jobs.filter(j=>!j.name.startsWith('single:'));
else if(jobs.some(j=>j.name.startsWith('single:')))for(const a of[[],['--light']])require('child_process').execFileSync(process.execPath,[path.join(__dirname,'../tools/single.js'),...a]);
const run=j=>new Promise(done=>{const t0=Date.now(),c=spawn(process.execPath,j.cmd);let out='';c.stdout.on('data',d=>out+=d);c.stderr.on('data',d=>out+=d);
  const t=setTimeout(()=>{out+='\nTIMEOUT';c.kill('SIGKILL')},180000);
  c.on('close',code=>{clearTimeout(t);const n=re=>+(out.match(re)?.[1]||0),pass=j.name==='unit'?n(/^# pass (\d+)/m):n(/(\d+) passed/),fail=j.name==='unit'?n(/^# fail (\d+)/m):n(/(\d+) failed/),good=code===0&&!fail&&pass>0;
    console.log(`${good?'ok  ':'FAIL'} ${j.name.padEnd(18)} ${String(pass).padStart(3)} passed, ${fail} failed  ${((Date.now()-t0)/1000).toFixed(1)}s`);
    if(!good)console.log(out.split('\n').filter(l=>!/^pass /.test(l)).join('\n').slice(0,4000));done({pass,fail:fail||(good?0:1),good})})});
(async()=>{const res=[],q=[...jobs],n=Math.max(1,+process.env.TEST_JOBS||Math.min(os.cpus().length*2,10));
  await Promise.all(Array.from({length:n},async()=>{while(q.length)res.push(await run(q.shift()))}));
  const sum=k=>res.reduce((a,r)=>a+r[k],0);console.log(`\n${sum('pass')} checks passed, ${sum('fail')} failed, in ${res.length} parts`);process.exit(res.every(r=>r.good)?0:1)})();

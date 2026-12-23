// Stage 3: number entry, save and sync status, readiness, plan checks, iPhone layout. Usage: node tests/stage3.js <name>
const {launch}=require('./lib');const N=require('path').join(__dirname,'..');let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'pass ':'FAIL ')+n,c?'':x)};
const V=(p,id)=>p.evaluate(i=>Store.docs[i]?.v??null,id),tab=(p,v)=>p.click(`#nav [data-v=${v}]`),txt=(p,q)=>p.locator(q).allInnerTexts().then(a=>a.join(' ').replace(/\s+/g,' '));
const vis=(p,q)=>p.locator(q).first().isVisible(),wait=(p,ms=300)=>p.waitForTimeout(ms),hist=p=>p.evaluate(()=>realWorkouts());
const fill=async(p,w,r)=>{await p.fill('.focus [data-i=w]',w);await p.fill('.focus [data-i=r]',r)},log=p=>p.click('.focus [data-a=tick]'),set=async(p,w,r)=>{await fill(p,w,r);await log(p)};
const dlg=(p,t)=>p.click(`#dlg button:text-is("${t}")`),reload=async p=>{await p.reload();await p.waitForSelector('#nav button');await wait(p)};
const until=(p,f,a,ms=5000)=>p.waitForFunction(f,a,{timeout:ms}).then(()=>true,()=>false);
const W=(id,ago,items,name='Push')=>({u:1e12,v:{id,name,start:Date.now()-ago*864e5,dur:3000,unit:'lb',note:'',rot:null,items}}),st=(w,r,rir=2)=>({t:'work',w,r,rir,fail:false});
const docs=(more={})=>({'w-past':W('w-past',3,[{ex:'bench',sets:[st(135,10),st(135,9,1)]}]),profile:{u:1e12,v:{unit:'lb',sound:true,demo:false}},...more});
const bench=(p,n=3,name='Bench day')=>p.evaluate(([n,name])=>start(name,[{ex:'bench',sets:n,lo:5,hi:10,rest:60,rir:2},{ex:'pushdown',sets:2,lo:8,hi:12,rest:60,rir:1}]),[n,name]);
const S=[];const L=async o=>{const s=await launch(N,o);s.p.setDefaultTimeout(8000);S.push(s);return s};
const phase=(p,v)=>until(p,v=>Store.phase()===v,v),pill=p=>txt(p,'.sync:visible');
const parts={
async entry(){const s=await L({docs:docs()}),p=s.p,sets=async()=>(await V(p,'active')).items[0].sets;await bench(p,6);
 for(const[v,re]of[['12abc',/number/],['1e2',/number/],['1,350',/Is that 1350\?/],['-20',/negative/],['9999',/3,000 lb or less/]]){await set(p,v,'8');const e=await txt(p,'#ew0-0');T(`weight ${v} is refused and explained at the box`,!(await sets())[0].done&&re.test(e)&&await p.evaluate(()=>document.activeElement.id==='w0-0'&&document.activeElement.getAttribute('aria-invalid')==='true'),e)}
 await p.fill('#w0-0','135');T('message goes away once it is right',!(await vis(p,'#ew0-0')));
 for(const v of['8.5','8x','-3','900']){await p.fill('#r0-0',v);await log(p);T(`reps ${v} are refused`,!(await sets())[0].done&&await vis(p,'#er0-0'))}
 await set(p,'137,5','8');T('decimal comma is logged exactly',(await sets())[0].done&&(await sets())[0].w==='137.5');
 await p.fill('#w0-1','abc');await p.press('#w0-1','Tab');T('explained on leaving the box, before logging',await vis(p,'#ew0-1'));await p.click('.focus [data-a=bump][data-f=w][data-v="1"]');T('+ replaces bad text with a real number',(await sets())[1].w==='142.5'&&!(await vis(p,'#ew0-1')),(await sets())[1].w);
 await p.fill('#w0-1','136.25');await p.click('.focus [data-a=bump][data-f=w][data-v="1"]');T('+ keeps quarter plates exact',(await sets())[1].w==='141.25',(await sets())[1].w);await p.fill('#r0-1','7');await log(p);
 // a logged set edited to something unusable is neither dropped nor stored as 0
 await p.click('[data-a=focus][data-s="0"]');await p.fill('#w0-0','13o');await p.click('[data-a=unfocus]');T('a correction has to be a number',await vis(p,'#ew0-0'));await p.click('[data-a=focus][data-s="2"]');T('its row says so',/Needs a fix/.test(await txt(p,'#v0-0')));
 await p.click('.whead [data-a=finish]');T('finishing names the set and the reason',/Set 1: Enter the weight as a number/.test(await txt(p,'.sbody')),await txt(p,'.sbody'));await p.click('[data-a=save]');T('and does not save until it is right',!!(await V(p,'active'))&&/Fix the marked/.test(await txt(p,'#toast')));
 await p.click('.loose >> text=Fix weight');await p.fill('#w0-0','130');await p.click('.whead [data-a=finish]');await p.click('[data-a=save]');const w=(await hist(p)).find(w=>w.name==='Bench day');T('then every set is saved',w?.items[0].sets.map(x=>x.w+'x'+x.r).join()==='130x8,141.25x7',JSON.stringify(w));
 // starting another workout with a broken set must not skip the check
 await bench(p,2,'Two');await set(p,'135','8');await p.click('[data-a=focus][data-s="0"]');await p.fill('#r0-0','');await bench(p,1,'Three');await p.click('#dlg >> text=Save it and start');T('the check also runs when another workout is started',(await V(p,'active')).name==='Two'&&/needs a correction/.test(await txt(p,'.sbody')));await p.click('.loose >> text=Fix reps');await p.fill('#r0-0','8');await p.click('.whead [data-a=finish]');await p.click('[data-a=save]');
 // set types still work
 await bench(p,4,'Types');await p.click('[data-a=addWarm]');await set(p,'45','10');await p.click('.focus [data-a=opts]');await p.click('[data-a=type][data-v=drop]');await set(p,'100','12');await p.click('.focus [data-a=opts]');await p.click('[data-a=type][data-v=rp]');await p.click('.focus [data-a=rir][data-v=f]');await set(p,'100','5');await p.click('.whead [data-a=finish]');await p.click('[data-a=save]');const t=(await hist(p)).find(w=>w.name==='Types');T('warm-up, drop, rest-pause and failure are kept',t?.items[0].sets.map(x=>x.t+(x.fail?'!':'')).join()==='warm,drop,rp!',JSON.stringify(t));
 // values above today's limit that were saved long ago stay editable
 await p.evaluate(()=>{put('w-old',{id:'w-old',name:'Old',start:Date.now()-9e8,dur:60,unit:'lb',items:[{ex:'leg-press',sets:[{t:'work',w:3200,r:600,rir:1,fail:false}]}]});A.wo({v:'w-old'});A.editWo()});await p.click('.whead [data-a=finish]');await p.click('[data-a=save]');T('old extreme values survive an edit',JSON.stringify((await V(p,'w-old')).items[0].sets[0]).includes('"w":3200,"r":600'),JSON.stringify(await V(p,'w-old')))},
async sync(){let s=await L({docs:docs()}),p=s.p;await phase(p,'synced');T('says Synced once the account has everything',/Synced/.test(await pill(p)));
 s.state.slow=600;await bench(p);T('stops saying Synced the moment something changes',/Syncing/.test(await pill(p))&&!/Synced/.test(await pill(p)),await pill(p));await wait(p,1400);T('still Syncing while the write is on its way',await p.evaluate(()=>Store.busy&&Store.phase()==='syncing'));
 T('Synced only after the account confirmed',await phase(p,'synced')&&Object.values(s.state.db).some(d=>d.v?.name==='Bench day'));s.state.slow=0;
 // offline
 await s.ctx.setOffline(true);s.state.dbDown=true;await set(p,'135','8');T('offline: waiting to sync',/Waiting to sync/.test(await pill(p)),await pill(p));await p.click('#sv');T('details say where it is and what is pending',/Saved on this device/.test(await txt(p,'.sbody'))&&/1 change not there yet/.test(await txt(p,'.sbody')),await txt(p,'.sbody'));await p.click('.shead [data-a=back]');
 await s.ctx.setOffline(false);s.state.dbDown=false;T('back online: syncs by itself',await phase(p,'synced')&&JSON.stringify(s.state.db).includes('"135"'));
 // the account refuses
 s.state.dbDown=true;await set(p,'140','7');T('refused write: Sync failed, not Synced',await phase(p,'failed')&&/Sync failed/.test(await pill(p)));T('the set is safe on the device',await p.evaluate(()=>/"140"/.test(localStorage.getItem('optimal.v1'))));
 s.state.dbDown=false;await p.click('#sv');await p.click('[data-a=syncNow]');T('Try again works',await phase(p,'synced')&&/Synced/.test(await txt(p,'.sbody')));await p.click('.shead [data-a=back]');
 // one record that can't be written
 s.state.refuse=id=>id==='favs';await p.evaluate(()=>{put('favs',['bench']);put('saved',[{id:'t-1',name:'Kept',items:[]}])});await phase(p,'failed');T('one bad record does not hold up the rest',s.state.db.saved?.v[0].name==='Kept'&&!s.state.db.favs&&await p.evaluate(()=>Store.waiting())===1);s.state.refuse=null;await p.evaluate(()=>Store.retry());await phase(p,'synced');
 // the listener dies: reconnect, keep local work, keep hearing the account
 const n=await p.evaluate(()=>window.__subs);await p.evaluate(()=>{window.__snapErr({code:'unavailable'})});T('lost connection is shown',await p.evaluate(()=>Store.phase())==='failed');await p.evaluate(()=>put('favs',['squat']));T('reconnects by itself',await until(p,n=>window.__subs>n&&Store.phase()==='synced',n,9000));T('changes made meanwhile arrive',s.state.db.favs?.v[0]==='squat');
 // refresh while a write is pending
 s.state.dbDown=true;await fill(p,'145','6');await reload(p);T('typed numbers survive a refresh while disconnected',await p.inputValue('.focus [data-i=w]')==='145'&&!/Synced/.test(await pill(p)),await pill(p));
 // no account
 s=await L({noClaude:true});p=s.p;T('no account: saved on device, never Synced',/Saved on device/.test(await pill(p)),await pill(p));await p.click('.top [data-a=sync]');T('and says how to get a copy',/this device only/.test(await txt(p,'.sbody')));
 await p.click('.shead [data-a=back]');await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')};put('favs',['bench'])});T('storage full: Not saving',/Not saving/.test(await pill(p)))},
async fresh(){ // a new device whose connection drops: later edits must not be replaced by the account's older copy
 const s=await L({docs:docs({favs:{u:5,v:['bench']}})}),p=s.p;await phase(p,'synced');T('account data loaded',(await V(p,'favs'))[0]==='bench');s.state.dbDown=true;await p.evaluate(()=>put('favs',['bench','squat']));await phase(p,'failed');await p.evaluate(()=>window.__snapErr({code:'x'}));s.state.dbDown=false;await p.evaluate(()=>Store.retry());T('newer edit wins after reconnecting',await phase(p,'synced')&&(await V(p,'favs')).length===2&&s.state.db.favs.v.length===2,JSON.stringify(s.state.db.favs))}
};
exports.names=Object.keys(parts);
if(require.main===module)(async()=>{const k=process.argv[2];if(!parts[k]){console.log('Parts: '+exports.names.join(' '));process.exit(1)}const t=setTimeout(()=>{console.log('TIMEOUT',ok,bad);process.exit(1)},90000);
 try{await parts[k]()}catch(e){bad++;console.log('CRASH',e.message.slice(0,700))}const errs=S.flatMap(s=>s.state.errs);T('no script errors',!errs.length,errs.join('\n'));await Promise.all(S.map(s=>s.close().catch(()=>{})));clearTimeout(t);console.log(`${k}: ${ok} passed, ${bad} failed`);process.exit(bad?1:0)})();

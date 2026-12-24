// Stage 4 refinement: navigation during a workout, nothing covering the Log button, two windows, a write that never
// answers, and changes to splits and settings made on two offline devices. Usage: node tests/stage4.js nav|cover|windows|stuck|parts|merge
const {launch,tab}=require('./lib');const N=require('path').join(__dirname,'..');let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'pass ':'FAIL ')+n,c?'':x)};
const V=(p,id)=>p.evaluate(i=>Store.docs[i]?.v??null,id),wait=(p,ms=300)=>p.waitForTimeout(ms),vis=(p,q)=>p.locator(q).first().isVisible();
const S=[];const L=async o=>{const s=await launch(N,o);s.p.setDefaultTimeout(8000);S.push(s);return s};
const docs=()=>({profile:{u:1e12,v:{unit:'lb',sound:true,demo:false}},favs:{u:1e12,v:['bench','squat']}});
const bench=(p,n=3)=>p.evaluate(n=>start('Bench day',[{ex:'bench',sets:n,lo:5,hi:10,rest:60,rir:2},{ex:'pushdown',sets:2,lo:8,hi:12,rest:60,rir:1}]),n);
const set=async(p,w,r)=>{await p.fill('.focus [data-i=w]',w);await p.fill('.focus [data-i=r]',r);await p.click('.focus [data-a=tick]')};
const parts={
async nav(){const s=await L({docs:docs()}),p=s.p;T('no workout, no bar',!await vis(p,'#mini'));await tab(p,'progress');await bench(p);
 T('the tabs step aside during a workout',!await vis(p,'#nav')&&await vis(p,'.whead [data-a=hide]'));await set(p,'135','8');
 await p.click('[data-a=hide]');T('the arrow goes back to the tab you came from',await p.getAttribute('#nav [aria-current]','data-v')==='progress');
 const t=await p.textContent('#mini');T('the bar names the workout and shows the rest time',/Bench day/.test(t)&&/Rest (1:00|0:5\d)/.test(t),t);const c=await p.textContent('#nclock');await wait(p,1300);T('its clock runs',c!==await p.textContent('#nclock'));
 for(const v of['home','library','progress','coach']){await tab(p,v);const o=await p.evaluate(()=>{const m=document.querySelector('#mini').getBoundingClientRect(),n=document.querySelector('#nav').getBoundingClientRect();return m.bottom<=n.top&&n.bottom<=innerHeight});T('bar sits above the tabs on '+v,o)}
 await wait(p,350);T('the coach box is not under the bar',await p.evaluate(()=>document.querySelector('.ask').getBoundingClientRect().bottom<=document.querySelector('#mini').getBoundingClientRect().top));
 await p.click('#mini');T('one tap returns to the workout',await vis(p,'.focus [data-a=tick]')&&(await V(p,'active')).items[0].sets[0].done);
 await p.evaluate(()=>{put('active',null);ui.tab='home';render()});T('the bar goes when the workout does',!await vis(p,'#mini')&&await vis(p,'#nav'));
 // the end of every tab can be scrolled clear of the floating bar
 for(const v of['home','library','workout','progress']){await tab(p,v);T('last item clears the bar on '+v,await p.evaluate(()=>{const w=document.querySelector('#view');w.scrollTop=1e6;const l=[...w.querySelectorAll('button,p')].filter(e=>e.offsetParent).at(-1).getBoundingClientRect();return l.bottom<=document.querySelector('#nav').getBoundingClientRect().top}))}},
async cover(){for(const[vw,vh]of[[320,568],[375,667],[390,844],[430,932]]){const s=await L({docs:docs(),vw,vh}),p=s.p;await bench(p,5);
  for(let i=0;i<3;i++){await set(p,'135','8');await wait(p,450);const o=await p.evaluate(()=>{const b=document.querySelector('.focus [data-a=tick]').getBoundingClientRect(),v=document.querySelector('#view').getBoundingClientRect(),h=document.querySelector('.whead').getBoundingClientRect(),at=document.elementFromPoint(b.left+b.width/2,b.bottom-3);return{ok:b.top>=h.bottom-1&&b.bottom<=v.bottom+1&&!!at?.closest('.focus [data-a=tick]'),ask:!document.querySelector('#rirask').hidden,rest:!document.querySelector('#rest').hidden,b:b.bottom,v:v.bottom}});
   T(`${vw}px: Log is in full view after set ${i+1}, with the question and rest timer open`,o.ok&&o.ask&&o.rest,JSON.stringify(o))}}},
async windows(){const s=await L({noClaude:true}),a=s.p,b=await s.ctx.newPage();b.on('pageerror',e=>s.state.errs.push(e.message));await a.evaluate(()=>{put('profile',{unit:'lb',demo:false})});await b.goto(s.url);await b.waitForSelector('#nav button');
 await bench(a);await set(a,'135','8');await wait(b,500);T('a set logged in one window appears in the other',(await V(b,'active'))?.items[0].sets[0].done===true);
 await tab(b,'workout');await b.evaluate(()=>{A.fav({v:'dip'})});await set(b,'140','7');await wait(a,400);const l=(await V(a,'active')).items[0].sets;T('sets from both windows are kept',l[0].w==='135'&&l[1].w==='140'&&l[1].done,JSON.stringify(l));T('so is a favorite',(await V(a,'favs')).includes('dip'));
 // a window that slept through the event catches up when it is looked at
 await b.evaluate(()=>{window.addEventListener('storage',e=>e.stopImmediatePropagation(),true);Store.absorb0=Store.absorb;Store.absorb=()=>{}});await set(a,'145','6');await wait(b);await b.evaluate(()=>{Store.absorb=Store.absorb0;document.dispatchEvent(new Event('visibilitychange'))});T('a sleeping window catches up on return',(await V(b,'active')).items[0].sets[2].w==='145');
 // both windows write at the same moment: the second write replaces the first in storage, before either has heard of the other
 await b.evaluate(()=>{const s=localStorage.getItem(Store.KEY);A.fav({v:'rdl'});const mine=JSON.parse(localStorage.getItem(Store.KEY)),old=JSON.parse(s);mine.docs.favs=old.docs.favs;mine.docs.saved={u:Date.now()+5,v:[{id:'z',name:'Z',items:[]}]};localStorage.setItem(Store.KEY,JSON.stringify(mine));Store.absorb()});await wait(a,500);
 T('two writes at the same moment both survive, in storage too',(await V(a,'favs')).includes('rdl')&&(await V(b,'saved'))?.[0]?.id==='z'&&await a.evaluate(()=>{const d=JSON.parse(localStorage.getItem(Store.KEY)).docs;return d.favs.v.includes('rdl')&&d.saved.v[0].id==='z'}));
 await a.evaluate(()=>{open({type:'finish'})});await a.click('[data-a=save]');await wait(b,500);await a.reload();T('finishing in one leaves one workout in history',await a.evaluate(()=>realWorkouts().length)===1&&await V(b,'active')!==undefined)},
async stuck(){const s=await L({docs:docs()}),p=s.p;await p.evaluate(()=>{Store.LIMIT=600;Store.SLOW=200;const c=Store.col,d=c.doc.bind(c);c.doc=id=>id==='favs'&&window.hang!==false?{set:()=>new Promise(()=>{})}:d(id)});
 await p.evaluate(()=>{put('favs',['dip']);put('saved',[{id:'t1',name:'Mine',items:[]}])});await wait(p,2600);T('a write that never answers does not hold up the next one',s.state.db.saved?.v?.[0]?.id==='t1');
 T('the stuck one is still waiting, and says so',await p.evaluate(()=>!!Store.dirty.favs&&Store.phase()==='offline'&&Store.phase()!=='synced'));
 await p.evaluate(()=>{window.hang=false;Store.retry()});await wait(p,700);T('and it goes through on the next try',s.state.db.favs.v.join()==='dip'&&await p.evaluate(()=>Store.phase())==='synced')},
async parts(){const A=await L({docs:docs()}),B=await L({peer:A.state}),a=A.p,b=B.p;await a.evaluate(()=>put('splits',splits()));await a.evaluate(()=>Store.flush());await wait(b,600);
 A.state.dbDown=B.state.dbDown=true;
 await a.evaluate(()=>{A.fav({v:'dip'});put('profile',{...profile(),goal:'Get stronger'});editSplits(s=>{s[0].days[0].name='Push A'});checkin({sleep:4})});
 await wait(b,30);await b.evaluate(()=>{A.fav({v:'bench'});put('profile',{...profile(),name:'Sam'});editSplits(s=>{s[0].days[1].name='Pull B';s.push({id:'s-new',name:'Mine',days:[]})})});
 await wait(b,1500);await A.state.up();await a.evaluate(()=>Store.flush());await wait(a,400);await B.state.up();await b.evaluate(()=>Store.flush());await wait(b,900);await a.evaluate(()=>Store.flush());await wait(a,600);
 for(const[n,p]of[['first',a],['second',b]]){const f=await V(p,'favs'),q=await V(p,'profile'),sp=await V(p,'splits');T(`${n} device: favorites added and removed on both`,f.includes('dip')&&f.includes('squat')&&!f.includes('bench'),f.join());T(`${n} device: both settings kept`,q.goal==='Get stronger'&&q.name==='Sam'&&q.unit==='lb',JSON.stringify(q));T(`${n} device: both split edits kept`,sp[0].days[0].name==='Push A'&&sp[0].days[1].name==='Pull B'&&sp.at(-1).id==='s-new',sp[0].days.map(d=>d.name).join());T(`${n} device: check-in kept`,await p.evaluate(()=>today()?.sleep===4))}
 T('both end up fully synced',await a.evaluate(()=>Store.phase())==='synced'&&await b.evaluate(()=>Store.phase())==='synced');
 // undoing a change right after another write is not brought back by that write returning
 await a.evaluate(async()=>{A.fav({v:'rdl'});await Store.flush();A.fav({v:'rdl'});await Store.flush()});await wait(a,500);T('an undone favorite stays undone',!(await V(a,'favs')).includes('rdl')&&!A.state.db.favs.v.includes('rdl'))},
async merge(){const p=(await L({noClaude:true})).p,m=(b,t,o,n=true)=>p.evaluate(a=>JSON.stringify(merge3(...a)),[b,t,o,n]);
 T('one side changed',await m({a:1},{a:1},{a:2})==='{"a":2}'&&await m({a:1},{a:3},{a:1})==='{"a":3}');T('same field twice: newest wins',await m({a:1},{a:2},{a:3})==='{"a":3}'&&await m({a:1},{a:2},{a:3},false)==='{"a":2}');
 T('a removed field stays removed',await m({a:1,b:1},{a:1},{a:1,b:1})==='{"a":1}');T('a deleted item stays deleted',await m([{id:1},{id:2}],[{id:2}],[{id:1},{id:2},{id:3}])==='[{"id":2},{"id":3}]');
 T('deleted here, edited there: newest wins',await m([{id:1,n:1}],[{id:1,n:2}],[],false)==='[{"id":1,"n":2}]'&&await m([{id:1,n:1}],[{id:1,n:2}],[])==='[]');T('a list of words',await m(['a','b'],['b','c'],['a','b','d'])==='["b","d","c"]');T('no known start: nothing is lost',await m(null,['a'],['b'])==='["b","a"]')}
};
exports.names=Object.keys(parts);
if(require.main===module)(async()=>{const k=process.argv[2];if(!parts[k]){console.log('Parts: '+exports.names.join(' '));process.exit(1)}const t=setTimeout(()=>{console.log('TIMEOUT',ok,bad);process.exit(1)},90000);
 try{await parts[k]()}catch(e){bad++;console.log('CRASH',e.message.slice(0,700))}const errs=S.flatMap(s=>s.state.errs);T('no script errors',!errs.length,errs.join('\n'));await Promise.all(S.map(s=>s.close().catch(()=>{})));clearTimeout(t);console.log(`${k}: ${ok} passed, ${bad} failed`);process.exit(bad?1:0)})();

// Storage: every change is saved on the phone at once, then copied to the person's private account space.
// One document per thing: profile, splits, rotation, favs, exercises, saved, chat, and w-<id> per workout.
// The open workout is 'active' here but active-<device> in the account, and only its own device writes it, so two
// devices can never overwrite each other. Other devices' open workouts are kept read-only under active-<their id>.
// moved-<workout> records that an open workout was continued on another device. 'active-old' is the single shared
// 'active' record that earlier versions wrote.
// The account has no transactions: the last write wins. So each finished workout also carries b, the versions it was
// built from. When neither of two versions knows the other, both were changed separately and clash() combines them.
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const sameData=(a,b)=>JSON.stringify(a)===JSON.stringify(b)||canon(a)===canon(b);
const Store={
  KEY:'optimal.v1',docs:{},dirty:{},fresh:true,ready:false,col:null,host:!!window.claude?.use,busy:false,failed:false,slow:false,SLOW:12000,gen:0,tries:0,onRemote(){},onStatus(){},clash:(theirs,ours)=>theirs??ours,
  dev:Math.random().toString(36).slice(2,10)+Date.now().toString(36),old:false, // old: data from before device ids, not yet matched to the account
  remoteId(id){return id==='active'?'active-'+this.dev:id==='active-old'?'active':id},
  localId(id){return id==='active'?'active-old':id==='active-'+this.dev?'active':id},
  load(){try{const j=JSON.parse(localStorage.getItem(this.KEY));if(j?.docs){if(j.dev){this.dev=j.dev;this.old=!!j.old}else this.old=true;this.docs=j.docs;this.dirty=j.dirty||{};this.fresh=!Object.keys(j.docs).length}}catch{}},
  get(id,def){const d=this.docs[id];return d&&d.v!=null?d.v:def},
  put(id,v){const o=this.docs[id];this.docs[id]={u:Math.max(Date.now(),(o?.u||0)+1),v:JSON.parse(JSON.stringify(v)),...(id.startsWith('w-')?{b:o?[...(o.b||[]),o.u].slice(-40):[]}:{})};this.dirty[id]=1;this.local();this.later();this.notify()},
  local(){try{localStorage.setItem(this.KEY,JSON.stringify({docs:this.docs,dirty:this.dirty,dev:this.dev,old:this.old}));this.localOK=true}catch{this.localOK=false}},
  later(ms=1200){clearTimeout(this.t);this.t=setTimeout(()=>this.flush(),ms)},
  // Where the data really is right now. 'synced' is only ever said when the account has confirmed every change.
  // local: no account here. syncing: on the way. offline: kept here until there is a connection. failed: the account
  // refused or dropped the connection; it is retried. unsaved: this device can't store and the account doesn't have it yet.
  phase(){
    const all=this.ready&&!this.busy&&!this.waiting();
    if(all)return'synced';
    if(this.localOK===false)return'unsaved';
    if(!this.host)return'local';
    if(navigator.onLine===false)return'offline';
    return this.failed?'failed':this.slow?'offline':'syncing';
  },
  waiting(){return Object.keys(this.dirty).length},
  notify(){const p=this.phase()+this.waiting();if(p===this.said)return;this.said=p;if(this.phase()==='synced')this.last=Date.now();this.onStatus()},
  // Something that takes this long is waiting for a connection, whatever the browser says.
  watch(on){clearTimeout(this.st);this.slow=false;if(on)this.st=setTimeout(()=>{this.slow=true;this.notify()},this.SLOW)},
  retry(){this.failed=false;if(this.ready){this.later(0);this.notify()}else this.connect()},
  async flush(){
    if(!this.ready||this.busy)return;if(!this.waiting())return this.notify();
    this.busy=true;this.watch(true);this.notify();
    let bad=0;
    // Deletions go last, so a combined workout is in the account before the copies it replaces are removed. If anything
    // failed they wait for the next round. One record that can't be written does not hold up the others.
    for(const id of Object.keys(this.dirty).sort((a,b)=>(this.docs[a]?.v==null)-(this.docs[b]?.v==null))){const d=this.docs[id];if(!d){delete this.dirty[id];continue}
      if(bad>2||(bad&&d.v==null))break;
      try{await this.col.doc(this.remoteId(id)).set({u:d.u,v:d.v,...(d.b?{b:d.b}:{})});if(this.docs[id]?.u===d.u)delete this.dirty[id]}catch(e){bad++;this.err=e?.code}}
    this.busy=false;this.failed=!!bad;this.watch(false);this.local();this.notify();
    if(bad)this.later(20000);else if(this.waiting())this.later(300);
  },
  merge(snap){
    const first=!this.ready&&!snap.metadata.fromCache;let got=false,retire=null;const seen={};
    for(const s of snap.docs){const r=s.data();if(!r||typeof r.u!=='number')continue;
      let id=this.localId(s.id);
      // First run after updating: the shared record is this device's own workout, unless a different unsynced one is open here.
      if(this.old&&id==='active-old'){const a=this.docs.active;if(!(a?.v&&this.dirty.active&&r.v&&a.v.id!==r.v.id)){id='active';if(r.v)retire=r.u}}
      seen[id]=1;const l=this.docs[id];
      const own=this.fresh&&!this.ready&&!/^(w-|active)/.test(id);
      const take=()=>{this.docs[id]=JSON.parse(JSON.stringify({u:r.u,v:r.v??null,...(r.b?{b:r.b}:{})}));delete this.dirty[id];got=true};
      // Equal stamps are normally the same version, but two devices can stamp different edits alike. Then both count as changed.
      if(l?.b&&r.b&&id.startsWith('w-')&&(l.u!==r.u||!sameData(l.v,r.v??null))){
        if(l.b.includes(r.u))continue;                 // we already built on theirs
        if(!r.b.includes(l.u)){                        // changed on both sides
          const v=this.clash(r.v??null,l.v);if(sameData(v,r.v??null)){take();continue}
          this.docs[id]={u:Math.max(Date.now(),r.u+1,l.u+1),v,b:[...new Set([...r.b,...l.b,r.u,l.u])].slice(-40)};this.dirty[id]=1;got=true;this.later();continue}
        take();continue}
      if(!l||r.u>l.u||(own&&r.u!==l.u))take()}
    if(first&&this.old){this.old=false;if(this.docs.active)this.dirty.active=1;if(retire!=null){this.docs['active-old']={u:retire+1,v:null};this.dirty['active-old']=seen['active-old']=1}}
    if(first){for(const id in this.docs)if(!seen[id]){if(id.startsWith('active-')&&!this.dirty[id])delete this.docs[id];else this.dirty[id]=1}this.ready=true;this.fresh=false}
    if(got)this.local();
    this.notify();
    if(got||first)this.onRemote();
    if(first)this.flush();
  },
  // The listener ended or never started. Everything stays on this device while it is tried again, less and less often.
  lost(e){
    this.ready=false;this.err=e?.code;this.failed=true;this.watch(false);this.notify();this.onRemote();
    clearTimeout(this.rt);this.rt=setTimeout(()=>this.connect(),Math.min(120000,5000*2**this.tries++));
  },
  async connect(){
    const g=++this.gen;clearTimeout(this.rt);
    if(!this.host){this.notify();return this.onRemote()}
    this.watch(true);this.notify();
    try{
      const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=db&&user&&await user.id();
      if(g!==this.gen)return;
      if(!id){this.host=false;this.watch(false);this.notify();return this.onRemote()}
      this.col=db.collection('data/users/'+id);
      const old=this.stop;Promise.resolve(old).then(f=>typeof f==='function'&&f()).catch(()=>{});
      this.stop=this.col.onSnapshot(s=>{if(g!==this.gen)return;if(!s.metadata.fromCache){this.tries=0;this.failed=false;if(!this.busy)this.watch(false)}this.merge(s)},e=>{if(g===this.gen)this.lost(e)});
      Promise.resolve(this.stop).catch(e=>{if(g===this.gen)this.lost(e)});
    }catch(e){if(g===this.gen)this.lost(e)}
  }
};
const wake=()=>Store.host&&!Store.ready&&(Store.failed||Store.slow)?Store.connect():Store.flush();
addEventListener('online',()=>{Store.failed=false;Store.notify();wake()});
addEventListener('offline',()=>Store.notify());
document.addEventListener('visibilitychange',wake);
addEventListener('pagehide',()=>Store.flush());

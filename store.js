// Storage: every change is saved on the phone at once, then copied to the person's private account space.
// One document per thing: profile, splits, rotation, favs, exercises, saved, chat, and w-<id> per workout.
// The open workout is 'active' here but active-<device> in the account, and only its own device writes it, so two
// devices can never overwrite each other. Other devices' open workouts are kept read-only under active-<their id>.
// moved-<workout> records that an open workout was continued on another device. 'active-old' is the single shared
// 'active' record that earlier versions wrote.
// The account has no transactions: the last write wins. So each finished workout also carries b, the versions it was
// built from. When neither of two versions knows the other, both were changed separately and clash() combines them.
const canon=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const sameData=(a,b)=>canon(a)===canon(b);
const Store={
  KEY:'optimal.v1',docs:{},dirty:{},fresh:true,ready:false,status:'local',col:null,onRemote(){},onStatus(){},clash:(theirs,ours)=>theirs??ours,
  dev:Math.random().toString(36).slice(2,10)+Date.now().toString(36),old:false, // old: data from before device ids, not yet matched to the account
  remoteId(id){return id==='active'?'active-'+this.dev:id==='active-old'?'active':id},
  localId(id){return id==='active'?'active-old':id==='active-'+this.dev?'active':id},
  load(){try{const j=JSON.parse(localStorage.getItem(this.KEY));if(j?.docs){if(j.dev){this.dev=j.dev;this.old=!!j.old}else this.old=true;this.docs=j.docs;this.dirty=j.dirty||{};this.fresh=!Object.keys(j.docs).length}}catch{}},
  get(id,def){const d=this.docs[id];return d&&d.v!=null?d.v:def},
  put(id,v){const o=this.docs[id];this.docs[id]={u:Math.max(Date.now(),(o?.u||0)+1),v:JSON.parse(JSON.stringify(v)),...(id.startsWith('w-')?{b:o?[...(o.b||[]),o.u].slice(-40):[]}:{})};this.dirty[id]=1;this.local();this.later()},
  local(){try{localStorage.setItem(this.KEY,JSON.stringify({docs:this.docs,dirty:this.dirty,dev:this.dev,old:this.old}));this.localOK=true}catch{this.localOK=false}},
  later(ms=1200){clearTimeout(this.t);this.t=setTimeout(()=>this.flush(),ms)},
  set(s){if(s!==this.status){this.status=s;this.onStatus()}},
  async flush(){
    if(!this.ready||this.busy)return;this.busy=true;
    let bad=false;
    // Deletions go last, so a combined workout is in the account before the copies it replaces are removed.
    for(const id of Object.keys(this.dirty).sort((a,b)=>(this.docs[a]?.v==null)-(this.docs[b]?.v==null))){const d=this.docs[id];if(!d){delete this.dirty[id];continue}
      try{await this.col.doc(this.remoteId(id)).set({u:d.u,v:d.v,...(d.b?{b:d.b}:{})});if(this.docs[id].u===d.u)delete this.dirty[id]}catch(e){bad=true;this.err=e?.code;break}}
    this.busy=false;this.local();
    if(bad){this.set('pending');this.later(20000)}else{this.set('synced');if(Object.keys(this.dirty).length)this.later(300)}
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
      if(l?.b&&r.b&&l.u!==r.u&&id.startsWith('w-')){
        if(l.b.includes(r.u))continue;                 // we already built on theirs
        if(!r.b.includes(l.u)){                        // changed on both sides
          const v=this.clash(r.v??null,l.v);if(sameData(v,r.v??null)){take();continue}
          this.docs[id]={u:Math.max(Date.now(),r.u+1,l.u+1),v,b:[...new Set([...r.b,...l.b,r.u,l.u])].slice(-40)};this.dirty[id]=1;got=true;this.later();continue}
        take();continue}
      if(!l||r.u>l.u||(own&&r.u!==l.u))take()}
    if(first&&this.old){this.old=false;if(this.docs.active)this.dirty.active=1;if(retire!=null){this.docs['active-old']={u:retire+1,v:null};this.dirty['active-old']=seen['active-old']=1}}
    if(first){for(const id in this.docs)if(!seen[id]){if(id.startsWith('active-')&&!this.dirty[id])delete this.docs[id];else this.dirty[id]=1}this.ready=true;this.set('synced')}
    if(got)this.local();
    if(got||first)this.onRemote();
    if(first)this.flush();
  },
  async connect(){
    if(!window.claude?.use)return this.onRemote();
    try{
      const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=db&&user&&await user.id();
      if(!id)return this.onRemote();
      this.col=db.collection('data/users/'+id);
      this.col.onSnapshot(s=>this.merge(s),e=>{this.ready=false;this.err=e?.code;this.set('pending');this.onRemote()});
    }catch(e){this.onRemote()}
  }
};
addEventListener('online',()=>Store.flush());
document.addEventListener('visibilitychange',()=>Store.flush());
addEventListener('pagehide',()=>Store.flush());

// Storage: every change is saved on the phone at once, then copied to the person's private account space.
// One document per thing: profile, splits, rotation, favs, exercises, saved, chat, active, and w-<id> per workout.
const Store={
  KEY:'optimal.v1',docs:{},dirty:{},fresh:true,ready:false,status:'local',col:null,onRemote(){},onStatus(){},
  load(){try{const j=JSON.parse(localStorage.getItem(this.KEY));if(j?.docs){this.docs=j.docs;this.dirty=j.dirty||{};this.fresh=!Object.keys(j.docs).length}}catch{}},
  get(id,def){const d=this.docs[id];return d&&d.v!=null?d.v:def},
  put(id,v){this.docs[id]={u:Math.max(Date.now(),(this.docs[id]?.u||0)+1),v:JSON.parse(JSON.stringify(v))};this.dirty[id]=1;this.local();this.later()},
  local(){try{localStorage.setItem(this.KEY,JSON.stringify({docs:this.docs,dirty:this.dirty}));this.localOK=true}catch{this.localOK=false}},
  later(ms=1200){clearTimeout(this.t);this.t=setTimeout(()=>this.flush(),ms)},
  set(s){if(s!==this.status){this.status=s;this.onStatus()}},
  async flush(){
    if(!this.ready||this.busy)return;this.busy=true;
    let bad=false;
    for(const id of Object.keys(this.dirty)){const d=this.docs[id];if(!d){delete this.dirty[id];continue}
      try{await this.col.doc(id).set({u:d.u,v:d.v});if(this.docs[id].u===d.u)delete this.dirty[id]}catch(e){bad=true;this.err=e?.code;break}}
    this.busy=false;this.local();
    if(bad){this.set('pending');this.later(20000)}else{this.set('synced');if(Object.keys(this.dirty).length)this.later(300)}
  },
  merge(snap){
    const first=!this.ready&&!snap.metadata.fromCache;let got=false;const seen={};
    for(const s of snap.docs){const r=s.data();if(!r||typeof r.u!=='number')continue;seen[s.id]=1;const l=this.docs[s.id];
      const own=this.fresh&&!this.ready&&!s.id.startsWith('w-')&&s.id!=='active';
      if(!l||r.u>l.u||(own&&r.u!==l.u)){this.docs[s.id]=JSON.parse(JSON.stringify({u:r.u,v:r.v??null}));delete this.dirty[s.id];got=true}}
    if(first){for(const id in this.docs)if(!seen[id])this.dirty[id]=1;this.ready=true;this.set('synced')}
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

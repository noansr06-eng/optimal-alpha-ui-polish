// Exercise illustrations. One jointed figure and one set of equipment parts draw every exercise, so all of them match.
// Each entry in MOVES poses the scene for t from 0 (start of the rep) to 1 (end of the rep). The same drawing is used
// small in lists and large, moving, on the exercise page. Colours come from styles.css (.art-*).
// Exercises without a drawing (the lifter's own) get the symbol of their equipment instead of a wrong picture.
const Art=(()=>{
const TAU=Math.PI*2,rad=d=>d*Math.PI/180,f1=n=>Math.round(n*10)/10,mix=(a,b,t)=>a+(b-a)*t,at=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
const UA=28,FA=27,TH=41,SH=40,TO=50,FLOOR=181;
let box,hot,warm; // drawing extents, primary muscle, secondary muscles
const see=(x,y,r=0)=>{box[0]=Math.min(box[0],x-r);box[1]=Math.min(box[1],y-r);box[2]=Math.max(box[2],x+r);box[3]=Math.max(box[3],y+r)};

/* ---------- shapes ---------- */
// A limb: the outline around two circles of different size.
function cap(a,ra,b,rb){
  see(...a,ra);see(...b,rb);const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<=Math.abs(ra-rb)+.01){const[p,r]=ra>rb?[a,ra]:[b,rb];return`M${f1(p[0]-r)} ${f1(p[1])}a${r} ${r} 0 1 1 ${2*r} 0a${r} ${r} 0 1 1 ${-2*r} 0z`}
  const g=Math.atan2(dy,dx),k=Math.acos((ra-rb)/d),P=(c,r,q)=>`${f1(c[0]+r*Math.cos(q))} ${f1(c[1]+r*Math.sin(q))}`;
  return`M${P(a,ra,g+k)}A${ra} ${ra} 0 ${k<Math.PI/2?1:0} 1 ${P(a,ra,g-k)}L${P(b,rb,g-k)}A${rb} ${rb} 0 ${k<Math.PI/2?0:1} 1 ${P(b,rb,g+k)}z`;
}
const path=(d,c)=>`<path class="art-${c}" d="${d}"/>`;
const line=(pts,c,w)=>{pts.forEach(p=>see(...p,w/2));return`<polyline class="art-${c}" stroke-width="${w}" points="${pts.map(p=>f1(p[0])+' '+f1(p[1])).join(' ')}"/>`};
const disc=(p,r,c)=>{see(...p,r);return`<circle class="art-${c}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}"/>`};
const rect=(x,y,w,h,r,c)=>{see(x,y);see(x+w,y+h);return`<rect class="art-${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}"/>`};
const oval=(p,rx,ry,deg,c)=>`<ellipse class="art-${c}" cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(deg)} ${f1(p[0])} ${f1(p[1])})"/>`;

/* ---------- equipment ---------- */
const fr=(...p)=>line(p,'fr',5),fr2=(...p)=>line(p,'fr',3.5),metal=(...p)=>line(p,'mt',3),pad=(a,b,w=10)=>line([a,b],'pd',w),cable=(...p)=>line(p,'cb',1.6);
const wheel=p=>disc(p,5.5,'fr0')+disc(p,2,'mt0'),grip=(p,r=3.6)=>disc(p,r,'mt0'),plate=(p,r=19)=>disc(p,r,'pl')+disc(p,r*.62,'pl2')+disc(p,3.4,'mt0');
// Dumbbell seen from the side (a: angle of the handle) or from its end.
const dumb=(p,a=0)=>{const c=Math.cos(rad(a)),s=Math.sin(rad(a)),q=k=>[p[0]+c*k,p[1]+s*k];return line([q(-9),q(9)],'mt',3.4)+line([q(-10.5),q(-10.5)],'db',0)+[-1,1].map(k=>{const u=q(k*11),n=[-s*6.5,c*6.5];return line([[u[0]-n[0],u[1]-n[1]],[u[0]+n[0],u[1]+n[1]]],'db',6)}).join('')};
const dumbEnd=p=>disc(p,8.5,'pl')+disc(p,5,'pl2')+disc(p,2.4,'mt0');
// Weight stack in its housing; lift raises the plates in use.
function stack(x,top,lift=0,w=24,n=8){
  const y0=FLOOR-6,h=(y0-top)*.5,s=h/n,up=lift*(y0-top-h-10);let o=rect(x,top,w,FLOOR-top,5,'st');
  o+=line([[x+w/2,top+4],[x+w/2,y0-4]],'cb',1.6);
  for(let i=0;i<n;i++)o+=rect(x+4,y0-(i+1)*s-(i>=n/2?up:0),w-8,s-1.6,1,'pl3');return o;
}

/* ---------- the figure ---------- */
// Joint between two points, given both lengths. side: which way it bends.
function joint(a,b,l1,l2,side){
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01;const m=l1+l2-.3;if(d>m){b=[a[0]+dx*m/d,a[1]+dy*m/d];dx=b[0]-a[0];dy=b[1]-a[1];d=m}
  const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k));return{j:[a[0]+dx*k/d-side*dy*h/d,a[1]+dy*k/d+side*dx*h/d],e:b,side};
}
const tone=m=>m&&m===hot?'hot':m&&warm.includes(m)?'warm':'';
// Muscle belly beside the bone between a and b. s: which side.
function belly(m,a,b,s,{o=2.6,rx=.38,ry=3.6,k=.5}={}){
  const c=tone(m);if(!c)return'';const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,p=at(a,b,k);
  return oval([p[0]-dy/d*o*s,p[1]+dx/d*o*s],d*rx,ry,Math.atan2(dy,dx)*180/Math.PI,c);
}
const limb=(parts,far)=>{const d=parts.map(p=>cap(...p)).join('');return path(d,'gap')+path(d,far?'far':'bd')};
function arm(S,h,far,k=1){
  const u=joint(S,h.p,UA*k,FA*k,h.s),E=h.e||u.j,H=h.e?h.p:u.e,o=limb([[S,6.6,E,4.8],[E,4.9,H,3.5],[H,4.2,H,4.2]],far);
  return{E,H,o:far?o:o+belly('Triceps',S,E,h.s,{o:2.4,ry:3.9})+belly('Biceps',S,E,-h.s,{o:2.2,ry:3.9})+(tone('Shoulders')?disc(at(S,E,.1),7.2,tone('Shoulders')):'')};
}
function leg(H,l,far,f){
  const u=joint(H,l.p,TH,SH,l.s),K=u.j,A=u.e,a=rad(l.a||0),toe=[A[0]+Math.cos(a)*13*f,A[1]+4+Math.sin(a)*13],heel=[A[0]-3.5*f*Math.cos(a),A[1]+4-Math.sin(a)*3.5];
  const o=limb([[H,10,K,6.6],[K,6.6,A,4],[heel,4,toe,3]],far);
  return{K,A,o:far?o:o+belly('Quads',H,K,l.s,{o:3.6,ry:5,rx:.4})+belly('Hamstrings',H,K,-l.s,{o:4,ry:4.4,rx:.36,k:.55})+belly('Calves',K,A,-l.s,{o:2.6,ry:4,rx:.3,k:.34})};
}
// Side view. H hip, S shoulder, f facing (1 right). arm/leg near side, arm2/leg2 far side. mid: equipment between far limbs and body.
function side({H,S,f=1,arm:a,arm2,leg:l,leg2,mid='',head=0,curl=0}){
  const d=Math.hypot(S[0]-H[0],S[1]-H[1])||1,u=[(S[0]-H[0])/d,(S[1]-H[1])/d],n=[-u[1]*f,u[0]*f],P=(k,o)=>[H[0]+u[0]*k+n[0]*o,H[1]+u[1]*k+n[1]*o],deg=Math.atan2(u[1],u[0])*180/Math.PI;
  const hn=rad(head*f),hu=[u[0]*Math.cos(hn)-u[1]*Math.sin(hn),u[0]*Math.sin(hn)+u[1]*Math.cos(hn)],hd=[S[0]+hu[0]*21+n[0]*2.5,S[1]+hu[1]*21+n[1]*2.5];
  const J=P(d-1.5,0),A=a&&arm(J,a),A2=(arm2||a)&&arm([J[0]+(arm2?0:2),J[1]],arm2||a,true),L=l&&leg(H,l,false,f),L2=leg2&&leg(H,leg2,true,f);
  const w=P(24-curl*3,1-curl*4),body=[[P(d-3,0),9,P(d-15,2),12],[P(d-15,2),12,w,9.2],[w,9.2,H,10.5],[S,5,hd,4.6]].map(p=>cap(...p)).join('');see(...hd,12);
  const t=path(body,'gap')+path(body,'bd')+oval(hd,11.5,9.6,Math.atan2(hu[1],hu[0])*180/Math.PI,'bd')
   +(tone('Chest')?oval(P(d-13,8.6),9,5.2,deg+6*f,tone('Chest')):'')+(tone('Back')?oval(P(d-17,-5.6),14,5,deg+5*f,tone('Back')):'')
   +(tone('Abs and core')?oval(P(20-curl*2,6.4-curl*4),12.5,3.6,deg-3*f,tone('Abs and core')):'');
  const gl=tone('Glutes')?oval(P(-1,-4.6),9.6,7.4,deg,tone('Glutes')):'';
  return{o:(A2?A2.o:'')+(L2?L2.o:'')+mid+t+(L?L.o:'')+gl+(A?A.o:''),A,A2,L,L2,hd,n,u,P};
}
// Front or back view. c centre line, sy/hy shoulder and hip height, arms/legs [left, right].
function facing({c=100,sy=52,hy=100,back,arms=[],legs=[],mid='',ka=1,over=''}){
  const w=18,g=8.5,m=(sy+hy)/2,body=`M${c-9} ${sy-6}Q${c-22} ${sy-5} ${c-20} ${sy+7}L${c-12.5} ${m+7}Q${c-14.5} ${hy-3} ${c-15} ${hy+5}Q${c} ${hy+13} ${c+15} ${hy+5}Q${c+14.5} ${hy-3} ${c+12.5} ${m+7}L${c+20} ${sy+7}Q${c+22} ${sy-5} ${c+9} ${sy-6}z`,hd=[c,sy-25];
  see(c-20,sy-5);see(c+20,hy+10);see(...hd,12);let o='',up='';const A=[],L=[];
  legs.forEach((l,i)=>{const q=i?1:-1,Hp=[c+q*g,hy+2],k=joint(Hp,l.p,l.t||TH,l.h||SH,l.s??-q),K=l.k||k.j,F=l.k?l.p:k.e,ft=[F[0]+q*(l.o??3),F[1]+7];
    o+=limb([[Hp,9.4,K,6.6],[K,6.6,F,4],[F,4,ft,4.2]]);const M=(n,a,b,x)=>tone(n)?oval([at(a,b,x.k)[0]+(x.dx||0)*q,at(a,b,x.k)[1]],Math.hypot(b[0]-a[0],b[1]-a[1])*x.rx,x.ry,Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,tone(n)):'';
    o+=back?M('Hamstrings',Hp,K,{k:.58,rx:.32,ry:5.4})+M('Calves',K,F,{k:.3,rx:.27,ry:5}):M('Quads',Hp,K,{k:.52,rx:.4,ry:5.8});L.push({K,A:F})});
  arms.forEach((a,i)=>{const q=i?1:-1,Sh=[c+q*w,sy],k=joint(Sh,a.p,UA*(a.k||ka),FA*(a.k||ka),a.s),E=a.e||k.j,Hd=a.e?a.p:k.e;
    const s=limb([[Sh,6.8,E,4.8],[E,4.9,Hd,3.5],[Hd,4.3,Hd,4.3]])+(back?belly('Triceps',Sh,E,0,{o:0,ry:4,rx:.36,k:.56}):belly('Biceps',Sh,E,0,{o:0,ry:3.9,rx:.32,k:.58}))+(tone('Shoulders')?disc([Sh[0]+q*.6,Sh[1]],7.4,tone('Shoulders')):'');
    if(a.under)o+=s;else up+=s;A.push({E,H:Hd})});
  o+=mid+path(body,'gap')+path(cap([c,sy-4],5.4,hd,5),'bd')+path(body,'bd')+oval(hd,9.6,11.6,0,'bd');
  for(const q of[-1,1])o+=back?(tone('Back')?oval([c+q*9.5,sy+17],6.6,16,q*12,tone('Back')):'')+(tone('Glutes')?disc([c+q*7.4,hy+3],7.6,tone('Glutes')):'')
    :(tone('Chest')?oval([c+q*8.4,sy+9],8,6.6,q*-12,tone('Chest')):'')+(tone('Abs and core')?[0,1,2].map(i=>rect(c+(q<0?-7.6:.8),m-4+i*8,6.8,6.6,2.4,tone('Abs and core'))).join(''):'')+(tone('Glutes')?oval([c+q*13.4,hy+1],4,8.5,q*-6,tone('Glutes')):'');
  if(back&&tone('Back'))o+=path(`M${c} ${sy-9}L${c+13} ${sy-1}L${c} ${sy+13}L${c-13} ${sy-1}z`,tone('Back'));
  return{o:o+over+up,A,L};
}

/* ---------- poses ---------- */
const lean=(H,d,f=1,l=TO)=>[H[0]+l*Math.sin(rad(d))*f,H[1]-l*Math.cos(rad(d))]; // shoulder for a torso leaning d degrees forward
const pol=(p,d,l)=>[p[0]+l*Math.cos(rad(d)),p[1]+l*Math.sin(rad(d))];             // point at an angle: 0 right, 90 down
const swing=(S,up,fore,s=1)=>{const e=pol(S,up,UA);return{e,p:pol(e,fore,FA),s}}; // arm given by two angles
const seat=(H,x2)=>pad([H[0]-13,H[1]+16],[x2??H[0]+22,H[1]+16]);
const post=(x,y)=>fr([x,y],[x,FLOOR-2]),base=(x1,x2)=>fr([x1,FLOOR-2],[x2,FLOOR-2]);
const backPad=(H,S,o=17,a=-.05,b=1.12)=>{const d=Math.hypot(S[0]-H[0],S[1]-H[1]),u=[(S[0]-H[0])/d,(S[1]-H[1])/d],n=[-u[1],u[0]],q=k=>[H[0]+u[0]*d*k-n[0]*o,H[1]+u[1]*d*k-n[1]*o];return pad(q(a),q(b))};
const stand={p:[96,173],s:-1},stand2={p:[104,173],s:-1};
const standing=(o)=>side({leg:stand,leg2:stand2,...o});
const seated=(H,o)=>side({H,leg:{p:[H[0]+42,173],s:-1},leg2:{p:[H[0]+48,173],s:-1},...o});
// Seated machine frame shared by presses and rows: base, seat post, back pad.
const chair=(H,S)=>base(H[0]-40,H[0]+34)+post(H[0]+4,H[1]+20)+(S?backPad(H,S):'')+seat(H);
const flat=(a,b)=>pad([a,137],[b,137],11)+fr2([a+12,143],[a+12,FLOOR-2])+fr2([b-14,143],[b-14,FLOOR-2])+fr2([a+2,FLOOR-2],[b-4,FLOOR-2]);
const benchBody=o=>side({H:[116,120],S:[66,120],leg:{p:[146,173],s:-1},leg2:{p:[150,173],s:-1},head:-4,...o});
const onBench=(t,top,low,k)=>({p:at(low,top,t),s:-1});
const cableTower=(x,top,lift,w=24)=>stack(x,top,lift,w);
// Front-view legs, standing and seated (thighs point at the viewer).
const legsF=(c=100,g=11,y=100)=>[-1,1].map(q=>({k:[c+q*(g-1),y+38],p:[c+q*(g+1),y+74]}));
const legsSit=(c=100,g=17,y=140)=>[{k:[c-g,y],p:[c-g,172]},{k:[c+g,y],p:[c+g,172]}];
const squatSide=(t,{x0=90,x1=70,y0=93,y1=138,l0=6,l1=36,foot=[98,173],arm,extra}={})=>{const H=[mix(x0,x1,t),mix(y0,y1,t)],S=lean(H,mix(l0,l1,t));return{H,S}};

const MOVES={
bench:t=>{const h=at([80,98],[70,66],t);return post(46,62)+fr2([46,62],[54,66])+flat(40,128)+plate(h,22)+benchBody({arm:{p:h,s:-1}}).o+grip(h)},
'cg-bench':t=>{const h=at([88,102],[70,66],t);return post(46,62)+fr2([46,62],[54,66])+flat(40,128)+plate(h,22)+benchBody({arm:{p:h,s:-1}}).o+grip(h)},
'db-bench':t=>{const h=at([78,98],[68,66],t);return flat(40,128)+benchBody({arm:{p:h,s:-1}}).o+dumbEnd(h)},
skull:t=>{const S=[66,120],a=swing(S,-98,mix(-196,-92,t),-1);return flat(40,128)+benchBody({arm:a}).o+plate(a.p,10)},
'incline-db':t=>inclinePress(t,h=>dumbEnd(h)),
'incline-smith':t=>inclinePress(t,h=>grip(h),h=>fr2([75,22],[75,FLOOR-2])+base(56,96)+plate(h,20),true),
'incline-machine':t=>{const h=at([90,92],[84,47],t);return stack(8,58,t)+fr([20,58],[34,44])+fr([34,44],mix2([34,44],h,.62),h)+inclinePress(t,h=>grip(h),()=>'',false,h)},
'chest-press':t=>{const H=[84,132],S=lean(H,-7),h=at([102,94],[131,90],t);return stack(14,46,t)+base(26,120)+fr([26,46],[96,46])+chair(H,S)+fr([96,46],[h[0]+4,66],h)+seated(H,{S,arm:{p:h,s:1}}).o+grip(h)},
'machine-ohp':t=>{const H=[88,136],S=lean(H,-4),h=at([104,78],[96,36],t);return stack(14,56,t)+base(26,122)+chair(H,S)+fr([26,56],[44,50])+fr([44,50],[h[0]-10,h[1]-6],h)+seated(H,{S,arm:{p:h,s:1}}).o+grip(h)},
'cable-fly':t=>{const y=88,a=q=>({p:[100+q*mix(60,7,t),mix(74,92,t)],s:q,k:mix(.8,.56,t)});const L=a(-1),R=a(1);return stack(6,40,t,20)+stack(174,40,t,20)+pad([100,66],[100,124],34)+seatF()+cable([26,72],L.p)+cable([174,72],R.p)+wheel([28,72])+wheel([172,72])+facing({sy:78,hy:122,arms:[L,R],legs:legsSit(100,17,144)}).o+grip(L.p)+grip(R.p)},
'pec-deck':t=>{const a=q=>{const e=[100+q*mix(44,17,t),mix(82,86,t)];return{e,p:[100+q*mix(46,13,t),mix(56,60,t)],s:1}};const L=a(-1),R=a(1);return fr([100,30],[100,60])+fr([56,30],[144,30])+[L,R].map(h=>fr2([mix(100,h.p[0],.8),30],[h.p[0],44])+line([[h.p[0],46],[h.e[0],80]],'pd',9)).join('')+pad([100,62],[100,124],34)+seatF()+facing({sy:78,hy:122,arms:[L,R],legs:legsSit(100,17,144)}).o},
dip:t=>{const y=mix(88,60,t),S=[104,y],H=[S[0]-TO*Math.sin(rad(mix(24,12,t))),y+TO*Math.cos(rad(mix(24,12,t)))],h=[106,112];return fr2([60,FLOOR-2],[60,110],[128,110])+fr([120,110],[120,FLOOR-2])+base(48,136)+side({H,S,arm:{p:h,s:1},leg:{p:[H[0]-28,H[1]+58],s:-1,a:60},leg2:{p:[H[0]-22,H[1]+62],s:-1,a:60}}).o+metal([88,110],[128,110])},
'push-up':t=>{const A=[194,166],S=at([68,148],[72,118],t),d=Math.hypot(A[0]-S[0],A[1]-S[1]),H=at(S,A,TO/d);return rect(56,168,26,13,3,'pd0')+side({H,S,f:-1,arm:{p:[68,166],s:1},leg:{p:A,s:-1,a:-58},leg2:{p:[A[0]+3,A[1]],s:-1,a:-58}}).o},
'pull-up':t=>{const sy=mix(84,54,t),a=q=>({p:[100+q*37,30],s:q});return fr([38,30],[38,18])+fr([162,30],[162,18])+line([[34,30],[166,30]],'mt',4.5)+facing({back:1,sy,hy:sy+46,arms:[a(-1),a(1)],legs:[-1,1].map(q=>({k:[100+q*10,sy+84],p:[100+q*6,sy+116],o:0}))}).o},
pulldown:t=>{const y=mix(36,76,t),a=q=>({p:[100+q*37,y],s:q});return stack(86,8,t,28,9)+fr([60,12],[140,12])+cable([100,12],[100,y-7])+wheel([100,14])+seatF()+facing({back:1,sy:90,hy:134,arms:[a(-1),a(1)],legs:legsSit(100,19,148),mid:''}).o+pad([74,140],[90,140],9)+pad([110,140],[126,140],9)+line([[52,y+4],[62,y],[138,y],[148,y+4]],'mt',4)+line([[100,y-8],[100,y]],'mt',3)},
'neutral-pulldown':t=>pullSide(t,[112,42],[103,84],2),
'one-arm-pulldown':t=>{const H=[74,132],S=lean(H,mix(10,-2,t)),h=at([116,52],[96,98],t);return stack(150,18,t)+fr([150,22],[132,22])+cable([134,26],h)+wheel([134,24])+side({H,S,arm:{p:h,s:1},arm2:{p:[100,132],s:1},leg:{p:[42,174],s:-1,a:70},leg2:{p:[116,173],s:-1}}).o+grip(h)},
'cs-row':t=>{const H=[70,134],S=lean(H,14),h=at([128,104],[90,110],t);return stack(158,50,t)+base(56,170)+post(104,106)+post(74,152)+seat(H)+pad([99,82],[93,118],11)+fr([158,60],[140,60],[h[0]+6,h[1]-6],h)+seated(H,{S,arm:{p:h,s:1}}).o+grip(h)},
'cable-row':t=>{const H=[62,140],S=lean(H,mix(12,-4,t)),h=at([114,112],[82,118],t);return stack(162,44,t)+fr2([30,157],[150,157])+fr2([40,157],[40,FLOOR-2])+fr2([112,157],[112,FLOOR-2])+pad([40,155],[86,155],9)+fr([138,FLOOR-2],[146,132])+cable([156,120],h)+wheel([158,120])+side({H,S,arm:{p:h,s:1},leg:{p:[132,146],s:-1,a:-70},leg2:{p:[135,146],s:-1,a:-70}}).o+line([[h[0],h[1]-6],[h[0],h[1]+6]],'mt',3.5)},
'db-row':t=>{const H=[70,96],S=[118,84],h=at([116,136],[96,100],t);return flat(40,146)+side({H,S,head:-18,arm:{p:h,s:1},arm2:{p:[130,132],s:1},leg:{p:[64,173],s:-1},leg2:{p:[38,128],s:-1,a:0}}).o+dumb(h)},
'bb-row':t=>{const H=[76,100],S=lean(H,62),h=at([116,128],[98,104],t);return plate(h,20)+standing({H,S,head:-22,arm:{p:h,s:1}}).o+grip(h)},
pullover:t=>{const H=[80,96],S=lean(H,24),p=pol(S,mix(-38,68,t),53);return stack(162,14,t)+fr([162,18],[148,18])+cable([150,22],p)+wheel([150,20])+standing({H,S,arm:{p,s:-1}}).o+grip(p)},
ohp:t=>{const H=[96,93],S=lean(H,1),h=at([108,42],[99,-10],t);return plate(h,21)+standing({H,S,arm:{p:h,s:1}}).o+grip(h)},
'db-ohp':t=>{const a=q=>({p:[100+q*mix(36,17,t),mix(56,26,t)],s:q});const L=a(-1),R=a(1);return pad([100,64],[100,124],34)+seatF()+facing({sy:78,hy:122,arms:[L,R],legs:legsSit(100,17,144)}).o+dumb(L.p)+dumb(R.p)},
'cable-lateral':t=>{const h=pol([118,52],mix(84,2,t),53);return stack(12,60,t)+cable([38,170],[h[0],h[1]])+wheel([38,170])+facing({sy:52,hy:98,arms:[{p:[72,96],e:[71,76],s:1},{p:h,s:-1}],legs:legsF()}).o+grip(h)},
'db-lateral':t=>{const a=q=>{const g=mix(80,4,t);return{p:[100+q*(18+Math.cos(rad(g))*52),52+Math.sin(rad(g))*52],s:-q}};const L=a(-1),R=a(1);return facing({sy:52,hy:98,arms:[L,R],legs:legsF()}).o+dumb(L.p,mix(70,0,t))+dumb(R.p,mix(-70,0,t))},
'machine-lateral':t=>{const a=q=>{const g=rad(mix(72,2,t)),e=[100+q*(18+Math.cos(g)*28),78+Math.sin(g)*28];return{e,p:[e[0]+q*mix(-6,2,t),e[1]+mix(20,17,t)],s:1}};const L=a(-1),R=a(1);return stack(88,12,t,24,7)+pad([100,66],[100,124],34)+seatF()+fr([60,46],[140,46])+[[-1,L],[1,R]].map(([q,h])=>fr2([100+q*38,46],[h.e[0]+q*7,h.e[1]-8])+line([[h.e[0]+q*3,h.e[1]-9],[h.e[0]+q*7,h.e[1]+4]],'pd',8)).join('')+facing({sy:78,hy:122,arms:[L,R],legs:legsSit(100,17,144)}).o},
'rear-fly':t=>{const a=q=>({p:[100+q*mix(16,66,t),76],s:q,k:mix(.45,.92,t)});const L=a(-1),R=a(1);return stack(88,12,t,24,7)+fr([50,34],[150,34])+[L,R].map(h=>fr2([mix(100,h.p[0],.75),34],[h.p[0],62],[h.p[0],84])).join('')+pad([100,70],[100,118],30)+seatF()+facing({back:1,sy:78,hy:122,arms:[L,R].map(a=>({...a,under:t<.35})),legs:legsSit(100,19,144)}).o+grip(L.p)+grip(R.p)},
'cable-rear':t=>{const a=q=>({p:[100+q*mix(8,66,t),mix(64,56,t)],s:q,k:mix(.55,.92,t)});const L=a(-1),R=a(1);return stack(2,18,t,20)+stack(178,18,t,20)+wheel([24,34])+wheel([176,34])+cable([176,34],L.p)+cable([24,34],R.p)+facing({back:1,sy:56,hy:100,arms:[L,R],legs:legsF()}).o+grip(L.p)+grip(R.p)},
'incline-curl':t=>{const H=[86,136],S=lean(H,-38),a=swing(S,mix(90,84,t),mix(82,-58,t),1);return base(40,110)+fr2([92,154],[92,FLOOR-2])+fr2([56,110],[46,FLOOR-2])+backPad(H,S)+seat(H)+seated(H,{S,arm:a}).o+dumbEnd(a.p)},
'cable-curl':t=>{const H=[92,93],S=lean(H,1),a=swing([S[0],S[1]+1],82,mix(72,-58,t),1);return stack(156,50,t)+cable([150,170],a.p)+wheel([148,170])+standing({H,S,arm:a}).o+grip(a.p,4.4)},
preacher:t=>{const H=[70,136],S=lean(H,16),e=[108,106],h=pol(e,mix(34,-92,t),FA);return stack(146,56,t)+base(56,160)+post(74,154)+seat(H)+post(110,122)+pad([92,94],[118,122],11)+fr([146,66],[126,104],e)+fr2(e,h)+seated(H,{S,arm:{e,p:h,s:1}}).o+grip(h,4.4)},
'ez-curl':t=>{const H=[94,93],S=lean(H,1),a=swing([S[0],S[1]+1],84,mix(76,-60,t),1);return standing({H,S,arm:a}).o+plate(a.p,13)},
hammer:t=>{const H=[94,93],S=lean(H,1),a=swing([S[0],S[1]+1],86,mix(80,-60,t),1);return standing({H,S,arm:a}).o+dumb(a.p,mix(80,-60,t)+90)},
'oh-ext':t=>{const H=[92,97],S=lean(H,30),a=swing(S,-62,mix(-196,-50,t),-1);return stack(6,30,t)+cable([32,60],a.p)+wheel([32,60])+side({H,S,arm:a,leg:{p:[116,173],s:-1},leg2:{p:[68,170],s:-1,a:25}}).o+grip(a.p,4.4)},
pushdown:t=>{const H=[86,95],S=lean(H,10),a=swing(S,88,mix(-38,72,t),1);return stack(150,12,t)+fr([150,16],[126,16])+cable([124,20],a.p)+wheel([124,18])+standing({H,S,arm:a}).o+line([[a.p[0]-4,a.p[1]-3],[a.p[0]+4,a.p[1]+3]],'mt',4)},
squat:t=>{const H=[mix(92,68,t),mix(93,136,t)],S=lean(H,mix(5,34,t)),b=[S[0]-7,S[1]-3];return post(52,34)+base(40,66)+fr2([52,56],[62,56])+plate(b,22)+standing({H,S,arm:{p:[b[0]+4,b[1]],e:[S[0]-9,S[1]+20],s:1}}).o+grip(b)},
'smith-squat':t=>{const H=[mix(84,68,t),mix(94,136,t)],S=lean(H,mix(0,18,t)),b=[80,S[1]-3];return fr([80,14],[80,FLOOR-2])+base(58,104)+plate(b,22)+side({H,S,arm:{p:[b[0]+1,b[1]],e:[S[0]-8,S[1]+20],s:1},leg:{p:[106,173],s:-1},leg2:{p:[112,173],s:-1}}).o+grip(b)},
hack:t=>{const u=[Math.sin(rad(-34)),-Math.cos(rad(-34))],H=[86-u[0]*36*t,96-u[1]*36*t],S=lean(H,-34),n=[-u[1],u[0]],q=(k,o)=>[86+u[0]*k-n[0]*o,96+u[1]*k-n[1]*o];return fr(q(74,24),q(-72,24))+fr([q(74,24)[0],q(74,24)[1]],[q(74,24)[0],FLOOR-2])+base(q(74,24)[0],158)+fr([152,152],[152,FLOOR-2])+pad([122,176],[158,146],8)+plate(q(16-36*t,30),17)+backPad(H,S,18)+side({H,S,arm:{p:[S[0]+20,S[1]+6],s:1},leg:{p:[130,161],s:-1,a:-38},leg2:{p:[136,157],s:-1,a:-38}}).o+line([[S[0]-12,S[1]-9],[S[0]+7,S[1]-10]],'pd',8)},
'leg-press':t=>legPress(t,0),
'press-calf':t=>legPress(1,t),
bss:t=>{const H=[mix(92,86,t),mix(97,132,t)],S=lean(H,mix(6,16,t)),h=[S[0]+2,S[1]+54];return pad([18,146],[52,146],10)+fr2([26,150],[26,FLOOR-2])+fr2([46,150],[46,FLOOR-2])+side({H,S,arm:{p:h,s:1},leg:{p:[114,173],s:-1},leg2:{p:[40,134],s:-1,a:75}}).o+dumb(h)},
goblet:t=>{const H=[mix(92,72,t),mix(93,138,t)],S=lean(H,mix(2,22,t)),h=[S[0]+19,S[1]+15];return standing({H,S,arm:{p:h,e:[S[0]+8,S[1]+27],s:1}}).o+dumb([h[0]+3,h[1]+1],90)},
'leg-ext':t=>{const H=[78,122],S=lean(H,-10),K=[119,124],A=pol(K,mix(98,4,t),SH);return stack(14,46,t)+base(26,126)+fr2([84,140],[84,FLOOR-2])+backPad(H,S)+pad([64,139],[110,139])+fr([84,150],[114,142],[120,128])+fr2([120,126],A)+side({H,S,arm:{p:[92,134],s:1},leg:{p:A,s:-1,a:mix(0,-80,t)},leg2:{p:A,s:-1,a:mix(0,-80,t)}}).o+line([[A[0]+Math.sin(rad(mix(98,4,t)))*8-3,A[1]-Math.cos(rad(mix(98,4,t)))*8],[A[0]+Math.sin(rad(mix(98,4,t)))*8-3,A[1]-Math.cos(rad(mix(98,4,t)))*8]],'pd',10)},
'seated-curl':t=>{const H=[78,122],S=lean(H,-14),K=[119,122],g=mix(14,112,t),A=pol(K,g,SH);return stack(14,46,t)+base(26,126)+fr2([84,140],[84,FLOOR-2])+backPad(H,S)+pad([64,139],[104,139])+fr2([120,124],A)+side({H,S,arm:{p:[104,104],s:1},leg:{p:A,s:-1,a:g-90},leg2:{p:A,s:-1,a:g-90}}).o+pad([98,107],[112,108],9)+line([[A[0]-Math.sin(rad(g))*8,A[1]+Math.cos(rad(g))*8],[A[0]-Math.sin(rad(g))*8,A[1]+Math.cos(rad(g))*8]],'pd',10)},
'lying-curl':t=>{const H=[104,116],S=[55,122],K=[144,122],g=mix(6,-104,t),A=pol(K,g,SH);return stack(8,86,t,20)+pad([44,138],[98,133],10)+pad([98,133],[136,137],10)+fr2([64,142],[64,FLOOR-2])+fr2([128,142],[128,FLOOR-2])+base(20,140)+fr2([142,136],[146,124],A)+side({H,S,f:-1,head:8,arm:{p:[52,158],s:-1},leg:{p:A,s:1,a:-(g+90)},leg2:{p:A,s:1,a:-(g+90)}}).o+line([[A[0]+Math.sin(rad(g))*-8,A[1]-Math.cos(rad(g))*8],[A[0]+Math.sin(rad(g))*-8,A[1]-Math.cos(rad(g))*8]],'pd',10)},
'back-ext':t=>{const A=[52,158],H=[108,102],S=lean(H,mix(142,46,t));return base(36,136)+fr([112,FLOOR-2],[112,132])+fr([44,FLOOR-2],[112,132])+pad([98,128],[118,108],12)+pad([40,152],[46,146],9)+side({H,S,arm:{p:[S[0]-(S[0]-H[0])*.3+8,S[1]-(S[1]-H[1])*.3+6],s:1,e:[S[0]-(S[0]-H[0])*.5+2,S[1]-(S[1]-H[1])*.5+8]},leg:{p:A,s:-1,a:-42},leg2:{p:A,s:-1,a:-42}}).o},
rdl:t=>hinge(t,h=>plate(h,18)),
'db-rdl':t=>hinge(t,h=>'',h=>dumbEnd(h)),
deadlift:t=>{const H=[mix(66,94,t),mix(124,93,t)],S=lean(H,mix(50,2,t)),h=at([106,158],[104,99],t);return plate(h,22)+standing({H,S,head:mix(-20,0,t),arm:{p:h,s:1}}).o+grip(h)},
'hip-thrust':t=>thrust(t,b=>plate(b,20),b=>grip(b)),
'machine-thrust':t=>thrust(t,b=>stack(174,70,t,20)+fr([184,112],[150,100],[b[0]+4,b[1]-2]),b=>line([[b[0]-6,b[1]],[b[0]+8,b[1]]],'pd',11),true),
kickback:t=>{const H=[88,98],S=lean(H,34),A=pol(H,mix(78,142,t),77);return stack(152,30,t)+cable([148,170],A)+wheel([146,170])+side({H,S,arm:{p:[150,88],s:1},leg:{p:A,s:-1,a:mix(0,60,t)},leg2:{p:[92,173],s:-1}}).o+grip(A,3)},
abduction:t=>{const g=mix(10,36,t);return stack(88,14,t,24,7)+pad([100,66],[100,124],34)+seatF()+facing({sy:78,hy:122,arms:[{p:[76,124],s:1},{p:[124,124],s:-1}],legs:[-1,1].map(q=>({k:[100+q*g,142],p:[100+q*(g+2),172]}))}).o+[-1,1].map(q=>fr2([100+q*(g+13),142],[100+q*(g+13),166],[100+q*14,FLOOR-2])+pad([100+q*(g+11),134],[100+q*(g+11),150],9)).join('')},
'reverse-lunge':t=>{const H=[mix(108,96,t),mix(86,122,t)],S=lean(H,mix(2,12,t)),h=[S[0]+2,S[1]+54];return rect(86,170,56,11,3,'pd0')+side({H,S,arm:{p:h,s:1},leg:{p:[116,162],s:-1},leg2:{p:at([112,162],[44,166],t),s:-1,a:mix(0,50,t)}}).o+dumb(h)},
'stand-calf':t=>{const y=mix(4,-10,t),H=[96,86+y],S=lean(H,1);return stack(150,20,t)+base(70,160)+fr([150,28],[112,S[1]-14])+rect(94,168,30,13,3,'pd0')+side({H,S,arm:{p:[116,S[1]-2],e:[108,S[1]+22],s:1},leg:{p:[98,166+y-3],s:-1,a:mix(-16,34,t)},leg2:{p:[101,166+y-3],s:-1,a:mix(-16,34,t)}}).o+pad([84,S[1]-11],[112,S[1]-12],9)},
'seat-calf':t=>{const H=[72,124],S=lean(H,4),y=mix(3,-9,t),A=[116,161+y];return base(50,150)+fr2([76,142],[76,FLOOR-2])+seat(H,92)+fr([144,FLOOR-2],[144,134+y],[110,106+y])+plate([144,132+y],15)+rect(112,168,28,13,3,'pd0')+side({H,S,arm:{p:[110,98+y],s:1},leg:{p:A,s:-1,a:mix(-16,34,t)},leg2:{p:A,s:-1,a:mix(-16,34,t)}}).o+pad([98,110+y],[116,111+y],10)},
'cable-crunch':t=>{const H=[70,132],S=lean(H,mix(22,92,t),1,mix(50,46,t)),h=[S[0]+13,S[1]+mix(-16,2,t)];return stack(156,18,t)+fr([156,22],[132,22])+cable([130,26],h)+wheel([130,24])+side({H,S,head:mix(8,34,t),curl:t,arm:{p:h,e:[S[0]+18,S[1]+mix(12,20,t)],s:1},leg:{p:[36,174],s:-1,a:60},leg2:{p:[40,174],s:-1,a:60}}).o+grip(h)},
'ab-machine':t=>{const H=[80,134],S=lean(H,mix(-8,40,t),1,mix(50,46,t)),h=[S[0]+17,S[1]-6];return stack(14,46,t)+base(26,124)+chair(H,lean(H,-10))+fr([38,56],[S[0]-4,S[1]-34],[h[0]+2,h[1]-12],h)+seated(H,{S,curl:t,head:mix(0,20,t),arm:{p:h,e:[S[0]+18,S[1]+18],s:1}}).o+grip(h)},
'leg-raise':t=>{const S=[96,72],H=[mix(96,92,t),122],A=pol(H,mix(88,-8,t),78);return post(66,14)+fr([66,14],[104,14])+base(52,84)+side({H,S,curl:t,arm:{p:[100,18],s:1},leg:{p:A,s:-1,a:mix(50,-50,t)},leg2:{p:[A[0]+2,A[1]+2],s:-1,a:mix(50,-50,t)}}).o+grip([100,16],4)},
'ab-wheel':t=>{const K=[52,170],H=at([62,130],[84,142],t),S=[mix(102,131,t),mix(106,142,t)],h=[mix(108,176,t),166];return disc(h,13,'pl')+disc(h,8,'pl2')+side({H,S,head:mix(20,4,t),arm:{p:h,s:1},leg:{p:[22,174],s:-1,a:60}}).o+grip(h,4.4)},
pallof:t=>{const H=[88,94],S=lean(H,2),h=at([106,74],[143,68],t);return stack(28,24,t*.6)+cable([54,70],h)+wheel([54,70])+side({H,S,arm:{p:h,s:1},leg:{p:[92,173],s:-1},leg2:{p:[104,173],s:-1}}).o+grip(h)}
};
function mix2(a,b,k){return[mix(a[0],b[0],k),Math.min(a[1],b[1])-2]}
function seatF(){return pad([82,140],[118,140],10)+fr([100,146],[100,FLOOR-2])+fr([78,FLOOR-2],[122,FLOOR-2])}
function inclinePress(t,front,behind=()=>'',rail,h){
  const H=[94,138],S=lean(H,-42);h=h||(rail?[75,mix(92,46,t)]:at([86,92],[72,46],t));
  return behind(h)+base(40,118)+fr2([98,156],[98,FLOOR-2])+fr2([60,112],[52,FLOOR-2])+backPad(H,S)+seat(H)+seated(H,{S,arm:{p:h,s:1}}).o+front(h);
}
function pullSide(t,a,b){
  const H=[72,134],S=lean(H,mix(4,-10,t)),h=at(a,b,t);
  return stack(150,8,t)+fr([150,12],[118,12])+base(56,160)+post(76,154)+seat(H)+fr2([112,FLOOR-2],[112,122])+cable([116,16],h)+wheel([116,14])+seated(H,{S,arm:{p:h,s:1}}).o+pad([98,115],[114,115],9)+line([[h[0]-6,h[1]+3],[h[0],h[1]-6],[h[0]+6,h[1]+3]],'mt',3.4);
}
function legPress(t,c){
  const H=[70,150],S=lean(H,-52),g=[.707,-.707],k=mix(46,79,t)+c*5,A=[H[0]+g[0]*k+6,H[1]+g[1]*k+4],ft=mix(-58,-58+34,c),P=[A[0]+13+(c?-3:0),A[1]-6];
  return base(30,170)+fr([76,170],[164,82])+fr([164,82],[164,FLOOR-2])+plate([P[0]+17,P[1]-1],18)+backPad(H,S,18)+pad([H[0]-10,H[1]+16],[H[0]+16,H[1]+20])+pad([P[0]-16,P[1]-21],[P[0]+15,P[1]+12],8)+side({H,S,arm:{p:[H[0]+10,H[1]-2],s:1},leg:{p:A,s:-1,a:ft},leg2:{p:A,s:-1,a:ft}}).o;
}
function hinge(t,behind,front=grip){
  const H=[mix(94,72,t),mix(93,99,t)],S=lean(H,mix(2,76,t)),h=[mix(105,107,t),Math.min(S[1]+54,mix(100,146,t))];
  return behind(h)+standing({H,S,head:mix(0,-20,t),arm:{p:h,s:1}}).o+front(h);
}
function thrust(t,behind,front,mach){
  const S=[60,120],H=[mix(98,109,t),mix(153,121,t)],b=[H[0]+3,H[1]-15];
  return pad([26,134],[54,134],mach?14:16)+fr2([40,140],[40,FLOOR-2])+fr2([24,FLOOR-2],[56,FLOOR-2])+behind(b)+side({H,S,head:mix(18,30,t),arm:{p:[b[0]-5,b[1]+1],s:1},leg:{p:[142,173],s:-1},leg2:{p:[147,173],s:-1}}).o+front(b);
}

/* ---------- output ---------- */
const STILL={pushdown:.9,'cable-curl':.7,squat:.85,hack:.8,'leg-press':.35,'leg-ext':.8,'seated-curl':.75,'lying-curl':.7,rdl:.75,'db-rdl':.75,deadlift:.25,goblet:.85,'smith-squat':.85,bss:.85,'reverse-lunge':.9,'hip-thrust':1,'machine-thrust':1,'cable-crunch':.55,'ab-wheel':.65,'leg-raise':.85,'back-ext':.75,'db-lateral':.9,'cable-lateral':.9,'machine-lateral':.9,'rear-fly':.9,'cable-rear':.9,kickback:.9,'cable-row':.8,'pull-up':.55,pulldown:.5,'incline-curl':.55,'press-calf':.6,ohp:.6,'oh-ext':.75,skull:.35,'push-up':.6,dip:.4,pullover:.45,'ab-machine':.8,pallof:.9,abduction:1,'db-ohp':.6};
const frameOf=(e,t)=>{box=[999,999,-999,-999];hot=e.muscle;warm=e.second||[];return MOVES[e.id](t)};
const memo=new Map(),keep=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)};
const key=e=>e.id+'|'+e.muscle+'|'+(e.second||[]).join();
// If the lifter changed an exercise to other equipment, its drawing no longer fits.
const has=e=>!!MOVES[e.id]&&LIBRARY.find(x=>x.id===e.id)?.equip===e.equip;
const SYMBOL={
 Barbell:'<path d="M3 20h34M9 11v18M14 14v12M31 11v18M26 14v12"/>',Dumbbell:'<path d="M14 20h12M10 12v16M14 14.500v11M30 12v16M26 14.500v11"/>',
 Machine:'<path d="M9 34V6h12v28zM9 14h12M9 19h12M9 24h12M9 29h12M21 9h10v11M27 20h8"/>',Cable:'<path d="M11 34V6h9M11 34h8"/><circle cx="24" cy="9" r="4"/><path d="M27 12l4 11M27 23h8"/>',
 'Smith machine':'<path d="M9 5v30M31 5v30M4 18h32M14 12v12M26 12v12"/>',Bodyweight:'<circle cx="20" cy="9" r="4"/><path d="M20 14v11M10 17h20M20 25l-6 10M20 25l6 10"/>'};
const symbol=e=>`<svg class="art sym" viewBox="0 0 40 40" aria-hidden="true">${SYMBOL[e.equip]||SYMBOL.Barbell}</svg>`;
const wrap=(vb,body)=>`<svg class="art" viewBox="${vb.map(f1).join(' ')}" aria-hidden="true">${body}</svg>`;
// Rendered 3D pictures, id: number of movement frames. Files in pics/: <id>-t square for lists, <id> large, <id>-m every frame side by side, start to end.
// Every library exercise has one. An exercise that is not listed here, or whose muscle was changed by the lifter, keeps its drawing.
const PICS={'incline-db':8,'chest-press':8,'cable-fly':8,'cable-lateral':10,'oh-ext':8,pulldown:8,'cs-row':10,pullover:8,'rear-fly':8,'incline-curl':8,hack:8,rdl:8,'leg-ext':8,'seated-curl':8,'stand-calf':8,bench:8,squat:8,'db-lateral':8,'cable-curl':8,hammer:8,pushdown:8,'db-ohp':8,'leg-press':8,
 'db-bench':8,'incline-smith':8,'incline-machine':8,'pec-deck':8,dip:8,'push-up':8,'pull-up':8,'neutral-pulldown':8,'one-arm-pulldown':8,'cable-row':8,'db-row':8,'bb-row':8,ohp:8,'machine-ohp':8,'machine-lateral':8,'cable-rear':8,preacher:8,'ez-curl':8,skull:8,'cg-bench':8,'smith-squat':8,bss:8,goblet:8,'db-rdl':8,'lying-curl':8,'back-ext':8,deadlift:8,'hip-thrust':8,'machine-thrust':8,kickback:8,abduction:8,'reverse-lunge':8,'seat-calf':8,'press-calf':8,'cable-crunch':8,'ab-machine':8,'leg-raise':8,'ab-wheel':8,pallof:8};
const is3d=e=>!!PICS[e.id]&&has(e)&&LIBRARY.find(x=>x.id===e.id).muscle===e.muscle;
// In the one-file build (tools/single.js) the pictures are inside the page, and PACK knows where.
const pic=n=>window.PACK?PACK.at(n):`src="pics/${n}.webp"`;
const img=(f,id,c='')=>`<img class="art ${c}" ${pic(f)} data-ex="${id}" alt="" draggable="false" decoding="async">`;
// Square picture for lists, framed around what is drawn.
const thumb=e=>is3d(e)?img(e.id+'-t',e.id,'p3'):draw(e);
const draw=e=>has(e)?keep(key(e),()=>{const body=frameOf(e,STILL[e.id]??.5),[a,b,c,d]=box,s=Math.max(c-a,d-b)+12;return wrap([(a+c)/2-s/2,(b+d)/2-s/2,s,s],body)}):symbol(e);
// Every step of one repetition, drawn once and replayed. Same frame throughout, so nothing jumps.
const STEPS=28;
const reel=e=>keep('r'+key(e),()=>{let b=[999,999,-999,-999];const fs=Array.from({length:STEPS+1},(_,i)=>{const s=frameOf(e,i/STEPS);b=[Math.min(b[0],box[0]),Math.min(b[1],box[1]),Math.max(b[2],box[2]),Math.max(b[3],box[3])];return s});
  const h=b[3]-b[1]+20,w=Math.max(b[2]-b[0]+20,h*1.5),H=Math.max(h,w/1.5);return{vb:[(b[0]+b[2])/2-w/2,(b[1]+b[3])/2-H/2,w,H],fs}});
// One rep takes 3.4 s: up, a short hold, a slower way back, a short hold.
const phase=ms=>{const p=ms%3400/3400,e=x=>x<.5?2*x*x:1-2*(1-x)*(1-x);return p<.32?e(p/.32):p<.42?1:p<.9?1-e((p-.42)/.48):0};
// A 3D exercise shows its large still until its film has arrived, then plays that on the canvas.
const hero=(e,ms)=>{if(!is3d(e))return drawHero(e,ms);if(ms==null)return img(e.id,e.id,'p3');
  return`<span class="art reel"><img class="on" ${pic(e.id)} data-ex="${e.id}" alt=""><canvas></canvas><img class="film" ${pic(e.id+'-m')} alt=""></span>`};
const drawHero=(e,ms)=>{if(!has(e))return symbol(e);const r=reel(e);return wrap(r.vb,r.fs[ms==null?Math.round((STILL[e.id]??.5)*STEPS):Math.round(phase(ms)*STEPS)])};
const drawStep=(e,ms)=>reel(e).fs[Math.round(phase(ms)*STEPS)];
const step=(e,ms)=>is3d(e)?String(Math.round(phase(ms)*(PICS[e.id]-1))):drawStep(e,ms);
// Puts one step on screen: a frame of the film is painted, a drawing is redrawn. False means the film is still loading.
function show(el,e,f){
  if(!is3d(e)||!el.classList.contains('reel')){if(!is3d(e))el.innerHTML=f;return true}
  const m=el.querySelector('.film'),c=el.querySelector('canvas'),n=PICS[e.id];if(!m.complete||!m.naturalWidth)return false;
  const w=m.naturalWidth/n,h=m.naturalHeight,g=c.getContext('2d');if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  g.clearRect(0,0,w,h);g.drawImage(m,f*w,0,w,h,0,0,w,h);c.dataset.f=f;el.querySelector('.on')?.classList.remove('on');c.classList.add('on');return true;
}
// Without a connection a picture may not load. The drawing is always on the device, so it takes over.
document.addEventListener('error',x=>{const t=x.target,id=t.dataset?.ex;if(t.tagName!=='IMG'||!id)return;const e=EX(id),big=t.closest('.demo,.fig,.empty');(t.closest('.reel')||t).outerHTML=big?drawHero(e):draw(e)},true);
// Front and back of the body. level(muscle) gives 0 to 1: how strongly it is marked.
function body(level,label=''){
  const f=(m,v)=>[0,1].map(i=>`<img ${pic(`body-${m}-${i}`)} alt="" ${v?`style="opacity:${f1(v)}"`:''}>`),b=f('base'),on=BODY.map(([m,k])=>[level(m)||0,k]).filter(q=>q[0]>0).map(([v,k])=>f(k,Math.min(1,Math.max(.3,v))));
  return`<div class="body3" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${[0,1].map(i=>`<span>${b[i]}${on.map(q=>q[i]).join('')}</span>`).join('')}</div>`;
}
const BODY=[['Chest','chest'],['Back','back'],['Shoulders','shoulders'],['Biceps','biceps'],['Triceps','triceps'],['Quads','quads'],['Hamstrings','hamstrings'],['Glutes','glutes'],['Calves','calves'],['Abs and core','abs']];
return{thumb,hero,step,show,has,is3d,body,frames:e=>PICS[e.id],drawn:{thumb:draw,hero:drawHero,step:drawStep},ids:Object.keys(MOVES)};
})();

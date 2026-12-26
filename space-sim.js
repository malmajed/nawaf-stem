/* Nawaf STEM — Space Engineer: flight physics (space-sim.js)
   Pure simulation, no page code, so it can be tested with node.
   Units: metres, seconds, tonnes, kilonewtons. The flight is in one plane (x,y).
   The home planet "Sahra" is deliberately small, so orbit takes minutes and not hours. Planets do not spin. */
(function(G){
'use strict';
const g0=9.81;
const HOME={id:'home',R:200000,mu:9.81*4e10,atm:40000,H:3600,rho0:1.2};
const MOON={id:'moon',R:40000,mu:1.62*1.6e9,atm:0,dist:3e6,soi:400000};
MOON.n=Math.sqrt(HOME.mu/Math.pow(MOON.dist,3));
const BODY={home:HOME,moon:MOON};

/* h = height, r = radius, m = empty mass, fuel, thrust, isp, atmLoss = share of thrust lost at sea level */
const PARTS={
  chute:  {kind:'top',   h:.7, r:.42,m:.10},
  capsule:{kind:'pod',   h:1.5,r:.8, m:.80,wheel:6,crew:1},
  sat:    {kind:'pod',   h:1.1,r:.6, m:.50,wheel:3},
  shield: {kind:'shield',h:.3, r:.85,m:.25},
  dec:    {kind:'dec',   h:.25,r:.8, m:.05},
  tankS:  {kind:'tank',  h:1.0,r:.8, m:.06,fuel:.5},
  tankM:  {kind:'tank',  h:1.9,r:.8, m:.12,fuel:1},
  tankL:  {kind:'tank',  h:3.6,r:.8, m:.25,fuel:2},
  engS:   {kind:'engine',h:.9, r:.55,m:.25,thrust:40, isp:380,atmLoss:.6},
  engL:   {kind:'engine',h:1.5,r:.75,m:1.0,thrust:200,isp:320,atmLoss:.1},
  solidS: {kind:'solid', h:1.5,r:.8, m:.20,fuel:.32,thrust:34,isp:125,atmLoss:0},
  solidL: {kind:'solid', h:4.6,r:.8, m:.45,fuel:1.1,thrust:70,isp:155,atmLoss:0},
  side:   {kind:'side',  h:5.4,r:.55,m:.4,fuel:1.6,thrust:80,isp:170,atmLoss:0}, // each; always a pair
  tankXL: {kind:'tank',  h:6.2,r:.8, m:.40,fuel:3.6},
  eng9:   {kind:'engine',h:1.5,r:.8, m:1.1,thrust:235,isp:325,atmLoss:.08}, // nine small engines
  les:    {kind:'top',   h:2.6,r:.4, m:.18}, // escape tower: pulls the capsule away
  fair:   {kind:'top',   h:2.2,r:.95,m:.12}, // nose cone that covers a satellite
  fins:   {kind:'fins',  h:1.1,r:1.0,m:.08,S:3.2},
  legs:   {kind:'legs',  h:.9, r:1.3,m:.10}
};
/* choices made in the Design Room */
const FUEL={ker:{isp:1,m:1,t:1},met:{isp:1.08,m:.93,t:.92},hyd:{isp:1.42,m:.62,t:.72}};      // kerosene, methane, hydrogen (light but bulky); all burn with liquid oxygen
const FIN=[{S:1.9,m:.05,k:.75},{S:3.2,m:.08,k:1},{S:4.8,m:.13,k:1.28}];       // area for a set of four
const GIM=[0,1,1.7];                                                          // engine tilt: fixed, 5 degrees, 8 degrees
const GAIN=[.7,1,1.3];
const pm=p=>p.m!=null?p.m:PARTS[p.id].m, pf=p=>p.F!=null?p.F:PARTS[p.id].fuel||0, pi=p=>p.isp||PARTS[p.id].isp, pt=p=>PARTS[p.id].thrust*(p.tk||1);
const isHost=id=>['tank','solid','engine'].includes(PARTS[id].kind);
const isSideHost=id=>['tank','solid'].includes(PARTS[id].kind);

/* design = [{p:'chute'},{p:'capsule'},{p:'tankL',fins:1,side:1,legs:1}, ...] from top to bottom */
function build(design){
  let H=0;design.forEach(d=>H+=PARTS[d.p].h);
  let y=H,seg=design.filter(d=>d.p==='dec').length;const parts=[];let uid=0;
  design.forEach((d,i)=>{const P=PARTS[d.p];y-=P.h;const base={uid:uid++,id:d.p,row:i,seg,y:y+P.h/2,h:P.h,r:P.r,fuel:P.fuel||0,x:0};
    if(P.kind==='tank'){base.ft=d.ft||'ker';base.F=P.fuel*FUEL[base.ft].m*(d.fl||1);base.fuel=base.F}
    if(P.kind==='engine'){let j=i-1,ft='ker';while(j>=0&&design[j].p!=='dec'){if(PARTS[design[j].p].kind==='tank')ft=design[j].ft||'ker';j--}base.isp=P.isp*FUEL[ft].isp;base.tk=FUEL[ft].t;base.gk=GIM[d.gm!=null?d.gm:1]}
    if(P.kind==='pod'){base.m=P.m+.01*(d.cp||1)+.04*(d.bt||1)+(d.sl?.05:0)+(d.rc?.06:0);base.wheel=P.wheel+(d.rc?9:0);base.bt=d.bt||1;base.sl=d.sl?1:0;base.gn=d.gn!=null?d.gn:1;base.rc=d.rc?1:0}
    if(d.p==='dec'){seg--;base.seg=seg;const up=design[i-1];if(up&&PARTS[up.p].kind==='engine')base.sh=PARTS[up.p].h}
    if(d.p==='fair'&&design[i+1]&&design[i+1].p==='sat')base.sh=PARTS.sat.h;               // a decoupler leaves with the stage below it
    parts.push(base);
    if(d.fins)parts.push({uid:uid++,id:'fins',row:i,seg:base.seg,y:y+PARTS.fins.h/2,h:PARTS.fins.h,r:PARTS.fins.r,fuel:0,x:0,fn:d.fn||4,fz:d.fz!=null?d.fz:1,S:FIN[d.fz!=null?d.fz:1].S*(d.fn||4)/4,m:FIN[d.fz!=null?d.fz:1].m*(d.fn||4)/4});
    if(d.legs)parts.push({uid:uid++,id:'legs',row:i,seg:base.seg,y:y+PARTS.legs.h/2-.35,h:PARTS.legs.h,r:PARTS.legs.r,fuel:0,x:0});
    if(d.side)[-1,1].forEach(s=>parts.push({uid:uid++,id:'side',row:i,seg:base.seg,y:y+PARTS.side.h/2,h:PARTS.side.h,r:PARTS.side.r,fuel:PARTS.side.fuel,x:s*(P.r+PARTS.side.r+.12)}));
  });
  return parts;
}
const massOf=ps=>ps.reduce((a,p)=>a+pm(p)+p.fuel,0);
const comOf=ps=>{let m=0,s=0;ps.forEach(p=>{const q=pm(p)+p.fuel;m+=q;s+=q*p.y});return m?s/m:0};
const bottomOf=ps=>Math.min.apply(null,ps.map(p=>p.y-p.h/2));
const topOf=ps=>Math.max.apply(null,ps.map(p=>p.y+p.h/2));
function cpOf(ps){let S=0,s=0;ps.forEach(p=>{const P=PARTS[p.id];let a=p.S||P.S||(p.id==='legs'?0:p.r*p.h*.55),y=p.y;if(P.kind==='pod'&&ps.length<4)y+=.35;S+=a;s+=a*y});if(ps.length>=3){const t=topOf(ps);S+=1.5;s+=1.5*t}return{S,y:S?s/S:0}}

function stagePlan(parts){
  const segs=[...new Set(parts.map(p=>p.seg))].sort((a,b)=>a-b);const plan=[];
  segs.forEach((k,i)=>{const has=parts.some(p=>p.seg===k&&['engine','solid','side'].includes(PARTS[p.id].kind));
    if(i>0)plan.push({t:'sep',seg:k,ignite:has});else if(has)plan.push({t:'ignite',seg:k});
    if(parts.some(p=>p.seg===k&&p.id==='side'))plan.push({t:'drop',seg:k})});
  if(parts.some(p=>p.id==='fair')){let i=plan.length;while(i>0&&!(plan[i-1].t==='sep'&&!plan[i-1].ignite))i--;plan.splice(i>0?i-1:plan.length,0,{t:'fair'})}
  if(parts.some(p=>p.id==='chute'))plan.push({t:'chute'});
  return plan;
}
/* speed budget (delta-v) and push-to-weight for the hangar */
function analyse(design){return analyseParts(build(design))}
function analyseParts(parts){
  const out={stages:[],dv:0,mass:massOf(parts),height:parts.length?topOf(parts)-bottomOf(parts):0};
  let live=parts.map(p=>Object.assign({},p));const segs=[...new Set(parts.map(p=>p.seg))].sort((a,b)=>a-b);
  segs.forEach((k,i)=>{if(i)live=live.filter(p=>p.seg>=k);
    const eng=live.filter(p=>p.seg===k&&PARTS[p.id].kind==='engine'),sol=live.filter(p=>p.seg===k&&PARTS[p.id].kind==='solid'),sd=live.filter(p=>p.seg===k&&p.id==='side'),tk=live.filter(p=>p.seg===k&&PARTS[p.id].kind==='tank');
    let m=massOf(live),dv=0;const T0=[...eng,...sol,...sd].reduce((a,p)=>a+pt(p)*(i?1:1-PARTS[p.id].atmLoss),0);const twr=T0/(m*g0);
    let guard=0;while(guard++<4000){let T=0,md=0;eng.forEach(p=>{if(tk.some(x=>x.fuel>1e-6)){T+=pt(p);md+=pt(p)/(pi(p)*g0)}});const liq=md;
      [...sol,...sd].forEach(p=>{if(p.fuel>1e-6){const q=PARTS[p.id];T+=q.thrust;md+=q.thrust/(q.isp*g0)}});if(!T)break;
      const dt=.25;dv+=T/m*dt;m-=md*dt;burnLiquid(tk,liq*dt);[...sol,...sd].forEach(p=>{const q=PARTS[p.id];p.fuel=Math.max(0,p.fuel-q.thrust/(q.isp*g0)*dt)});
      if(sd.length&&sd.every(p=>p.fuel<=1e-6)&&live.includes(sd[0])){live=live.filter(p=>p.id!=='side'||p.seg!==k);sd.length=0;m=massOf(live)}}
    out.stages.push({seg:k,dv,twr,burns:T0>0});out.dv+=dv});
  const com=comOf(parts),cp=cpOf(parts).y;out.com=com;out.cp=cp;out.stable=com-cp;return out;
}
function burnLiquid(tk,need){let tot=tk.reduce((a,p)=>a+p.fuel,0);if(tot<=0)return 0;const use=Math.min(tot,need);tk.forEach(p=>p.fuel=Math.max(0,p.fuel-use*p.fuel/tot));return use/need}

/* ---------- design rules: the room keeps every rocket well formed ---------- */
const stagesOf=design=>{const o=[[]];design.forEach(d=>{if(d.p==='dec')o.push([]);else o[o.length-1].push(d)});return o}; // top stage first
const kindIn=(st,k)=>st.find(d=>PARTS[d.p].kind===k);
/* put every stage in the only order that works: top parts, capsule, shield, tanks, engine */
function tidy(design){const decs=design.filter(d=>d.p==='dec');const rank={les:0,fair:0,chute:1,capsule:2,sat:2,shield:3};const w=d=>rank[d.p]!=null?rank[d.p]:PARTS[d.p].kind==='tank'?5:7;
  const st=stagesOf(design);const lift=[];st.forEach((a,i)=>{if(i)for(let k=a.length-1;k>=0;k--)if(w(a[k])<5)lift.push(a.splice(k,1)[0])});st[0].push(...lift);
  const out=[];st.forEach((a,i)=>{if(i)out.push(decs[i-1]||{p:'dec'});a.map((d,k)=>[d,k]).sort((x,y)=>w(x[0])-w(y[0])||x[1]-y[1]).forEach(x=>out.push(x[0]))});return out}
/* try to add part p to stage index si (0 = top). Returns {design, stage} or {no: reason} */
function place(design,p,si){const K=PARTS[p].kind;let ds=design.map(d=>Object.assign({},d));let st=stagesOf(ds);const last=st.length-1;if(si==null||si<0||si>last)si=last;const has=q=>ds.some(d=>d.p===q);const S=st[si];const join=()=>{const o=[];st.forEach((a,i)=>{if(i)o.push({p:'dec'});o.push(...a)});return tidy(o)};
  const podSt=st[0],prop=a=>kindIn(a,'tank')||kindIn(a,'engine')||kindIn(a,'solid');
  if(K==='pod'){const i=podSt.findIndex(d=>PARTS[d.p].kind==='pod');if(i>=0)podSt[i]=Object.assign({},podSt[i],{p});else podSt.push({p});st[0]=podSt.filter(d=>p==='sat'?!['les','chute','shield'].includes(d.p):d.p!=='fair');return{design:join(),stage:0}}
  if(K==='top'){if(has(p))return{no:'one'};if(p==='fair'&&!has('sat'))return{no:'needSat'};if((p==='les'||p==='chute')&&!has('capsule'))return{no:'needCap'};podSt.push({p});return{design:join(),stage:0}}
  if(K==='shield'){if(has('shield'))return{no:'one'};if(!has('capsule'))return{no:'needCap'};podSt.push({p});return{design:join(),stage:0}}
  if(K==='dec'){if(!prop(st[last])&&st.length>1)return{no:'emptyStage'};if(prop(st[last])&&!(kindIn(st[last],'solid')||(kindIn(st[last],'tank')&&kindIn(st[last],'engine'))))return{no:'finish'};if(st.length>=5)return{no:'tall'};st.push([]);return{design:join(),stage:st.length-1}}
  if(K==='tank'){if(kindIn(S,'solid'))return{no:'solidStage'};if(S.filter(d=>PARTS[d.p].kind==='tank').length>=3)return{no:'tanks'};const t=kindIn(S,'tank');S.push({p,ft:t?t.ft:undefined,fl:t?t.fl:undefined});return{design:join(),stage:si}}
  if(K==='engine'){if(kindIn(S,'solid'))return{no:'solidStage'};if(!kindIn(S,'tank'))return{no:'needTank'};const e=S.findIndex(d=>PARTS[d.p].kind==='engine');if(e>=0){if(S[e].p===p)return{no:'one'};S[e]=Object.assign({},S[e],{p})}else S.push({p});return{design:join(),stage:si,swap:e>=0}}
  if(K==='solid'){if(kindIn(S,'tank')||kindIn(S,'engine'))return{no:'liquidStage'};const e=S.findIndex(d=>PARTS[d.p].kind==='solid');if(e>=0){if(S[e].p===p)return{no:'one'};S[e]=Object.assign({},S[e],{p})}else S.push({p});return{design:join(),stage:si,swap:e>=0}}
  if(K==='fins'){const h=[...S].reverse().find(d=>isHost(d.p));if(!h)return{no:'needBody'};if(si!==last&&kindIn(st[last],'solid')==null&&kindIn(st[last],'tank')==null)return{no:'needBody'};if(S.some(d=>d.fins))return{no:'one'};h.fins=1;h.fn=4;h.fz=1;return{design:join(),stage:si}}
  if(K==='side'){if(si!==last)return{no:'bottomOnly'};const h=[...S].reverse().find(d=>isSideHost(d.p)&&PARTS[d.p].h>3)||null;if(!h)return{no:'needBig'};if(h.side)return{no:'one'};h.side=1;return{design:join(),stage:si}}
  if(K==='legs'){const h=S.find(d=>PARTS[d.p].kind==='tank');if(!h)return{no:'needTank'};if(ds.some(d=>d.legs))return{no:'one'};if(st.length>1&&si===last)return{no:'legsUp'};h.legs=1;return{design:join(),stage:si}}
  return{no:'one'}}
/* what each kind of mission needs. g: 0 hop, 1 high, 2 space, 3 orbit, 4 satellite, 5 Moon */
const NEED=[{dv:250},{dv:800},{dv:1400},{dv:2700},{dv:2700},{dv:4300}];
const reqOf=(g,alt)=>Object.assign({g,alt:alt||0,crew:g!==4,shield:g===3||g===5,legs:g===5,comp:g<3?1:g===5?3:2,hours:g<3?1:g===5?12:6,solar:g===4,rcs:g>=4},NEED[g]||{dv:0},alt>100000?{dv:3000}:{});
const hours=d=>d.sl?999:(d.bt||1)*6;
/* full check list. Every line must be right before a launch; rq adds what the mission needs */
function checks(design,rq){
  const a=analyse(design),c=[],st=stagesOf(design);const has=q=>design.some(d=>d.p===q);const pod=design.find(d=>PARTS[d.p].kind==='pod');const add=(k,ok,tab,part,v)=>c.push({k,ok:!!ok,hard:1,tab,part,v});
  add('pod',pod,'build','capsule');const full=st.every((x,i)=>kindIn(x,'solid')||(kindIn(x,'tank')&&kindIn(x,'engine'))||(i===0&&st.length>1&&!kindIn(x,'tank')&&!kindIn(x,'engine')));const badTank=st.some(x=>kindIn(x,'tank')&&!kindIn(x,'engine'));
  add('engine',full,'build',badTank?'engS':'tankM');
  let blocked=false;design.forEach((d,i)=>{if(['engine','solid'].includes(PARTS[d.p].kind)){const n=design[i+1];if(n&&n.p!=='dec')blocked=true}});if(blocked)add('clear',false,'build','dec');
  const f=a.stages[0]||{twr:0};add('twr',f.twr>=1.2,'build','engL',f.twr);const weak=a.stages.slice(1).find(x=>x.burns&&x.twr<.45);if(weak)add('upper',false,'build','engL',weak.twr);
  const s0=design.slice(design.map(d=>d.p).lastIndexOf('dec')+1);const steer=s0.some(d=>(d.p==='eng9'||d.p==='engL')&&(d.gm==null||d.gm>0));c.push({k:'stable',ok:a.stable>-.15||a.dv<450||steer,hard:1,tab:'build',part:'fins',steer:steer&&a.stable<=-.15,v:a.stable});
  if(has('capsule'))add('chute',has('chute'),'build','chute');if(has('sat'))add('fair',has('fair'),'build','fair');
  if(rq&&rq.g>=0&&pod){add('payload',rq.crew?has('capsule'):has('sat'),'build',rq.crew?'capsule':'sat');add('dv',a.dv>=rq.dv,'build','tankM',a.dv/rq.dv);if(rq.shield)add('shield',has('shield'),'build','shield');
    if(rq.legs)add('legs',st.slice(0,-1).some(x=>x.some(d=>d.legs)),'build','legs');add('comp',(pod.cp||1)>=rq.comp,'sys','pod',rq.comp);add('power',rq.solar?!!pod.sl:hours(pod)>=rq.hours,'sys','pod',rq.solar?0:rq.hours);if(rq.rcs)add('rcs',!!pod.rc,'sys','pod')}
  return{list:c,a,go:c.every(x=>x.ok)};
}
/* make a ready example for a mission: fills in the systems it needs */
function equip(design,rq){return design.map(d=>PARTS[d.p].kind==='pod'?Object.assign({},d,{cp:rq.comp||1,bt:rq.solar?1:Math.min(3,Math.ceil((rq.hours||1)/6)),sl:rq.solar?1:0,rc:rq.rcs?1:0}):Object.assign({},d))}

/* ---------- test stand ---------- */
/* control test: ask for a 10 degree turn and record the answer. Includes the small delay of real valves */
function control(design){const f=new Flight(design);f.stage();const eng=f.segParts(['engine']),T=eng.reduce((a,p)=>a+pt(p)*(p.gk!=null?p.gk:1),0);const lever=Math.max(.5,f.com-f.bot);const Tm=f.wheel+T*.12*lever+Math.min(f.finS*12*.22,40);const amax=Tm/f.I;const pod=f.parts.find(p=>p.bt);const k=[.4,.92,3.4][pod?pod.gn:1];
  const want=10,out=[];let a=0,o=0,u=0,over=0,set=0;for(let t=0;t<=12;t+=.02){const e=(want-a)/57.3;const cmd=Math.max(-amax,Math.min(amax,(e*1.6*k-o)*2.4));u+=(cmd-u)*.02/.22;o+=u*.02;a+=o*.02*57.3;over=Math.max(over,a-want);if(Math.abs(a-want)>1)set=t;if(out.length*.1<=t)out.push([t,a])}
  return{pts:out,over,set,amax,ok:over<2&&set<7.5,why:over>=2?'wobble':set>=7.5?'slow':''}}
/* the computer flies the design before a child does */
function prove(design,g,alt){const f=new Flight(design),dt=.04,path=[];let n=0;const target=Math.max(alt||0,g===4?60000:46000)+14000;const nx=()=>{let p=f.plan[f.stageI];if(p&&p.t==='drop'&&f.segParts(['side']).every(x=>!x.fuel)){f.stage();p=f.plan[f.stageI]}if(!f.canBurn()){if(p&&p.t==='fair'){f.stage();p=f.plan[f.stageI]}if(p&&p.t==='sep'&&p.ignite)f.stage()}};const log=()=>{if(n%20===0)path.push([(Math.PI/2-Math.atan2(f.y,f.x))*HOME.R,f.height])};const fin=(ok,why)=>({ok,why,path,maxAlt:f.st.maxAlt,left:ok?analyseParts(f.parts.filter(p=>p.seg>=f.active)).dv:0});
  f.stage();if(g<3){const goal=[1000,10000,40000][g]||0;let sp=0;while(n++<20000&&!f.dead){nx();f.step(dt);log();if(f.speed>60&&f.met<25)sp=Math.max(sp,f.aoa);if(f.met>3&&f.vspeed<0&&!f.canBurn()&&!(f.plan[f.stageI]&&f.plan[f.stageI].ignite))break;if(f.landed&&f.met>4)break}return fin(!f.dead&&f.st.maxAlt>goal*1.05,f.landed&&f.st.maxAlt<100?'lift':'low')}
  while(n++<14000&&!f.dead&&f.el.ap-HOME.R<target){nx();f.hold=Math.atan2(f.y,f.x)-climbTilt(f.r-HOME.R);f.step(dt);log();if(f.met>4&&(f.landed||f.vspeed<-40))return fin(false,f.landed?'lift':'low');if(!f.canBurn()&&!(f.plan[f.stageI]&&f.plan[f.stageI].ignite)&&f.el.ap-HOME.R<target)return fin(false,'low')}
  if(f.dead)return fin(false,'crash');f.throttle=0;f.sas='pro';let g2=0;while(g2++<9000&&!(f.rho===0&&f.el.tAp<14)&&f.vspeed>0){if(f.rho>0)f.step(dt);else{f.thrust=0;if(!f.coast(2))f.step(dt)}n++;log()}
  f.throttle=1;f.sas='pro';const pe=Math.max(alt||0,g===4?61000:42000);n=0;while(n++<14000&&!f.dead&&f.el.pe-HOME.R<pe){nx();f.step(dt);log();if(!f.canBurn()&&!(f.plan[f.stageI]&&f.plan[f.stageI].ignite))return fin(false,'orbit')}
  if(f.dead)return fin(false,'crash');const o=fin(true,'');if(g===5&&o.left<1650)return Object.assign(o,{ok:false,why:'moon'});if(g===3&&o.left<110)return Object.assign(o,{ok:false,why:'home'});return o}

/* ---------- orbit maths ---------- */
function elements(px,py,vx,vy,mu){const r=Math.hypot(px,py),v2=vx*vx+vy*vy,rv=px*vx+py*vy;const h=px*vy-py*vx;
  const ex=((v2-mu/r)*px-rv*vx)/mu,ey=((v2-mu/r)*py-rv*vy)/mu,e=Math.hypot(ex,ey);const E=v2/2-mu/r;const a=Math.abs(E)<1e-9?Infinity:-mu/(2*E);
  const p=h*h/mu;const pe=p/(1+e),ap=E<0?a*(1+Math.min(e,1)):Infinity;const w=e>1e-6?Math.atan2(ey,ex):Math.atan2(py,px);
  const o={a,e,pe,ap,w,h,p,r,dir:Math.sign(h)||1};
  if(E<0&&e<1){const n=Math.sqrt(mu/(a*a*a));o.T=2*Math.PI/n;let c=(1-r/a)/Math.max(e,1e-9);c=Math.max(-1,Math.min(1,c));let Ec=Math.acos(c);let M=Ec-e*Math.sin(Ec);if(rv<0)M=2*Math.PI-M;o.tPe=(2*Math.PI-M)/n;o.tAp=((Math.PI-M+2*Math.PI)%(2*Math.PI))/n}
  else if(e>1){const n=Math.sqrt(mu/Math.pow(-a,3));const ch=Math.max(1,(1-r/a)/e);const F=Math.acosh(ch);const M=e*Math.sinh(F)-F;o.tPe=rv<0?M/n:-M/n;o.tAp=Infinity}
  else{o.T=o.tPe=o.tAp=Infinity}
  return o}
function moonState(t){const f=1.2-MOON.n*t-.83;const v=MOON.dist*MOON.n;return{x:MOON.dist*Math.cos(f),y:MOON.dist*Math.sin(f),vx:v*Math.sin(f),vy:-v*Math.cos(f),f}}
function rk4(s,mu,dt){const A=(x,y)=>{const r2=x*x+y*y,k=-mu/(r2*Math.sqrt(r2));return[k*x,k*y]};
  const a1=A(s.x,s.y),x2=s.x+s.vx*dt/2,y2=s.y+s.vy*dt/2,vx2=s.vx+a1[0]*dt/2,vy2=s.vy+a1[1]*dt/2;const a2=A(x2,y2),x3=s.x+vx2*dt/2,y3=s.y+vy2*dt/2,vx3=s.vx+a2[0]*dt/2,vy3=s.vy+a2[1]*dt/2;
  const a3=A(x3,y3),x4=s.x+vx3*dt,y4=s.y+vy3*dt,vx4=s.vx+a3[0]*dt,vy4=s.vy+a3[1]*dt;const a4=A(x4,y4);
  s.x+=dt/6*(s.vx+2*vx2+2*vx3+vx4);s.y+=dt/6*(s.vy+2*vy2+2*vy3+vy4);s.vx+=dt/6*(a1[0]+2*a2[0]+2*a3[0]+a4[0]);s.vy+=dt/6*(a1[1]+2*a2[1]+2*a3[1]+a4[1])}
/* coast forward from now; stops at impact, sphere change or a full lap */
function predict(S,maxN){const s={x:S.x,y:S.y,vx:S.vx,vy:S.vy};let t=S.t,body=S.body;const mu=BODY[body].mu,R=BODY[body].R;const el=elements(s.x,s.y,s.vx,s.vy,mu);const pts=[[s.x,s.y]];const out={pts,body,el,end:'lap'};
  const lim=el.e<1?el.T:1e9;const N=maxN||700;const t0=t;
  for(let i=0;i<N;i++){const r=Math.hypot(s.x,s.y);let dt=.045*Math.sqrt(r*r*r/mu);if(body==='home'&&r>MOON.dist-2*MOON.soi)dt=Math.min(dt,400);rk4(s,mu,dt);t+=dt;pts.push([s.x,s.y]);const r2=Math.hypot(s.x,s.y);
    if(r2<R){out.end='impact';break}
    if(body==='home'){const m=moonState(t);if(Math.hypot(s.x-m.x,s.y-m.y)<MOON.soi){out.end='moon';out.tEnc=t-t0;out.moonAt=m;const e2=elements(s.x-m.x,s.y-m.y,s.vx-m.vx,s.vy-m.vy,MOON.mu);out.moonPe=e2.pe-MOON.R;break}if(r2>4*MOON.dist){out.end='escape';break}}
    else if(r2>MOON.soi){const m=moonState(t);const e2=elements(s.x+m.x,s.y+m.y,s.vx+m.vx,s.vy+m.vy,HOME.mu);out.end='leave';out.tEnc=t-t0;out.homePe=e2.pe-HOME.R;break}
    if(t-t0>lim)break}
  return out}
/* how far the Moon should be ahead when leaving a low orbit (radians) */
function moonLead(r){const a=(r+MOON.dist)/2;return Math.PI-MOON.n*Math.PI*Math.sqrt(a*a*a/HOME.mu)}
/* angle still to wait until the Moon burn, 0..2pi, vessel flying the same way round as the Moon */
function moonWait(S){const m=moonState(S.t);const ahead=(Math.atan2(S.y,S.x)-Math.atan2(m.y,m.x)+4*Math.PI)%(2*Math.PI);let d=ahead-moonLead(Math.hypot(S.x,S.y));d=(d+4*Math.PI)%(2*Math.PI);return d}

/* ---------- the flight ---------- */
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
class Flight{
  constructor(design){this.parts=build(design);this.design=design;this.plan=stagePlan(this.parts);this.stageI=0;this.body='home';this.t=0;this.met=0;
    this.ang=Math.PI/2;this.om=0;this.throttle=1;this.turn=0;this.sas='hold';this.hold=this.ang;this.active=-1;this.landed=true;this.pad=true;this.dead=false;this.chute=0;this.chuteState='stowed';this.heat=0;this.maxHeat=0;this.thrust=0;this.acc=0;
    this.vx=0;this.vy=0;this.x=0;this.y=HOME.R+comOf(this.parts)-bottomOf(this.parts);this.events=[];this.debris=[];this.engK=1;this.bias=0;this.clamp=false;this.esc=0;this.q=0;this.qMax=0;this.aoa=0;{const b=this.parts.find(p=>p.bt);this.pwMax=this.pw=b?b.bt*21600:21600;this.solar=!!(b&&b.sl);this.gain=GAIN[b?b.gn:1]}
    this.st={maxAlt:0,maxSpeed:0,space:false,orbit:false,moonOrbit:false,moonLand:false,home:false,satOrbit:null,lost:0,crew:this.parts.some(p=>p.id==='capsule'),launched:false};this.refresh()}
  refresh(){this.m=massOf(this.parts);this.com=comOf(this.parts);this.bot=bottomOf(this.parts);this.top=topOf(this.parts);let I=0;this.parts.forEach(p=>{const q=pm(p)+p.fuel;I+=q*((p.y-this.com)**2+p.h*p.h/12+p.r*p.r/4+p.x*p.x)});this.I=Math.max(I,.12);this.cp=cpOf(this.parts);this.wheel=this.parts.reduce((a,p)=>a+(p.wheel||PARTS[p.id].wheel||0),0);this.finS=this.parts.reduce((a,p)=>a+(p.id==='fins'?p.S||PARTS.fins.S:0),0)}
  get B(){return BODY[this.body]}
  get r(){return Math.hypot(this.x,this.y)}
  support(){const r=this.r,ux=this.x/r,uy=this.y/r;const cx=Math.cos(this.ang),sy=Math.sin(this.ang);let best=0;const w=this.parts.some(p=>p.id==='legs'&&p.seg===Math.min.apply(null,this.parts.map(q=>q.seg)))?1.3:.75;[[this.bot,w],[this.bot,-w],[this.top,.4],[this.top,-.4]].forEach(([y,x])=>{const l=y-this.com;const wx=cx*l+sy*x,wy=sy*l-cx*x;best=Math.max(best,-(wx*ux+wy*uy))});return best}
  get height(){return Math.max(0,this.r-this.B.R-this.support())}
  get speed(){return Math.hypot(this.vx,this.vy)}
  get vspeed(){return(this.x*this.vx+this.y*this.vy)/this.r}
  get rho(){const h=this.r-this.B.R;return this.B.atm&&h<this.B.atm?this.B.rho0*Math.exp(-Math.max(0,h)/this.B.H):0}
  get pitch(){return wrap(this.ang-Math.atan2(this.y,this.x))} // 0 = straight up, negative = tilted east
  get el(){return elements(this.x,this.y,this.vx,this.vy,this.B.mu)}
  use(dt){if(this.solar&&this.rho===0){this.pw=Math.min(this.pwMax,this.pw+dt*2);return}if(this.pw>0){this.pw-=dt;if(this.pw<=0){this.pw=0;this.ev('power')}}}
  ev(k,d){this.events.push({k,d,t:this.met})}
  segParts(kind){return this.parts.filter(p=>p.seg===this.active&&kind.includes(PARTS[p.id].kind))}
  fuelLeft(){const f=this.segParts(['tank','solid','side']);const full=f.reduce((a,p)=>a+pf(p),0);return full?f.reduce((a,p)=>a+p.fuel,0)/full:0}
  split(gone){const keep=this.parts.filter(p=>!gone.includes(p));if(!gone.length||!keep.length)return;const c0=this.com;this.parts=keep;this.refresh();const cx=Math.cos(this.ang),sy=Math.sin(this.ang);const dc=comOf(gone)-c0;
    this.debris.push({parts:gone,com:comOf(gone),x:this.x+cx*dc,y:this.y+sy*dc,vx:this.vx-cx*1.6,vy:this.vy-sy*1.6,ang:this.ang,om:(this.debris.length%2?-.12:.12),body:this.body,m:massOf(gone),life:0});if(this.debris.length>6)this.debris.shift();
    this.x+=cx*(this.com-c0);this.y+=sy*(this.com-c0);this.vx+=cx*.4;this.vy+=sy*.4}
  /* throw parts off the top: the tower flies forward, the nose cone opens in two halves */
  shed(id){const gone=this.parts.filter(p=>p.id===id);if(!gone.length||gone.length===this.parts.length)return;const n=this.debris.length;const vx=this.vx,vy=this.vy;this.split(gone);this.vx=vx;this.vy=vy;const d=this.debris[this.debris.length-1];const cx=Math.cos(this.ang),sy=Math.sin(this.ang);
    if(id==='les'){d.vx=vx+cx*26+sy*7;d.vy=vy+sy*26-cx*7;d.fire=1.2}
    else{const mk=k=>Object.assign({},d,{half:k,vx:vx+sy*k*5+cx*1.5,vy:vy-cx*k*5+sy*1.5,om:-k*.45});this.debris.pop();this.debris.push(mk(1),mk(-1))}}
  /* emergency: the capsule leaves the rocket */
  abort(){if(this.dead||this.st.aborted)return false;const pod=this.parts.find(p=>p.id==='capsule');if(!pod)return false;const keep=['capsule','chute','les'];const gone=this.parts.filter(p=>!keep.includes(p.id)&&!(p.id==='shield'&&p.row===pod.row+1));this.split(gone);this.st.aborted=true;this.st.launched=true;this.clamp=false;this.active=-1;this.stageI=this.plan.length;const les=this.parts.some(p=>p.id==='les');this.esc=les?1.5:.5;this.escA=les?62:22;if(this.parts.some(p=>p.id==='chute'))this.chuteState='armed';this.sas='hold';this.hold=Math.atan2(this.y,this.x)-(this.landed?.22:0);if(!this.landed)this.hold=this.ang;this.landed=false;this.pad=false;this.ev('abort',les);return true}
  stage(){if(this.dead)return null;const s=this.plan[this.stageI];if(!s)return null;this.stageI++;
    if(s.t==='ignite'){this.active=s.seg;this.met=0;this.st.launched=true;this.ev('ignite')}
    if(s.t==='sep'){this.split(this.parts.filter(p=>p.seg<s.seg));this.active=s.seg;this.st.launched=true;this.ev('sep',s.ignite)}
    if(s.t==='drop'){this.split(this.parts.filter(p=>p.seg===s.seg&&p.id==='side'));this.ev('drop')}
    if(s.t==='fair'){this.shed('fair');this.ev('fair')}
    if(s.t==='chute'){this.shed('les');this.chuteState='armed';this.ev('armed')}
    return s}
  coasting(){return this.thrust===0&&(this.throttle===0||!this.canBurn())&&this.rho===0&&!this.landed&&!this.dead}
  canBurn(){const e=this.segParts(['engine']).length&&this.segParts(['tank']).some(p=>p.fuel>1e-6);return!!(e||this.segParts(['solid','side']).some(p=>p.fuel>1e-6))}
  maxAcc(){let T=0;this.segParts(['engine']).forEach(p=>T+=pt(p));return T/this.m}
  /* advance real physics by dt (call with dt<=1/50) */
  step(dt){
    if(this.dead)return;this.t+=dt;if(this.st.launched){this.met+=dt;this.use(dt)}const B=this.B;let r=this.r,ux=this.x/r,uy=this.y/r;const rho=this.rho,cx=Math.cos(this.ang),sy=Math.sin(this.ang);
    // engines
    let T=0,gim=0;const tk=this.segParts(['tank']);const loss=rho/HOME.rho0;if(this.active>=0){
      let need=0,Tl=0;if(this.throttle>0)this.segParts(['engine']).forEach(p=>{const P=PARTS[p.id];const k=this.throttle*this.engK;need+=pt(p)*k/(pi(p)*g0)*dt*(this.clamp?.1:1);Tl+=pt(p)*k*(1-P.atmLoss*loss)});
      if(need>0){const f=burnLiquid(tk,need);if(f>0){T+=Tl*f;gim=Tl*f*(this.segParts(['engine']).reduce((a,p)=>Math.max(a,p.gk!=null?p.gk:1),0))}if(f>0&&f<1)this.ev('empty')}
      this.segParts(['solid','side']).forEach(p=>{const P=PARTS[p.id];if(p.fuel>0){p.fuel=Math.max(0,p.fuel-P.thrust/(P.isp*g0)*dt);T+=P.thrust;if(!p.fuel)this.ev('empty')}})}
    this.thrust=T;if(T>0)this.refresh();if(this.esc>0){this.esc-=dt;T+=this.m*this.escA;if(this.esc<=0){this.shed('les')}}
    const m=this.m,gacc=B.mu/(r*r);
    if(this.landed){this.vx=this.vy=0;this.om=0;if(this.clamp)return;if(T*(cx*ux+sy*uy)/m>gacc){this.landed=false;if(this.pad){this.pad=false;this.ev('liftoff')}else this.ev('takeoff');this.hold=this.ang}else return}
    // air
    const v=this.speed;const q=.5*rho*v*v/1000; // kPa
    this.q=q;if(this.vspeed>0&&!this.st.aborted&&this.body==='home'){if(q>this.qMax)this.qMax=q;else if(q<this.qMax*.96&&this.qMax>8&&!this.saidQ){this.saidQ=1;this.ev('maxq')}if(v>340&&rho>.01&&!this.saidM){this.saidM=1;this.ev('mach')}}
    if(this.r-B.R>25000&&this.body==='home'&&this.vspeed>0&&this.parts.some(p=>p.id==='les')){this.shed('les');this.ev('les')}
    this.aoa=v>20&&rho>.003?Math.abs(wrap(this.ang-Math.atan2(this.vy,this.vx))):0;
    let ax=-gacc*ux+T*cx/m,ay=-gacc*uy+T*sy/m,tq=0;
    if(rho>0&&v>.5){const dA=wrap(this.ang-Math.atan2(this.vy,this.vx)),gust=v>20?(.10*Math.sin(this.met*1.3)+.06*Math.sin(this.met*.73+1))*Math.min(1,rho*1.5)*Math.min(1,v/260)**2*(this.finS?.4:1):0,sn=Math.sin(dA+gust);const rmax=.85;let CdA=Math.PI*rmax*rmax*(Math.cos(dA)>0?.32:.95)+Math.abs(sn)*this.cp.S*1.3;CdA+=this.parts.filter(p=>p.id==='side').length*.35+this.finS*.02;if(this.parts.length>1&&this.parts.some(p=>p.id==='sat')&&!this.parts.some(p=>p.id==='fair'))CdA+=1.1;
      if(this.chuteState==='armed'&&this.r-B.R<2500&&v<320&&this.vspeed<20){this.chuteState='open';this.ev('chute')}
      if(this.chuteState==='open'){this.chute=Math.min(this.r-B.R>600?.24:1,this.chute+dt/2.5)}
      let D=q*CdA;if(this.chute>0)D+=Math.min(q*400*this.chute*this.chute,m*45);
      ax-=D*this.vx/v/m;ay-=D*this.vy/v/m;
      tq-=q*sn*this.cp.S*1.5*(this.com-this.cp.y);
      if(this.chute>0){const up=Math.atan2(uy,ux);tq=-wrap(this.ang-up)*this.I*4*Math.max(.5,this.chute)-this.om*this.I*3}
      if(this.st.aborted&&this.parts.some(p=>p.id==='les'))tq=wrap(this.hold-this.ang)*this.I*6-this.om*this.I*5;
      this.om*=Math.exp(-dt*Math.min(1.2,q*.05));
      // heating matters on the way down
      const side=Math.sqrt(Math.max(0,1-(this.vspeed/v)**2)),flux=Math.sqrt(rho)*v*v*v/1e7*(.2+.8*side);const bottomShield=this.parts.some(p=>p.id==='shield'&&p.y-p.h/2<=this.bot+.01)&&Math.cos(dA)<-.3;const inp=this.vspeed<0?flux*(bottomShield?.12:1):flux*.12;this.heat+=(inp-this.heat*.02)*dt;
    }else this.heat+=-this.heat*.05*dt;
    this.maxHeat=Math.max(this.maxHeat,this.heat);if(this.heat>240)return this.crash('heat');
    // steering
    const lever=Math.max(.5,this.com-this.bot);const Tm=this.wheel+gim*.12*lever+Math.min(this.finS*q*.22,40)*(this.finS?1:0);let cmd=0;if(this.pw<=0){this.om*=1-dt*.02}
    if(this.sas==='off')cmd=this.turn;
    else{let des;if(this.turn){des=this.turn*.55;this.hold=this.ang+this.om*.25}else{let tgt=this.hold;if((this.sas==='pro'||this.sas==='retro')&&v>4)tgt=Math.atan2(this.vy,this.vx)+(this.sas==='retro'?Math.PI:0);else if(this.sas==='retro'||this.sas==='up')tgt=Math.atan2(uy,ux);else if(this.sas==='pro')tgt=this.ang;
        if(this.sas==='retro'&&this.body==='moon'&&this.height<60&&v<12)tgt=Math.atan2(uy,ux);const e=wrap(tgt+this.bias-this.ang);des=Math.max(-.7,Math.min(.7,e*1.6*this.gain))}
      cmd=Math.max(-1,Math.min(1,(des-this.om)*this.I/(Tm*.12+1e-6)))}
    if(this.chute<.2&&this.pw>0)tq+=cmd*Tm;
    this.om+=tq/this.I*dt;this.om=Math.max(-4,Math.min(4,this.om));this.ang=wrap(this.ang+this.om*dt);
    this.acc=Math.hypot(ax+gacc*ux,ay+gacc*uy)/g0;
    this.vx+=ax*dt;this.vy+=ay*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;
    this.ground();this.track()}
  ground(){const r=this.r,sup=this.support();if(r-this.B.R>sup)return;if(this.vspeed>0&&this.thrust>0)return;const v=this.speed;const legs=this.parts.some(p=>p.id==='legs'&&p.seg===Math.min.apply(null,this.parts.map(q=>q.seg)));const tilt=Math.abs(this.pitch);const lim=legs&&tilt<.5?14:9.5;
    if(v>lim*2.4||!this.parts.some(p=>PARTS[p.id].kind==='pod'))return this.crash('ground');
    if(v>lim){const pod=this.parts.find(p=>PARTS[p.id].kind==='pod');const low=this.parts.filter(p=>p.y<pod.y&&p.uid!==pod.uid);if(low.length){this.st.lost+=low.length;this.parts=this.parts.filter(p=>!low.includes(p));this.active=-1;this.refresh();this.ev('rough')}else return this.crash('ground')}
    const up=Math.atan2(this.y,this.x);if(tilt<.42)this.ang=up;else this.ang=up+Math.sign(this.pitch)*Math.PI/2*.97;
    this.landed=true;this.vx=this.vy=this.om=0;this.hold=this.ang;const k=(this.B.R+this.support())/this.r;this.x*=k;this.y*=k;this.thrust=0;this.touch=v;
    if(this.body==='moon'){this.st.moonLand=true;this.ev('moonLand',v)}else{this.st.home=true;this.ev('land',v)}}
  crash(why){this.dead=true;this.why=why;this.thrust=0;this.ev('crash',why)}
  track(){const h=this.r-this.B.R;const s=this.st;if(this.body==='home'){s.maxAlt=Math.max(s.maxAlt,h-0);if(h>HOME.atm&&!s.space){s.space=true;this.ev('space')}}else{s.space=true}
    s.maxSpeed=Math.max(s.maxSpeed,this.speed);
    if(this.rho===0){const e=this.el;if(this.body==='home'){if(e.e<1&&e.pe-HOME.R>HOME.atm&&!s.orbit){s.orbit=true;this.ev('orbit')}
        if(this.parts.length===1&&this.parts[0].id==='sat'&&e.e<1&&e.pe-HOME.R>60000){if(!s.satOrbit)this.ev('sat');s.satOrbit={pe:e.pe-HOME.R,ap:e.ap-HOME.R}}}
      else if(e.e<1&&e.pe-MOON.R>2000&&e.ap<MOON.soi&&!s.moonOrbit){s.moonOrbit=true;this.ev('moonOrbit')}}}
  /* long coast without engines, outside air */
  coast(T){let left=T;const n0=this.events.length;while(left>1e-6&&!this.dead&&!this.landed){const B=this.B,r=this.r;let dt=Math.min(left,.02*Math.sqrt(r*r*r/B.mu));if(this.body==='home'&&r>MOON.dist-2*MOON.soi)dt=Math.min(dt,60);
      rk4(this,B.mu,dt);this.t+=dt;this.met+=dt;this.use(dt);left-=dt;this.heat*=Math.exp(-.05*dt);this.swap();this.track();if(this.rho>0||(this.body==='moon'&&this.r-MOON.R<1500))break}
    this.om=0;const v=this.speed;if(this.sas==='pro')this.ang=Math.atan2(this.vy,this.vx);else if(this.sas==='retro')this.ang=wrap(Math.atan2(this.vy,this.vx)+Math.PI);this.hold=this.ang;return T-left}
  swap(){const m=moonState(this.t);if(this.body==='home'){if(Math.hypot(this.x-m.x,this.y-m.y)<MOON.soi){this.x-=m.x;this.y-=m.y;this.vx-=m.vx;this.vy-=m.vy;this.body='moon';this.debris=[];this.ev('soi','moon')}}
    else if(this.r>MOON.soi*1.01){this.x+=m.x;this.y+=m.y;this.vx+=m.vx;this.vy+=m.vy;this.body='home';this.debris=[];this.ev('soi','home')}}
  stepDebris(dt){this.debris.forEach(d=>{const B=BODY[d.body],r=Math.hypot(d.x,d.y),g=B.mu/(r*r);if(r<B.R+1){d.dead=true;return}const h=r-B.R,rho=B.atm&&h<B.atm?B.rho0*Math.exp(-h/B.H):0,v=Math.hypot(d.vx,d.vy);const D=.0005*rho*v*4/d.m;d.vx+=(-g*d.x/r-D*d.vx)*dt;d.vy+=(-g*d.y/r-D*d.vy)*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.ang+=d.om*dt;d.life+=dt});this.debris=this.debris.filter(d=>!d.dead&&d.life<90)}
}
/* suggested tilt from vertical (radians) for a climb to orbit */
const climbTilt=h=>h<600?0:Math.min(1.5,1.5*Math.pow((h-600)/33000,.55));
/* fastest speed from which the engine can still stop before the ground */
const safeSpeed=(h,a)=>Math.max(4,Math.sqrt(2*Math.max(.3,a*.62)*Math.max(0,h-8)));

/* the flight computer's planned path for this rocket: [time, height, distance along the ground, speed] */
function nominal(design,orbit){const f=new Flight(design);const out=[];f.stage();let n=0;while(n++<9000&&!f.dead){const p=f.plan[f.stageI];if(p&&((p.t==='sep'&&p.ignite&&!f.canBurn())||(p.t==='drop'&&f.segParts(['side']).every(x=>!x.fuel))))f.stage();if(orbit){f.hold=Math.atan2(f.y,f.x)-climbTilt(f.r-HOME.R);f.throttle=f.el.ap-HOME.R>orbit?0:1}f.step(.04);if(n%25===1)out.push([f.met,f.height,(Math.PI/2-Math.atan2(f.y,f.x))*HOME.R,f.speed]);if(f.met>3&&(f.vspeed<0||f.landed))break}return out}
const API={FUEL,FIN,GIM,stagesOf,tidy,place,reqOf,equip,control,prove,hours,analyseParts,pm,pf,pi,pt,nominal,PARTS,HOME,MOON,BODY,build,analyse,checks,stagePlan,elements,predict,moonState,moonLead,moonWait,Flight,climbTilt,safeSpeed,wrap,isHost,isSideHost,massOf,comOf,bottomOf,topOf,g0};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.SPSIM=API;
})(typeof globalThis!=='undefined'?globalThis:this);

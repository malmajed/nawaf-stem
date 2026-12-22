const {test}=require('node:test');const assert=require('node:assert/strict');
require('../map.js');const E=globalThis.MAPE;
const reset=()=>E.store.wipe();
// simulated student with true ability th; deterministic
function play(subj,mode,th,seed,hook){const r=E.rng('sim'+seed);const s0=E.start(subj,mode,{seed:'t-'+seed});assert.ok(s0.session,JSON.stringify(s0));let sess=s0.session,out;
  for(let guard=0;guard<100;guard++){const it=E.BY_ID[sess.current.item];const ok=r()<E.pOK(th,it.b);let resp;
    if(it.fmt==='mc'){const ci=sess.current.perm.indexOf(0);resp=ok?ci:(ci+1)%4}else resp=ok?String(it.ans):'99999';
    if(hook)hook(sess);out=E.submit(subj,sess.current.seq,resp);assert.ok(!out.error,out.error);if(out.done)return out.session;sess=out.session}
  throw new Error('did not finish')}
test('estimator: posterior is normalised, prior mean with no data, moves the right way, SD shrinks',()=>{
  const e0=E.estimate([]);assert.ok(Math.abs(e0.total-1)<1e-9);assert.ok(Math.abs(e0.theta)<1e-9);assert.ok(Math.abs(e0.sd-1.5)<0.06);
  const up=E.estimate([{b:0,correct:true}]),dn=E.estimate([{b:0,correct:false}]);assert.ok(up.theta>0&&dn.theta<0);assert.ok(Math.abs(up.theta+dn.theta)<1e-9,'symmetric');
  let rs=[],prev=e0.sd;for(let i=0;i<30;i++){rs.push({b:(i%5-2)*0.5,correct:i%2===0});const e=E.estimate(rs);assert.ok(Math.abs(e.total-1)<1e-9);assert.ok(e.sd<=prev+1e-9);prev=e.sd}
  const ext=E.estimate(Array.from({length:60},()=>({b:3.5,correct:true})));assert.ok(isFinite(ext.theta)&&ext.theta<=4&&ext.sd>0,'no overflow at the extreme');
  assert.equal(E.NAS(0),500);assert.equal(E.NAS(1.234),623)});
test('estimator recovers a known ability within its own uncertainty',()=>{const r=E.rng('rec');for(const th of [-1.5,0,1.2]){const rs=[];for(let i=0;i<200;i++){const b=th+(r()-0.5)*2;rs.push({b,correct:r()<E.pOK(th,b)})}const e=E.estimate(rs);assert.ok(Math.abs(e.theta-th)<0.45,th+' vs '+e.theta)}});
for(const subj of ['R','M'])test(subj+': Comprehensive has exactly 43 scored items, unique, blueprint respected',()=>{reset();const s=play(subj,'full',0.5,subj+'c');
  assert.equal(s.responses.length,43);assert.equal(new Set(s.order).size,43);assert.equal(s.completionReason,'length_reached');assert.equal(s.status,'complete');
  const c={};s.responses.forEach(r=>c[r.dom]=(c[r.dom]||0)+1);for(const k of Object.keys(E.BLUEPRINT[subj]))assert.ok(Math.abs(c[k]-E.BLUEPRINT[subj][k]*43)<=4,k+':'+c[k]);
  if(subj==='M'){const f=s.order.map(id=>E.BY_ID[id].fam);assert.equal(new Set(f).size,43,'one item per family')}
  assert.ok(s.order.every(id=>E.BY_ID[id].pool==='A'));assert.equal(s.nas,E.NAS(s.theta));assert.ok(s.sd<0.5)});
for(const subj of ['R','M'])test(subj+': variable-length modes stay inside their caps',()=>{for(const th of [-2,0,2]){reset();const q=play(subj,'quick',th,'q'+th);assert.ok(q.responses.length>=8&&q.responses.length<=12,'quick '+q.responses.length);
  const d=play(subj,'diag',th,'d'+th);assert.ok(d.responses.length>=20&&d.responses.length<=25,'diag '+d.responses.length);
  const m=play(subj,'mission',th,'m'+th);assert.ok(m.responses.length>=5&&m.responses.length<=10);assert.ok(m.order.every(id=>E.BY_ID[id].pool==='P'),'mission uses the practice pool only')}});
test('same seed and same answers give the same test; items are never repeated across formal tests',()=>{reset();const a=play('M','diag',0.3,'same');const o1=a.order.slice();reset();const b=play('M','diag',0.3,'same');assert.deepEqual(b.order,o1);
  reset();const x=play('R','full',0.4,'e1'),y=play('R','full',0.4,'e2');assert.equal(x.order.filter(id=>y.order.includes(id)).length,0);
  const f=E.feasible('R','full');assert.equal(f.ok,false,'third comprehensive must be refused, not silently recycled');const st=E.start('R','full');assert.equal(st.error,'content');
  assert.ok(E.feasible('R','quick').ok||E.feasible('R','mission').ok,'a shorter mode is still offered');E.releaseExposure('R');assert.ok(E.feasible('R','full').ok)});
test('duplicate submission is ignored; out-of-order is rejected',()=>{reset();let s=E.start('M','quick',{seed:'dup'}).session;const seq=s.current.seq;const r1=E.submit('M',seq,0);const n=r1.session.responses.length;const r2=E.submit('M',seq,1);assert.ok(r2.duplicate);assert.equal(E.active('M').responses.length,n);assert.equal(E.submit('M',99,0).error,'out_of_order')});
test('pause blocks answers, survives a reload, and resumes on the same question',()=>{reset();let s=E.start('R','diag',{seed:'pz'}).session;for(let i=0;i<5;i++){s=E.submit('R',s.current.seq,0).session}
  E.tick('R',4000,2);E.pause('R');const cur=E.active('R');assert.equal(cur.status,'paused');assert.equal(E.submit('R',cur.current.seq,0).error,'paused');
  const snap=JSON.stringify(E.store.load());E.store.wipe();E.store.save(JSON.parse(snap)); // simulated reload from storage
  const back=E.resume('R');assert.equal(back.status,'active');assert.equal(back.current.item,cur.current.item);assert.equal(back.current.choice,2);assert.equal(back.responses.length,5);assert.ok(back.activeMs>=4000);assert.equal(back.pauses.length,1);
  const fin=E.abandon('R');assert.equal(fin.status,'abandoned');assert.equal(E.active('R'),null);assert.equal(E.store.load().sessions.length,1)});
test('nothing shown during an assessment reveals the answer',()=>{reset();const s=E.start('M','quick',{seed:'leak'}).session;const pub=E.publicItem(s);assert.deepEqual(Object.keys(pub).sort(),['dom','fmt','id','options','passage','stem','viz']);
  const r=E.submit('M',s.current.seq,0);assert.equal(r.feedback,null,'formal modes return no feedback');reset();const m=E.start('M','mission',{seed:'fb'}).session;const r2=E.submit('M',m.current.seq,0);assert.ok(r2.feedback&&r2.feedback.explanation)});
test('baseline import is idempotent and maths stays pending',()=>{reset();const base={external_assessments:[{provider:'NWEA',subject:'Reading',test_name:'T',date:'2026-01-01',score_type:'RIT',overall_score:200,domains:[]}],mathematics:{external_baseline_status:'pending',overall_score:null}};
  assert.equal(E.importBaseline(base).added,1);const again=E.importBaseline(base);assert.equal(again.added,0);assert.equal(again.skipped,1);assert.equal(E.store.load().official.length,1)});
test('adaptivity: stronger simulated students get harder items and higher scores',()=>{reset();const lo=play('M','diag',-1.5,'lo');reset();const hi=play('M','diag',1.5,'hi');const mb=s=>s.responses.reduce((a,r)=>a+r.b,0)/s.responses.length;assert.ok(mb(hi)>mb(lo)+1);assert.ok(hi.nas>lo.nas+150)});

/* Flies every Space Engineer mission with a simple autopilot, to prove each one is possible. */
const test=require('node:test');const assert=require('node:assert');
const S=require('../space-sim.js');const {Flight,HOME,MOON}=S;const dt=1/50;
const R={
  hop:[{p:'chute'},{p:'capsule'},{p:'solidS'}],
  bigNoFins:[{p:'chute'},{p:'capsule'},{p:'solidL'}],
  bigFins:[{p:'chute'},{p:'capsule'},{p:'solidL',fins:1}],
  space:[{p:'chute'},{p:'capsule'},{p:'dec'},{p:'tankS',fins:1},{p:'engS'},{p:'dec'},{p:'solidL',fins:1}],
  orbit:[{p:'chute'},{p:'capsule'},{p:'shield'},{p:'dec'},{p:'tankM'},{p:'engS'},{p:'dec'},{p:'tankL'},{p:'engL',fins:1}],
  sat:[{p:'sat'},{p:'dec'},{p:'tankM'},{p:'engS'},{p:'dec'},{p:'tankL'},{p:'engL',fins:1}],
  moon:[{p:'chute'},{p:'capsule'},{p:'shield'},{p:'dec'},{p:'tankM',legs:1},{p:'engS'},{p:'dec'},{p:'tankM'},{p:'engS'},{p:'dec'},{p:'tankL'},{p:'tankL'},{p:'engL',fins:1}]
};
const run=(f,until,max=900,each)=>{let t=0;while(!f.dead&&t<max&&!until(f)){if(each)each(f);f.step(dt);t+=dt}return t};
const coastTo=(f,until,max=1e6)=>{f.throttle=0;f.thrust=0;let t=0;while(!f.dead&&!f.landed&&t<max&&!until(f)){if(f.rho>0||(f.body==='moon'&&f.r-MOON.R<1500)){f.step(dt);t+=dt}else t+=f.coast(5)||(f.step(dt),dt)}};
const nextIfEmpty=f=>{const p=f.plan[f.stageI];if(!f.canBurn()&&p&&p.t==='sep'&&p.ignite)f.stage()};
function toOrbit(f,target){f.stage();run(f,f=>f.el.ap-HOME.R>target,400,f=>{nextIfEmpty(f);f.sas='hold';f.hold=Math.atan2(f.y,f.x)-S.climbTilt(f.r-HOME.R)});
  f.sas='pro';coastTo(f,f=>f.rho===0&&f.el.tAp<14);f.sas='pro';f.throttle=1;run(f,f=>f.el.pe-HOME.R>target-6000,300,nextIfEmpty);f.throttle=0;f.step(dt)}
function comeHome(f){f.sas='retro';f.throttle=1;run(f,f=>f.el.pe-HOME.R<12000,200);f.throttle=0;f.step(dt);coastTo(f,f=>f.rho>0);while(f.plan[f.stageI])f.stage();run(f,f=>f.landed,3000)}

test('1 hop: over 1 km and home safely, no fins needed',()=>{const f=new Flight(R.hop);f.stage();run(f,f=>f.vspeed<-5);f.stage();run(f,f=>f.landed);assert(!f.dead);assert(f.st.maxAlt>1000,'alt '+f.st.maxAlt);assert(f.st.home);console.log('  hop',Math.round(f.st.maxAlt))});
test('2 big solid: tumbles without fins, straight and above 10 km with fins',()=>{const go=d=>{const f=new Flight(d);f.stage();f.turn=0;let worst=0;run(f,f=>f.met>3&&f.vspeed<0,400,f=>{if(f.speed>50&&f.met<20)worst=Math.max(worst,Math.abs(S.wrap(f.ang-Math.atan2(f.vy,f.vx))));f.hold=Math.PI/2-.03});return[f,worst]};
  const [a,wa]=go(R.bigNoFins),[b,wb]=go(R.bigFins);console.log('  nofins',Math.round(a.st.maxAlt),wa.toFixed(2),'fins',Math.round(b.st.maxAlt),wb.toFixed(2));assert(wa>1,'should tumble '+wa);assert(wb<.3);assert(b.st.maxAlt>10000);b.stage();run(b,f=>f.landed,2000);assert(!b.dead&&b.st.home)});
test('3 space: two stages pass 40 km and return',()=>{const f=new Flight(R.space);f.stage();run(f,f=>f.vspeed<0,400,f=>{nextIfEmpty(f)});f.stage();f.stage();run(f,f=>f.landed,3000);console.log('  space',Math.round(f.st.maxAlt),'heat',Math.round(f.maxHeat));assert(f.st.space);assert(!f.dead&&f.st.home,f.why)});
test('4 orbit and safe return with a heat shield',()=>{const f=new Flight(R.orbit);toOrbit(f,60000);assert(f.st.orbit,'no orbit');console.log('  orbit',Math.round(f.el.pe-HOME.R),Math.round(f.el.ap-HOME.R),'fuel',f.fuelLeft().toFixed(2));comeHome(f);console.log('  heat',Math.round(f.maxHeat));assert(!f.dead&&f.st.home,f.why)});
test('4b return from orbit without the shield burns up',()=>{const f=new Flight(R.orbit.filter(d=>d.p!=='shield'));toOrbit(f,60000);assert(f.st.orbit);comeHome(f);console.log('  heat no shield',Math.round(f.maxHeat),f.why);assert(f.dead&&f.why==='heat')});
test('5 satellite released above 60 km',()=>{const f=new Flight(R.sat);toOrbit(f,85000);f.stage();f.step(dt);f.coast(5);assert(f.st.satOrbit);console.log('  sat',f.st.satOrbit)});
test('6 Moon landing and return',()=>{const f=new Flight(R.moon);toOrbit(f,60000);assert(f.st.orbit);nextIfEmpty(f);f.sas='pro';coastTo(f,f=>S.moonWait(f)<.03);f.sas='pro';f.throttle=1;run(f,f=>{if(f.el.ap<MOON.dist*.8)return false;const p=S.predict(f);return p.end==='moon'&&p.moonPe<60000&&p.moonPe>-20000},200,nextIfEmpty);f.throttle=0;f.step(dt);
  const p=S.predict(f);console.log('  tli',p.end,Math.round(p.moonPe),'left dv stage',f.stageI,f.fuelLeft().toFixed(2));assert.equal(p.end,'moon');coastTo(f,f=>f.body==='moon');assert.equal(f.body,'moon');
  f.sas='retro';coastTo(f,f=>f.el.tPe<20||f.r-MOON.R<12000);f.throttle=1;f.sas='retro';run(f,f=>f.speed<60,400,nextIfEmpty);
  run(f,f=>f.landed,3000,f=>{nextIfEmpty(f);const h=f.height;f.throttle=f.speed>S.safeSpeed(h,f.maxAcc()-1.6)*.8||(h<30&&-f.vspeed>4)?1:0});assert(!f.dead&&f.st.moonLand,'moon '+f.why+' h '+f.height);console.log('  moon touchdown',f.touch.toFixed(1),'fuel',f.fuelLeft().toFixed(2));
  // home again: leave against the Moon's motion so the path falls back toward Sahra
  f.throttle=1;f.sas='up';run(f,f=>f.height>1500,200,nextIfEmpty);const dir=()=>{const m=S.moonState(f.t);return Math.atan2(-m.vy,-m.vx)};f.sas='hold';
  let ok=false;run(f,f=>{const q=S.predict(f);ok=q.end==='leave'&&q.homePe<25000;return ok},300,f=>{const up=Math.atan2(f.y,f.x);const d=S.wrap(dir()-up);f.hold=up+Math.max(-1.35,Math.min(1.35,d))});f.throttle=0;f.step(dt);
  const q=S.predict(f);console.log('  return',q.end,Math.round(q.homePe),'fuel',f.fuelLeft().toFixed(2));assert(ok);coastTo(f,f=>f.body==='home');f.sas='pro';coastTo(f,f=>f.rho>0);while(f.plan[f.stageI])f.stage();f.sas='retro';run(f,f=>f.landed,4000);console.log('  heat',Math.round(f.maxHeat),f.why||'safe');assert(!f.dead&&f.st.home)});
test('hangar checks',()=>{assert(S.checks(R.orbit).go);assert(!S.checks([{p:'capsule'}]).go);const a=S.checks(R.bigNoFins),b=S.checks(R.bigFins);console.log('  stable',a.a.stable.toFixed(2),b.a.stable.toFixed(2));assert(!a.list.find(x=>x.k==='stable').ok);assert(b.list.find(x=>x.k==='stable').ok);for(const k in R)console.log('  ',k,'dv',Math.round(S.analyse(R[k]).dv),'twr',S.analyse(R[k]).stages[0].twr.toFixed(1))});

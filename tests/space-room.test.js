const test=require('node:test');const assert=require('node:assert');const {DEST,JOB,DET}=require('../space-room.js');const S=require('../space-sim.js');
test('every part has a labelled inside view in both languages',()=>{for(const id in S.PARTS){const d=DET[id]||DET[S.PARTS[id].kind]||(id==='side'?DET.solid:null);assert(d&&d.length,id);d.forEach(q=>assert(q[2]&&/[\u0600-\u06ff]/.test(q[3])))}});
test('every satellite job has an orbit and every destination a need',()=>{JOB.forEach(j=>assert(DEST.some(d=>d.k===j[2]&&d.who.includes('sat'))));DEST.forEach(d=>assert(S.reqOf(d.g,d.alt||0).dv>0))});

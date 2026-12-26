const test=require('node:test');const assert=require('node:assert');const {LES,DISC,MOD}=require('../space-learn.js');
const pair=p=>assert(Array.isArray(p)&&p.length===2&&p[0]&&p[1],JSON.stringify(p));
test('every lesson is complete in both languages',()=>{assert.equal(LES.length,10);assert.equal(new Set(LES.map(l=>l.id)).size,10);for(const l of LES){pair(l.t);pair(l.do);assert.equal(l.f.length,3);l.f.forEach(pair);assert.equal(l.q.length,3);assert(MOD[l.id]);for(const q of l.q){assert(q[0]&&q[1]);assert(q[2].length===3);q[2].forEach(pair);assert(q[3]>=0&&q[3]<3);pair(q[4]);assert(/[\u0600-\u06ff]/.test(q[1]))}}for(let m=1;m<=6;m++)assert(LES.some(l=>l.m===m))});
test('right answers are not always in the same place',()=>{const c=[0,0,0];LES.forEach(l=>l.q.forEach(q=>c[q[3]]++));assert(Math.max(...c)<22,String(c))});
test('discoveries',()=>{assert.equal(DISC.length,12);DISC.forEach(d=>{pair(d[2]);pair(d[3])})});

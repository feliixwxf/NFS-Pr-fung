/* No dependencies: run `node tests/model.test.cjs` from the project directory. */
const assert=require('node:assert/strict');require('../public/pax-xl/src/model.js');const m=globalThis.PAX_MODEL;
assert.equal(m.slots.length,106);assert.equal(new Set(m.slots.map(s=>s.id)).size,106);assert.deepEqual(Object.fromEntries(Object.entries(m.groups).map(([k,v])=>[k,v.length])),{lid:44,base:42,middle:16,pocket:4});
const empty=m.geometry();for(const part of empty){assert.equal(part.opaque.length%33,0);assert.equal(part.trans.length%33,0);assert(part.opaque.every(Number.isFinite));assert(part.trans.every(Number.isFinite));}
const sample={name:'TEST RECORD (test only)',ampoule:{type:'glass',color:'clear',lengthCm:4,diameterCm:.6}};
for(const slotId of ['lid-1-01','middle-1-01','base-1-01','pocket-1']){const occupied=m.geometry({[slotId]:sample});assert(occupied.reduce((n,p)=>n+p.opaque.length,0)>empty.reduce((n,p)=>n+p.opaque.length,0));const selected=m.geometry({},slotId);assert(selected.reduce((n,p)=>n+p.opaque.length,0)>empty.reduce((n,p)=>n+p.opaque.length,0));}
for(let stage=0;stage<5;stage++){const state=m.targets[stage];for(const part of empty){const p=m.transform(part.min,m.matrix(part.name,state));assert(p.every(Number.isFinite));}}
const vertices=parts=>parts.reduce((n,p)=>n+p.opaque.length+p.trans.length,0);
assert(vertices(m.geometry({},null,true))>vertices(empty));
assert.deepEqual(m.pocketPosition(8,3),{x:8,y:3});
assert.equal(m.pocketPosition(15,0),null);
assert.deepEqual(m.pocketPosition(13.5,8.5),{x:12.9,y:7.95});
for(const id of ['lid-1-01','middle-1-01','base-1-01','pocket-1']){
  const pair=m.geometry({[id]:{...sample,carrier:'Testlösung'}});
  assert(vertices(pair)>vertices(m.geometry({[id]:sample})));
  assert(pair.every(p=>p.opaque.every(Number.isFinite)&&p.trans.every(Number.isFinite)));
}
assert.equal(m.targets[0].lid,0);assert(m.targets[1].lid>90);assert.equal(m.targets[2].flap,0);assert(m.targets[3].flap>90);assert(m.targets[4].flap>170);
console.log('PASS: 106 unique empty slots; four groups; geometry and selection; all five stages. Synthetic test data is never loaded into the delivered UI.');

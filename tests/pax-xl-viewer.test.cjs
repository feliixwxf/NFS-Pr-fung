/* Dependency-free viewer state/picking test with a small DOM/WebGL test double. */
const assert=require('node:assert/strict');global.window=globalThis;global.location={href:'file:///test/index.html'};global.matchMedia=()=>({matches:true});global.requestAnimationFrame=fn=>setImmediate(()=>fn(performance.now()+1000));global.ResizeObserver=class{observe(){}};window.dispatchEvent=()=>{};window.devicePixelRatio=1;
const observed={};const gl=new Proxy({}, {get(_,key){if(key==='getShaderParameter'||key==='getProgramParameter')return ()=>true;if(key==='getAttribLocation')return ()=>0;if(key==='getUniformLocation')return (_,name)=>name;if(key==='uniform3fv'||key==='uniform2fv'||key==='uniform2f')return (name,...values)=>{observed[name]=values.flat();};if(key==='createBuffer'||key==='createShader'||key==='createProgram')return ()=>({});if(key==='getShaderInfoLog'||key==='getProgramInfoLog')return ()=>'';return ()=>{};}});
const ctx=new Proxy({}, {get(_,key){if(key==='createLinearGradient')return ()=>({addColorStop(){}});return ()=>{};},set(){return true;}});
class El{constructor(tag='div'){this.tag=tag;this.children=[];this.handlers={};this.style={};this.className='';this.classList={toggle(){}};this.textContent='';this.hidden=false;this.value='';this.disabled=false;}append(...els){this.children.push(...els);}replaceChildren(...els){this.children=els;}setAttribute(k,v){this[k]=v;}removeAttribute(k){delete this[k];}addEventListener(k,f){this.handlers[k]=f;}getContext(k){return k==='webgl'?gl:ctx;}getBoundingClientRect(){return {width:650,height:500,left:0,top:0};}setPointerCapture(){}cloneNode(){return this;}replaceWith(){}fire(k,e={}){return this.handlers[k]?.(e);}}
const ids=['bag-canvas','next','back','rotate','reset-view','stage-title','progress-label','scene-hint','slot-panel','slot-select','detail-card','clear-selection','renderer-error'];const elements=Object.fromEntries(ids.map(s=>[s,new El()]));const nav=Array.from({length:5},()=>new El());global.document={getElementById:id=>elements[id],querySelectorAll:()=>nav,createElement:tag=>new El(tag)};
require('../public/pax-xl/src/medications.js');require('../public/pax-xl/src/model.js');require('../public/pax-xl/src/viewer.js');
const strings=e=>[e.textContent,...e.children.flatMap(strings)].join(' ');
const storage=new Map();
const key='notsan:pax-xl:placements:v1';
window.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
function reload(){
  const {readFileSync}=require('node:fs');
  const {runInThisContext}=require('node:vm');
  for(const name of ['medications','viewer']){
    const path=require.resolve('../public/pax-xl/src/'+name+'.js');
    runInThisContext(readFileSync(path,'utf8'),{filename:path});
  }
}
PaxXL.setMode('edit');
const pair={name:'Synthetic test item',carrier:'Testlösung',position:{x:1,y:2}};
PaxXL.setMedication('lid-1-01',pair);
reload();
for(const field of Object.keys(pair))assert.deepEqual(PaxXL.getMedication('lid-1-01')[field],pair[field]);
assert.equal(PaxXL.moveMedication('lid-1-01','base-1-01'),false);
PaxXL.setMode('edit');
assert.equal(PaxXL.moveMedication('lid-1-01','base-1-01',{x:3,y:4}),true);
reload();
assert.equal(PaxXL.getMedication('lid-1-01'),null);
assert.equal(PaxXL.getMedication('base-1-01').carrier,pair.carrier);
assert.deepEqual(PaxXL.getMedication('base-1-01').position,{x:3,y:4});
PaxXL.setMode('edit');
PaxXL.removeMedication('base-1-01');
reload();
assert.equal(PaxXL.getMedication('base-1-01'),null);
storage.set(key,'invalid JSON');
reload();
assert.equal(Object.keys(PAX_MEDICATIONS).length,0);
storage.clear();
window.parent={postMessage(){}};
global.location.search='?templates=account';
storage.set(key,JSON.stringify({'lid-1-01':pair}));
reload();
assert.deepEqual(PaxXL.getTemplate(),{});
assert.equal(PaxXL.loadTemplate({'base-1-01':pair,'invalid-slot':pair}),true);
assert.equal(PaxXL.getTemplate()['base-1-01'].carrier,pair.carrier);
assert.equal(Object.keys(PaxXL.getTemplate()).length,1);
PaxXL.setMode('edit');
assert.equal(PaxXL.removeMedication('base-1-01'),false);
PaxXL.setTemplateWritable(true);
PaxXL.setMode('edit');
PaxXL.removeMedication('base-1-01');
assert.equal(JSON.parse(storage.get(key))['lid-1-01'].carrier,pair.carrier);
assert.deepEqual(PaxXL.getTemplate(),{});
delete window.parent;
delete global.location.search;
storage.clear();
window.parent=window;
global.location.search='?local-standard=1';
global.location.hostname='localhost';
elements['bag-template-title']=new El();
elements['bag-save-hint']=new El();
elements['local-standard-actions']=new El();
elements['apply-local-standard']=new El();
reload();
assert.match(elements['bag-template-title'].textContent,/Lokaler Entwurf/);
PaxXL.setMode('edit');
PaxXL.setMedication('lid-1-01',pair);
reload();
assert.equal(PaxXL.getMedication('lid-1-01').carrier,pair.carrier);
assert.equal(storage.has(key),false);
assert.equal(PaxXL.getTemplate,undefined);
const localActiveKey='notsan:pax-xl:local-standard-active:v1';
assert.equal(storage.has(localActiveKey),false);
elements['apply-local-standard'].fire('click');
assert.equal(JSON.parse(storage.get(localActiveKey))['lid-1-01'].carrier,pair.carrier);
PaxXL.setMode('edit');
PaxXL.removeMedication('lid-1-01');
assert.equal(JSON.parse(storage.get(localActiveKey))['lid-1-01'].carrier,pair.carrier);
elements['apply-local-standard'].fire('click');
assert.deepEqual(JSON.parse(storage.get(localActiveKey)),{});
delete window.parent;
delete global.location.search;
delete global.location.hostname;
storage.clear();
elements['bag-photos']=new El();
elements['bag-slot-labels']=new El();
reload();
function projectedSlot(id,position){let s={...PAX_MODEL.slotMap[id],...position},st=PAX_MODEL.targets[PaxXL.getStage()],cam=PAX_MODEL.camera(st),parts=PAX_MODEL.geometry(),matrices=Object.fromEntries(parts.map(p=>[p.name,PAX_MODEL.matrix(p.name,st)]));const q=p=>{let z=PAX_MODEL.dot(p,cam.z),d=1+z/100;return [PAX_MODEL.dot(p,cam.x)/d,PAX_MODEL.dot(p,cam.y)/d];};let xs=[],ys=[];for(const p of parts)for(let i=0;i<8;i++){const c=q(PAX_MODEL.transform(p.min.map((v,k)=>(i&(1<<k))?p.max[k]:v),matrices[p.name]));xs.push(c[0]);ys.push(c[1]);}const l=Math.min(...xs),r=Math.max(...xs),t=Math.max(...ys),b=Math.min(...ys),f=Math.min((650-34)/(r-l),(500-48)/(t-b)),v=q(PAX_MODEL.transform([s.x,s.y,s.z],matrices[s.part]));return [325+(v[0]-(l+r)/2)*f,241-(v[1]-(t+b)/2)*f];}
async function verifyPocketTouch(){
  const c=elements['bag-canvas'];
  PaxXL.setMode('edit');
  PaxXL.setMedication('pocket-1',{name:'Fixture'});
  const start=projectedSlot('pocket-1'), finish=projectedSlot('pocket-1',{x:3,y:1});
  let moves=0;
  const old=window.dispatchEvent;
  window.dispatchEvent=e=>{
    if(e.type!=='pax:move-finish')return;
    moves++;
    const {from,x,y}=e.detail;
    const position=PaxXL.getSlotPosition(from,x,y);
    assert(position);
    PaxXL.moveMedication(from,from,position);
  };
  function drag(){
    const point=([clientX,clientY])=>({clientX,clientY,pointerId:4,pointerType:'touch'});
    elements['bag-photos'].fire('pointerdown',{...point(start),target:{closest:()=>({dataset:{slot:'pocket-1'}})}});
    c.fire('pointermove',point(finish));
    assert.equal(PaxXL.getMedication('pocket-1').position,undefined);
    c.fire('pointerup',point(finish));
  }
  PaxXL.setMode('learn');
  drag();
  assert.equal(moves,0);
  assert.equal(PaxXL.getMedication('pocket-1').position,undefined);
  PaxXL.setMode('edit');
  drag();
  assert.equal(moves,1);
  const position=PaxXL.getMedication('pocket-1').position;
  assert(Math.abs(position.x-3)<.2&&Math.abs(position.y-1)<.2);
  await PaxXL.openStage(4);
  assert.equal(PaxXL.getMedication('pocket-1').name,'Fixture');
  reload();
  assert.deepEqual(PaxXL.getMedication('pocket-1').position,position);
  PaxXL.setMode('edit');
  PaxXL.removeMedication('pocket-1');
  window.dispatchEvent=old;
}
{
  const c=elements['bag-canvas'];
  const initial=observed.scale[0];
  const touch=(pointerId,clientX)=>({pointerId,clientX,clientY:100,pointerType:'touch'});
  c.fire('pointerdown',touch(1,100));
  c.fire('pointerdown',touch(2,150));
  c.fire('pointermove',touch(2,200));
  assert(observed.scale[0]>initial*1.9);
  c.fire('pointerup',touch(1,100));
  const afterPinch=[...observed.center];
  c.fire('pointermove',touch(2,235));
  assert.notDeepEqual(observed.center,afterPinch);
  c.fire('pointerup',touch(2,235));
  assert.equal(PaxXL.getStage(),0);
  let prevented=false;
  c.fire('gesturechange',{cancelable:true,preventDefault(){prevented=true;}});
  assert.equal(prevented,true);
  c.fire('keydown',{key:'0',preventDefault(){}});
}
(async()=>{assert.equal(PaxXL.getStage(),0);assert.equal(Object.keys(PAX_MEDICATIONS).length,0);for(const mode of ['learn','edit']){PaxXL.setMode(mode);const c=elements['bag-canvas'];const axis=[...observed.axisX],center=[...observed.center],scale=[...observed.scale];c.fire('pointerdown',{clientX:200,clientY:120,pointerId:1,pointerType:'mouse'});c.fire('pointermove',{clientX:240,clientY:125,pointerId:1});c.fire('pointerup',{clientX:240,clientY:125,pointerId:1});assert.deepEqual(observed.axisX,axis);assert.notDeepEqual(observed.center,center);assert.equal(PaxXL.getStage(),0);c.fire('wheel',{deltaY:-90,preventDefault(){}});assert(observed.scale[0]>scale[0]);c.fire('keydown',{key:'0',preventDefault(){}});}PaxXL.setMode('learn');await PaxXL.openStage(1);assert.equal(elements['slot-select'].children.length,45);const [x,y]=projectedSlot('lid-1-08');const e={clientX:x,clientY:y,pointerId:1};elements['bag-canvas'].fire('pointerdown',e);elements['bag-canvas'].fire('pointerup',e);assert.equal(PaxXL.getSelected(),'lid-1-08');assert.match(strings(elements['detail-card']),/Freier Steckplatz/);assert.equal(PaxXL.setMedication('lid-1-08',{name:'Read-only attempt'}),false);PaxXL.setMode('edit');PaxXL.setMedication('lid-1-08',{name:'TEST RECORD (test only)',ampoule:{type:'glass',lengthCm:4,diameterCm:.6}});assert.match(strings(elements['detail-card']),/TEST RECORD/);PaxXL.removeMedication('lid-1-08');assert.match(strings(elements['detail-card']),/Freier Steckplatz/);await PaxXL.selectSlot('pocket-2');assert.equal(PaxXL.getStage(),2);assert.equal(PaxXL.getSelected(),'pocket-2');await verifyPocketTouch();await PaxXL.selectSlot('middle-2-04');assert.equal(PaxXL.getStage(),3);assert.equal(PaxXL.getSelected(),'middle-2-04');await PaxXL.selectSlot('base-3-10');assert.equal(PaxXL.getStage(),4);assert.equal(PaxXL.getSelected(),'base-3-10');await PaxXL.openStage(0);assert.equal(PaxXL.getStage(),0);assert.equal(PaxXL.getSelected(),null);assert.equal(Object.keys(PAX_MEDICATIONS).length,0);console.log('PASS: pointer hit, selection card, medication API (synthetic test only), all sequential stages, return to closed, empty final data.');})().catch(err=>{console.error(err);process.exitCode=1;});

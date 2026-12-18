/* Interactive viewer. No network calls, packages, or build step required. */
(function(){'use strict';
const model=window.PAX_MODEL,medications=window.PAX_MEDICATIONS;
const $=id=>document.getElementById(id);let canvas=$('bag-canvas');
const params=new URLSearchParams(location.search);
const localStandard=params.get('local-standard')==='1'&&window.parent===window&&['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const storageKey=localStandard?'notsan:pax-xl:local-standard:v1':'notsan:pax-xl:placements:v1';
const accountTemplates = params.get('templates') === 'account' && window.parent !== window;
let templateEditable = !accountTemplates;
function storageWarning(message){const hint=$('bag-storage-warning');if(hint){hint.textContent=message;hint.hidden=!message;}}
function copyMedication(record){
  const {x,y}=record.position||{};
  const isPublic=record.publicCatalog===true&&window.PAX_ASSETS?.publicFiles().includes(record.assetId);
  const fields=isPublic?window.PAX_CATALOG.fromImages([record.assetId])[0]:record;
  return {...fields,...(isPublic?{publicCatalog:true}:{}),position:Number.isFinite(x)&&Math.abs(x)<=14&&Number.isFinite(y)&&Math.abs(y)<=9?{x,y}:undefined,ampoule:fields.ampoule?{...fields.ampoule}:undefined};
}
function restorePlacements(){
  if(accountTemplates)return;
  try{
    const raw=window.localStorage.getItem(storageKey);
    if(!raw)return;
    const saved=JSON.parse(raw);
    if(!saved||typeof saved!=='object'||Array.isArray(saved))throw Error('Invalid placements');
    for(const [id,record] of Object.entries(saved)){
      if(Object.hasOwn(model.slotMap,id)&&typeof record?.name==='string'&&record.name.trim())medications[id]=copyMedication(record);
    }
  }catch{storageWarning('Die lokale Bestückung konnte nicht geladen werden.');}
}
function persistPlacements(){
  if(accountTemplates)return;
  try{
    window.localStorage.setItem(storageKey,JSON.stringify(medications));
    storageWarning('');
  }catch{storageWarning('Bestückung konnte nicht gespeichert werden. Änderungen gehen beim Neuladen verloren.');}
}
function updatePlacements(changed=true){
  persistPlacements();rebuild();updateOptions();showCard();
  if(changed&&accountTemplates)window.parent.postMessage({type:'notsan-pax-xl-placement-changed'},location.origin);
}
function loadTemplate(saved){
  if(!accountTemplates||!saved||typeof saved!=='object'||Array.isArray(saved))return false;
  for(const id of Object.keys(medications))delete medications[id];
  for(const [id,record] of Object.entries(saved)){
    if(Object.hasOwn(model.slotMap,id)&&typeof record?.name==='string'&&record.name.trim())medications[id]=copyMedication(record);
  }
  updatePlacements(false);
  return true;
}
restorePlacements();
const ui={next:$('next'),back:$('back'),title:$('stage-title'),progress:$('progress-label'),hint:$('scene-hint'),slotPanel:$('slot-panel'),select:$('slot-select'),details:$('detail-card'),close:$('clear-selection'),nav:[...document.querySelectorAll('[data-stage]')]};
const labels=['Außenansicht','Oberes Ampullenfach','Klarsichtfach','Mittelwand','Unteres Ampullenfach'];
const actions=['Tasche öffnen','Klarsichtfach ansehen','Mittelwand umklappen','Boden freilegen','Tasche schließen'];
const sections=[null,'lid','pocket','middle','base'];const sectionName={lid:'Deckel',base:'Boden',middle:'Mittelwand',pocket:'Klarsichtfach'};
let edit=false,pan=[0,0],zoom=1,stage=0,state={...model.targets[0]},moving=false,chosen=null,drag=null,items=[],frameData=null,gl=null,ctx=null,program=null,u={},a={};
const photoLayer=$('bag-photos'),labelLayer=$('bag-slot-labels'),photos=new Map(),slotLabels=new Map();
const touchDisplay=matchMedia('(any-pointer: coarse)').matches;
let queuedFrame=null,needsRebuild=false,layersOnly=true;
function flushDraw(){
  const rebuildNow=needsRebuild,onlyLayers=layersOnly;
  needsRebuild=false;layersOnly=true;
  if(rebuildNow||detailedGeometry!==showMeshDetail())rebuild();
  else if(onlyLayers)syncLayers();
  else render();
}
function scheduleDraw(rebuildNeeded=false,onlyLayers=false){
  needsRebuild||=rebuildNeeded;layersOnly&&=onlyLayers;
  if(queuedFrame!==null)return;
  queuedFrame=requestAnimationFrame(()=>{queuedFrame=null;flushDraw();});
}
function flushInteraction(){
  if(queuedFrame===null)return;
  cancelAnimationFrame(queuedFrame);queuedFrame=null;flushDraw();
}
window.PAX_ASSETS?.ready.then(()=>scheduleDraw());
function visibleSection(section){
  return !moving&&(section===sections[stage]||(stage===2&&section==='lid'));
}
function syncLayers(){
  if(!photoLayer||!labelLayer||!frameData)return;
  const slots=!moving&&(stage===2?[...model.groups.lid,...model.groups.pocket]:(model.groups[sections[stage]]||[]));
  if(!slots){photoLayer.hidden=true;labelLayer.hidden=true;return;}
  photoLayer.hidden=false;
  labelLayer.hidden=zoom<1.8;
  const seen=new Set(),shown=new Set();
  const showAllTags=zoom>=1.65||slots.filter(slot=>medications[slot.id]).length<=4;
  for(const slot of slots){
    const projection=screenSlot(slot);
    if(!projection)continue;
    const [x,y]=projection.center;
    const record=medications[slot.id],url=window.PAX_ASSETS?.url(record);
    if(url){
      seen.add(slot.id);
      let photo=photos.get(slot.id);
      if(!photo||photo.url!==url){
        photo?.wrap.remove();
        const node=window.PAX_ASSETS.photo(record,'pax-scene-photo',url);
        const wrap=make('div',slot.section==='pocket'?'pax-scene-item pax-pocket-item':'pax-scene-item'),band=make('i','pax-photo-band'),tag=make('span','pax-item-tag');
        wrap.dataset.slot=slot.id;
        wrap.hidden=true;
        wrap.append(node,band,tag);
        photoLayer.append(wrap);
        photo={url,node,wrap,band,tag,loaded:false};
        photos.set(slot.id,photo);
        node.addEventListener('load',()=>{if(photos.get(slot.id)!==photo)return;photo.loaded=true;photo.upright=window.PAX_ASSETS.uprightRotation(node,url);wrap.hidden=false;scheduleDraw(true);});
      }
      const [a,b,c,d]=projection.poly;
      const width=Math.max(10,Math.min(Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(c[0]-d[0],c[1]-d[1])));
      const height=Math.max(22,Math.min(Math.hypot(c[0]-b[0],c[1]-b[1]),Math.hypot(d[0]-a[0],d[1]-a[1])));
      Object.assign(photo.wrap.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const upright=record.kind!=='accessory'&&!/(?:zaepfchen|rectiole|tabletten|retard|spray|nitrolingual)/i.test(record.assetId||record.name);
      const turn=upright&&photo.node.naturalWidth>photo.node.naturalHeight;
      const spray=/nitrolingual|nitro[\s-]*spray/i.test(record.assetId||record.name);
      const photoWidth=spray?Math.max(width*(slot.section==='pocket'?.95:1.4),30*zoom):width*(slot.section==='pocket'?.77:.98);
      const photoHeight=spray?Math.max(height*.88,68*zoom):height*(slot.section==='pocket'?.78:1.04);
      Object.assign(photo.node.style,{width:(turn?photoHeight:photoWidth)+'px',height:(turn?photoWidth:photoHeight)+'px',
        transform:'translate(-50%,-50%) rotate('+(upright?(photo.upright??(turn?-Math.PI/2:0)):(slot.section==='pocket'?0:angle))+'rad)'});
      photo.band.hidden=slot.section==='pocket';
      photo.band.style.width=Math.max(9,width*.94)+'px';
      photo.band.style.height=Math.max(4,Math.min(16,height*.18))+'px';
      photo.band.style.transform='translate(-50%,-50%) rotate('+angle+'rad)';
      const title=[record.name,record.strength].filter(Boolean).join(' · ');
      if(photo.tag.textContent!==title)photo.tag.textContent=title;
      photo.tag.hidden=!showAllTags&&chosen!==slot.id;
    }
    if(!url&&zoom>=1.8 && (zoom>=2.6||record||slot.index===1)){
      shown.add(slot.id);
      let label=slotLabels.get(slot.id);
      if(!label){label=make('span','pax-slot-label');labelLayer.append(label);slotLabels.set(slot.id,label);}
      const title=record?[record.name,record.strength].filter(Boolean).join(' · '):slot.section==='pocket'?'Fach '+slot.index:slot.row+' / '+slot.index;
      if(label.textContent!==title)label.textContent=title;
      Object.assign(label.style,{left:x+'px',top:Math.max(...projection.poly.map(p=>p[1]))+'px'});
    }
  }
  for(const [id,photo] of photos)if(!seen.has(id)){photo.wrap.remove();photos.delete(id);}
  for(const [id,label] of slotLabels)if(!shown.has(id)){label.remove();slotLabels.delete(id);}
}
function initGL(){gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL unavailable');
const compile=(type,source)=>{let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
const vs=`attribute vec3 aPos;attribute vec3 aNorm;attribute vec4 aColor;attribute float aType;uniform mat4 model;uniform vec3 axisX;uniform vec3 axisY;uniform vec3 axisZ;uniform vec2 center;uniform vec2 scale;varying vec4 vColor;varying vec3 vNorm;varying vec3 vLocal;varying float vType;void main(){vec3 p=(model*vec4(aPos,1.)).xyz;float dep=dot(p,axisZ);float perspective=1.+dep/100.;gl_Position=vec4((dot(p,axisX)-center.x*perspective)*scale.x,(dot(p,axisY)-center.y*perspective)*scale.y,dep/100.,perspective);vNorm=normalize(mat3(model)*aNorm);vColor=aColor;vLocal=aPos;vType=aType;}`;
const fs=`precision mediump float;varying vec4 vColor;varying vec3 vNorm;varying vec3 vLocal;varying float vType;void main(){vec3 n=normalize(vNorm);float light=.69+.31*abs(dot(n,normalize(vec3(-.44,.50,.84))));float grain=fract(sin(dot(mod(floor(vLocal*52.),173.),vec3(12.9898,78.233,34.43)))*4375.8545)-.5;float fabric=step(.5,vType)*(1.-step(1.5,vType));float sheen=step(1.5,vType)*.082*pow(abs(dot(n,normalize(vec3(.35,.25,1.)))),12.);vec3 c=vColor.rgb*light+vec3(grain*.033*fabric+sheen);gl_FragColor=vec4(clamp(c,0.,1.),vColor.a);}`;
program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));for(const key of ['model','axisX','axisY','axisZ','center','scale'])u[key]=gl.getUniformLocation(program,key);for(const key of ['aPos','aNorm','aColor','aType'])a[key]=gl.getAttribLocation(program,key);}
try{initGL()}catch(err){console.warn('PAX XL: falling back to Canvas 2D depth-sorted projection.',err.message);gl=null;const fresh=canvas.cloneNode(true);canvas.replaceWith(fresh);canvas=fresh;ctx=canvas.getContext('2d');}
let detailedGeometry=false;
function showMeshDetail(){return !touchDisplay&&zoom>=1.8;}
function rebuild(){detailedGeometry=showMeshDetail();if(gl)for(const p of items)for(const kind of ['opaque','trans'])if(p[kind+'Buffer'])gl.deleteBuffer(p[kind+'Buffer']);const modeled=Object.fromEntries(Object.entries(medications).filter(([id])=>visibleSection(model.slotMap[id]?.section)).map(([id,record])=>{const sprite=photos.get(id);return [id,sprite?.loaded&&sprite.url===window.PAX_ASSETS?.url(record)?{...record,photoReady:true}:record];}));items=model.geometry(modeled,chosen,detailedGeometry);if(gl)for(const p of items)for(const kind of ['opaque','trans']){const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p[kind]),gl.STATIC_DRAW);p[kind+'Buffer']=buf;}render();}
function render(){const b=canvas.getBoundingClientRect(),w=b.width,h=b.height;if(!w||!h||!items.length)return;if(!gl&&!ctx){$('renderer-error').hidden=false;return;}
const dpr=Math.min((window.devicePixelRatio||1)*(!touchDisplay&&zoom>=1.8?1.25:1),touchDisplay?(gl?1.5:1):3,(touchDisplay?2048:4096)/Math.max(w,h)),W=Math.round(w*dpr),H=Math.round(h*dpr);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
const cam=model.camera(state),matrices=Object.fromEntries(items.map(p=>[p.name,model.matrix(p.name,state)]));const dot=model.dot;const project=p=>{let z=dot(p,cam.z),q=1+z/100;return [dot(p,cam.x)/q,dot(p,cam.y)/q,z/q];};
let xx=[],yy=[];for(const p of items)for(let i=0;i<8;i++){let q=project(model.transform(p.min.map((v,k)=>(i&(1<<k))?p.max[k]:v),matrices[p.name]));xx.push(q[0]);yy.push(q[1]);}const l=Math.min(...xx),r=Math.max(...xx),t=Math.max(...yy),bot=Math.min(...yy);const f=Math.min((w-34)/(r-l),(h-48)/(t-bot))*zoom,center=[(l+r)/2-pan[0]/f,(t+bot)/2+pan[1]/f];const screen=p=>[w/2+(p[0]-center[0])*f,(h-18)/2-(p[1]-center[1])*f,p[2]];frameData={cam,matrices,project,screen,w,h};
if(gl){gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(program);gl.uniform3fv(u.axisX,cam.x);gl.uniform3fv(u.axisY,cam.y);gl.uniform3fv(u.axisZ,cam.z);gl.uniform2fv(u.center,[center[0],center[1]-9/f]);gl.uniform2f(u.scale,2*f/w,2*f/h);
for(const kind of ['opaque','trans']){if(kind==='trans'){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.disable(gl.BLEND);gl.depthMask(true)}for(const p of items){if(!p[kind].length)continue;gl.uniformMatrix4fv(u.model,false,matrices[p.name]);gl.bindBuffer(gl.ARRAY_BUFFER,p[kind+'Buffer']);for(const [key,n,off] of [['aPos',3,0],['aNorm',3,12],['aColor',4,24],['aType',1,40]]){gl.enableVertexAttribArray(a[key]);gl.vertexAttribPointer(a[key],n,gl.FLOAT,false,44,off);}gl.drawArrays(gl.TRIANGLES,0,p[kind].length/11);}}gl.depthMask(true);gl.disable(gl.BLEND);
}else{ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);let faces=[];for(const p of items)for(const face of p.faces){let pp=face.p.map(q=>screen(project(model.transform(q,matrices[p.name]))));const normal=model.transform(face.n,matrices[p.name],true);faces.push({pp,dep:pp.reduce((s,p)=>s+p[2],0)/pp.length,c:face.c,n:normal});}faces.sort((x,y)=>y.dep-x.dep);for(const face of faces){ctx.beginPath();face.pp.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();let sh=.69+.31*Math.abs(dot(face.n,[-.43,.49,.82]));ctx.fillStyle=`rgba(${face.c.slice(0,3).map(v=>Math.round(v*255*sh)).join(',')},${face.c[3]})`;ctx.fill();}}syncLayers();}
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function description(slot){return slot.section==='pocket'?`Fach ${slot.index}`:`Reihe ${slot.row} · Platz ${slot.index}`;}
function showCard(){ui.details.replaceChildren();ui.close.hidden=!chosen;if(!chosen){const e=make('div','empty-state'),sym=make('div','empty-symbol');sym.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)sym.append(make('i'));e.append(sym,make('h3','', 'Noch keine Auswahl'),make('p','',stage?'Tippe auf eine Schlaufe oder wähle einen Steckplatz aus.':'Öffne die Tasche, um die freien Steckplätze zu sehen.'));ui.details.append(e);return;}
const s=model.slotMap[chosen],m=medications[chosen];ui.details.append(make('p','slot-tag',`${sectionName[s.section]} · ${description(s)}`));if(!m){ui.details.append(make('h3','detail-card-heading','Freier Steckplatz'));const v=make('div','vacant-icon');v.setAttribute('aria-hidden','true');if(s.section==='pocket'){const k=make('span');k.style.background='linear-gradient(125deg,#d9e3e1,#b7c1bd)';k.style.border='2px solid #969a96';k.style.width='140px';v.append(k);k.className='pocket-icon';}else v.append(make('span'));ui.details.append(v,make('p','slot-message','Hier ist noch kein Medikament hinterlegt.'),make('p','slot-tag',`ID: ${s.id}`));return;}
ui.details.append(make('h3','detail-card-heading',m.name),make('p','slot-message',m.strength||'Steckplatz belegt'));const photo=window.PAX_ASSETS?.photo(m,'pax-original-photo');if(photo){photo.addEventListener('error',()=>photo.replaceWith(make('p','slot-message','Originalbild nicht verfügbar.')));ui.details.append(photo);}else ui.details.append(make('p','slot-message','Schematische Darstellung · kein Originalbild'));if(m.carrier)ui.details.append(make('p','slot-message','Trägerlösung: '+m.carrier));}
function updateOptions(){ui.slotPanel.hidden=stage===0;ui.select.replaceChildren();const blank=make('option','','Keine Auswahl');blank.value='';ui.select.append(blank);for(const s of model.groups[sections[stage]]||[]){const e=make('option','',description(s)+(medications[s.id]?` · ${medications[s.id].name}`:''));e.value=s.id;ui.select.append(e);}ui.select.value=chosen||'';}
function select(id){if(id!==null&&(!model.slotMap[id]||model.slotMap[id].section!==sections[stage]))return false;chosen=id;updateOptions();showCard();rebuild();window.dispatchEvent(new CustomEvent('pax:slot-selected',{detail:{slot:id?{...model.slotMap[id]}:null,medication:medications[id]||null}}));return true;}
function updateUI(){ui.title.textContent=labels[stage];ui.progress.textContent=stage===0?'Tasche geschlossen':`Ebene ${stage} von 4`;ui.next.textContent=actions[stage]+' →';ui.back.disabled=moving||stage===0;ui.next.disabled=moving;ui.select.disabled=moving;ui.hint.textContent=stage===0?'Tippen zum Öffnen':'Steckplatz antippen';ui.nav.forEach((b,i)=>{b.disabled=moving;if(i===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.classList.toggle('is-past',i<stage);});}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function transition(s,duration){return new Promise(resolve=>{const from={...state},to={...model.targets[s]};to.yaw+=Math.round((from.yaw-to.yaw)/(2*Math.PI))*Math.PI*2;const start=performance.now();function frame(now){const u=reduced?1:Math.min(1,(now-start)/duration),ease=u*u*(3-2*u);for(const k of Object.keys(to))state[k]=from[k]+(to[k]-from[k])*ease;render();if(u<1)requestAnimationFrame(frame);else{stage=s;updateUI();resolve();}}requestAnimationFrame(frame);});}
async function go(target){target=Math.max(0,Math.min(4,Number(target)));if(!Number.isInteger(target)||moving||target===stage)return;moving=true;pan=[0,0];zoom=1;chosen=null;rebuild();updateUI();showCard();try{while(stage!==target){const s=stage+(target>stage?1:-1);await transition(s,Math.abs(stage-target)>1?410:690);}}finally{moving=false;updateUI();updateOptions();showCard();rebuild();window.dispatchEvent(new CustomEvent('pax:stage-changed'));}}
function screenSlot(s, fixed=false){const pos=fixed?null:(drag?.slot===s.id&&drag.preview)||medications[s.id]?.position;if(pos)s={...s,...pos};const {cam,project,screen,matrices}=frameData,m=matrices[s.part];const normal=model.transform([0,0,s.sign],m,true);if(model.dot(normal,cam.z)>-.04)return null;const p=(x,y)=>screen(project(model.transform([x,y,s.z],m)));const w=s.hitWidth/2,h=s.hitLength/2;return {s,center:p(s.x,s.y),poly:[p(s.x-w,s.y-h),p(s.x+w,s.y-h),p(s.x+w,s.y+h),p(s.x-w,s.y+h)]};}
function inside(x,y,poly){let ok=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])ok=!ok;}return ok;}
function hit(x,y,placing=false){if(!stage||!frameData)return null;let hits=[];for(const s of model.groups[sections[stage]]||[]){if(placing&&medications[s.id])continue;let q=screenSlot(s,placing);if(!q)continue;let d=Math.hypot(x-q.center[0],y-q.center[1]);if(s.section==='pocket'&&medications[s.id]){
  const picture=photos.get(s.id)?.wrap;
  const w=parseFloat(picture?.style.width)||32,h=parseFloat(picture?.style.height)||38;
  if(Math.abs(x-q.center[0])<=Math.max(14,w*.34)&&Math.abs(y-q.center[1])<=Math.max(18,h*.4))hits.push({id:s.id,d,item:true});
}else if(inside(x,y,q.poly)||d<7)hits.push({id:s.id,d});}hits.sort((a,b)=>Number(!!b.item)-Number(!!a.item)||a.d-b.d);return hits[0]?.id||null;}
ui.next.addEventListener('click',()=>go(stage===4?0:stage+1));ui.back.addEventListener('click',()=>go(stage-1));ui.nav.forEach((b,i)=>b.addEventListener('click',()=>go(i)));ui.select.addEventListener('change',()=>select(ui.select.value||null));ui.close.addEventListener('click',()=>select(null));
const touches=new Map();
let pinch=null;
let viewGesture='pan';
function setGesture(next){
  viewGesture=next;
  $('bag-gesture-pan')?.setAttribute('aria-pressed',String(next==='pan'));
  $('bag-gesture-tilt')?.setAttribute('aria-pressed',String(next==='tilt'));
  const help=$('bag-gesture-help');
  if(help)help.textContent=next==='tilt'?'Mit einem Finger kippen, mit zwei Fingern zoomen oder verschieben.':'Mit einem Finger verschieben, mit zwei Fingern zoomen.';
}
$('bag-gesture-pan')?.addEventListener('click',()=>setGesture('pan'));
$('bag-gesture-tilt')?.addEventListener('click',()=>setGesture('tilt'));
function pinchMetrics(){
  const [a,b]=touches.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
}
function startDrag(e){
  if(!moving&&e.pointerType==='touch'){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size>=2){
      canvas.setPointerCapture(e.pointerId);
      drag=null;
      window.dispatchEvent(new CustomEvent('pax:move-cancel'));
      pinch=pinchMetrics();
      return;
    }
  }
  if(moving||drag||e.button>0)return;
  const pictureSlot=e.target?.closest?.('.pax-pocket-item')?.dataset.slot;
  const slot=pictureSlot||window.PaxXL.getDropTarget(e.clientX,e.clientY);
  const record=edit&&slot&&!e.shiftKey&&viewGesture!=='tilt'?medications[slot]:null;
  const center=record&&model.slotMap[slot]?.section==='pocket'?screenSlot(model.slotMap[slot])?.center:null;
  const rect=canvas.getBoundingClientRect();
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,slot,used:false,pan:[...pan],yaw:state.yaw,pitch:state.pitch,record,action:record?'item':viewGesture,
    offset:center?[center[0]+rect.left-e.clientX,center[1]+rect.top-e.clientY]:[0,0]};
  canvas.setPointerCapture(e.pointerId);
}
canvas.addEventListener('pointerdown',startDrag);
photoLayer?.addEventListener('pointerdown',startDrag);
canvas.addEventListener('pointermove',e=>{
  if(touches.has(e.pointerId)){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&touches.size>=2){
      const next=pinchMetrics(),box=canvas.getBoundingClientRect();
      changeZoom(next.d/Math.max(1,pinch.d),pinch.x-box.left-box.width/2,pinch.y-box.top-(box.height-18)/2,next.x-pinch.x,next.y-pinch.y);
      pinch=next;
      return;
    }
  }
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>5)drag.used=true;
  if(!drag.used)return;
  if(drag.action==='item'){
    const x=e.clientX+drag.offset[0],y=e.clientY+drag.offset[1];
    if(drag.slot?.startsWith('pocket-')){
      const position=window.PaxXL.getSlotPosition(drag.slot,x,y);
      if(position){drag.preview=position;scheduleDraw(false,true);}
    }else window.dispatchEvent(new CustomEvent('pax:move-preview',{detail:{x,y,from:drag.slot,record:drag.record}}));
  }
  else if(drag.action==='tilt'){
    const target=model.targets[stage];
    state.yaw=target.yaw+Math.max(-1.1,Math.min(1.1,drag.yaw-target.yaw+dx*.009));
    state.pitch=Math.max(.2,Math.min(1.55,drag.pitch+dy*.008));
    scheduleDraw();
  }else setPan(drag.pan[0]+dx,drag.pan[1]+dy);
});
function resetView(){zoom=1;state.yaw=model.targets[stage].yaw;state.pitch=model.targets[stage].pitch;setPan(0,0);}
function setPan(x,y){const maxX=Math.max(160,(frameData?.w||0)*Math.max(.45,(zoom-1)/2+.35)),maxY=Math.max(130,(frameData?.h||0)*Math.max(.45,(zoom-1)/2+.35));pan=[Math.max(-maxX,Math.min(maxX,x)),Math.max(-maxY,Math.min(maxY,y))];scheduleDraw();}
function changeZoom(factor,x=0,y=0,dx=0,dy=0){
  if(moving||!Number.isFinite(factor))return;
  const previous=zoom;
  zoom=Math.min(4,Math.max(.7,zoom*factor));
  const ratio=zoom/previous;
  setPan(x+(pan[0]-x)*ratio+dx,y+(pan[1]-y)*ratio+dy);
}
for(const name of ['touchstart','touchmove','gesturestart','gesturechange'])canvas.addEventListener(name,e=>{if(e.cancelable)e.preventDefault();},{passive:false});
$('bag-zoom-in')?.addEventListener('click',()=>changeZoom(1.25));
$('bag-zoom-out')?.addEventListener('click',()=>changeZoom(.8));
for(const [id,x,y] of [['left',-1,0],['right',1,0],['up',0,-1],['down',0,1]]){
  $('bag-pan-'+id)?.addEventListener('click',()=>setPan(pan[0]+x*Math.max(44,(frameData?.w||0)*.13),pan[1]+y*Math.max(44,(frameData?.h||0)*.13)));
}
$('bag-pan-reset')?.addEventListener('click',resetView);
canvas.addEventListener('wheel',e=>{
  if(moving||!e.deltaY||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*120:e.deltaY;
  changeZoom(Math.exp(-Math.max(-200,Math.min(200,delta))*.003));
},{passive:false});
canvas.addEventListener('keydown',e=>{
  if(moving||!['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='+'||e.key==='=')changeZoom(1.15);
  else if(e.key==='-')changeZoom(1/1.15);
  else if(e.key==='0')resetView();
  else setPan(pan[0]+(e.key==='ArrowRight'?20:e.key==='ArrowLeft'?-20:0),pan[1]+(e.key==='ArrowDown'?20:e.key==='ArrowUp'?-20:0));
});
function releaseTouch(e,resume=false){
  if(!touches.delete(e.pointerId)||!pinch)return;
  if(touches.size>=2){pinch=pinchMetrics();return;}
  pinch=null;
  if(resume&&touches.size===1){
    const [[id,point]]=touches;
    drag={...point,id,used:true,pan:[...pan],action:'pan',offset:[0,0]};
  }
}
canvas.addEventListener('pointerup',e=>{flushInteraction();releaseTouch(e,true);if(!drag||drag.id!==e.pointerId)return;const initial=drag;drag=null;if(moving)return;const id=window.PaxXL.getDropTarget(e.clientX,e.clientY);if(initial.used){if(initial.action==='item'){syncLayers();window.dispatchEvent(new CustomEvent('pax:move-finish',{detail:{from:initial.slot,to:id,x:e.clientX+initial.offset[0],y:e.clientY+initial.offset[1]}}));}return;}if(initial.slot||id)select(initial.slot||id);else if(stage<4){pan=[0,0];go(stage+1);}});
function cancelDrag(e){releaseTouch(e);if(drag?.id!==e.pointerId)return;drag=null;syncLayers();window.dispatchEvent(new CustomEvent('pax:move-cancel'));}
canvas.addEventListener('pointercancel',cancelDrag);canvas.addEventListener('lostpointercapture',cancelDrag);if(window.ResizeObserver)new ResizeObserver(()=>scheduleDraw()).observe(canvas);else window.addEventListener('resize',()=>scheduleDraw());
// Public API for later integration. No example drugs or invented clinical content.
window.PaxXL={getDropTarget:(clientX,clientY,placing=false)=>{if(moving)return null;const b=canvas.getBoundingClientRect();return hit(clientX-b.left,clientY-b.top,placing);},setMode:value=>{edit=templateEditable&&value==='edit';drag=null;pan=[0,0];render();},getSlotPosition:(id,clientX,clientY)=>{
  const s=model.slotMap[id];if(moving||!s||s.section!==sections[stage]||!frameData)return null;
  const b=canvas.getBoundingClientRect(),{matrices,project,screen}=frameData,m=matrices[s.part],target=[clientX-b.left,clientY-b.top];
  if(target[0]<0||target[1]<0||target[0]>b.width||target[1]>b.height)return null;
  const p=(x,y)=>screen(project(model.transform([x,y,s.z],m)));
  let x=s.x,y=s.y;
  for(let i=0;i<5;i++){const a=p(x,y),u=p(x+.1,y),v=p(x,y+.1),dx=target[0]-a[0],dy=target[1]-a[1],ux=(u[0]-a[0])*10,uy=(u[1]-a[1])*10,vx=(v[0]-a[0])*10,vy=(v[1]-a[1])*10,d=ux*vy-uy*vx;if(Math.abs(d)<.15)return null;x+=(vy*dx-vx*dy)/d;y+=(ux*dy-uy*dx)/d;}
  return s.section==='pocket'?model.pocketPosition(x,y):Math.abs(x)<=14&&Math.abs(y)<=9?{x,y}:null;
},getSlots:()=>model.slots.map(s=>({...s})),getStage:()=>stage,getSelected:()=>chosen,getMedication:id=>medications[id]||null,openStage:go,selectSlot:async id=>{if(!model.slotMap[id])throw Error('Unknown slot: '+id);await go(sections.indexOf(model.slotMap[id].section));return select(id);},
setMedication:(id,record)=>{if(!edit)return false;if(!Object.hasOwn(model.slotMap,id))throw Error('Unknown slot: '+id);if(!record||typeof record.name!=='string'||!record.name.trim())throw Error('A medication name is required');medications[id]=copyMedication(record);updatePlacements();},
moveMedication:(from,to,position)=>{if(!edit||!medications[from]||!Object.hasOwn(model.slotMap,to)||(from!==to&&medications[to]))return false;const record=copyMedication({...medications[from],position});if(from!==to)delete medications[from];medications[to]=record;updatePlacements();return true;},
removeMedication:id=>{if(!edit)return false;if(!Object.hasOwn(model.slotMap,id))throw Error('Unknown slot: '+id);delete medications[id];updatePlacements();},getRenderer:()=>gl?'webgl':ctx?'canvas2d':'unavailable'};
if(accountTemplates){
  window.PaxXL.setTemplateWritable=allowed=>{templateEditable=allowed===true;if(!templateEditable)window.PaxXL.setMode('learn');};
  const hint=$('bag-save-hint');
  if(hint)hint.textContent='Speichere eingelegte Ampullen oben als eigene Kontovorlage. Die Standardvorlage bleibt unverändert.';
  window.PaxXL.loadTemplate=loadTemplate;
  window.PaxXL.getTemplate=()=>Object.fromEntries(Object.entries(medications).map(([id,record])=>[id,copyMedication(record)]));
}
if(localStandard){
  $('bag-template-title').textContent='RTW- DRK Saalfeld · Lokaler Entwurf';
  $('bag-save-hint').textContent='Der Entwurf wird in diesem Browser gespeichert. Übernimm ihn als lokalen Standard, damit er auf localhost als Standard erscheint. Supabase bleibt unverändert.';
  $('local-standard-actions').hidden=false;
  $('apply-local-standard').addEventListener('click',()=>{
    try{
      window.localStorage.setItem('notsan:pax-xl:local-standard-active:v1',JSON.stringify(medications));
      storageWarning('Lokale Standardvorlage übernommen. Supabase bleibt unverändert.');
    }catch{storageWarning('Die lokale Standardvorlage konnte nicht übernommen werden.');}
  });
  const projectSave=$('save-local-project-standard');
  projectSave?.addEventListener('click',async ()=>{
    if(Object.keys(medications).length && !window.confirm('Nur die eingelegten Ampullen werden in die Projektdatei übernommen. Bei einem späteren Push wird diese Bestückung veröffentlicht. Jetzt lokal speichern?'))return;
    projectSave.disabled=true;
    try{
      const response=await fetch('/api/local-medication-standard',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(medications)});
      if(!response.ok)throw Error();
      storageWarning('In Projektdatei gespeichert. Nichts veröffentlicht.');
    }catch{storageWarning('Die Projektdatei konnte nicht gespeichert werden. Der Browserentwurf bleibt erhalten.');}
    finally{projectSave.disabled=false;}
  });
}
rebuild();updateUI();updateOptions();showCard();
})();

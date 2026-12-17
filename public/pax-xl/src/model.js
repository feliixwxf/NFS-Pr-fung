/* PAX XL — geometry, materials and stable slot IDs. Units: centimetres.
   Exterior: medbuy product 200940301; interior: user reference photographs.
   Variable bands and their positions are approximate, not a factory capacity specification. */
(function(global){
'use strict';
const PI=Math.PI,D=PI/180,V=(x,y,z)=>[x,y,z],id=p=>p;
const M={red:[.75,.038,.085,1,1],red2:[.90,.075,.13,1,1],redDark:[.47,.020,.050,1,1],zip:[.29,.020,.046,1,1],gray:[.74,.74,.71,1,2],grayLight:[.86,.86,.83,1,2],binding:[.57,.56,.52,1,1],white:[.91,.90,.85,1,1],elasticRed:[.79,.075,.12,1,1],black:[.075,.078,.075,1,1],blackEdge:[.14,.14,.133,1,1],yellow:[.96,.79,.07,1,2],yellowDark:[.70,.57,.035,1,1],steel:[.57,.59,.56,1,2],glass:[.75,.83,.83,.28,3],glassEdge:[.82,.88,.86,.64,3],reflection:[1,1,1,.20,3],window:[.65,.37,.38,1,4],windowShine:[1,.94,.93,.12,3],label:[.96,.95,.90,1,1]};
const lidPositions=[Array.from({length:16},(_,i)=>.045+i*.060),Array.from({length:15},(_,i)=>.035+i*.0665),Array.from({length:13},(_,i)=>.037+i*.075)];
const basePositions=[Array.from({length:16},(_,i)=>.037+i*.062),Array.from({length:15},(_,i)=>.036+i*.0665),[.047,.128,.21,.293,.375,.457,.539,.623,.735,.852,.952]];
const slots=[];const groups={lid:[],base:[],middle:[],pocket:[]};
function pocketPosition(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>13.65||y< -8.9||y>8.75)return null;
  return {x:Math.max(-12.9,Math.min(12.9,x)),y:Math.max(-8.1,Math.min(7.95,y))};
}
function makeSlots(name,positions,rows){positions.forEach((pos,r)=>{const a=pos.map(p=>-14.45+p*26.9);a.forEach((x,i)=>{const sep=i<a.length-1?a[i+1]-x:x-a[i-1];const width=Math.min(sep*.68,r===0?1.12:r===1?1.28:1.73);const s={id:`${name}-${r+1}-${String(i+1).padStart(2,'0')}`,section:name,part:name,row:r+1,index:i+1,x,y:rows[r],z:.89,sign:1,width,bandDepth:.99+r*.16,hitWidth:sep*.90,hitLength:r===0?4.7:5.7};slots.push(s);groups[name].push(s);});});}
makeSlots('lid',lidPositions,[6.75,0,-6.75]);makeSlots('base',basePositions,[-6.75,0,6.75]);
for(let r=0;r<2;r++)for(let i=0;i<8;i++){const s={id:`middle-${r+1}-${String(i+1).padStart(2,'0')}`,section:'middle',part:'flap',row:r+1,index:i+1,x:-12.25+i*3.5,y:-4.5+r*9,z:-.40,sign:-1,width:3.43,bandDepth:2.45,hitWidth:3.4,hitLength:7.6};slots.push(s);groups.middle.push(s);}
for(let i=0;i<4;i++){const s={id:`pocket-${i+1}`,section:'pocket',part:'flap',index:i+1,x:i===3?0:-9.1+i*9.1,y:i===3?6.75:-2.2,z:.90,sign:1,width:i===3?25:8.7,hitWidth:i===3?25.5:8.85,hitLength:i===3?3.5:12.9};slots.push(s);groups.pocket.push(s);}
const slotMap=Object.fromEntries(slots.map(s=>[s.id,s]));
function geometry(data={},selected=null,detail=false){
let mesh;const parts=[];
function add(poly,c,t=id){const p=poly.map(t);if(p.length<3)return;const a=p[1].map((v,i)=>v-p[0][i]),b=p[2].map((v,i)=>v-p[0][i]);let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const l=Math.hypot(...n);if(l<1e-8)return;n=n.map(v=>v/l);const arr=c[3]<1?mesh.trans:mesh.opaque;for(let i=1;i<p.length-1;i++)for(const q of [p[0],p[i],p[i+1]])arr.push(...q,...n,...c);mesh.faces.push({p,n,c});p.forEach(q=>q.forEach((v,i)=>{mesh.min[i]=Math.min(mesh.min[i],v);mesh.max[i]=Math.max(mesh.max[i],v)}));}
function part(name,fn){mesh={name,opaque:[],trans:[],faces:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};fn();parts.push(mesh);}
function rr(x,y,w,h,r,z){r=Math.min(r,w/2,h/2);if(r<.01)return [[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]];const p=[];for(const [a,b,start] of [[x+w-r,y+r,-90],[x+w-r,y+h-r,0],[x+r,y+h-r,90],[x+r,y+r,180]])for(let j=0;j<=8;j++){const v=(start+j*11.25)*D;p.push([a+r*Math.cos(v),b+r*Math.sin(v),z]);}return p;}
function wall(a,b,c,t=id){for(let i=0;i<a.length;i++){let j=(i+1)%a.length;add([a[i],a[j],b[j],b[i]],c,t);}}
function surface(x,y,w,h,r,z,c,t=id){add(rr(x,y,w,h,r,z),c,t);}
function box(x,y,w,h,r,z0,z1,c,t=id){let a=rr(x,y,w,h,r,z0),b=rr(x,y,w,h,r,z1);add(a,c,t);wall(a,b,c,t);add(b,c,t);}
function strip(x,y,z,w,h,c,t=id){add([V(x,y,z),V(x+w,y,z),V(x+w,y+h,z),V(x,y+h,z)],c,t);}
function shell(h){const a=rr(-16.25,-11.25,32.5,22.5,2.4,.05),b=rr(-16.5,-11.5,33,23,2.65,.55),c=rr(-16.5,-11.5,33,23,2.65,h-.24),d=rr(-16.33,-11.33,32.66,22.66,2.48,h),e=rr(-15.82,-10.82,31.64,21.64,1.97,h),f=rr(-15.55,-10.55,31.1,21.1,1.7,.67);add(a,M.redDark);wall(a,b,M.red);wall(b,c,M.red);wall(c,d,M.red2);wall(d,e,M.binding);wall(e,f,M.gray);add(f,M.grayLight);const g=rr(-16.30,-11.30,32.6,22.6,2.45,h+.035),k=rr(-16.14,-11.14,32.28,22.28,2.29,h+.035);wall(g,k,M.zip);wall(rr(-15.75,-10.75,31.5,21.5,1.92,h-.07),rr(-15.65,-10.65,31.3,21.3,1.82,h-.07),M.grayLight);
for(let i=0;i<g.length;i++){let j=(i+1)%g.length,A=g[i],B=g[j];const len=Math.hypot(A[0]-B[0],A[1]-B[1]),cnt=Math.max(1,Math.floor(len/.32));for(let m=0;m<cnt;m++){const u=(m+.15)/cnt,v=(m+.48)/cnt,P=(C,E,s)=>C.map((n,k)=>n+(E[k]-n)*s);add([P(g[i],g[j],u),P(g[i],g[j],v),P(k[i],k[j],v),P(k[i],k[j],u)].map(p=>[p[0],p[1],p[2]+.015]),M.redDark);}}}
function elastic(cx,y,z,w,h,depth,t=id){const N=detail?18:9;for(let i=0;i<N;i++){const a=i*PI/N,b=(i+1)*PI/N,x1=cx-w*.5*Math.cos(a),x2=cx-w*.5*Math.cos(b),z1=z+Math.sin(a)*h,z2=z+Math.sin(b)*h;for(const [f,g,col] of [[0,.32,M.white],[.32,.62,M.elasticRed],[.62,1,M.white]]){const y1=y+depth*(f-.5),y2=y+depth*(g-.5);add([V(x1,y1,z1),V(x2,y1,z2),V(x2,y2,z2),V(x1,y2,z1)],col,t);add([V(x1,y1,z1-.07),V(x2,y1,z2-.07),V(x2,y2,z2-.07),V(x1,y2,z1-.07)],M.binding,t);}}}
function ribbon(points,width,colors,t=id){for(let i=0;i<points.length-1;i++){let a=points[i],b=points[i+1];for(const [f,g,c] of [[-.5,-.17,colors[0]],[-.17,.17,colors[1]],[.17,.5,colors[0]]])add([V(a[0],a[1]+f*width,a[2]),V(b[0],b[1]+f*width,b[2]),V(b[0],b[1]+g*width,b[2]),V(a[0],a[1]+g*width,a[2])],c,t);}}
function adjuster(x,y,z){box(x-.5,y-.53,1.32,1.06,.22,z,z+.68,M.yellow);box(x-.65,y-.7,.45,1.40,.13,z+.55,z+.80,M.yellow);box(x+.10,y-.24,.45,.48,.09,z+.68,z+.72,M.yellowDark);let p=[];for(let i=0;i<=18;i++){let a=i/18*PI*1.65;p.push(V(x+.65+Math.sin(a)*.95,y+.20+(1-Math.cos(a))*.80,z+.35+Math.sin(a*.7)*.38));}ribbon(p,.73,[M.white,M.elasticRed]);}
function hexColor(val){if(typeof val!=='string'||!/^#[0-9a-f]{6}$/i.test(val))return M.label;return [parseInt(val.slice(1,3),16)/255,parseInt(val.slice(3,5),16)/255,parseInt(val.slice(5,7),16)/255,1,1];}
const ampouleSize={1:[14,50],2:[16,65],3:[18,75],5:[22,90],10:[26,110],20:[32,135]};
function ampSpec(m,s){
  const a=m?.ampoule||{},shape=Object.hasOwn(ampouleSize,m?.volumeMl)?ampouleSize[m.volumeMl]:null;
  const fit=(x,lo,hi,fallback)=>Math.min(hi,Math.max(lo,Number.isFinite(+x)?+x:fallback));
  return {type:['glass','plastic','vial'].includes(a.type)?a.type:'glass',color:a.color==='amber'?'amber':'clear',
    length:fit(shape?shape[1]*.062:a.lengthCm,1.2,Math.min(s.hitLength,8),5.1),
    dia:fit(shape?shape[0]*.05:a.diameterCm,.35,Math.min(s.hitWidth*.9,2.8),Math.min(s.width*.76,1.15)),label:hexColor(a.labelColor)};
}
function revolve(x,y,z,length,rad,profile,c,t=id){const N=20;for(let j=0;j<profile.length-1;j++){let [p1,r1]=profile[j],[p2,r2]=profile[j+1];for(let i=0;i<N;i++){const a=i*2*PI/N,b=(i+1)*2*PI/N;const pt=(p,r,a)=>V(x+Math.cos(a)*r*rad,y+(p-.5)*length,z+Math.sin(a)*r*rad);add([pt(p1,r1,a),pt(p1,r1,b),pt(p2,r2,b),pt(p2,r2,a)],c,t);}}}
function singleAmpoule(s,q,t){const effect=t;if(s.section==='base')t=p=>effect([p[0],s.y*2-p[1],p[2]]);const r=q.dia/2,z=Math.abs(s.z)+r,body=q.color==='amber'?[.54,.27,.09,1,4]:[.75,.89,.87,1,4],glass=q.type==='plastic'?[.86,.91,.89,1,2]:body;
const profile=q.type==='vial'?[[0,0],[.018,.86],[.055,1],[.69,1],[.76,.70],[.87,.70],[.87,0]]:q.type==='plastic'?[[0,0],[.02,.85],[.07,1],[.70,1],[.78,.42],[.91,.42],[.93,.75],[.98,.75],[1,0]]:[[0,0],[.02,.8],[.065,1],[.61,1],[.69,.55],[.77,.27],[.84,.27],[.91,.43],[.97,.29],[1,0]];
revolve(s.x,s.y,z,q.length,r,profile,glass,t);
const label=q.type==='vial'?[[.18,1.018],[.62,1.018]]:[[.18,1.018],[.56,1.018]];revolve(s.x,s.y,z,q.length,r,label,q.label,t);
if(q.type==='vial')revolve(s.x,s.y,z,q.length,r,[[.79,.75],[.80,.87],[.93,.87],[.95,.72],[.95,0]],M.steel,t);
return q;}
function ampoule(slot,m,t=id){
  const s=m.position?{...slot,...m.position}:slot;
  if(m.photoReady&&!m.carrier)return ampSpec(m,s);
  if(!m.carrier)return singleAmpoule(s,ampSpec(m,s),t);
  const gap=.10,split={...s,width:s.width/2,hitWidth:(s.hitWidth-gap)/2};
  const drug=ampSpec(m,split),carrier=ampSpec({ampoule:{type:'plastic',lengthCm:drug.length*.84,diameterCm:drug.dia,labelColor:'#80b9df'}},split);
  singleAmpoule({...s,x:s.x-(carrier.dia+gap)/2},drug,t);
  singleAmpoule({...s,x:s.x+(drug.dia+gap)/2},carrier,t);
  return {dia:drug.dia+carrier.dia+gap,height:Math.max(drug.dia,carrier.dia)};
}
function highlight(s,z,t=id){const w=s.hitWidth,h=s.section==='pocket'?s.hitLength:Math.min(s.hitLength,6.9),x=s.x-w/2,y=s.y-h/2,mat=[.98,.68,.10,1,2],b=.10;strip(x,y,z,w,b,mat,t);strip(x,y+h-b,z,w,b,mat,t);strip(x,y+b,z,b,h-2*b,mat,t);strip(x+w-b,y+b,z,b,h-2*b,mat,t);}
function rowStitches(y){if(detail)for(const edge of [y-1.42,y+1.42])for(let x=-14.2;x<12.2;x+=.29)strip(x,edge,.846,.15,.035,M.gray);}
function row(name,r,y){box(-14.45,y-1.56,26.9,3.12,.07,.78,.83,M.black);rowStitches(y);for(const s of groups[name].filter(s=>s.row===r)){const d=data[s.id],spec=d?ampoule(s,d):null;elastic(s.x,s.y,s.z,spec?Math.max(s.width,spec.dia*1.18):s.width,spec?(spec.height??spec.dia)+.12:.28+(r-1)*.085,s.bandDepth);if(selected===s.id)highlight(s,.94);}adjuster(13.45,y,.89);}
function textLine(segments,x,y,z,scale,c){for(const [u,v,a,b] of segments){let dx=a-u,dy=b-v,l=Math.hypot(dx,dy)||1,nx=-dy/l*.055,ny=dx/l*.055;add([[u+nx,v+ny],[a+nx,b+ny],[a-nx,b-ny],[u-nx,v-ny]].map(q=>V(x+q[0]*scale,y+q[1]*scale,z)),c);}}
part('base',()=>{shell(6.6);for(let i=0;i<3;i++)row('base',i+1,-6.75+i*6.75);
for(const x of [-7,7]){box(x-.36,-10.37,.72,.28,.1,4.7,5.4,M.steel);box(x-.15,-10.39,.30,.32,.08,4.84,5.27,M.black);}
// Black rear panel and two black hook-and-loop mounting strips.
box(-15.92,-10.92,31.84,21.84,2.18,-.09,.025,M.blackEdge);for(const y of [-7.3,4.5])box(-15.45,y,30.9,2.5,.15,-.15,-.075,M.black);
// Carry handle along the upper long edge, like the product photograph.
for(const x of [-7.6,7.6])box(x-.7,-11.85,1.4,1.4,.22,4.9,6.30,M.redDark);let p=[];for(let i=0;i<=28;i++){let a=i/28;p.push(V(-7.6+15.2*a,-11.35-Math.sin(a*PI)*4.45,5.65+Math.sin(a*PI)*1.6));}for(let i=0;i<p.length-1;i++){let a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*.50,ny=dx/l*.50;const points=(q,z)=>[V(q[0]+nx,q[1]+ny,q[2]+z),V(q[0]-nx,q[1]-ny,q[2]+z)];let A=points(a,.12),B=points(b,.12),C=points(a,-.12),E=points(b,-.12),col=i>=8&&i<=19?M.yellow:M.black;add([A[0],B[0],B[1],A[1]],col);add([C[0],C[1],E[1],E[0]],M.black);add([A[0],C[0],E[0],B[0]],M.black);add([A[1],B[1],E[1],C[1]],M.black);}
for(const x of [-.9,.9]){box(x-.23,11.02,.46,.65,.13,6.35,6.68,M.steel);box(x-.28,11.55,.56,1.30,.17,6.20,6.42,M.yellow);}
add([V(-1.65,11.51,5.18),V(1.65,11.51,5.18),V(1.65,11.51,6.12),V(-1.65,11.51,6.12)],M.black);});
part('lid',()=>{box(-16.4,-11.4,32.8,22.8,2.6,-2.16,.13,M.red);shell(1.05);surface(-15.36,-10.36,30.72,20.72,1.5,.72,M.grayLight);for(let i=0;i<3;i++)row('lid',i+1,6.75-i*6.75);
// Exterior: large translucent document window, red piping, yellow reflector and brand label.
box(-15.14,-9.60,30.28,17.05,.48,-2.24,-2.165,M.window);let outer=rr(-15.38,-9.83,30.76,17.51,.65,-2.26),inner=rr(-15.07,-9.52,30.14,16.89,.34,-2.26);wall(outer,inner,M.redDark);surface(-14.62,8.35,29.24,1.85,.16,-2.22,M.yellow);
const p=[[0,1,0,0],[0,0,.7,0],[.7,0,.7,.5],[.7,.5,0,.5]],a=[[0,1,.4,0],[.4,0,.8,1],[.18,.62,.62,.62]],x=[[0,0,.8,1],[.8,0,0,1]];textLine(p,11.1,8.67,-2.25,1.08,M.black);textLine(a,12.05,8.67,-2.25,1.08,M.redDark);textLine(x,13.07,8.67,-2.25,1.08,M.black);
for(const [sx,sy,ex,ey] of [[-13.8,-7.7,-9.2,4.1],[-6.8,-8.7,1.0,6.8],[5.5,-9.0,10.2,4.8]]){add([V(sx,sy,-2.28),V(sx+.58,sy,-2.28),V(ex+.85,ey,-2.28),V(ex,ey,-2.28)],M.windowShine);}
});
function clearPocket(x,y,w,h,z,ht){const r=.49,zh=z+ht,aa=rr(x,y,w,h,r,z),bb=rr(x,y,w,h,r,zh);wall(aa,bb,M.glassEdge);surface(x,y,w,h,r,zh,M.glass);wall(bb,rr(x+.10,y+.10,w-.20,h-.20,.39,zh+.023),M.binding);add([V(x+.4,y+h*.17,zh+.035),V(x+1.25,y+h*.1,zh+.035),V(x+w*.66,y+h*.94,zh+.035),V(x+w*.60,y+h*.95,zh+.035)],M.reflection);}
part('flap',()=>{box(-14.35,-9.6,28.7,19.2,.46,-.28,.30,M.gray);surface(-14.05,-9.30,28.1,18.6,.32,.32,M.grayLight);for(const s of groups.pocket){if(data[s.id])ampoule(s,data[s.id]);if(selected===s.id)highlight(s,1.60);}
clearPocket(-13.65,-8.9,27.3,13.4,.35,1.20);for(const x of [-4.6,4.7])box(x,-8.6,.055,12.75,.01,1.55,1.58,M.binding);clearPocket(-13.65,4.8,27.3,3.95,.34,.58);box(-5.4,3.1,10.8,2.6,.18,1.55,1.77,M.binding);for(const x of [-8.0,5.35])box(x,3.25,2.65,2.65,.13,1.52,1.81,M.grayLight);box(-1.40,5.44,2.8,1.22,.55,1.55,1.68,M.yellow);const under=p=>V(p[0],p[1],-p[2]);surface(-14,-9.25,28,18.5,.31,.31,M.grayLight,under);for(const s of groups.middle){const d=data[s.id],q=d?ampoule(s,d,under):null;elastic(s.x,s.y,.40,q?Math.max(s.width,q.dia*1.18):s.width,q?(q.height??q.dia)+.12:.68,s.bandDepth,under);if(selected===s.id)highlight(s,.43,under);}box(-1.6,-10,3.2,.8,.2,-.15,.22,M.yellow);});
return parts;}
const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const targets=[{lid:0,flap:0,yaw:.26,pitch:1.08},{lid:105,flap:0,yaw:.28,pitch:.43},{lid:137,flap:0,yaw:.08,pitch:1.17},{lid:149,flap:114,yaw:.24,pitch:.52},{lid:178,flap:177,yaw:.12,pitch:1.32}];
function matrix(part,state){if(part==='base')return identity;if(part==='lid'){const a=state.lid*D,c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,s,-c,0,0,-11.05+11.5*c,6.45+11.5*s,1];}const a=(state.flap-2)*D,c=Math.cos(a),s=Math.sin(a),z=4.0+2.78*Math.max(0,Math.min(1,(state.flap-18)/145));return [1,0,0,0,0,c,s,0,0,-s,c,0,0,-9.7+9.6*c,z+9.6*s,1];}
function transform(p,m,vector=false){return [p[0]*m[0]+p[1]*m[4]+p[2]*m[8]+(vector?0:m[12]),p[0]*m[1]+p[1]*m[5]+p[2]*m[9]+(vector?0:m[13]),p[0]*m[2]+p[1]*m[6]+p[2]*m[10]+(vector?0:m[14])];}
function camera(state){const c=Math.cos(state.yaw),s=Math.sin(state.yaw),cp=Math.cos(state.pitch),sp=Math.sin(state.pitch);return{x:[c,s,0],y:[s*sp,-c*sp,cp],z:[s*cp,-c*cp,-sp]};}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
global.PAX_MODEL={M,slots,groups,slotMap,geometry,matrix,transform,camera,dot,targets,pocketPosition};
})(typeof window!=='undefined'?window:globalThis);

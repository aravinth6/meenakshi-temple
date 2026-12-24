// Geometry kit: swept mouldings, figures, materials. Units are feet.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const C=h=>new THREE.Color(h);
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const pick=a=>a[Math.floor(rnd()*a.length)];

/* ---------- surfaces: world-space grain, stains and soot ---------- */
export const NOISE_SRC=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function surface(opt,frag='',figure=false){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:figure?THREE.FrontSide:THREE.DoubleSide,...opt});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vWP;varying vec3 vWN;
${figure?'attribute float aZone;attribute vec3 iSkin;attribute vec3 iCloth;attribute vec3 iTrim;':''}`)
    .replace('#include <color_vertex>',`#include <color_vertex>
${figure?'vColor=color*(aZone<.5?iSkin:aZone<1.5?iCloth:aZone<2.5?iTrim:aZone<3.5?vec3(.86,.82,.72):vec3(.02));':''}`)
    .replace('#include <project_vertex>',`#include <project_vertex>
vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
#endif
vWP=(modelMatrix*wq).xyz;vWN=normalize(mat3(modelMatrix)*wn);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;\n'+NOISE_SRC)
    .replace('#include <color_fragment>',`#include <color_fragment>
float gA=n3(vWP*vec3(.35,.09,.35)),gB=n3(vWP*2.3);
diffuseColor.rgb*=.72+.34*gA+.16*gB;
${frag}`);
  };
  m.customProgramCacheKey=()=>frag+figure;
  return m;
}

/* ---------- triangle soup with swept profiles ---------- */
export class Soup{
  constructor(){this.p=[];this.c=[]}
  tri(a,b,c,k){this.p.push(...a,...b,...c);for(let i=0;i<3;i++)this.c.push(k.r,k.g,k.b)}
  quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
  // profile: [out,y,colour] list. colour paints the segment ending at that point
  sweep(poly,prof,y=0,sy=1,so=1){
    for(let j=1;j<prof.length;j++){
      const A=offset(poly,prof[j-1][0]*so),B=offset(poly,prof[j][0]*so),y0=y+prof[j-1][1]*sy,y1=y+prof[j][1]*sy,k=prof[j][2];
      for(let i=0;i<poly.length;i++){const n=(i+1)%poly.length;
        this.quad([A[i][0],y0,A[i][1]],[A[n][0],y0,A[n][1]],[B[n][0],y1,B[n][1]],[B[i][0],y1,B[i][1]],k)}
    }
  }
  cap(poly,y,k,holes=[]){
    const v=poly.map(p=>new THREE.Vector2(...p)),h=holes.map(q=>q.map(p=>new THREE.Vector2(...p))),all=[...v,...h.flat()];
    for(const f of THREE.ShapeUtils.triangulateShape(v,h))this.tri(...f.map(i=>[all[i].x,y,all[i].y]),k);
  }
  mesh(mat){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
}
export const rect=(x0,z0,x1,z1)=>[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];
export function offset(poly,d){
  const n=poly.length,N=[];let area=0;
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}
  const s=area>0?1:-1;
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;N.push([s*(b[1]-a[1])/l,-s*(b[0]-a[0])/l])}
  return poly.map((p,i)=>{const u=N[(i+n-1)%n],v=N[i],k=1+u[0]*v[0]+u[1]*v[1];return[p[0]+(u[0]+v[0])/k*d,p[1]+(u[1]+v[1])/k*d]});
}
// stepped rectangular footprint: list of projecting bays on long and short sides
export const SIDES=[{t:[1,0],n:[0,1]},{t:[0,-1],n:[1,0]},{t:[-1,0],n:[0,-1]},{t:[0,1],n:[-1,0]}];
export function footprint(hl,hw,bl,bs){
  const P=[];
  SIDES.forEach(({t,n},i)=>{const h=i%2?hw:hl,o=i%2?hl:hw,b=i%2?bs:bl,put=(s,d)=>P.push([t[0]*s+n[0]*(o+d),t[1]*s+n[1]*(o+d)]);
    put(-h,0);for(const[a,c,d]of b){put(a*h,0);put(a*h,d);put(c*h,d);put(c*h,0)}});
  return P;
}
export const bayAt=(b,u)=>{for(const[a,c,d]of b)if(u>=a&&u<=c)return d;return 0};

/* ---------- instanced boxes ---------- */
export class Blocks{
  constructor(geo){this.g=geo;this.a=[]}
  add(x,y,z,sx,sy,sz,k,ry=0){this.a.push([x,y,z,sx,sy,sz,k,ry])}
  mesh(mat){const m=new THREE.InstancedMesh(this.g,mat,Math.max(1,this.a.length)),o=new THREE.Object3D();m.count=this.a.length;
    this.a.forEach(([x,y,z,sx,sy,sz,k,r],i)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=r;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,k)});
    m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();return m}
}
export const white=g=>{const n=g.attributes.position.count;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));return g};
export const unitBox=white(new THREE.BoxGeometry(1,1,1).translate(0,.5,0));
export const barrel=(()=>{const g=new THREE.CylinderGeometry(.5,.5,1,12,1).rotateZ(Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let y=p.getY(i),z=p.getZ(i);if(y<-.12){y=-.12-(-.12-y)*.35;z*=.9}p.setY(i,(y+.29)*1.27)}g.computeVertexNormals();return white(g)})();
export const dome=white(new THREE.LatheGeometry([[.36,0],[.36,.12],[.5,.2],[.53,.36],[.45,.56],[.28,.74],[.12,.82],[.12,.86],[.16,.9],[.05,1],[0,1.02]].map(p=>new THREE.Vector2(...p)),10));
export const kalasha=white(new THREE.LatheGeometry([[0,0],[.3,0],[.34,.05],[.16,.1],[.14,.15],[.36,.24],[.42,.36],[.32,.48],[.13,.54],[.22,.58],[.1,.63],[.13,.7],[.05,.82],[0,1]].map(p=>new THREE.Vector2(...p)),14));
export const pillar=(()=>{const b=(w,h,y,r=0)=>{const g=new THREE.BoxGeometry(w,h,w).translate(0,y+h/2,0);return r?g.rotateY(r):g};
  const parts=[b(1.25,.07,0),b(1,.2,.07),new THREE.CylinderGeometry(.47,.47,.15,8).translate(0,.345,0),b(1,.12,.42),new THREE.CylinderGeometry(.44,.47,.22,16).translate(0,.65,0),b(1,.08,.76),b(1.35,.05,.84),b(1.7,.05,.89),b(2.3,.06,.94)];
  return white(mergeGeometries(parts.map(g=>{g=g.toNonIndexed();g.deleteAttribute('uv');return g})))})();

/* ---------- sculpture: standing height is 1, facing +z ---------- */
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function builder(q){
  const L=[],seg=q?6:4;
  const add=(g,zone,shade=1)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,p=g.attributes.position,c=new Float32Array(n*3),z=new Float32Array(n).fill(zone);
    for(let i=0;i<n;i++){const s=shade*(.62+.3*THREE.MathUtils.clamp(p.getZ(i)*4+.45,0,1)+.12*p.getY(i));c[3*i]=c[3*i+1]=c[3*i+2]=s}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aZone',new THREE.BufferAttribute(z,1));L.push(g)};
  const o={q,
    // continuous form through rings [x,y,z,rx,rz,zone]; the zone colours the span below that ring
    tube(R,s=1,n=seg+(q?1:0),bend=true){const P=[],N=[],Z=[],ringAt=(i)=>{const r=R[i],p=V(r[0],r[1],r[2]),d=V(...R[Math.min(i+1,R.length-1)].slice(0,3)).sub(V(...R[Math.max(i-1,0)].slice(0,3))).normalize(),Q=bend?new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d):new THREE.Quaternion();
        return Array.from({length:n+1},(_,j)=>{const a=j/n*Math.PI*2,c=Math.sin(a),e=Math.cos(a);return[V(c*r[3],0,e*r[4]).applyQuaternion(Q).add(p),V(c/Math.max(r[3],.004),0,e/Math.max(r[4],.004)).normalize().applyQuaternion(Q)]})};
      const G=R.map((_,i)=>ringAt(i));for(let i=1;i<R.length;i++)for(let j=0;j<n;j++){const A=G[i-1][j],B=G[i-1][j+1],D=G[i][j+1],E=G[i][j];for(const v of[A,B,D,A,D,E]){P.push(...v[0].toArray());N.push(...v[1].toArray())}Z.push(R[i][5]??0)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));add(g,0,s);
      const z=L.at(-1).attributes.aZone.array;Z.forEach((v,i)=>z.fill(v,i*6,i*6+6))},
    limb(a,b,r0,r1,z,s=1,fz=1){const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r1,r0,d.length(),seg,1,true);g.scale(1,1,fz);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);add(g,z,s)},
    ball(p,r,z,sx=1,sy=1,sz=1,s=1){add(new THREE.SphereGeometry(r,q?(r<.034?4:8):4,q?(r<.034?3:6):3).scale(sx,sy,sz).translate(p.x,p.y,p.z),z,s)},
    box(p,x,y,zz,z,s=1){add(new THREE.BoxGeometry(x,y,zz).translate(p.x,p.y,p.z),z,s)},
    ring(p,r,t,z,sz=1){if(q)add(new THREE.TorusGeometry(r,t,3,8).rotateX(Math.PI/2).scale(1,1,sz).translate(p.x,p.y,p.z),z)},
    cone(p,r,h,z,n=seg){add(new THREE.ConeGeometry(r,h,n).translate(p.x,p.y+h/2,p.z),z)},
    raw:add,done:()=>mergeGeometries(L)};
  return o;
}
function head(b,y,x=0,z=.02,big=1,fierce=false){
  const r=.058*big;b.ball(V(x,y,z),r,0,.94,1.14,1);
  const c=[[0,.35,1.02,1.02],[0,.75,1.1,1.1],[0,1.05,1.16,1.16],[0,1.12,.92,.92],[0,1.7,.84,.84],[0,1.78,.98,.98],[0,1.95,.94,.94],[0,2.02,.7,.7],[0,2.5,.6,.6],[0,2.58,.7,.7],[0,2.75,.6,.6],[0,2.85,.32,.32],[0,3.3,.02,.02]],cr=b.q?c:[c[0],c[2],c[4],c[9],c[12]];
  b.tube(cr.map((v,i)=>[x,y+r*v[1],z-r*(.12+.04*v[1]),r*v[2],r*v[3],i%4==2&&b.q?1:2]));
  if(b.q){for(const s of[-1,1]){b.ball(V(x+s*r*.38,y+r*.1,z+r*.9),r*.2,3,1.25,.62,.4);b.ball(V(x+s*r*.38,y+r*.09,z+r*.985),r*.1,4);b.tube([[x+s*r*1,y+r*.25,z,r*.12,r*.2,0],[x+s*r*1.05,y-r*.2,z,r*.16,r*.24,0],[x+s*r*1.12,y-r*.75,z+r*.05,r*.24,r*.24,2],[x+s*r*1.12,y-r*1,z+r*.05,r*.03,r*.03,2]],1,5)}
    b.ball(V(x,y-r*.12,z+r*1.02),r*.15,0,.8,1.5,.8);b.box(V(x,y-r*.5,z+r*.9),r*.42,r*.11,r*.2,1,.62);if(fierce){b.box(V(x,y-r*.33,z+r*.96),r*1,r*.13,r*.2,4);b.box(V(x,y+r*.34,z+r*.94),r*1,r*.09,r*.2,4)}}
  if(b.q||fierce){const g=new THREE.CircleGeometry(r*2.3,b.q?14:7).translate(x,y+r*.55,z-r*1.0);b.raw(g,1,.8);if(b.q)b.raw(new THREE.TorusGeometry(r*2.25,r*.26,4,14).translate(x,y+r*.55,z-r*1),2,1)}
}
function body(b,y,w=1,fem=false,lean=0){
  const f=fem?1:0,T=[[-.085,.112+f*.012,.088,1],[-.02,.108+f*.012,.084,1],[0,.104+f*.008,.08,2],[.022,.09,.07,2],[.05,.07-f*.008,.056,0],[.1,.082-f*.008,.064,0],[.15,.1-f*.012,.076+f*.016,0],[.19,.112-f*.014,.066,0],[.213,.085,.052,2],[.232,.044,.042,2],[.27,.033,.033,0]],Q=b.q?T:[T[0],T[3],T[4],T[6],T[8],T[10]];
  b.tube(Q.map(v=>[lean*(v[0]+.09),y+v[0],.004,v[1]*w,v[2]*w,v[3]]),1,b.q?10:5,false);
  if(b.q){b.tube([[-.075*w+lean*.25,y+.19,.055,.013,.01,2],[-.01+lean*.2,y+.11,.077,.013,.01,2],[.05*w+lean*.1,y+.03,.066,.013,.01,2]],1,5);b.ball(V(lean*.2,y+.155,.076*w),.026,2,1,1.2,.45);b.ball(V(0,y+.005,.08),.027,2,1.2,1,.5)}
}
function arm(b,s,y,w,e,h,held,lean=0){const sx=s*.098*w+lean*.25,ex=s*e[0]*(.92+.08*w)+lean*.2,hx=s*h[0]*(.92+.08*w)+lean*.2,A=[sx,y+.192,0],E=[ex,y+e[1],e[2]],H=[hx,y+h[1],h[2]],mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),R=(p,r,z)=>[...p,r,r,z];
  b.tube(b.q?[R(mix(A,E,-.12),.012,0),R(A,.036,0),R(mix(A,E,.35),.031,0),R(mix(A,E,.42),.037,2),R(mix(A,E,.55),.036,2),R(mix(A,E,.6),.028,0),R(E,.026,0),R(mix(E,H,.35),.026,0),R(mix(E,H,.72),.02,0),R(mix(E,H,.74),.027,2),R(mix(E,H,.88),.026,2),R(H,.017,0)]:[R(A,.034,0),R(E,.027,0),R(H,.02,0)]);
  const ha=V(...H);b.ball(ha,.028,0,.8,1.25,.7);
  if(held==='disc'){b.ball(ha.clone().add(V(0,.06,0)),.045,2,1,1,.3)}
  if(held==='staff')b.tube([[ha.x,y-.42,ha.z+.02,.01,.01,2],[ha.x,y+.36,ha.z+.02,.01,.01,2],[ha.x,y+.39,ha.z+.02,.026,.012,2],[ha.x,y+.47,ha.z+.02,.002,.002,2]],1,5);
  if(held==='club')b.tube([[ha.x+s*.03,y-.49,ha.z+.03,.03,.03,2],[ha.x+s*.03,y-.45,ha.z+.03,.058,.058,1],[ha.x+s*.02,y-.33,ha.z+.03,.05,.05,1],[ha.x+s*.02,y-.31,ha.z+.03,.03,.03,2],[ha.x,ha.y,ha.z+.02,.018,.018,1]]);
  if(held==='bud')b.ball(ha.clone().add(V(0,.045,.005)),.032,1,.8,1.35,.8)}
function legs(b,y,mode){
  if(mode==='skirt'){const n=b.q?[[.0,.118,.1,2],[.05,.112,.094,2],[.13,.098,.082,1],[.15,.1,.084,2],[.27,.09,.08,1],[.29,.092,.082,2],[.4,.104,.086,1],[.46,.118,.096,1]]:[[0,.118,.1,1],[.2,.092,.08,1],[.46,.118,.096,1]];b.tube(n.map(v=>[0,v[0]+.02,0,v[1],v[2],v[3]]),1,b.q?10:5,false);if(b.q)b.tube([[0,.05,.1,.03,.008,2],[0,y-.02,.09,.022,.012,2]],1,5)}
  else for(const s of[-1,1]){const d=mode==='dance',up=d&&s>0,H=[s*.052,y-.03,0],K=up?[.2,y-.13,.1]:[s*(d?.13:.066),y-.24,.03],F=up?[.02,y-.27,.12]:[s*(d?.09:.078),.03,-.005],mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),R=(p,r,z)=>[...p,r,r,z];
    b.tube(b.q?[R(H,.066,1),R(mix(H,K,.3),.068,1),R(mix(H,K,.38),.066,2),R(mix(H,K,.7),.055,1),R(mix(H,K,.8),.054,2),R(K,.044,1),R(mix(K,F,.25),.046,0),R(mix(K,F,.45),.042,0),R(mix(K,F,.8),.027,0),R(mix(K,F,.82),.036,2),R(mix(K,F,.95),.035,2)]:[R(H,.066,1),R(K,.046,1),R(F,.03,0)]);
    b.ball(V(F[0]+s*.008,F[1]-.008,F[2]+.036),.034,0,.85,.55,1.7)}
  if(mode!=='skirt'&&b.q){b.tube([[0,y-.27,.075,.014,.01,2],[0,y-.2,.08,.034,.016,2],[0,y-.01,.075,.03,.018,2]],1,6);for(const s of[-1,1])b.tube([[s*.17,y-.25,.0,.006,.01,1],[s*.155,y-.12,.0,.026,.012,1],[s*.1,y-.0,.02,.02,.016,1]],1,5)}
  b.tube([[0,-.005,.01,.16,.11,2],[0,.012,.01,.15,.1,2],[0,.02,.01,.02,.02,2]],.8,b.q?8:4,false);
}
const FAN=[[.17,.06,.02,.14,-.04,.09],[.19,.17,-.02,.21,.31,.03],[.22,.08,-.02,.3,.1,.05],[.16,.24,-.03,.17,.42,.01]];
function person(q,{arms=2,mode='',fierce=false,w=1,club=false,fem=false}={}){
  const b=builder(q),y=.5,lean=mode==='dance'?-.12:fem?.08:0;legs(b,y,mode);body(b,y,w,fem,lean);head(b,y+.315,lean*.3,.014,fierce?1.16:1,fierce);
  for(const s of[-1,1])FAN.slice(0,arms/2).forEach((f,i)=>arm(b,s,y,w,f.slice(0,3),f.slice(3),i?['disc','bud','staff'][(i+(s>0?1:0))%2]:club&&s>0?'club':'bud',lean));
  return b.done();
}
function seated(q){const b=builder(q),y=.23;
  b.tube([[0,0,0,.16,.13,2],[0,.03,0,.19,.15,2],[0,.055,0,.14,.12,1],[0,.075,0,.15,.125,1],[0,.115,0,.195,.165,2],[0,.13,0,.17,.14,2],[0,.131,0,.01,.01,1]],1,q?12:6,false);
  for(const s of[-1,1])b.tube([[s*.05,y-.05,0,.06,.06,1],[s*.15,y-.055,.05,.062,.06,1],[s*.23,y-.06,.1,.045,.045,2],[s*.16,y-.065,.15,.042,.04,1],[s*.02,y-.065,.17,.034,.032,0],[-s*.07,y-.065,.16,.02,.02,0]]);
  body(b,y,1.05);head(b,y+.315,0,.014,1.1);
  for(const s of[-1,1])FAN.slice(0,2).forEach((f,i)=>arm(b,s,y,1.05,f.slice(0,3),f.slice(3),i?'disc':'bud'));
  const g=b.done();g.scale(1.25,1.25,1.25);return g}
function crest(q){ // flame-lobed arch with a guardian face on top
  const b=builder(q),n=q?15:7;
  for(let i=0;i<n;i++){const a=Math.PI*(i/(n-1)*1.24-.12),R=.36;b.ball(V(Math.cos(a)*R,.42+Math.sin(a)*R,0),q?.066:.09,i%2?0:2,1,1,.55);
    if(q){const c=new THREE.ConeGeometry(.05,.2,4).rotateZ(a-Math.PI/2).scale(1,1,.6).translate(Math.cos(a)*.48,.42+Math.sin(a)*.48,0);b.raw(c,i%2?2:1)}}
  b.ball(V(0,.42,-.01),.29,1,1,1,.3,.75);b.ball(V(0,.84,.05),.12,2,1.15,1,.8);
  for(const s of[-1,1]){b.ball(V(s*.05,.87,.14),.03,3);if(q)b.ball(V(s*.05,.87,.165),.014,4);b.limb(V(s*.08,.93,.03),V(s*.16,1.04,.02),.03,.008,1);b.ball(V(s*.38,.1,.02),.12,1,1.1,.8,.6);b.ball(V(s*.25,.04,.04),.09,2,1.1,.7,.6)}
  b.box(V(0,.2,.06),.26,.3,.1,2);b.box(V(0,.22,.115),.13,.2,.02,4);b.box(V(0,.02,.02),.8,.06,.2,1);return b.done()}
function leaf(q){const b=builder(0);b.ball(V(0,.3,0),.34,1,1,.9,.35);b.ball(V(0,.66,.03),.2,2,1,1.2,.5);for(const s of[-1,1]){b.ball(V(s*.36,.2,.02),.2,2,1,1,.45);b.ball(V(s*.27,.5,0),.15,0,1,1.2,.4)}return b.done()}
function bull(q){const b=builder(q);b.ball(V(0,.5,0),.24,0,.85,.85,1.65);b.ball(V(0,.74,.14),.12,0,.8,.9,1);b.limb(V(0,.58,.28),V(0,.8,.46),.16,.11,0);b.ball(V(0,.86,.54),.11,0,.85,.9,1.35);
  b.limb(V(0,.62,.36),V(0,.7,.4),.17,.15,2);for(const s of[-1,1]){b.limb(V(s*.07,.94,.48),V(s*.13,1.08,.47),.03,.008,2);b.limb(V(s*.09,.88,.47),V(s*.2,.84,.45),.035,.015,0);b.ball(V(s*.075,.9,.6),.018,4);
    for(const z of[-.3,.27])b.limb(V(s*.12,.4,z),V(s*.12,0,z),.075,.05,0)}
  b.box(V(0,.71,-.05),.34,.05,.4,1);return b.done()}
function devotee(q){const b=builder(q);b.limb(V(0,0,0),V(0,.52,0),.12,.085,1,1,.8);b.limb(V(0,.52,0),V(0,.82,0),.09,.12,2,1,.7);b.ball(V(0,.93,.01),.068,0,.9,1.1,1);b.ball(V(0,.95,-.012),.07,4,1,1.05,.95);
  for(const s of[-1,1])b.limb(V(s*.12,.8,0),V(s*.13,.48,.05),.03,.022,0);return b.done()}
export const KINDS={
  stand:q=>person(q),four:q=>person(q,{arms:4}),lady:q=>person(q,{fem:true,w:.92,mode:'skirt'}),dance:q=>person(q,{arms:8,mode:'dance'}),
  guard:q=>person(q,{arms:4,fierce:true,w:1.22,club:true}),fierce:q=>person(q,{arms:8,fierce:true,w:1.25,club:true}),seated,crest,leaf,bull,devotee,man:devotee};
// sculpted meshes baked by the offline modelling step, stored as quantised base64 arrays
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const GRANITE=[.32,.27,.215];
export function unpack(d,zoned){
  const q=new Uint16Array(bytes(d.p).buffer),m=new Int8Array(bytes(d.m).buffer),c=d.c?bytes(d.c):null,a=bytes(d.a),n=d.n,p=new Float32Array(n*3),N=new Float32Array(n*3),col=new Float32Array(n*3),z=new Float32Array(n),lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
  for(let i=0;i<n;i++){const s=a[i]/255;for(let j=0;j<3;j++){const k=3*i+j;p[k]=q[k]/65535*d.s+d.lo[j];N[k]=m[k]/127;col[k]=zoned?s:c?lin(c[k]/255)*s:s*GRANITE[j]}if(c)z[i]=c[3*i]}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));if(zoned)g.setAttribute('aZone',new THREE.BufferAttribute(z,1));
  g.setIndex(new THREE.BufferAttribute(d.w==32?new Uint32Array(bytes(d.i).buffer):new Uint16Array(bytes(d.i).buffer),1));return g}
export async function loadFigures(url){const o=await(await fetch(url)).json();for(const k in o)cache[k+1]=unpack(o[k],true);cache.seated1?.scale(1.22,1.22,1.22)}
const cache={};export const figure=(k,q)=>cache[k+q]??=KINDS[k](q);

export const PAINT={
  skin:['#dcb98d','#e6cfa6','#d6ab7c','#e8d8b8','#dfc194','#ecdcbc','#e2c79c','#7fa6a4','#86ad95','#8ea3b8','#efe6d2'],
  cloth:['#d8ab5a','#cf8f5c','#b5604c','#4f8a86','#5f82a2','#8aa578','#cfa3a3','#e6d8b6','#93606a','#74a6a0','#dcc083','#e9dfc6','#c9b48c'],
  trim:['#dcc07c','#e9dcb4','#c9a058','#bb8a5c','#b7cbbf','#dcb3a4','#78a39c','#e6d3a2']};
// placements: [kind,x,y,z,height,rotY,skin,cloth,trim]. Near figures use the detailed form, the rest a light one.
const PARTS=[['instanceMatrix',16],['iSkin',3],['iCloth',3],['iTrim',3]];
export function sculptures(list,mat){
  const by={},group=new THREE.Group(),o=new THREE.Object3D(),sets=[];for(const p of list)(by[p[0]]??=[]).push(p);
  for(const k in by){const A=by[k],n=A.length,src=PARTS.map(([,w])=>new Float32Array(n*w)),plain=['crest','devotee','man','bull'].includes(k);
    A.forEach(([,x,y,z,h,r,...cols],i)=>{o.position.set(x,y,z);o.rotation.y=r;o.scale.set(h*(plain?1:1.16),h,h*(plain?1:1.12));o.updateMatrix();o.matrix.toArray(src[0],i*16);cols.forEach((c,j)=>c.toArray(src[j+1],i*3))});
    const lod=[0,1].map(q=>{const f=figure(k,q),g=new THREE.BufferGeometry();for(const a in f.attributes)g.setAttribute(a,f.attributes[a]);if(f.index)g.setIndex(f.index);
      const at=PARTS.map(([,w])=>new THREE.InstancedBufferAttribute(new Float32Array(n*w),w));PARTS.forEach(([a],j)=>j&&g.setAttribute(a,at[j]));
      const m=new THREE.InstancedMesh(g,mat,1);m.instanceMatrix=at[0];m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;group.add(m);return{m,at}});
    sets.push({A,src,lod,n,face:k!='devotee'&&k!='man'})}
  let far=null;
  // cam is in the group's own coordinates; null means draw everything in the light form
  group.pose=(cam,R,reach)=>{
    const away=!cam||cam.length()>reach+R;if(away&&far&&!cam)return;if(away&&far)return;far=away;
    for(const s of sets){const c=[0,0];for(let i=0;i<s.n;i++){const p=s.A[i];let q=0;
        if(!away){const dx=cam.x-p[1],dy=cam.y-p[2],dz=cam.z-p[3],d=Math.hypot(dx,dy,dz);if(s.face&&(dx*Math.sin(p[5])+dz*Math.cos(p[5]))<-.45*d)continue;q=d<R?1:0}
        const at=s.lod[q].at,j=c[q]++;for(let a=0;a<4;a++){const w=PARTS[a][1],S=s.src[a],D=at[a].array;for(let b=0;b<w;b++)D[j*w+b]=S[i*w+b]}}
      s.lod.forEach((l,q)=>{l.m.count=c[q];l.m.visible=c[q]>0;for(const a of l.at)a.needsUpdate=true})}
  };
  return group;
}

// many copies of one mesh: detailed when close, light when far. items: [x,y,z,sx,sy,sz,rotY]
export function copies(items,hiG,loG,mat,near=.8){
  const n=items.length,src=new Float32Array(n*16),o=new THREE.Object3D(),grp=new THREE.Group();
  items.forEach(([x,y,z,a,b,c,r],i)=>{o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.y=r||0;o.updateMatrix();o.matrix.toArray(src,i*16)});
  const L=[loG,hiG].map(g=>{const m=new THREE.InstancedMesh(g,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;grp.add(m);return m});
  grp.pose=(cam,R)=>{const c=[0,0],rr=(R*near)**2;for(let i=0;i<n;i++){const p=items[i],q=cam&&(cam.x-p[0])**2+(cam.z-p[2])**2+(cam.y-p[1])**2<rr?1:0,j=c[q]++;L[q].instanceMatrix.array.set(src.subarray(i*16,i*16+16),j*16)}
    L.forEach((m,q)=>{m.count=c[q];m.visible=c[q]>0;m.instanceMatrix.needsUpdate=true})};
  return grp;
}

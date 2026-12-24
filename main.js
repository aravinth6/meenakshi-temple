import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import * as K from './kit.js';
import {ceiling,mural} from './murals.js';
const {C,rnd,pick,Soup,Blocks,SIDES}=K,$=id=>document.getElementById(id),lerp=(a,b,t)=>a+(b-a)*t;
// Map north and east offsets (feet) become x=east, z=-north.
const small=Math.min(innerWidth,innerHeight)<600;
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
R.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,1.5,12000);scene.fog=new THREE.Fog('#c8d6dc',900,4200);

await K.loadFigures('./figures.json').catch(()=>{});
/* ---------- materials ---------- */
const stone=K.surface({roughness:.92},`float st=n3(vWP*vec3(.8,.05,.8));diffuseColor.rgb*=mix(1.,.62,smoothstep(.55,.95,st)*step(abs(vWN.y),.6));`);
const paint=K.surface({roughness:.8},`float st=n3(vWP*vec3(1.1,.12,1.1));diffuseColor.rgb*=mix(1.,.76,smoothstep(.6,.95,st));`);
const skinM=K.surface({roughness:.74},'',true);
const goldM=new THREE.MeshStandardMaterial({color:'#e2a52e',metalness:.95,roughness:.34,envMapIntensity:1.5});
const city=K.surface({roughness:.95},`if(abs(vWN.y)<.5){float u=abs(vWN.x)>.5?vWP.z:vWP.x;vec2 g=vec2(fract(u/9.),fract(vWP.y/11.));float w=step(.32,g.x)*step(g.x,.68)*step(.34,g.y)*step(g.y,.76);diffuseColor.rgb*=mix(1.,.38,w);diffuseColor.rgb*=.92+.08*step(.05,g.y);}`);
const ground=K.surface({roughness:.95},`vec2 q=abs(vWP.xz);float inn=step(q.x,426.)*step(q.y,396.);vec2 g=abs(fract(vWP.xz/vec2(4.,3.))-.5);float ln=smoothstep(.47,.5,max(g.x,g.y));diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.86,.8,.72),diffuseColor.rgb*(1.-.3*ln),max(inn,step(q.x,500.)*step(q.y,466.)*.6));`);
const G=C('#8c7a62'),G2=C('#75644f'),G3=C('#a59176'),DK=C('#241d17');

/* ---------- sculpted scenes on the south gopuram ---------- */
const heroM=K.surface({roughness:.72}),heroes=[];
const ABOUT={bull:['Shiva and Parvati on the bull',[['Riders','Shiva and Parvati on Nandi'],['Frame','Makara arch with flames'],['Below','Five dwarf attendants']],'Modelled and positioned from photographs of the south gopuram.'],
 wedding:['The wedding of Meenakshi',[['Left','Vishnu, giving the bride away'],['Centre','Meenakshi, in green'],['Right','Shiva as Sundareswarar']],'Beside the bull scene, as in the photographs. Smaller details of dress and hands are ours.'],
 guardian:['Many-armed guardian',[['Role','Door guardian (dvarapala)'],['Pose','Leg crossed, leaning on a club']],'Modelled from the guardian to the left of the south entrance. The matching one on the other side is mirrored.'],
 virabhadra:['Many-armed warrior',[['Likely','Virabhadra, a fierce form of Shiva'],['Arms','18']],'Stands above the bull scene in the photographs. The name comes from written descriptions of this tower.'],
 nataraja:['Nataraja, lord of the dance',[['Arms','10'],['Underfoot','The dwarf of ignorance']],'Written descriptions place a ten-armed Nataraja on this tower. We had no photograph of it, so its position and details are our interpretation.']};
const STONE_FROM='Placed as the 1911 handbook describes. We had no photograph, so the carving is our own.',GOD=(n,held)=>[n,[['Holds',held],['Hall','Ashta Shakti Mandapam']],'Named as one of the eight goddesses of this hall. Colours, attributes and order are ours, following how each is usually shown.'];
Object.assign(ABOUT,{
 yudh:['Yudhishthira',[['Who','Eldest of the five Pandava brothers']],STONE_FROM],arjuna:['Arjuna',[['Who','Pandava brother'],['Carries','His famous bow']],STONE_FROM],sahadeva:['Sahadeva',[['Who','Youngest of the Pandavas']],STONE_FROM],nakula:['Nakula',[['Who','Twin of Sahadeva']],STONE_FROM],bhima:['Bhima',[['Who','Strongest of the Pandavas'],['Carries','His club']],STONE_FROM],
 draupadi:['Draupadi',[['Who','Wife of the five Pandavas']],'Listed among the sculptures of this hall. Her position and carving are ours.'],vali:['Vali',[['Who','Monkey king of the Ramayana']],'Listed among the sculptures of this hall. His position and carving are ours.'],sugriva:['Sugriva',[['Who',"Vali's brother and rival"]],'Listed among the sculptures of this hall. His position and carving are ours.'],purusha:['Purushamriga',[['Who','Half man, half lion']],'Listed among the sculptures of this hall. Its position and carving are ours.'],
 shakti0:GOD('Kaumari','Spear and lotus'),shakti1:GOD('Raudri','Trident and drum'),shakti2:GOD('Vaishnavi','Discus and conch'),shakti3:GOD('Mahalakshmi','Two lotuses'),shakti4:GOD('Yajnarupini','Fire and bell'),shakti5:GOD('Shyamala','Veena and parrot'),shakti6:GOD('Maheshwari','Axe and deer'),shakti7:GOD('Manonmani','Sword and lotus'),
 ganesha:['Ganesha',[['Place','Beside the wedding, over the entrance']],'Visitors describe the wedding here between Vinayaka and Murugan. The modelling is ours.'],murugan:['Murugan on the peacock',[['Place','Beside the wedding, over the entrance']],'Visitors describe the wedding here between Vinayaka and Murugan. The modelling is ours.'],
 natar:['Nataraja with Sivakami',[['Form','Shiva as lord of the dance'],['Beside him','The goddess Sivakami']],'One of the labelled pillars of this hall. The ring of flames follows the usual bronze form.'],
 wed:['The wedding of Meenakshi, in stone',[['Left','Vishnu, giving the bride away'],['Centre','Meenakshi'],['Right','Shiva']],'The best-known pillar in this hall.'],
 gaja:['Gajasamhara',[['Form','Shiva after slaying the elephant demon'],['Behind him','The elephant hide, held up like a cloak']],'Modelled from a photograph of this pillar.'],
 kala:['Kalasamhara',[['Form','Shiva defeating Yama, god of death'],['Underfoot','Yama']],'Modelled from a photograph of this pillar.'],
 ardha:['Ardhanarishvara',[['Left half','Shiva, leaning on the bull'],['Right half','Parvati']],'Named on a pillar here. The pose follows the usual form of the image.'],
 harihara:['Shankaranarayana',[['Left half','Shiva, with axe'],['Right half','Vishnu, with conch']],'Named on a pillar here. The pose follows the usual form of the image.'],
 ravana:['Ravana lifting Kailash',[['Above','Shiva and Parvati on the mountain'],['Below','Ravana, with several of his ten heads shown']],'Named on a pillar here. The pose follows the usual form of the image.'],
 ekapada:['Ekapada Trimurti',[['Centre','Shiva on one leg'],['Sides','Brahma and Vishnu emerging']],'Named on a pillar here. The pose follows the usual form of the image.'],
 urdhva:['Urdhva Tandava',[['Form','Shiva dancing with one leg raised high']],'Paired with Kali, who loses the dance contest.'],
 kali:['Kali',[['Form','Dancing against Shiva']],'Stands near the Urdhva Tandava pillar.'],
 vira:['Virabhadra',[['Form','Fierce form of Shiva'],['In this hall','Agni and Aghora Virabhadra']],'Two of the four giant figures by the entrance. Here both share one sculpt.']});
const statue=(name,x,y,z,s,ry,mirror)=>hero(name,x,y,z,s,ry,mirror,1);
function hero(name,x,y,z,s,ry=0,mirror=1,rock=0){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.set(s*mirror,s,s);scene.add(g);g.updateMatrixWorld(true);heroes.push({name,g,rock,p:new THREE.Vector3(x,y+s*.5,z)});
  const [id,rows,note]=ABOUT[name],b=new THREE.Mesh(new THREE.BoxGeometry(s*.95,s*1.05,s*.5));b.position.set(x,y+s*.5,z);b.rotation.y=ry;b.updateMatrixWorld();b.userData={id,rows,note,top:new THREE.Vector3(x,y+s*1.1,z),small:1};picks.push(b)}
// sculptures are fetched only when you come near them
const sets=new Map();let busy=0,late=false,partsIn=false;
function pump(){if(busy>1||!partsIn)return;if(!sets.size)for(const h of heroes){const k=h.name+h.rock;(sets.get(k)||sets.set(k,{h:[],s:0}).get(k)).h.push(h)}
  let best=null,bd=1e9;const at=fly?fly.b:cam.position;for(const t of sets.values())if(!t.s)for(const h of t.h){const d=at.distanceTo(h.p);if(d<(h.rock?150:420)&&d<bd){bd=d;best=t}}
  if(!best){if(!busy){window.temple.ready=true;if(late){late=false;R.shadowMap.needsUpdate=true;dirty=3}}return}
  const{name,rock}=best.h[0];best.s=1;busy++;window.temple.ready=false;
  fetch(`./${rock?'stone':'scene'}-${name}.json`).then(r=>r.json()).then(d=>{const G=[K.unpack(d.lo),K.unpack(d.hi)];for(const h of best.h)h.m=G.map(g=>{const m=new THREE.Mesh(g,rock?stone:heroM);m.castShadow=m.receiveShadow=true;h.g.add(m);return m});if(!rock)late=true}).catch(()=>{}).finally(()=>{busy--;dirty=3;pump()})}
/* ---------- gopuram ---------- */
const TOWERS=[
 {id:'South gopuram',e:-77.9,n:-395.7,rot:0,L:108,W:67,H:170,base:34,roof:21,fin:9,t:9,fig:1511,date:'1559 (one source says 1478)',ht:"160'9\" to 170'6\"",note:'Tallest of the gateway towers. Tier heights and figure positions are estimates matched to photographs.',top:[.46,.3]},
 {id:'East gopuram',e:426.8,n:70.1,rot:1,L:111.3,W:65.6,H:161,base:33,roof:19,fin:8,t:9,fig:1011,date:'1216 to 1238',ht:"153'3\" to 161'3\"",note:'The oldest of the four outer towers, facing the Pudhu Mandapam.',top:[.46,.3]},
 {id:'West gopuram',e:-427.1,n:75.4,rot:1,L:101,W:63.6,H:163,base:33,roof:20,fin:8,t:9,fig:1124,date:'1315 to 1347',ht:"154'6\" to 163'3\"",note:'The model for the Tamil Nadu state emblem.',top:[.46,.3]},
 {id:'North gopuram (Mottai)',e:-76,n:399.6,rot:0,L:111.6,W:66.6,H:160,base:33,roof:19,fin:8,t:9,fig:404,plain:1,date:'Begun 1564 to 1572, finished 1878',ht:"152' to 160'6\"",note:'Stood without a roof for centuries, and still carries the fewest figures of the four.',top:[.46,.3]},
 {id:'Chitra gopuram',e:233.8,n:-164,rot:1,L:78,W:38,H:118,base:25,roof:14,fin:6,t:7,fig:730,date:'1569',ht:"About 118' (our estimate)",note:'One source gives 177 ft, which would make this inner tower the tallest on site. We scaled it from its base instead.',top:[.46,.34]},
 {id:'Palahai gopuram',e:-313.7,n:72.8,rot:1,L:48,W:31,H:72,base:17,roof:10,fin:4,t:5,fig:340,date:'1374',ht:"72'",top:[.52,.4]},
 {id:'Chinna Mottai gopuram',e:-69.8,n:272.5,rot:0,L:45,W:34,H:71,base:17,roof:10,fin:4,t:5,fig:184,plain:1,date:'1560',ht:"71'",note:'Figure counts conflict: one source says 184, another about 18.',top:[.52,.4]},
 {id:'Nadukkattu gopuram',e:-74.6,n:-68.6,rot:0,L:44,W:33,H:69,base:20,roof:9,fin:4,t:5,fig:112,date:'1559',ht:"69'",note:'Links the two shrines.',top:[.52,.4]},
 {id:'Gopuram Nayaka',e:118.7,n:67.4,rot:1,L:42,W:33,H:66,base:20,roof:9,fin:4,t:5,fig:280,date:'1372 or early 16th century',ht:"66'",top:[.52,.4]},
 {id:'Kadaka gopuram',e:-327.4,n:-146.7,rot:1,L:50,W:28.6,H:64.5,base:16,roof:9,fin:4,t:5,fig:228,date:'1570',ht:"64'6\"",top:[.52,.42]},
 {id:'Swami Sannidhi gopuram',e:5.6,n:68.9,rot:1,L:27,W:22,H:47,base:24,roof:7,fin:3,t:3,fig:120,date:'12th to 13th century',ht:"41'",note:'Raised a little here so that it clears the surrounding roofs. The figure count is ours.',top:[.6,.5]},
 {id:'Amman Sannidhi gopuram',e:-105.6,n:-153,rot:1,L:27,W:20,H:46,base:23,roof:7,fin:3,t:3,fig:476,date:'1227 to 1228',ht:"40'",note:'Raised a little here so that it clears the surrounding roofs.',top:[.6,.5]}];
const BANDS=['#5b918c','#c5a19b','#dccba0','#6485a0','#cda866','#84a07c','#b0765c','#a3bcb4','#e6dabb'].map(c=>C(c).lerp(C('#dfd0ad'),.18));
const skins=K.PAINT.skin.map(C),cloths=K.PAINT.cloth.map(C),trims=K.PAINT.trim.map(C);
const plainS=['#d8c7a4','#cdbb98','#e0d1b1'].map(C);
const LB=[[-.86,-.68,.5],[-.58,-.36,.85],[-.24,.24,1.8],[.36,.58,.85],[.68,.86,.5]],SB=[[-.74,-.46,.6],[-.26,.26,1.4],[.46,.74,.6]];
const lods=[],picks=[];

function gopuram(T){
  const g=new THREE.Group();g.position.set(T.e,0,-T.n);if(T.rot)g.rotation.y=Math.PI/2;
  const hl=T.L/2,hw=T.W/2,S=new Soup(),St=new Soup(),bs=new Blocks(K.unitBox),bp=new Blocks(K.unitBox),br=new Blocks(K.barrel),dm=new Blocks(K.dome),fig=[];
  const k=T.base/34,pw=T.L*.07,ph=T.base*.8;
  // granite base: two blocks with a passage between
  const wall=[[1.9,0],[1.9,1.9,G2],[1.3,1.9,G],[1.3,2.6,G2],[1.8,3,G],[1.8,3.9,G3],[.7,4.3,G],[.7,5.2,DK],[1.2,5.4,G],[1.2,6,G3],[0,6.1,G],[0,13.6,G],[.5,13.6,G2],[.9,14.2,G],[2.2,14.1,G3],[2.3,14.8,G3],[1.7,15.7,G],[.5,16.3,G],[.5,17.1,DK],[1,17.2,G],[1,18,G3],[0,18.1,G],[0,24.6,G],[.5,24.6,G2],[.9,25.4,G],[.9,27.2,G]];
  const hb=(hl-pw)/2,B1=[[-.86,-.5,.8],[-.2,.2,1.1],[.5,.86,.8]].map(([a,b,d])=>[a,b,d*k]);
  for(const s of[-1,1]){
    const f=K.footprint(hb,hw,B1,B1).map(([x,z])=>[x+s*(pw+hb),z]);St.sweep(f,wall,0,k,k);
    f.forEach((a,i)=>{const b=f[(i+1)%f.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<2.4*k)return;const n=Math.max(1,Math.round(l/(6.2*k)));
      for(let j=0;j<=n;j++){const t=lerp(.7*k/l,1-.7*k/l,j/n),x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);
        for(const[y,h]of[[6.1,7.4],[18.1,6.4]]){bs.add(x,y*k,z,1.1*k,h*k,1.1*k,G3);bs.add(x,(y+.02)*k,z,1.6*k,1.1*k,1.6*k,G);bs.add(x,(y+h-1.9)*k,z,1.7*k,.5*k,1.7*k,G);bs.add(x,(y+h-1)*k,z,2.1*k,1*k,2.1*k,G3)}
        if(j<n&&l>5*k){const u=lerp(.7*k/l,1-.7*k/l,(j+.5)/n);bs.add(lerp(a[0],b[0],u),8*k,lerp(a[1],b[1],u),1.5*k,3.6*k,1.5*k,DK)}}});
  }
  const full=K.footprint(hl,hw,LB.map(b=>[b[0],b[1],b[2]*.7*k]),SB.map(b=>[b[0],b[1],b[2]*.7*k]));
  St.cap(full,ph,DK);St.sweep(full,[[.4,ph],[.9,ph+1.2*k,G2],[2.6,ph+1.1*k,G3],[2.8,ph+2*k,G3],[2.1,ph+3.2*k,G],[.8,ph+4*k,G],[.8,T.base-.9*k,DK],[1.6,T.base-.8*k,G3],[1.6,T.base,G3]]);St.cap(K.offset(full,1.6),T.base,G);
  for(const s of[-1,1])for(const x of[-1,1]){bs.add(x*(pw+.6*k),0,s*(hw+.6*k),2.6*k,ph*.93,2.6*k,G3);bs.add(x*(pw+.3*k),ph*.86,s*(hw+.6*k),4.2*k,ph*.09,3.4*k,G)}
  // painted tiers
  const y0=T.base,yr=T.H-T.fin-T.roof,q=.94,tall=i=>T.id=='South gopuram'&&!i?1.3:1,sum=(1-q**T.t)/(1-q)+tall(0)-1,h0=(yr-y0)/sum;let y=y0;
  const tl=hl*.95,tw=hw*.93,size=yy=>{const t=(yy-y0)/(yr-y0),c=(1-t)**1.32;return[hl*T.top[0]+(tl-hl*T.top[0])*c,hw*T.top[1]+(tw-hw*T.top[1])*c]};
  const tiers=[];for(let i=0;i<T.t;i++){const h=h0*q**i*tall(i),[a,b]=size(y+h*.25);tiers.push({y,h,a,b});y+=h}
  const star=T.id=='South gopuram',gN=T.t*8+(star?25-4:0),rest=Math.max(0,T.fig-gN),W=tiers.map(t=>(t.a+t.b)/t.h),WS=W.reduce((a,b)=>a+b);let left=rest;
  tiers.forEach((t,i)=>{const n=i==T.t-1?left:Math.round(rest*W[i]/WS);left-=n;t.n=n});
  const tone=c=>T.plain?plainS[Math.floor(rnd()*3)]:c,place=(kind,side,s,out,yy,h,big)=>{const{t,n}=SIDES[side];
    fig.push([kind,t[0]*s+n[0]*out,yy,t[1]*s+n[1]*out,h,Math.atan2(n[0],n[1])+(big?0:(rnd()-.5)*.5),tone(pick(skins)),tone(pick(cloths)),tone(pick(trims))])};
  tiers.forEach(({y,h,a,b,n},i)=>{
    const s=h/12,lb=LB.map(v=>[v[0],v[1],v[2]*s]),sb=SB.map(v=>[v[0],v[1],v[2]*s]),f=K.footprint(a,b,lb,sb),c=j=>T.plain?plainS[(i+j)%3]:BANDS[(i*2+j)%BANDS.length],wl=T.plain?C('#8f7f64'):C(['#2a5450','#2f4f62','#553840','#34543f'][i%4]);
    S.sweep(f,[[1.9,0],[1.9,.05,c(0)],[1.4,.055,c(1)],[1.4,.09,c(2)],[0,.1,c(0)],[0,.6,wl],[.5,.6,c(3)],[.8,.645,c(4)],[2,.64,c(2)],[2.1,.69,c(5)],[1.6,.745,c(5)],[.7,.785,c(6)],[.3,.79,c(1)],[.3,1.02,wl]],y,h,s);
    S.cap(K.offset(f,.3*s),y+h*1.02,c(2));
    // stretches of wall kept free for the sculpted scenes, as [from,to] along the front
    const free=(side,row)=>{if(!star||i>1||side%2)return null;const v=[];if(i==0){if(side==0){v.push([-36,-19.6],[15.5,30.5]);if(row!=1)v.push([-20.5,-12.6])}if(row!=1)v.push([-14,14])}else if(side==0)v.push([-33,-21]);return v};
    const taken=(side,u,row)=>(free(side,row)||[]).some(q=>u>q[0]&&u<q[1]);
    [0,1,2,3].forEach(side=>{const long=side%2==0,H=long?a:b,O=long?b:a,B=long?lb:sb,ry=Math.atan2(SIDES[side].n[0],SIDES[side].n[1]),{t:tt,n:nn}=SIDES[side],at=(u,o)=>[tt[0]*u+nn[0]*o,tt[1]*u+nn[1]*o];
      const mid=B[(B.length-1)/2],dw=Math.min(mid[1]*H*.62,h*.34),pr=O+mid[2];
      const box=(u,o,yy,w,hh,d,k)=>{const[x,z]=at(u,o);bp.add(x,yy,z,w,hh,d,k,ry)};
      box(0,pr,y+h*.1,dw*1.7,h*.5,1.1*s,c(4));box(0,pr+.15*s,y+h*.1,dw,h*.42,1.2*s,DK);box(0,pr+.3*s,y+h*.52,dw*2.1,h*.05,1.8*s,c(2));
      for(const e of[-1,1]){box(e*dw*.66,pr+.6*s,y+h*.1,.75*s,h*.42,.75*s,c(7));box(e*dw*.66,pr+.6*s,y+h*.46,1.3*s,h*.05,1.3*s,c(4))}
      B.forEach(v=>{const u=(v[0]+v[1])/2*H,w=(v[1]-v[0])*H,[x,z]=at(u,O+v[2]*.4);if(!taken(side,u,1)&&!(star&&i==1&&side==0&&u<-15))br.add(x,y+h*.785,z,w*.98,h*.3,3.4*s,tone(pick(BANDS)),ry);
        if(!taken(side,u,1)&&!(star&&i==1&&side==0&&u<-15))place('crest',side,u,O+v[2]+1.7*s,y+h*.73,h*(v===mid?.44:.3),1);fig.pop&&0;
        for(const e of[v[0],v[1]])box(e*H,O+v[2],y+h*.1,.7*s,h*.5,.7*s,c(3))});
      if(!(star&&i==0&&long))for(const e of[-1,1])place(i<2&&long&&!T.plain?'fierce':'guard',side,e*(dw+h*(i<2&&long?.42:.3)),pr+1.5*s,y+h*.09,h*(long?.8:.68),1);
      const [cx,cz]=at(H-1.2*s,O-1.2*s);dm.add(cx,y+h*.78,cz,4.2*s,h*.34,4.2*s,tone(pick(BANDS)));
    });
    if(!T.plain||i%2==0)[0,1,2,3].forEach(side=>{const H=side%2?b:a,O=side%2?a:b,B=side%2?sb:lb,c=Math.round(2*H/(h*.3));for(let j=0;j<c;j++){const u=((j+.5)/c*2-1)*H;if(!taken(side,u,1))place('leaf',side,u,O+K.bayAt(B,u/H)+1.9*s,y+h*.655,h*.17*(.85+rnd()*.4),1)}});
    // rows of figures: front ledge, cornice, back wall
    const per=4*(a+b),rows=[[.36,.1,.68,1.5,['stand','four','lady','stand','dance','four']],[.36,.72,.5,1.7,['seated','lady','stand','seated','four']],[.28,.38,.4,.9,['stand','seated','lady']]];let used=0;
    rows.forEach(([w,fy,fh,d,kinds],r)=>{const m=r==2?n-used:Math.round(n*w);used+=m;let done=0,acc=0;
      [0,1,2,3].forEach(side=>{const H=side%2?b:a,O=side%2?a:b,B=side%2?sb:lb;acc+=2*H;const c=Math.round(m*acc/per)-done;done+=c;const gap=r==1?0:Math.min(H*.3,h*.72);
        for(let j=0;j<c;j++){let u=(j+.5+(rnd()-.5)*.35)/c*2-1;u=Math.sign(u||1)*(gap+Math.abs(u)*(H-gap));const f=free(side,r);if(f?.length){const st=[];let at=-H;for(const q of[...f].sort((a,b)=>a[0]-b[0])){if(q[0]>at)st.push([at,q[0]]);at=Math.max(at,q[1])}if(at<H)st.push([at,H]);const tot=st.reduce((s,q)=>s+q[1]-q[0],0);let w=(j+.5)/c*tot;for(const q of st){const l=q[1]-q[0];if(w<=l){u=q[0]+w;break}w-=l}}place(pick(kinds),side,u,O+K.bayAt(B,u/H)+d*s,y+h*fy,h*fh*(star&&!i?[.74,.8,.8][r]:1)*(.88+rnd()*.24))}})});
  });
  if(star){const t=tiers[0],Z=-T.n,o=t.b+1.2,X=T.e;
    hero('bull',X-28,t.y+5,Z+o+4.1,12.6);hero('wedding',X-16.6,t.y+2,Z+o+1.5,7.4);hero('nataraja',X+24,t.y+2,Z+o+3.7,13.6);
    for(const s of[-1,1]){hero('guardian',X+s*8.7,t.y+2,Z+o+2.3,8.1,0,s);hero('guardian',X+s*8.7,t.y+2,Z-o-2.3,8.1,Math.PI,-s)}
    const v=tiers[1];hero('virabhadra',X-27.5,v.y+2.2,Z+v.b+2.8,10.6)}
  // barrel roof
  const [ra,rb]=size(yr),rh=T.roof,neck=rh*.2,rs=rh/21,c1=T.plain?plainS[0]:C('#3f8a86'),c2=T.plain?plainS[1]:C('#e3cf9f');
  S.sweep(K.footprint(ra*.94,rb*.9,[],[]),[[0,0],[0,neck,T.plain?plainS[1]:C('#28506e')],[2*rs,neck,c2],[2.2*rs,neck+1*rs,c1],[1*rs,neck+1.8*rs,c2]],yr);
  const prof=[],R0=rb*1.12,by=yr+neck+1.4*rs,bh=T.H-T.fin-by;for(let i=0;i<=18;i++){const t=i/18*Math.PI,x=Math.cos(t);prof.push([x*R0*(1+.16*Math.sin(t*2)*Math.sign(x)),by+Math.sin(t)**.82*bh])}
  const nx=Math.round(ra*2.4/.8),ta=T.plain?C('#cbb994'):C('#a8736a'),tb=T.plain?C('#b9a680'):C('#7b9c92'),tc=T.plain?C('#ded0b0'):C('#d8b98a'),shade=[ta,ta.clone().lerp(tc,.35),ta.clone().lerp(tb,.45),tc.clone().lerp(ta,.4)];
  for(let i=0;i<nx;i++)for(let j=0;j<18;j++){const x0=lerp(-ra*1.04,ra*1.04,i/nx),x1=lerp(-ra*1.04,ra*1.04,(i+1)/nx),a=prof[j],b=prof[j+1],m=(i+j)%2;
    S.quad([x0,a[1],a[0]],[x1,a[1],a[0]],[x1,b[1],b[0]],[x0,b[1],b[0]],j==8||j==9?tc:shade[(m?0:1)+(i%4<2^j%4<2?2:0)])}
  for(const e of[-1,1]){for(let j=0;j<18;j++)S.tri([e*ra*1.04,by,0],[e*ra*1.04,prof[j][1],prof[j][0]],[e*ra*1.04,prof[j+1][1],prof[j+1][0]],c1);
    fig.push(['crest',e*(ra*1.04+.7*rs),by-1.5*rs,0,bh*1.06,e*Math.PI/2,tone(C('#e7bd8c')),tone(C('#d9803c')),tone(C('#e8c66a'))]);
    fig.push(['crest',0,by-1*rs,e*(R0+.8*rs),bh*.95,e>0?0:Math.PI,tone(C('#e7bd8c')),tone(C('#3f8f8b')),tone(C('#e8c66a'))]);
    for(const u of[-.55,.55])fig.push(['crest',u*ra,by-1*rs,e*(R0+.4*rs),bh*.55,e>0?0:Math.PI,tone(C('#efcfa4')),tone(C('#c5503c')),tone(C('#e8c66a'))])}
  const fn=new Blocks(K.kalasha);for(let i=0;i<T.t;i++)fn.add(lerp(-ra*.92,ra*.92,i/(T.t-1)),T.H-T.fin-.3,0,T.fin*.34,T.fin,T.fin*.34,C('#ffffff'));
  const sc=K.sculptures(fig,skinM);lods.push({g:sc,reach:Math.hypot(T.L/2,T.H)});
  g.add(St.mesh(stone),S.mesh(paint),bs.mesh(stone),bp.mesh(paint),br.mesh(paint),dm.mesh(paint),fn.mesh(goldM),sc);
  T.count=fig.filter(f=>!['crest','bull','leaf'].includes(f[0])).length;
  scene.add(g);addPick(T.id,T.e,T.n,T.rot?T.W:T.L,T.H,T.rot?T.L:T.W,[['Height',T.ht],['Base',`${T.L} × ${T.W} ft`],['Tiers',T.t],['Figures',T.id.startsWith('Swami')?'Not published':T.fig.toLocaleString()],['Built',T.date]],T.note);
}
function addPick(id,e,n,x,h,z,rows,note=''){const m=new THREE.Mesh(new THREE.BoxGeometry(x,h,z));m.position.set(e,h/2,-n);m.updateMatrixWorld();m.userData={id,rows,note,top:new THREE.Vector3(e,h+6,-n)};picks.push(m)}

/* ---------- painted surfaces ---------- */
const CEIL=[0,1,2].map(ceiling),WALLP=[mural(0),mural(3)],flat=t=>new THREE.MeshStandardMaterial({map:t,roughness:.9,side:THREE.DoubleSide}),ceilM=CEIL.map(flat),wallM=WALLP.map(flat);
function quadUV(p,uv,mat,parent=scene){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;parent.add(m);return m}
// ceiling tiles of size tx by tz, lined up on ox,oz
const ceil=(x0,z0,x1,z1,y,tx,tz,v,parent,ox=x0,oz=z0)=>{const u=(x,z)=>[(x-ox)/tx,(z-oz)/tz];return quadUV([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[u(x0,z0),u(x1,z0),u(x1,z1),u(x0,z1)],ceilM[v],parent)};
// wall painting from a to b; every panel is 1.2 times as wide as it is tall
const frieze=(ax,az,bx,bz,y0,y1,v,parent)=>{const n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/((y1-y0)*1.2)))/8;return quadUV([[ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az]],[[0,0],[n,0],[n,1],[0,1]],wallM[v],parent)};
/* ---------- halls, walls, tank ---------- */
let hallCount;
const S=new Soup(),P=new Blocks(K.pillar),B=new Blocks(K.unitBox),SP=new Soup();
const roofProf=(h,k=G3)=>[[0,h-2.4],[.6,h-2.4,G],[1.2,h-1.6,G],[2.6,h-1.7,G3],[2.7,h-.8,k],[1.6,h,G],[.2,h+.4,G],[.2,h+3,k],[-.8,h+3,k],[-.8,h+.4,G]];
function hall(e,n,we,wn,h,{sp=11,inside=false,wall=0,ends=true,k}={}){
  const x0=e-we/2,x1=e+we/2,z0=-n-wn/2,z1=-n+wn/2,r=K.rect(x0,z0,x1,z1);
  S.sweep(r,roofProf(h,k));S.cap(r,h+.4,G3);S.cap(r,h-2.4,G2);S.sweep(r,[[1.5,0],[1.5,1.2,G2],[1,1.2,G3],[1,2,G3]]);S.cap(K.offset(r,1.5),2,G3);
  const nx=Math.max(1,Math.round((we-5)/sp)),nz=Math.max(1,Math.round((wn-5)/sp));
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if((inside||i==0||j==0||i==nx||j==nz)&&(ends||j==0||j==nz))P.add(x0+2.5+(we-5)*i/nx,2,z0+2.5+(wn-5)*j/nz,2.1,h-4.4,2.1,G3);
  const w=(a,b,c,d)=>{const q=K.rect(a,b,c,d);S.sweep(q,[[0,2],[0,h-2.4,G]])};
  if(wall&1)w(x0,z0,x1,z0+1.5);if(wall&2)w(x1-1.5,z0,x1,z1);if(wall&4)w(x0,z1-1.5,x1,z1);if(wall&8)w(x0,z0,x0+1.5,z1);
}
// outer wall, interrupted by the four gateways
const wallK=C('#b7a583');
function wallRun(x0,z0,x1,z1){const q=K.rect(x0,z0,x1,z1);S.sweep(q,[[1,0],[1,3,G2],[0,3.4,G],[0,21,wallK],[1.2,21.4,G3],[1.4,22.4,G3],[.2,23.6,G],[.2,25.6,wallK]]);S.cap(K.offset(q,.2),25.6,G)}
{const X=426,Z=396,t=3;
 wallRun(-X-t,Z-t,-77.9-55,Z+t);wallRun(-77.9+55,Z-t,X+t,Z+t);wallRun(-X-t,-Z-t,-76-57,-Z+t);wallRun(-76+57,-Z-t,X+t,-Z+t);
 wallRun(X-t,-Z,X+t,-70-57);wallRun(X-t,-70+57,X+t,150);wallRun(X-t,185,X+t,Z);wallRun(-X-t,-Z,-X+t,-75-52);wallRun(-X-t,-75+52,-X+t,Z)}
hall(-250,-376,340,26,17);hall(200,-376,440,26,17);hall(-410,-120,24,470,17);hall(-405,250,24,270,17);hall(-240,380,300,22,17);hall(150,385,330,18,17);
// thousand pillar hall: exactly 985 pillars, open to the south
{const e=297.5,n=255.3,we=240,wn=250,h=23,x0=e-we/2,z0=-n-wn/2,r=K.rect(x0,z0,x0+we,z0+wn);
 S.sweep(r,roofProf(h));S.cap(r,h+.4,G3);S.cap(r,h-2.4,G2);S.sweep(r,[[2,0],[2,1.5,G2],[1.2,1.6,G],[1.2,3,G3]]);S.cap(K.offset(r,1.2),3,G3);
 for(const q of[K.rect(x0,z0,x0+we,z0+1.5),K.rect(x0,z0,x0+1.5,z0+wn),K.rect(x0+we-1.5,z0,x0+we,z0+wn)])S.sweep(q,[[0,3],[0,h-2.4,G]]);
 const slots=[];for(let j=0;j<33;j++)for(let i=0;i<32;i++){const x=x0+5+(we-10)*i/31,z=z0+wn-4-(wn-10)*j/32;if(Math.abs(x-e)<9.5)continue;if(Math.abs(x-e)<20&&z<z0+34)continue;slots.push([x,z,j])}
 slots.sort((a,b)=>a[2]-b[2]);slots.slice(0,985).forEach(([x,z])=>P.add(x,3,z,1.75,h-5.4,1.75,G3));hallCount=Math.min(985,slots.length);
 for(let i=0;i<5;i++)B.add(e,0,z0+wn+1.5+i*1.2,26,3-i*.6,1.3,G3);
 // Nataraja shrine at the far end
 for(let i=0;i<4;i++)B.add(e,3+i,z0+16,24-i*2,1,18-i*2,i%2?G:G3)}

hall(270.4,74.2,214,100,34,{sp:14});hall(367.9,-165.8,113,118,24,{sp:14});hall(261.7,-11,35,46,22,{sp:9,inside:true});hall(349,-39,47,70,18,{sp:11});
hall(691,70.4,330,105,26,{sp:11,ends:false});

// shrine enclosures: roofed corridors stepping up to the gilded towers
const enc=(e,n,we,wn,h,k)=>{const r=K.rect(e-we/2,-n-wn/2,e+we/2,-n+wn/2);S.sweep(r,[[1.4,0],[1.4,3,G2],[0,3.4,G],[0,h-2.4,wallK]]);S.sweep(r,roofProf(h,k));S.cap(r,h+.4,C('#a89a82'))};
const block=(x0,z0,x1,z1,h)=>enc((x0+x1)/2,-(z0+z1)/2,x1-x0,z1-z0,h);
block(-313,-275,14,68,21);block(14,-275,117,-162,21);block(14,42,117,68,21);block(113,-162,117,-90,21);block(113,-45.5,117,42,21);enc(-121.5,74.2,249,169,26);enc(-218.4,-139.6,227,185,21.4);enc(-221,-150.3,128,80,26);enc(-230,-262,200,60,16);
for(const[e,n,s,h0]of[[-168,71.3,30,26],[-243,-150,24,26]]){ // vimanas
 const V=new Soup(),w=C('#ffffff'),bl=[[-.8,-.45,.7],[-.25,.25,1.2],[.45,.8,.7]];let y=h0,a=s/2;
 for(let i=0;i<3;i++){const h=s*.27*(1-.12*i);V.sweep(K.footprint(a,a,bl,bl).map(p=>[p[0]+e,p[1]-n]),[[1,0],[1,.1,w],[0,.12,w],[0,.6,w],[1.4,.62,w],[1.5,.7,w],[.4,.82,w],[.2,1,w]],y,h);V.cap(K.rect(e-a,-n-a,e+a,-n+a),y+h,w);y+=h;a*=.76}
 scene.add(V.mesh(goldM));const d=new Blocks(K.dome),f=new Blocks(K.kalasha);d.add(e,y,-n,a*2.3,s*.42,a*2.3,w);f.add(e,y+s*.41,-n,s*.16,s*.26,s*.16,w);
 for(const p of[-1,1])for(const q of[-1,1])d.add(e+p*s*.36,h0+s*.26,-n+q*s*.36,s*.17,s*.17,s*.17,w);scene.add(d.mesh(goldM),f.mesh(goldM))}
// Golden Lotus Tank, turned a few degrees as on the plan
const TK={e:24,n:-238,a:-.066},tank=new THREE.Group();tank.position.set(TK.e,0,-TK.n);tank.rotation.y=TK.a;
{const T=new Soup(),bx=new Blocks(K.unitBox),r=K.rect(-86,-62,86,62),stp=[[0,2.2]];let d=0,y=2.2;for(let i=0;i<9;i++){d-=2.3;stp.push([d,y,G3]);y-=1.15;stp.push([d,y,i%2?C('#c2b196'):C('#d9ccb2')])}
 T.sweep(r,stp);T.sweep(r,[[0,2.2],[9,2.2,G3]]);
 for(const[a,b,c,q]of[[-95,-90,112,-74],[-95,74,112,90],[96,-74,112,74]]){const k=K.rect(a,b,c,q);T.sweep(k,roofProf(17,C('#c98f98')));T.cap(k,17.4,G3);ceil(a,b,c,q,14.55,16,16,a>0?1:0,tank);T.sweep(k,[[1,0],[1,2.2,G2]]);T.cap(K.offset(k,1),2.2,G3)}
 for(let i=0;i<40;i++){const u=-86+i*172/39;for(const s of[-1,1])bx.add(u,2.2,s*63.4,4.4,1.8,1.2,i%2?C('#b9432f'):C('#efe4cd'))}
 for(let i=0;i<28;i++){const u=-62+i*124/27;for(const s of[-1,1])bx.add(s*87.4,2.2,u,1.2,1.8,4.6,i%2?C('#b9432f'):C('#efe4cd'))}
 const tp=new Blocks(K.pillar);for(let i=0;i<=20;i++)for(const s of[-1,1])for(const o of[76,88])if(i>1)tp.add(-110+i*11,2.2,s*o,1.9,12.4,1.9,G3);for(let i=1;i<14;i++)for(const s of[1])for(const o of[98,110])tp.add(s*o,2.2,-74+i*10.6,1.9,12.4,1.9,G3);
 // outer walls with wall paintings, and doorways left open
 {const w=(a,b,c,d)=>{const q=K.rect(a,b,c,d);T.sweep(q,[[0,2.2],[0,14.6,C('#d9b9a6')]])};w(-80,-91.5,112,-90);w(-95,90,112,91.5);w(112,-58,113.5,90);frieze(-80,-89.9,112,-89.9,5,13.4,0,tank);frieze(112,89.9,-95,89.9,5,13.4,1,tank);frieze(111.9,-58,111.9,90,5,13.4,0,tank)}
 // Kilikoondu Mandapam along the west side
 {const k=K.rect(-124,-104,-95,98);T.sweep(k,roofProf(19.4,C('#c98f98')));T.cap(k,19.8,G3);T.sweep(k,[[1,0],[1,2.2,G2]]);T.cap(K.offset(k,1),2.2,G3);ceil(-124,-104,-95,98,16.95,14.5,14,2,tank);frieze(-123.6,98,-123.6,-64,11.2,16.6,1,tank)}
 const lotus=new Soup(),w=C('#fff');for(let r=0;r<3;r++)for(let i=0;i<12;i++){const a=(i+r*.5)/12*Math.PI*2,p=(q,l,y)=>[Math.cos(q)*l,y,Math.sin(q)*l],R1=1+r*.6,R2=4.6-r*1,Y=r*1.1;lotus.quad(p(a,R1,Y),p(a-.27,R2*.7,Y+.9+r*.5),p(a,R2,Y+2+r*1.2),p(a+.27,R2*.7,Y+.9+r*.5),w)}
 const L=lotus.mesh(goldM);L.position.y=-6.6;const post=new Blocks(K.unitBox);post.add(0,-10,0,5,3.4,5,G3);
 const kf=new Blocks(K.kalasha);kf.add(0,-6,0,2.4,6,2.4,w);
 tank.add(T.mesh(stone),bx.mesh(paint),tp.mesh(stone),L,post.mesh(stone),kf.mesh(goldM))}
scene.add(tank);
const water=new Reflector(new THREE.PlaneGeometry(136,88),{textureWidth:small?512:1024,textureHeight:small?512:1024,clipBias:.01,shader:{name:'w',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},lit:{value:1}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 w;void main(){vUv=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float lit;varying vec4 vUv;varying vec3 w;void main(){vec2 u=vUv.xy/vUv.w;u+=vec2(sin(w.x*.9+w.z*2.1)*.0022,sin(w.z*1.7+w.x*.6)*.004+sin(w.z*4.+w.x)*.0016);vec3 v=normalize(cameraPosition-w);float f=mix(.35,.9,pow(1.-max(v.y,0.),2.5));gl_FragColor=vec4(mix(vec3(.055,.085,.05)*lit,texture2D(tDiffuse,u).rgb*.92,f),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}});
water.rotation.x=-Math.PI/2;water.position.y=-7.2;tank.add(water);
const still=new THREE.Mesh(water.geometry,new THREE.MeshStandardMaterial({color:'#4d6145',roughness:.15}));still.rotation.x=-Math.PI/2;still.position.y=-7.2;tank.add(still);
// ground with an opening for the tank
{const g=new Soup(),h=K.rect(-86,-62,86,62).map(([x,z])=>{const v=new THREE.Vector3(x,0,z).applyAxisAngle(new THREE.Vector3(0,1,0),TK.a);return[v.x+TK.e,v.z-TK.n]});g.cap(K.rect(-7900,-7900,7900,7900),0,C('#b5a68e'),[h]);const m=g.mesh(ground);m.castShadow=false;scene.add(m)}
TOWERS.forEach(gopuram);
/* ---------- carved halls ---------- */
const Q=new Blocks(K.unitBox),yalis=[],horses=[],kings=[],bulls=[],kps=[],AX=-68.5,GD=new Blocks(K.unitBox);
const beast=(L,x,y,z,h,ry,w=1)=>L.push([x,y,z,h/.97*w,h/.97,h/.97*w,ry]);
{ // hall of the flagstaff
 const h=27,r=K.rect(14,-162,117,42),c={bl:C('#4d79a0'),or:C('#c9793a'),pk:C('#c07a80'),gr:C('#3f7a62'),cr:C('#dcc593'),rd:C('#9c463c')};
 S.sweep(r,roofProf(h));S.cap(r,h+.4,C('#a89a82'));ceil(14,-162,117,42,h-2.45,12.6,12.95,0,scene,21,-157);
 const xs=[],zs=[];for(let i=0;i<8;i++)xs.push(21+i*12.6);for(let i=0;i<16;i++)zs.push(-157+i*12.95);
 const top=(x,z)=>{[[2.7,.7,c.bl],[2.1,1.5,c.or],[2.6,.45,c.cr],[3.4,.6,c.pk]].reduce((y,[w,t,k])=>{Q.add(x,y,z,w,t,w,k);return y+t},19.6);for(const a of[0,1]){Q.add(x,22.1,z,a?1.5:6,.75,a?6:1.5,c.gr);Q.add(x,21.3,z,a?1.1:4.2,.8,a?4.2:1.1,c.pk)}};
 for(const z of zs)for(const x of xs){const mid=Math.abs(z-AX)<29;if(mid)continue;P.add(x,0,z,2.1,19.6,2.1,G3);top(x,z)}
 const beam=(x,z,l,ax)=>{[[1.9,.55,c.gr],[2.2,.35,c.cr],[1.7,.6,c.rd],[2.4,.35,c.cr]].reduce((y,[w,t,k])=>{Q.add(x,y,z,ax?l:w,t,ax?w:l,k);return y+t},22.7)};
 for(const z of zs)beam(65.5,z,102,1);for(const x of xs){beam(x,(-162+AX-25)/2,AX-25+162,0);beam(x,(42+AX+25)/2,42-AX-25,0)}
 for(const s of[-1,1]){beam(65.5,AX+s*15,102,1);beam(65.5,AX+s*24,102,1)}
 const N1=[['natar',6.4],['gaja',7.9],['kala',7.9],['wed',7]],N2=[['ravana',8],['ardha',8.6],['harihara',8.6],['ekapada',8.4]],ps=[29,45.5,61,76];
 ps.forEach((x,i)=>{for(const s of[-1,1]){const z=AX+s*15,out=s>0?N1:N2,inn=s>0?N2:N1;beast(kps,x,0,z,24.55,0);
   for(const[d,[nm,sz]]of[[s,out[i]],[-s,inn[3-i]]]){const zz=z+d*1.45,ry=d>0?0:Math.PI,lift=nm=='gaja'?sz*.23:0;B.add(x,3.2,zz+d*.75,4.6,1,2.6,G);statue(nm,x+(nm=='natar'?-sz*.09*Math.cos(ry):0),4.2+lift,zz+d*.55,sz,ry)}}});
 [['vira',14,1,8.6],['urdhva',-14,1,9.2],['vira',31,-1,8.6],['kali',-31,1,9.2]].forEach(([nm,o,mi,sz])=>{beast(kps,90,0,AX+o,24.55,0);B.add(87.7,3.2,AX+o,2.6,1,4.8,G);statue(nm,88,4.2,AX+o,sz,-Math.PI/2,mi)});
 // Nandi's pavilion, facing the shrine
 [[13,.9],[11.8,.9],[10.6,1],[11.4,.6]].reduce((y,[w,t],i)=>{B.add(37,y,AX,w,t,w,i%2?G2:G3);return y+t},0);bulls.push([37.4,3.4,AX,6.4,6.4,6.4,-Math.PI/2]);
 for(const a of[-1,1])for(const b of[-1,1])P.add(37+a*4.5,3.4,AX+b*4.5,1.05,8.4,1.05,DK);
 {const u=new Soup(),q=K.rect(31.4,AX-5.6,42.6,AX+5.6);u.sweep(q,[[0,11.8],[1.6,11.5,G2],[1.8,12.1,G2],[.2,13.2,G],[-1,13.6,G2],[-1.4,14.8,G],[-3.4,16,G2],[-5.2,17.2,G]]);u.cap(q,11.8,DK);scene.add(u.mesh(stone))}
 const F=new Blocks(K.white(new THREE.LatheGeometry([[.5,0],[.5,.02],[.36,.035],[.52,.06],[.4,.085],[.26,.095],[.3,.115],[.18,.13],[.15,.15],[.15,.24],[.19,.245],[.19,.255],[.15,.26],[.145,.36],[.19,.365],[.19,.375],[.145,.38],[.14,.5],[.185,.505],[.185,.515],[.14,.52],[.135,.66],[.18,.665],[.18,.675],[.135,.68],[.13,.84],[.17,.845],[.17,.855],[.12,.86],[.1,.97],[.14,.98],[.04,1],[0,1]].map(p=>new THREE.Vector2(...p)),20))),
  L=new Blocks(K.white(new THREE.LatheGeometry([[.5,0],[.52,.14],[.4,.2],[.36,.3],[.5,.42],[.46,.56],[.3,.62],[.33,.72],[.2,.84],[.08,.9],[0,.92]].map(p=>new THREE.Vector2(...p)),12))),w=C('#fff');
 [[54,7,2.8,5.6,47],[65,4.6,2.2,3.2,20]].forEach(([x,b0,bh,d,ht])=>{GD.add(x,0,AX,b0,bh,b0,w);GD.add(x,bh,AX,b0*.8,.5,b0*.8,w);F.add(x,bh+.5,AX,d,ht,d,w)});
 [[73,5.6,3.4,3.6],[80,3.6,2.4,2.4]].forEach(([x,b0,bh,d])=>{for(let i=0;i<4;i++)B.add(x,bh*i/4,AX,b0*(1-.09*i),bh/4,b0*(1-.09*i),i%2?G2:C('#c9bda6'));L.add(x,bh,AX,d,d*.62,d,w)});
 scene.add(F.mesh(goldM),L.mesh(goldM),GD.mesh(goldM))}
// long hall behind the east gopuram: rearing beasts along the nave, carved columns in the aisles
for(let i=0;i<13;i++){const x=177+i*15.5;for(const s of[-1,1]){beast(i%3==1?horses:yalis,x,2,-74.2+s*13,29.6,s>0?Math.PI:0,.82);for(const o of[28,38])P.add(x,2,-74.2+s*o,2.4,29.6,2.4,G3)}}
bulls.push([356,2,-74.2,11,11,11,-Math.PI/2]);
// six-rowed hall before the Meenakshi shrine
for(let i=0;i<9;i++){const x=317+i*12.6;for(const s of[-1,1]){beast(yalis,x,2,165.8+s*10,19.6,s>0?Math.PI:0);for(const o of[25,41])P.add(x,2,165.8+s*o,2.1,19.6,2.1,G3)}}
// Pudhu Mandapam: horsemen on the two fronts, Nayaka kings in the middle, a festival platform
for(const e of[-1,1])for(const o of[-44,-26,-12,12,26,44])beast(horses,691+e*161,2,-70.4+o,21.6,e*Math.PI/2);
for(let i=0;i<23;i++){const x=691-142+i*12.9;for(const s of[-1,1]){const kg=i>8&&i<14;if(kg){P.add(x,2,-70.4+s*14,2.4,21.6,2.4,G3);B.add(x,2,-70.4+s*11.6,3,2.4,2.6,G);kings.push([x,4.4,-70.4+s*11.4,6.6,6.6,6.6,s>0?Math.PI:0])}else if(i%2)beast(yalis,x,2,-70.4+s*14,21.6,s>0?Math.PI:0);else P.add(x,2,-70.4+s*14,2.4,21.6,2.4,G3);P.add(x,2,-70.4+s*31,2.2,21.6,2.2,G3)}}
[[24,1],[22.6,1.2],[23.6,.8]].reduce((y,[w,t])=>{B.add(575,y,-70.4,w,t,w*.62,DK);return y+t},2);for(const a of[-1,1])for(const b of[-1,1])P.add(575+a*9.5,5,-70.4+b*5.6,1.2,12,1.2,DK);B.add(575,17,-70.4,23,1.2,15,DK);
// Kilikoondu: 28 pillars, yalis alternating with figures in the order given by the 1911 handbook, walking north to the shrine door
{const Y=new THREE.Vector3(0,1,0),W=(x,z)=>new THREE.Vector3(x,0,z).applyAxisAngle(Y,TK.a).add(tank.position),E_={1:'vali',3:'draupadi',6:'yudh',8:'sahadeva',12:'bhima'},W_={1:'sugriva',3:'purusha',6:'arjuna',8:'nakula',12:'guard1',13:'guard2'};
 for(let i=0;i<14;i++){const z=90.5-i*13.5;for(const s of[-1,1]){const x=-109.5+s*9.3,p=W(x,z),ry=(s>0?-1:1)*Math.PI/2+TK.a,who=(s>0?E_:W_)[i];
  if(!who){beast(yalis,p.x,2.2,p.z,14.6,ry,.8);continue}
  kps.push([p.x,2.2,p.z,14.2,14.6/.97,14.2,ry]);const g=who.startsWith('guard'),q=W(x-s*1.7,z),b=W(x-s*1.5,z);B.add(b.x,4.5,b.z,2.6,.7,2.8,G,ry);statue(g?'vira':who,q.x,5.3,q.z,g?5.4:6.9,ry,who=='guard2'?-1:1)}}}
// Ashta Shakti Mandapam: painted entrance hall with eight goddesses
{const z0=167.3,c={t:C('#3f8a86'),y:C('#e0b048'),r:C('#b5453a'),p:C('#c98f98'),w:C('#eadfc0'),b:C('#5a86ad')},side=[[137,154],[180.6,197.6]];
 for(const[a,b]of side){const q=K.rect(428,a,478,b);S.sweep(q,roofProf(18.6,c.p));S.cap(q,19,G3);S.sweep(q,[[1,0],[1,1,G2]]);S.cap(K.offset(q,1),1,G3);ceil(428,a,478,b,16.1,12.5,17,1,scene);const o=a<150?a:b,i=a<150?.6:-.6;S.sweep(K.rect(428,Math.min(o,o+i),478,Math.max(o,o+i)),[[0,1],[0,16.2,C('#d9b9a6')]]);frieze(a<150?428:478,o+i*1.1,a<150?478:428,o+i*1.1,4,14.5,a<150?0:1)}
 {const q=K.rect(428,154,478,180.6);S.sweep(q,[[1,0],[1,1,G2]]);S.cap(K.offset(q,1),1,G3);S.sweep(K.rect(428,154,476,180.6),[[0,17],[0,25,c.w],[1,25.2,c.p],[1,26,c.p],[0,26.4,c.y]]);S.cap(K.rect(428,154,476,180.6),26.4,G3);
  const g=new THREE.CylinderGeometry(13.3,13.3,50,28,1,true,0,Math.PI).rotateZ(Math.PI/2).rotateX(0);g.scale(1,.62,1);const t=CEIL[0].clone();t.repeat.set(3,4);t.needsUpdate=true;const M=new THREE.Mesh(g,flat(t));M.position.set(453,16.3,z0);g.computeBoundingBox();if(g.boundingBox.max.y<1)M.rotation.x=Math.PI;scene.add(M)}
 for(let i=0;i<4;i++)for(const s of[-1,1]){const x=434+i*12.7,z=z0+s*11.4,ry=s>0?Math.PI:0;kps.push([x,1,z,16,15.4/.97,16,ry]);Q.add(x,3.4,z-s*1.7,3,.8,2.8,c.t);Q.add(x,2.8,z-s*1.6,2.6,.6,2.6,c.y);hero('shakti'+(s<0?i:4+i),x,4.95,z-s*1.95,6.7,ry)}
 for(const s of[-1,1]){const z=z0+s*21.6;[[17,3,c.t],[15.6,2,c.w],[14.6,6,c.p],[15.6,1.2,c.y],[14.6,4,c.b],[16.4,1.6,c.w],[17.6,1.4,c.t]].reduce((y,[w,h,k])=>{Q.add(478.6,y,z,2.6,h,w,k);return y+h},0);for(const o of[-6.6,6.6])Q.add(480,3,z+o,1.2,14,1.6,c.y)}
 Q.add(478.8,17.6,z0,3.4,1.4,62,c.r);Q.add(479.4,19,z0,4.2,.8,64,c.y);Q.add(477.6,19.8,z0,1.4,13,28,c.t);for(const s of[-1,1]){Q.add(477.6,19.8,z0+s*20.5,1.4,9.4,12.4,c.b);Q.add(478.6,19.8,z0+s*14,2,12.6,1.3,c.y);Q.add(478.6,19.8,z0+s*27,2,9.6,1.2,c.y);Q.add(478,29.2,z0+s*20.5,2.6,.9,13.6,c.p)}Q.add(478,32.6,z0,2.8,1,30,c.p);
 hero('wedding',480.4,20.6,z0,11.2,Math.PI/2);
 const fac=[],pc=()=>[pick(skins),pick(cloths),pick(trims)],put=(k,z,y,h,x=481)=>fac.push([k,x,y,z,h,Math.PI/2,...pc()]);
 for(const s of[-1,1]){put('guard',z0+s*21.6,7.2,9.4,481.4);Q.add(481,6.2,z0+s*21.6,3,1,5,c.t);for(const o of[-4.4,4.4])put('lady',z0+s*21.6+o,7.2,5.6,481);put('four',z0+s*8.6,20.6,7.6);put('lady',z0+s*11.6,20.6,6.2);
  for(let i=0;i<7;i++)put('leaf',z0+s*(14.8+i*2.1),30.1,1.7,478.8);for(let i=0;i<5;i++)put('leaf',z0+s*(1.6+i*3),33.6,2.1,478.8);put('crest',z0+s*20.5,30,4.6,478.6);for(let i=0;i<9;i++)put('leaf',z0+s*(1.7+i*3.4),18.1,1.3,481.6);
  for(const o of[-5.2,5.2])put('seated',z0+s*20.5+o,20.4,3.6);for(let i=0;i<4;i++)put('leaf',z0+s*(16.4+i*3.4),17,1.5,481)}
 put('crest',z0,33.4,8.5,478.8);const fg=K.sculptures(fac,skinM);scene.add(fg);lods.push({g:fg,reach:2000});fg.position.set(0,0,0);hero('ganesha',480,20.2,z0+20.5,8.4,Math.PI/2);hero('murugan',480,20,z0-20.5,8.8,Math.PI/2)}
const plainP=P.mesh(stone);scene.add(S.mesh(stone),plainP,B.mesh(stone),Q.mesh(paint));
async function loadHalls(){try{const d=await(await fetch('./hall-parts.json')).json(),U={};for(const k in d)U[k]=[K.unpack(d[k].hi),d[k].lo&&K.unpack(d[k].lo)];
  const lo=K.pillar.clone(),c=lo.attributes.color=lo.attributes.color.clone();for(let i=0;i<c.count;i++)c.setXYZ(i,.27,.228,.182);
  const put=(L,k,low)=>{if(!L.length)return;const g=K.copies(L,U[k][0],low||U[k][1],stone,k=='pillar'?.5:.8);scene.add(g);lods.push({g,reach:3000})};
  // the carved column is drawn in unit height .91 and half-width .05; the light one is a unit column, so match their scales
  U.pillar[0].scale(10,1/.91,10);put(P.a.map(a=>[a[0],a[1],a[2],a[3],a[4],a[5],0]),'pillar',lo);plainP.visible=false;
  put(yalis,'yali');put(horses,'horse');put(kings,'king');put(bulls,'nandi');put(kps,'kpillar');seen.set(1e9,0,0);R.shadowMap.needsUpdate=true;dirty=3}catch(e){}}

/* ---------- town, trees, people ---------- */
{const b=new Blocks(K.unitBox),ks=['#d9cbb0','#c9b79a','#b9c4bd','#d8b9a0','#e2d8c4','#aab8bf','#cfa98c','#d6cf9f'].map(C);
 for(let x=-1700;x<=1700;x+=46)for(let z=-1700;z<=1700;z+=42){if(Math.abs(x)<505&&Math.abs(z)<485)continue;if(x>480&&x<890&&z<30&&z>-170)continue;
  if(Math.abs(x+35)<125&&z>0)continue;if(Math.abs(x+76)<40&&z<0)continue;if(Math.abs(z+72)<44&&Math.abs(x)>505)continue;if(Math.abs(z-166)<30&&x>0&&x<700)continue;
  const ring=Math.max(Math.abs(x),Math.abs(z));if((ring>860&&ring<910)||(ring>1290&&ring<1345))continue;if(rnd()<.07)continue;
  const h=14+rnd()**2*(ring<600?22:44);b.add(x+rnd()*5,0,z+rnd()*5,34+rnd()*10,h,30+rnd()*10,pick(ks));if(rnd()<.4)b.add(x+rnd()*10,h,z+rnd()*8,9,8,9,pick(ks))}
 const m=b.mesh(city);m.castShadow=false;scene.add(m);
 const tk=new Blocks(K.white(new THREE.CylinderGeometry(.35,.5,1,6).translate(0,.5,0))),f=new Soup(),gr=C('#3f6a2c'),g2=C('#5b8638');
 const palm=(x,z,h)=>{tk.add(x,0,z,1.6,h,1.6,C('#8a7558'));for(let i=0;i<13;i++){const a=i*2.4+x,l=9+rnd()*3,up=2.5*Math.sin(i*1.9);let p=[x,h,z];for(let j=1;j<=4;j++){const t=j/4,q=[x+Math.cos(a)*l*t,h+up*Math.sin(t*2.4)-5*t*t,z+Math.sin(a)*l*t],w=1.1*(1-t*.75),dx=-Math.sin(a)*w,dz=Math.cos(a)*w;f.tri([p[0]+dx,p[1]-.5,p[2]+dz],[p[0]-dx,p[1]-.5,p[2]-dz],q,gr);f.tri([p[0]+dx*1.6,p[1]-1,p[2]+dz*1.6],p,q,g2);p=q}}};
 const bush=(x,z,h)=>{tk.add(x,0,z,2.6,h*.6,2.6,C('#6d5a44'));for(let i=0;i<260;i++){const a=rnd()*6.28,c=rnd()*2-1,r=h*.38*Math.cbrt(rnd()),s=Math.sqrt(1-c*c),p=[x+Math.cos(a)*s*r*1.15,h*.72+c*r*.8,z+Math.sin(a)*s*r*1.15],v=()=>p.map(q=>q+(rnd()-.5)*3.4);f.tri(v(),v(),v(),rnd()<.5?gr:g2)}};
 for(const[x,z,h]of[[-250,330,42],[-300,345,48],[-265,360,38],[60,350,40],[320,330,46],[355,350,40],[-20,470,44],[-150,474,38],[180,474,42],[330,475,46],[-330,-330,44],[-290,-345,38],[40,-340,42],[470,200,40],[470,-200,44],[-470,50,40],[-472,-300,42]])palm(x,z,h);
 for(const[x,z,h]of[[-138,462,30],[-360,330,34],[250,345,32],[120,-330,34],[-200,-330,30],[474,300,30],[-474,240,32]])bush(x,z,h);
 scene.add(tk.mesh(stone),f.mesh(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8})));
 const people=[],sari=['#c23b3b','#e08a2c','#2f7f86','#7c3f86','#f0ead8','#d94f7a','#3f8a4d','#f4f0e4','#e2b93a'].map(C),sk=['#7a4f34','#8d5f40','#694229'].map(C);
 const crowd=(n,x0,z0,x1,z1)=>{for(let i=0;i<n;i++)people.push([rnd()<.5?'devotee':'man',lerp(x0,x1,rnd()),0,lerp(z0,z1,rnd()),5+rnd()*.8,rnd()*6.28,pick(sk),pick(sari),pick(sari)])};
 crowd(110,-120,432,-36,700);crowd(80,-400,430,400,470);crowd(50,-120,345,-30,362);crowd(70,440,-160,500,200);crowd(40,-396,-340,-350,340);crowd(35,-80,-460,-70,-300);
 for(let i=people.length-1;i>=0;i--){const a=people[i];if(Math.hypot(a[1]+8,a[3]-652)<45||Math.hypot(a[1]+78,a[3]-520)<14)people.splice(i,1)}
 for(let i=0;i<60;i++)people.push([rnd()<.5?'devotee':'man',TK.e+lerp(-100,100,rnd()),2.2,-TK.n+(rnd()<.5?-1:1)*(66+rnd()*8),5+rnd()*.8,rnd()*6.28,pick(sk),pick(sari),pick(sari)]);
 for(let i=0;i<24;i++)people.push([rnd()<.5?'devotee':'man',297+(rnd()<.5?-1:1)*(3.5+rnd()*3.5),3,lerp(-330,-190,rnd()),5+rnd()*.8,rnd()*6.28,pick(sk),pick(sari),pick(sari)]);
 people.push(['fierce',297.5,7,-364,11,0,C('#8a6a34'),C('#6d5226'),C('#a5803c')]);people.push(['bull',297.5,3,-322,4,Math.PI,G2,G,G3]);
 const pg=K.sculptures(people,skinM);scene.add(pg);lods.push({g:pg,reach:800})}

addPick('Golden Lotus Tank',24,-238,230,18,190,[['Size',"About 165 × 120 ft"],['Steps','Stone, on four sides'],['Position','From the 1911 plan']],'The tank sits slightly askew to the shrines, as the plan shows. Its depth and colonnade height are estimates. The wall paintings are new work inspired by the temple legends, not copies of the originals.');
addPick('Thousand Pillar Hall',297.5,255.3,240,26,250,[['Size','250 × 240 ft'],['Pillars','985'],['Built','About 1569 to 1572']],'All 985 pillars are here, but in an even grid and all to one design. Use Walk to go inside from the south.');
addPick('Pudhu Mandapam',691,70.4,330,28,105,[['Size','330 × 105 ft'],['Pillars','124 or 126'],['Built','1626 to 1633']],'Horsemen guard the fronts and ten Nayaka kings stand in the middle. Which pillar goes where is our arrangement.');
addPick('Kilikoondu Mandapam',-86,-232,30,21,190,[['Pillars','28, yalis and figures'],['Built','Completed 1623, or 1564 in another source'],['Leads to','The Meenakshi shrine door']],'The Pandava order follows a 1911 handbook. Hall width and height are estimates.');
addPick('Ashta Shakti Mandapam',453,-167.3,52,33,62,[['Known for','Eight goddesses, four on each side'],['Use','Entrance to the Meenakshi side']],'The painted front and vaulted ceiling are our interpretation of written descriptions.');
addPick('Kambathadi Mandapam',65.5,60,103,28,204,[['Also called','Hall of the flagstaff'],['Centre','Nandi, two gilded flagstaffs, two altars'],['Pillars','Eight carved with forms of Shiva'],['Built','1584; Nandi and the eight pillars 1870s']],'The forms come from labels photographed on the pillars. Their order and the hall height are ours.');
addPick('Vira Vasantha Mandapa',270.4,74.2,214,36,100,[['Size','About 214 × 100 ft'],['Built','1611'],['Inside','Rearing yalis, horsemen and a large Nandi']],'Size taken from the 1911 plan. The mix of beasts is our arrangement.');
addPick('Meenakshi Nayaka Mandapa',367.9,-165.8,113,26,118,[['Pillars','110 in six rows'],['Known for','Yali pillars']],'We matched this hall to the plan by its six rows. The pillar count here is not exact.');
addPick('Sundareswarar shrine',-140,74,240,62,165,[['Tower','Gilded vimana'],['Layout','From the 1911 plan']],'Roof and vimana heights are estimates. The inner shrine is left closed.');
addPick('Meenakshi shrine',-221,-150,128,56,80,[['Tower','Gilded vimana'],['Layout','From the 1911 plan']],'Roof and vimana heights are estimates. The inner shrine is left closed.');

/* ---------- light ---------- */
const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?2048:4096);Object.assign(sun.shadow.camera,{left:-560,right:560,top:560,bottom:-560,near:100,far:2600});sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;
const sky=new THREE.HemisphereLight('#bcd8f0','#a08a68',.6),floods=[[-300,40,900],[-900,60,-200],[900,60,200],[100,60,-900]].map(p=>{const l=new THREE.DirectionalLight('#ffb765',0);l.position.set(...p);scene.add(l);return l});scene.add(sun,sun.target,sky);
const lamps=[0,1,2].map(()=>{const l=new THREE.PointLight('#ffd3a6',560,110,1.7);scene.add(l);return l}),ROOMS=[[[297.5,17,-175,560],[297.5,17,-260,560],[297.5,17,-352,1900]],[[53,17,-42,700],[53,17,-95,700],[72,19,-68.5,620]],[[200,22,-74.2,900],[265,22,-74.2,900],[332,22,-74.2,900]],[[332,17,165.8,480],[368,17,165.8,480],[404,17,165.8,480]],[[560,18,-70.4,600],[691,18,-70.4,800],[822,18,-70.4,600]],[[-90,13,300,330],[-86,13,238,330],[-81,13,170,360]],[[437,13,167.3,300],[453,13,167.3,300],[470,13,167.3,300]],[[80,12,156,260],[20,12,152,260],[-40,12,150,260]]];let room=-1;
function lightRoom(){let b=0,bd=1e9;ROOMS.forEach((r,i)=>{for(const p of r){const d=Math.hypot(p[0]-cam.position.x,p[1]-cam.position.y,p[2]-cam.position.z);if(d<bd){bd=d;b=i}}});if(b!=room){room=b;lamps.forEach((l,i)=>{const p=ROOMS[b][i];l.position.set(p[0],p[1],p[2]);l.intensity=p[3]})}}
const U={top:{value:C('#000')},hor:{value:C('#000')},sd:{value:new THREE.Vector3()},sc:{value:C('#fff')}};
const domeM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:K.NOISE_SRC+`uniform vec3 top,hor,sd,sc;varying vec3 d;void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(hor,top,pow(h,.52));float s=max(dot(v,normalize(sd)),0.);c+=sc*(pow(s,900.)*3.+pow(s,9.)*.16);vec2 q=v.xz/(h+.16);float cl=n3(vec3(q*1.1,1.))*.6+n3(vec3(q*2.7,4.))*.28+n3(vec3(q*6.,9.))*.12;c=mix(c,mix(hor,sc,.35)*1.12,smoothstep(.6,.84,cl)*.5*smoothstep(.02,.2,h));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
const domeS=new THREE.Mesh(new THREE.SphereGeometry(8000,32,20),domeM);scene.add(domeS);
const envS=new THREE.Scene();envS.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,16),domeM));const pm=new THREE.PMREMGenerator(R);let env;
const KEY=[[-.12,'#0a1430','#26304f','#5b78b8'],[0,'#33507e','#e59a62','#ff8a4a'],[.14,'#4d86c0','#f0cf9d','#ffc07a'],[.4,'#3f83c8','#c9dfe9','#fff0d8'],[1,'#2f74c0','#bcd9ea','#fff8ec']];
function setTime(h){
  const H=(h-12.2)/12*Math.PI,lat=9.92*Math.PI/180,dec=-14*Math.PI/180,alt=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(H),E=-Math.cos(dec)*Math.sin(H),N=Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(H);
  let i=0;while(i<KEY.length-2&&alt>KEY[i+1][0])i++;const t=THREE.MathUtils.clamp((alt-KEY[i][0])/(KEY[i+1][0]-KEY[i][0]),0,1),m=j=>C(KEY[i][j]).lerp(C(KEY[i+1][j]),t),day=THREE.MathUtils.smoothstep(alt,-.05,.22);
  U.top.value=m(1);U.hor.value=m(2);U.sc.value=m(3);U.sd.value.set(E,alt,-N);
  const d=new THREE.Vector3(E,Math.max(alt,.1),-N).normalize();if(alt<-.02)d.set(-.3,.75,.6).normalize();sun.position.copy(d).multiplyScalar(1300);sun.color=alt<-.02?C('#8fa9e0'):m(3);sun.intensity=lerp(.35,4.7,day);
  sky.intensity=lerp(.22,.7,day);sky.color=m(1).lerp(C('#fff'),.45);floods.forEach(l=>l.intensity=1.15*(1-THREE.MathUtils.smoothstep(alt,-.09,.05)));
  scene.fog.color=m(2);still.material.color.set(day>.3?'#4d6145':'#1a2320');water.material.uniforms.lit.value=lerp(.2,1,day);R.toneMappingExposure=lerp(.95,.9,day);
  env?.dispose();env=pm.fromScene(envS,0,.1,100);scene.environment=env.texture;scene.environmentIntensity=lerp(.5,.62,day);
  const hh=Math.floor(h),mm=Math.round((h-hh)*60)%60;$('clock').textContent=`${(hh+11)%12+1}:${String(mm).padStart(2,'0')} ${hh<12?'am':'pm'}`;R.shadowMap.needsUpdate=true;dirty=3;
}

/* ---------- detail level: chosen by you, or lowered by itself when frames are slow ---------- */
const LEVEL=[{n:'Low',pr:.8,near:42,h:.4,refl:0},{n:'Medium',pr:1.2,near:68,h:.7,refl:1},{n:'High',pr:1.75,near:100,h:1,refl:1}];let level=small?1:2,slow=0;
try{const v=localStorage.getItem('temple-detail');if(v)level=+v}catch(e){}
function setLevel(n,save){level=n;R.setPixelRatio(Math.min(devicePixelRatio,LEVEL[n].pr));fit();$('detail').textContent='Detail: '+LEVEL[n].n.toLowerCase();seen.set(1e9,0,0);slow=0;if(save)try{localStorage.setItem('temple-detail',n)}catch(e){}}
$('detail').onclick=()=>setLevel((level+2)%3,true);
/* ---------- camera and controls ---------- */
const orb=new OrbitControls(cam,R.domElement);Object.assign(orb,{enableDamping:true,dampingFactor:.09,maxPolarAngle:2.5,minDistance:6,maxDistance:2200,zoomToCursor:true});
let zoomFov=46,dirty=3,walk=false,fly=null,yaw=0,pitch=0;const keys={};
const VIEWS=[['South tower',[-8,9,652],[-78,79,396]],['Lotus tank',[78,13,170],[-34,44,396],64],['Bull and wedding',[-95,48,477],[-101,46,432]],['Guardians',[-78,43,464],[-78,42.5,432]],['Nataraja',[-49,45,466],[-55,43.5,432]],['Gateway',[-78,6,520],[-78,24,396]],['Flagstaff hall',[87,12.5,-63.5],[40,9.5,-70],64],['Shiva pillars',[52.5,8.5,-31.5],[53.5,9.5,-54],62],['Yalis',[166,9,-73],[270,13,-74.2],56],['Horsemen',[888,9,-100],[852,12,-70],52],['Kilikoondu',[-92.3,8.3,326],[-82,8.8,170],58],['Murals',[86,8.4,163],[20,8.8,152],62],['Goddesses',[482,7.6,167.3],[434,8.2,167.3],62],['Entrance',[548,15,190],[478,18,167.3],48],['1,000 pillars',[297,8.6,-150],[297.5,9.5,-300]],['East side',[640,120,170],[400,62,-70]],['Overview',[610,430,860],[0,10,20]]];
$('views').addEventListener('wheel',e=>{e.currentTarget.scrollLeft+=e.deltaY||e.deltaX},{passive:true});
$('views').innerHTML=VIEWS.map(v=>`<button aria-pressed="false">${v[0]}</button>`).join('');const vb=[...$('views').children];
function go(i,snap){const[,p,t,fv]=VIEWS[i];zoomFov=fv||46;fit();setWalk(false);$('info').hidden=true;const z=cam.aspect<.8&&(i<6&&i!=1||i>14||i==13)?1.45:1,T=new THREE.Vector3(...t),Q=new THREE.Vector3(...p).sub(T).multiplyScalar(z).add(T);Q.y=Math.max(Q.y,6);
  if(snap||matchMedia('(prefers-reduced-motion:reduce)').matches){cam.position.copy(Q);orb.target.copy(T);orb.update();fly=null}else fly={t:0,a:cam.position.clone(),b:Q,c:orb.target.clone(),d:T};
  vb.forEach((b,j)=>b.setAttribute('aria-pressed',i==j));dirty=3}
vb.forEach((b,i)=>b.onclick=()=>go(i));
function setWalk(on){if(on==walk)return;walk=on;orb.enabled=!on;$('walk').setAttribute('aria-pressed',on);$('pad').hidden=!on;dirty=3;
  if(on){fly=null;const d=cam.getWorldDirection(new THREE.Vector3());yaw=Math.atan2(-d.x,-d.z);pitch=0;cam.position.y=floor()+5.6;hint('Drag to look, use W A S D or the arrow keys to walk, hold Shift to go faster')}
  else{const d=cam.getWorldDirection(new THREE.Vector3());orb.target.copy(cam.position).addScaledVector(d,60)}}
const floor=()=>{const{x,z}=cam.position;return Math.abs(x-297.5)<120&&z>-380&&z<-130?3:x>-104&&x<138&&Math.abs(z-238)<94||x>-108&&x<-70&&z>130&&z<332?2.2:x>427&&x<479&&Math.abs(z-167)<31?1:Math.abs(x-270)<107&&Math.abs(z+74)<50||Math.abs(x-368)<56&&Math.abs(z-166)<59||Math.abs(x-691)<165&&Math.abs(z+70)<52?2:0};
$('walk').onclick=()=>setWalk(!walk);let ht;function hint(s){$('hint').textContent=s;$('hint').hidden=false;clearTimeout(ht);ht=setTimeout(()=>$('hint').hidden=true,7000)}
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;keys[e.code]=1;if(walk&&e.code.startsWith('Arrow'))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
document.querySelectorAll('#pad button').forEach(b=>{const s=v=>e=>{e.preventDefault();keys[b.dataset.k]=v};b.onpointerdown=s(1);b.onpointerup=b.onpointerleave=b.onpointercancel=s(0)});
let dn=null;const cv=R.domElement;cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY,e.clientX,e.clientY];if(walk)cv.setPointerCapture(e.pointerId);fly=null});
cv.addEventListener('pointermove',e=>{if(walk&&dn){yaw+=(e.clientX-dn[2])*.004;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-dn[3])*.004,-1.3,1.45);dn[2]=e.clientX;dn[3]=e.clientY;dirty=3}});
const ray=new THREE.Raycaster();cv.addEventListener('pointerup',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<6){ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=ray.intersectObjects(picks)[0];h?show(h.object.userData):$('info').hidden=true}dn=null});
function show(u){const s=$('info');s.hidden=false;s.querySelector('h2').textContent=u.id;s.querySelector('dl').innerHTML=u.rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');s.querySelector('p').textContent=u.note||''}
$('shut').onclick=()=>$('info').hidden=true;
const tags=picks.map(p=>{const b=document.createElement('button');b.className='tag';b.textContent=p.userData.id;b.onclick=()=>show(p.userData);b.hidden=true;$('tags').append(b);return b});
$('names').onclick=()=>{const on=$('names').getAttribute('aria-pressed')!='true';$('names').setAttribute('aria-pressed',on);dirty=3};
$('hour').oninput=e=>setTime(+e.target.value);
function fit(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?Math.max(58,zoomFov>55?zoomFov+12:0):zoomFov;cam.updateProjectionMatrix();dirty=3}addEventListener('resize',fit);
orb.addEventListener('change',()=>dirty=Math.max(dirty,2));
const v=new THREE.Vector3();
const seen=new THREE.Vector3(1e9,0,0),tiny=new THREE.WebGLRenderTarget(4,4);
function draw(){
  if(R.shadowMap.needsUpdate){for(const l of lods)l.g.pose(null,0,0);for(const h of heroes)if(h.m){h.m[0].visible=false;h.m[1].visible=true}seen.set(1e9,0,0);water.visible=false;R.setRenderTarget(tiny);R.render(scene,cam);R.setRenderTarget(null)}
  if(seen.distanceTo(cam.position)>5){seen.copy(cam.position);for(const l of lods)l.g.pose(l.g.parent.worldToLocal(cam.position.clone()),LEVEL[level].near,l.reach);R.info.render.frame++}
  for(const h of heroes)if(h.m){const n=cam.position.distanceTo(h.p)<(h.rock?60:170)*LEVEL[level].h;h.m[1].visible=n;h.m[0].visible=!n}
  lightRoom();pump();
  const tn=cam.position.distanceTo(tank.position)<330&&cam.position.y<160&&LEVEL[level].refl>0;water.visible=tn;still.visible=!tn;domeS.position.copy(cam.position);
  R.render(scene,cam);const on=$('names').getAttribute('aria-pressed')=='true',used=[];
  picks.map((p,i)=>[p.userData.top.distanceTo(cam.position),i]).sort((a,b)=>a[0]-b[0]).forEach(([,i])=>{v.copy(picks[i].userData.top).project(cam);const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight,w=picks[i].userData.id.length*4.2+12,ok=on&&(!picks[i].userData.small||picks[i].userData.top.distanceTo(cam.position)<120)&&v.z<1&&x>w&&x<innerWidth-w&&y>document.querySelector('header').offsetHeight+30&&y<innerHeight-90&&!used.some(u=>Math.abs(u[0]-x)<u[2]+w&&Math.abs(u[1]-y)<34);tags[i].hidden=!ok;if(ok){used.push([x,y,w]);tags[i].style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`}});
}
let last=0,was=false;function tick(t){const raw=t-last,dt=Math.min(.05,raw/1000);last=t;
  if(was&&!busy&&raw<9000&&!document.hidden){slow=raw>400?slow+6:raw>58?slow+1:Math.max(0,slow-.5);if(slow>22&&level>0){setLevel(level-1);hint('Lowered the detail so the view moves smoothly')}}was=dirty>1;
  if(fly){fly.t=Math.min(1,fly.t+dt/1.7);const s=fly.t*fly.t*(3-2*fly.t);cam.position.lerpVectors(fly.a,fly.b,s);cam.position.y+=Math.sin(s*Math.PI)*Math.max(0,fly.a.distanceTo(fly.b)-60)*.16;orb.target.lerpVectors(fly.c,fly.d,s);if(fly.t==1)fly=null;dirty=3}
  if(walk){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);if(f||r){const s=dt*(keys.ShiftLeft?60:22);cam.position.x+=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*s;cam.position.z+=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*s;cam.position.y=lerp(cam.position.y,floor()+5.6,.2);dirty=3}cam.rotation.set(pitch,yaw,0,'YXZ')}
  else{orb.update();if(cam.position.y<5&&!fly)cam.position.y=5}
  if(dirty>0){dirty--;draw()}requestAnimationFrame(tick)}
for(const id of['walk','names','detail','sun'])$('tools').append($(id));
const bar=new ResizeObserver(()=>document.documentElement.style.setProperty('--f',document.querySelector('footer').offsetHeight+'px'));bar.observe(document.querySelector('footer'));
setLevel(level);setTime(+$('hour').value);go(0,true);$('load').remove();loadHalls().then(()=>{partsIn=true;dirty=3});hint($('hint').textContent);
window.temple={go,setTime,draw,R,TOWERS,cam,orb,scene};
if(!location.search.includes('still'))requestAnimationFrame(tick);

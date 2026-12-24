// Painted ceilings and wall paintings, drawn in code in the flat, outlined manner of Nayaka-period temple painting.
import * as THREE from 'three';
const RED='#8e2f22',OCH='#d8a13c',CRM='#ecd9ac',GRN='#3c6b4d',BLU='#4a7894',BLK='#2a1d18',PNK='#cf8f86',WHT='#f3e8cc',ORG='#c9692f';
let s=11;const rn=()=>{s=(s*48271)%2147483647;return s/2147483647};
const tex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  g.globalAlpha=.16;for(let i=0;i<w*h/900;i++){g.fillStyle=rn()<.5?'#3a2a1c':'#f5e6c4';g.beginPath();g.arc(rn()*w,rn()*h,rn()*3.2,0,7);g.fill()}g.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
function petals(g,R0,R1,n,a,b){for(let i=0;i<n;i++){g.save();g.rotate(i/n*Math.PI*2);g.beginPath();g.moveTo(0,-R0);const w=Math.PI*(R0+R1)/2/n*1.05;g.bezierCurveTo(w,-R0-(R1-R0)*.35,w*.9,-R0-(R1-R0)*.75,0,-R1);g.bezierCurveTo(-w*.9,-R0-(R1-R0)*.75,-w,-R0-(R1-R0)*.35,0,-R0);g.fillStyle=i%2?a:b;g.fill();g.strokeStyle=BLK;g.lineWidth=1.6;g.stroke();g.beginPath();g.moveTo(0,-R0-(R1-R0)*.2);g.lineTo(0,-R0-(R1-R0)*.72);g.strokeStyle=CRM;g.stroke();g.restore()}}
export const ceiling=(v=0)=>tex(512,512,(g,W)=>{
  const P=[[RED,OCH,GRN,CRM,BLU],[GRN,CRM,RED,OCH,PNK],[BLU,OCH,RED,WHT,ORG]][v];g.fillStyle=P[0];g.fillRect(0,0,W,W);
  [[0,CRM,10],[12,P[2],16],[30,BLK,3]].forEach(([o,c,l])=>{g.strokeStyle=c;g.lineWidth=l;g.strokeRect(o+l/2,o+l/2,W-2*o-l,W-2*o-l)});
  for(let i=0;i<32;i++)for(const q of[0,1,2,3]){g.save();g.translate(W/2,W/2);g.rotate(q*Math.PI/2);g.translate(-W/2+i*16+8,-W/2+20);g.fillStyle=i%2?OCH:WHT;g.beginPath();g.arc(0,0,4,0,7);g.fill();g.restore()}
  g.save();g.translate(W/2,W/2);
  for(let q=0;q<4;q++){g.save();g.rotate(q*Math.PI/2);g.translate(-182,-182);g.rotate(-Math.PI/4);petals(g,4,48,7,P[1],P[4]);g.fillStyle=CRM;g.beginPath();g.arc(0,0,9,0,7);g.fill();g.restore()}
  [[208,CRM],[203,P[2]],[190,BLK],[187,P[3]]].forEach(([r,c])=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,7);g.fill()});
  petals(g,132,184,28,P[4],P[1]);g.fillStyle=P[2];g.beginPath();g.arc(0,0,132,0,7);g.fill();petals(g,84,130,18,P[3],PNK);g.fillStyle=OCH;g.beginPath();g.arc(0,0,84,0,7);g.fill();petals(g,34,80,12,RED,WHT);g.fillStyle=GRN;g.beginPath();g.arc(0,0,34,0,7);g.fill();petals(g,6,30,8,OCH,CRM);g.fillStyle=RED;g.beginPath();g.arc(0,0,8,0,7);g.fill();g.restore()},true);
const ink=(g,l=2)=>{g.strokeStyle=BLK;g.lineWidth=l;g.lineJoin=g.lineCap='round'};
function limb(g,pts,w,c){g.lineCap=g.lineJoin='round';for(const[l,k]of[[w+3,BLK],[w,c]]){g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.lineWidth=l;g.strokeStyle=k;g.stroke()}}
// a person standing at x,y with height h, facing d (1 right, -1 left)
function man(g,x,y,h,skin,cloth,{d=1,crown=true,arms=[[.16,-.55,.28,-.62]],sit=false,dance=false,fem=false,halo=false}={}){
  g.save();g.translate(x,y);g.scale(h*d,h);const L=.012*1,u=1/h;const lw=w=>w;
  const li=(p,w,c)=>limb({__proto__:null},p,w,c);
  const line=(p,w,c)=>{for(const[l,k]of[[w+2.6*u,BLK],[w,c]]){g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(q=>g.lineTo(...q));g.lineWidth=l;g.strokeStyle=k;g.stroke()}};
  const blob=(a,b,rx,ry,c)=>{g.beginPath();g.ellipse(a,b,rx,ry,0,0,7);g.fillStyle=c;g.fill();g.strokeStyle=BLK;g.lineWidth=1.4*u;g.stroke()};
  if(halo)blob(.02,-.84,.15,.15,OCH);
  arms.slice(1).forEach(([a,b,c,e])=>line([[0,-.66],[a,b],[c,e]],.045,skin));
  if(sit){line([[-.02,-.36],[.2,-.36],[.02,-.27]],.11,cloth);line([[0,-.36],[-.17,-.33],[.08,-.27]],.11,cloth)}
  else if(dance){line([[0,-.44],[-.08,-.24],[-.02,-.02]],.09,cloth);line([[0,-.44],[.17,-.42],[.27,-.24]],.09,cloth)}
  else{line([[-.03,-.42],[-.05,-.03],[.0,-.01]],.09,cloth);line([[.04,-.42],[.06,-.03],[.12,-.01]],.09,cloth);if(fem){g.beginPath();g.moveTo(-.09,-.46);g.lineTo(-.13,-.05);g.lineTo(.13,-.05);g.lineTo(.09,-.46);g.closePath();g.fillStyle=cloth;g.fill();g.strokeStyle=BLK;g.lineWidth=1.6*u;g.stroke();for(let i=1;i<6;i++){g.beginPath();g.moveTo(-.09-.007*i,-.46+.07*i);g.lineTo(.09+.007*i,-.46+.07*i);g.strokeStyle=CRM;g.lineWidth=1.6*u;g.stroke()}}}
  line([[0,-.46],[0,-.66]],.13,skin);blob(0,-.655,.095,.05,skin);if(fem)blob(.035,-.62,.036,.034,OCH);line([[-.07,-.46],[.07,-.46]],.028,OCH);
  arms.slice(0,1).forEach(([a,b,c,e])=>line([[.02,-.66],[a,b],[c,e]],.05,skin));
  line([[-.04,-.7],[.03,-.67],[.07,-.7]],.014,WHT);line([[0,-.7],[0,-.76]],.05,skin);
  blob(.02,-.825,.07,.075,skin);g.fillStyle=skin;g.beginPath();g.moveTo(.08,-.85);g.lineTo(.115,-.815);g.lineTo(.08,-.80);g.fill();
  g.beginPath();g.ellipse(.045,-.835,.03,.014,0,0,7);g.fillStyle=WHT;g.fill();g.beginPath();g.arc(.052,-.835,.01,0,7);g.fillStyle=BLK;g.fill();g.beginPath();g.moveTo(.01,-.862);g.quadraticCurveTo(.05,-.885,.085,-.86);g.strokeStyle=BLK;g.lineWidth=2*u;g.stroke();
  if(crown){g.beginPath();g.moveTo(-.055,-.87);g.lineTo(-.03,-1.02);g.lineTo(.0,-1.07);g.lineTo(.045,-1.02);g.lineTo(.08,-.88);g.closePath();g.fillStyle=OCH;g.fill();g.strokeStyle=BLK;g.lineWidth=1.6*u;g.stroke();line([[-.05,-.9],[.075,-.9]],.012,RED);line([[-.035,-.97],[.055,-.97]],.01,GRN)}else blob(-.03,-.88,.06,.05,BLK);
  g.restore()}
function shrine(g,x,y,w,h,c=OCH){ink(g);g.fillStyle=CRM;for(const s of[-1,1]){g.fillRect(x+s*w/2-5,y-h*.62,10,h*.62);g.strokeRect(x+s*w/2-5,y-h*.62,10,h*.62)}for(let i=0;i<4;i++){const W=w*(1.25-.27*i),Y=y-h*(.62+.1*i);g.fillStyle=[c,RED,GRN,c][i];g.beginPath();g.rect(x-W/2,Y-h*.1,W,h*.1);g.fill();g.stroke()}g.fillStyle=OCH;g.beginPath();g.moveTo(x-6,y-h*1.02);g.lineTo(x,y-h*1.12);g.lineTo(x+6,y-h*1.02);g.fill();g.stroke()}
function tree(g,x,y,h){limb(g,[[x,y],[x+3,y-h*.6]],7,'#6d4a30');for(let i=0;i<26;i++){const a=rn()*6.28,r=h*.27*Math.sqrt(rn());g.save();g.translate(x+3+Math.cos(a)*r,y-h*.72+Math.sin(a)*r*.9);g.rotate(a);g.beginPath();g.ellipse(0,0,h*.09,h*.035,0,0,7);g.fillStyle=i%3?GRN:'#6f9a55';g.fill();ink(g,1);g.stroke();g.restore()}}
function beast(g,x,y,h,c,kind,d=1){g.save();g.translate(x,y);g.scale(d,1);const e=kind=='elephant';for(const p of[-.42,-.2,.2,.42])limb(g,[[p*h,-.45*h],[p*h+(p>0?4:-2),0]],h*(e?.17:.09),c);g.beginPath();g.ellipse(0,-.56*h,h*(e?.62:.52),h*(e?.33:.2),0,0,7);g.fillStyle=c;g.fill();ink(g);g.stroke();
  if(e){g.beginPath();g.ellipse(.62*h,-.72*h,.25*h,.24*h,0,0,7);g.fill();g.stroke();limb(g,[[.8*h,-.68*h],[.92*h,-.4*h],[.86*h,-.16*h],[.98*h,-.1*h]],h*.1,c);g.beginPath();g.ellipse(.48*h,-.7*h,.14*h,.2*h,0,0,7);g.fillStyle=PNK;g.fill();g.stroke();limb(g,[[.78*h,-.56*h],[.98*h,-.52*h]],4,WHT)}
  else{limb(g,[[.4*h,-.6*h],[.62*h,-.95*h]],h*.18,c);limb(g,[[.62*h,-.97*h],[.86*h,-.84*h]],h*.13,c);limb(g,[[-.5*h,-.6*h],[-.72*h,-.3*h]],5,BLK);limb(g,[[.33*h,-.78*h],[.55*h,-1.08*h]],5,RED)}
  g.fillStyle=RED;g.fillRect(-.24*h,-.8*h,.44*h,.3*h);ink(g,2);g.strokeRect(-.24*h,-.8*h,.44*h,.3*h);g.fillStyle=BLK;g.beginPath();g.arc((e?.68:.68)*h,(e?-.78:-.95)*h,2.6,0,7);g.fill();g.restore()}
const SC=[
 (g,y)=>{tree(g,192,y,190);man(g,95,y,150,BLU,OCH,{arms:[[.16,-.52,.34,-.55],[-.18,-.66,-.24,-.86]],halo:true});man(g,190,y,128,GRN,RED,{fem:true,arms:[[.14,-.5,.28,-.56]],halo:true});man(g,290,y,150,WHT,PNK,{d:-1,arms:[[.16,-.52,.36,-.5],[-.18,-.66,-.24,-.86]],halo:true})},
 (g,y)=>{g.beginPath();g.arc(192,y-88,84,0,7);g.lineWidth=9;g.strokeStyle=ORG;g.stroke();for(let i=0;i<26;i++){const a=i/26*6.283;g.fillStyle=OCH;g.beginPath();g.arc(192+93*Math.cos(a),y-88+93*Math.sin(a),6,0,7);g.fill()}man(g,186,y-12,142,'#7fa38f',ORG,{dance:true,arms:[[.14,-.52,.3,-.46],[-.2,-.6,-.32,-.72],[.2,-.66,.32,-.82]]});man(g,58,y,104,PNK,GRN,{fem:true});man(g,330,y,104,CRM,BLU,{d:-1,crown:false})},
 (g,y)=>{shrine(g,192,y,130,190);g.fillStyle=RED;g.fillRect(150,y-36,84,36);ink(g);g.strokeRect(150,y-36,84,36);man(g,190,y-8,140,GRN,RED,{fem:true,sit:true,halo:true,arms:[[.16,-.52,.24,-.66],[-.16,-.5,-.22,-.4]]});for(const q of[-1,1]){man(g,192+q*105,y,112,CRM,q>0?ORG:BLU,{fem:true,d:-q,arms:[[.14,-.6,.24,-.8]]});man(g,192+q*160,y,104,PNK,GRN,{fem:true,d:-q})}},
 (g,y)=>{beast(g,130,y,104,'#8d8f92','elephant',1);man(g,120,y-82,74,CRM,GRN,{sit:true});man(g,300,y,146,PNK,OCH,{d:-1,arms:[[.2,-.62,.36,-.64],[-.1,-.6,.1,-.66]]});limb(g,[[245,y-160],[232,y-95],[245,y-30]],5,OCH);tree(g,360,y,130)},
 (g,y)=>{g.fillStyle=BLU;g.fillRect(12,y-52,360,52);ink(g,1.5);for(let r=0;r<4;r++)for(let i=0;i<12;i++){g.beginPath();g.arc(28+i*31+(r%2)*15,y-46+r*13,12,3.4,6);g.strokeStyle=WHT;g.stroke()}g.beginPath();g.moveTo(70,y-52);g.quadraticCurveTo(190,y-8,310,y-52);g.closePath();g.fillStyle=ORG;g.fill();ink(g);g.stroke();man(g,140,y-40,112,PNK,GRN,{crown:false,arms:[[.18,-.5,.36,-.3]]});man(g,235,y-40,118,WHT,RED,{halo:true,d:-1});for(const[x,k]of[[90,OCH],[200,PNK],[330,OCH]]){g.beginPath();g.ellipse(x,y-14,20,8,0,0,7);g.fillStyle=k;g.fill();g.stroke();g.beginPath();g.moveTo(x-18,y-14);g.lineTo(x-32,y-23);g.lineTo(x-32,y-5);g.fill();g.stroke()}},
 (g,y)=>{[[80,WHT],[185,'#b98a5a'],[285,WHT]].forEach(([x,c])=>beast(g,x,y,82,c,'horse',1));man(g,185,y-58,92,BLU,OCH,{sit:true,halo:true});man(g,350,y,122,CRM,RED,{d:-1})},
 (g,y)=>{shrine(g,120,y,120,200,ORG);g.fillStyle=BLK;g.beginPath();g.ellipse(120,y-46,20,34,0,0,7);g.fill();g.fillStyle=OCH;g.fillRect(84,y-24,72,24);ink(g);g.strokeRect(84,y-24,72,24);[215,275,335].forEach((x,i)=>man(g,x,y,118,[PNK,CRM,BLU][i],[GRN,RED,OCH][i],{d:-1,crown:i==0,arms:[[.12,-.55,.2,-.72],[.14,-.52,.22,-.7]]}))},
 (g,y)=>{g.fillStyle=OCH;g.fillRect(60,y-52,96,52);ink(g);g.strokeRect(60,y-52,96,52);man(g,108,y-24,138,PNK,GRN,{sit:true,arms:[[.16,-.5,.3,-.6]]});man(g,220,y,128,CRM,ORG,{d:-1,crown:false,arms:[[.12,-.55,.2,-.72]]});man(g,285,y,122,PNK,BLU,{d:-1});tree(g,345,y,170)}];
export const mural=(from=0)=>tex(3072,320,(g,W,H)=>{for(let i=0;i<8;i++){g.save();g.translate(i*384,0);g.beginPath();g.rect(0,0,384,H);g.clip();const bg=[RED,'#c9a35a','#5c7f72','#a8553a'][(i+from)%4];g.fillStyle=bg;g.fillRect(0,0,384,H);g.fillStyle='#00000018';for(let k=0;k<30;k++){g.beginPath();g.arc(rn()*384,rn()*250,2.4,0,7);g.fill()}
   for(let k=0;k<12;k++){g.fillStyle=WHT;g.beginPath();g.arc(16+k*32,44,14,0,Math.PI);g.fill();g.fillStyle=k%2?GRN:ORG;g.beginPath();g.arc(16+k*32,44,7,0,Math.PI);g.fill()}
   g.fillStyle=GRN;g.fillRect(0,262,384,20);SC[(i+from)%8](g,268);
   g.fillStyle=OCH;g.fillRect(0,0,384,22);g.fillRect(0,282,384,38);g.fillStyle=RED;for(let k=0;k<24;k++){g.beginPath();g.arc(8+k*16,301,5,0,7);g.fill();g.beginPath();g.arc(8+k*16,11,4,0,7);g.fill()}g.fillStyle=CRM;g.fillRect(0,0,8,H);g.fillRect(376,0,8,H);ink(g,3);g.strokeRect(8,22,368,260);g.restore()}},true);

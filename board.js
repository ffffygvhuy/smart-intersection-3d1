import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {box,cv,drawDigit} from './street.js';
// Units are centimetres. Parts follow the component list in section 9.
const P=.254,M=(c,r=.5,m=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x});
export function buildBoard(renderer){
 const S=new THREE.Scene();S.background=new THREE.Color(0x6d6258);S.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.5;
 const L=new THREE.DirectionalLight(0xfff4e6,2.6);L.position.set(-12,24,9);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:5,far:50});L.shadow.bias=-.0005;L.shadow.normalBias=.02;S.add(L);
 const wood=cv(1024,1024,(g,w)=>{g.fillStyle='#8a6a4c';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){g.strokeStyle=`rgba(${i%2?'50,30,15':'190,150,110'},${Math.random()*.12})`;g.lineWidth=1+Math.random()*3;const y=Math.random()*w;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w/3,y+18*Math.random(),w/1.5,y-18*Math.random(),w,y);g.stroke()}});
 const desk=new THREE.Mesh(new THREE.PlaneGeometry(90,90),M(0xffffff,.55,0,{map:wood}));desk.rotation.x=-Math.PI/2;desk.receiveShadow=true;S.add(desk);
 // breadboards: 63 columns, rails + a-e / f-j
 const COL=63,W=17,D=5.6,H=.85,rows=[-2.45,-2.2,-1.65,-1.396,-1.142,-.888,-.634,.634,.888,1.142,1.396,1.65,2.2,2.45];
 const face=cv(2720,896,(g,w,h)=>{g.fillStyle='#f1efe8';g.fillRect(0,0,w,h);const k=w/W,X=x=>(x+W/2)*k,Y=z=>(z+D/2)*k;g.fillStyle='#d6d3ca';g.fillRect(0,Y(-.15),w,.3*k);
  g.lineWidth=4;for(const[z,c]of[[-2.62,'#2867b8'],[-2.03,'#cc2b2b'],[2.03,'#2867b8'],[2.62,'#cc2b2b']]){g.strokeStyle=c;g.beginPath();g.moveTo(40,Y(z));g.lineTo(w-40,Y(z));g.stroke()}
  for(const z of rows)for(let c=0;c<COL;c++){if(Math.abs(z)>2&&c%6==5)continue;const x=X((c-31)*P),y=Y(z);g.fillStyle='#c9c6bc';g.fillRect(x-9,y-9,18,18);g.fillStyle='#2b2b2b';g.fillRect(x-6,y-6,12,12)}
  g.fillStyle='#77746c';g.font='18px Arial';g.textAlign='center';for(let c=0;c<COL;c+=5)g.fillText(c+1,X((c-31)*P),Y(-1.82))});
 const white=M(0xefede6,.6);const bz=[-9,-3,3,9];
 for(const z of bz){const m=new THREE.Mesh(new THREE.BoxGeometry(W,H,D),[white,white,M(0xffffff,.6,0,{map:face}),white,white,white]);m.position.set(0,H/2,z);m.castShadow=m.receiveShadow=true;S.add(m)}
 const at=(b,c,z)=>new THREE.Vector3((c-31)*P,H,bz[b]+z);
 // DIP chips
 const body=M(0x1a1b1d,.55),tin=M(0xc9cbcc,.3,.9),chipAt={};
 const chip=(id,label,b,c,pins)=>{const n=pins/2,w=n*P+.05,x=(c-31)*P+(n-1)*P/2,G=new THREE.Group();G.position.set(x,H,bz[b]);S.add(G);box(G,w,.34,1,body,0,.3,0);
  const t=cv(512,150,(g,W,h)=>{g.fillStyle='#1a1b1d';g.fillRect(0,0,W,h);g.fillStyle='#d9d9d4';g.font='600 66px Arial';g.textAlign='center';g.fillText(label,W/2,80);g.font='34px Arial';g.fillText('ELE143',W/2,126);g.fillStyle='#08080a';g.beginPath();g.arc(0,75,26,0,7);g.fill()});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w-.04,.94),M(0xffffff,.6,0,{map:t}));f.rotation.x=-Math.PI/2;f.position.y=.473;G.add(f);
  for(let i=0;i<n;i++)for(const s of[1,-1]){const px=(i-(n-1)/2)*P;box(G,.12,.05,.16,tin,px,.3,s*.56,false);box(G,.06,.34,.04,tin,px,.13,s*.63,false)}
  chipAt[id]={b,c,n};
  // decoupling cap + supply wires for every chip
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),M(0xc98a2d,.5));cap.scale.set(1,1,.45);cap.position.copy(at(b,c+n+.5,-1.142)).add(new THREE.Vector3(0,.32,0));cap.castShadow=true;S.add(cap);leg(at(b,c+n,-1.142),.22);leg(at(b,c+n+1,-1.142),.22);
  wire(at(b,c,-1.396),at(b,c,-2.2),0xc62222,.5);wire(at(b,c+n-1,1.396),at(b,c+n-1,2.2),0x1b1b1d,.5)};
 function leg(p,h){const m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,h,6),tin);m.position.copy(p);m.position.y+=h/2;S.add(m)}
 const live=[];
 function wire(a,b,color,h,sig){const m=a.clone().lerp(b,.5);const lift=h??Math.min(2.6,.7+a.distanceTo(b)*.16);const c=new THREE.CatmullRomCurve3([a,a.clone().lerp(b,.08).setY(a.y+lift*.75),m.setY(a.y+lift),b.clone().lerp(a,.08).setY(b.y+lift*.75),b]);const mat=M(color,.45,0,{emissive:color,emissiveIntensity:0});const t=new THREE.Mesh(new THREE.TubeGeometry(c,28,.055,8),mat);t.castShadow=true;S.add(t);if(sig)live.push([mat,sig]);return t}
 const res=(b,c,z,bands,span=4)=>{const G=new THREE.Group();G.position.copy(at(b,c+span/2,z)).add(new THREE.Vector3(0,.2,0));S.add(G);const cyl=(r,l,m,x)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,14),m);q.rotation.z=Math.PI/2;q.position.x=x;q.castShadow=true;G.add(q)};cyl(.11,.56,M(0xd8bd8c,.6),0);cyl(.025,span*P,tin,0);bands.forEach((k,i)=>cyl(.114,.05,M(k,.6),-.2+i*.12));for(const e of[0,span])leg(at(b,c+e,z),.2)};
 const O=0xe06a18,BR=0x6b3a1c,BK=0x111111,Y=0xf0c419,V=0x6a3aa0,GD=0xc9a227;const r330=[O,O,BR,GD],r47k=[Y,V,O,GD],r10k=[BR,BK,O,GD];

 // board 0: clock, counter, inverter, pedestrian latch
 chip('555','NE555P',0,9,8);res(0,2,1.142,r47k);res(0,2,.888,r47k);
 {const m=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.75,24),[M(0x20345e,.4),M(0xc2c6c9,.35,.8),body]);m.position.copy(at(0,16,1.6)).add(new THREE.Vector3(0,.45,0));m.castShadow=true;S.add(m);const c=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),M(0xc98a2d,.5));c.scale.z=.5;c.position.copy(at(0,6,-.888)).add(new THREE.Vector3(0,.25,0));S.add(c)}
 chip('c1','SN7476N',0,19,16);chip('c2','SN7476N',0,30,16);chip('inv','SN7404N',0,41,14);chip('ped','SN7474N',0,51,14);
 // board 1: gates
 chip('a1','SN7408N',1,2,14);chip('a2','SN7408N',1,13,14);chip('a3','SN7408N',1,24,14);chip('a4','SN7408N',1,35,14);chip('o1','SN7432N',1,46,14);
 // board 2: OR, XOR, adder, display driver
 chip('o2','SN7432N',2,2,14);chip('x','SN7486N',2,13,14);chip('add','SN74283N',2,24,16);chip('bcd','SN7447AN',2,36,16);for(let i=0;i<7;i++)res(2,48,-1.65+(i>4?i-5+9:i)*.254,r330);
 // board 3: outputs and inputs
 const leds={};const led=(id,col,c,z,label)=>{const m=M(col,.25,0,{emissive:col,emissiveIntensity:0,transparent:true,opacity:.86});const p=at(3,c,z),G=new THREE.Group();G.position.copy(p);S.add(G);const a=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.42,24),m),d=new THREE.Mesh(new THREE.SphereGeometry(.25,24,12,0,6.3,0,1.571),m),r=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.08,24),m);a.position.y=.55;d.position.y=.76;r.position.y=.34;a.castShadow=true;G.add(a,d,r);leg(p.clone().setX(p.x-.1),.36);leg(p.clone().setX(p.x+.1),.36);
  const l=new THREE.PointLight(col,0,3.2,1.8);l.position.y=1.1;G.add(l);leds[id]=[m,l,new THREE.Color(col),new THREE.Color(col).multiplyScalar(id=='WALK'?.35:.16)];tag(label,p.x,bz[3]+z+.52)};
 function tag(t,x,z,w=.95){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,.36),M(0xffffff,.8,0,{map:cv(256,96,(g,W,h)=>{g.fillStyle='#fffdf4';g.fillRect(0,0,W,h);g.fillStyle='#111';g.font='bold 80px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,W/2,h/2+4,W-14)})}));q.rotation.x=-Math.PI/2;q.position.set(x,H+.012,z);q.receiveShadow=true;S.add(q)}
 const RR=0xff1e14,YY=0xffb300,GG=0x10d860;
 led('MR',RR,3,-1.2,'MR');led('MY',YY,7,-1.2,'MY');led('MG',GG,11,-1.2,'MG');led('SR',RR,17,-1.2,'SR');led('SY',YY,21,-1.2,'SY');led('SG',GG,25,-1.2,'SG');led('WALK',0xf2f6ff,31,-1.2,'WALK');
 led('q3',0x2f7bff,37,-1.2,'q3');led('q2',0x2f7bff,41,-1.2,'q2');led('q1',0x2f7bff,45,-1.2,'q1');led('q0',0x2f7bff,49,-1.2,'q0');
 for(const c of[2,6,10,16,20,24,30,36,40,44,48])res(3,c-1,1.142,r330,3);
 // 7-segment
 const sc=document.createElement('canvas');sc.width=120;sc.height=190;const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;box(S,1.3,.8,1.95,M(0x222426,.5),at(3,57,0).x,H+.45,bz[3]-.55);{const f=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.85),new THREE.MeshBasicMaterial({map:st,toneMapped:false}));f.rotation.x=-Math.PI/2;f.position.set(at(3,57,0).x,H+.856,bz[3]-.55);S.add(f)}
 // button and switch sit on the pedestrian board's free side: board 3 front rows
 const hits=[];const bp=at(3,56,1.55);box(S,1.1,.35,1.1,M(0x24262a,.5),bp.x,H+.2,bp.z);const btn=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.35,28),M(0x1464d2,.35));btn.position.set(bp.x,H+.5,bp.z);btn.castShadow=true;S.add(btn);btn.userData.hit='req';hits.push(btn);tag('REQ',bp.x-1.1,bp.z);
 const sp=at(1,58.5,.4);box(S,1.2,.5,2,M(0x24262a,.5),sp.x,H+.27,sp.z);const lever=box(S,.5,.5,.75,M(0xd3222a,.35),sp.x,H+.65,sp.z+.45);lever.userData.hit='em';hits.push(lever);const plate=box(S,1.2,.02,2,M(0x24262a,.5),sp.x,H+.53,sp.z);plate.userData.hit='em';hits.push(plate);tag('EM',sp.x,sp.z+1.35);res(1,53,1.65,r10k,3);res(0,59,1.396,r10k,3);
 // signal wires between blocks: colour glows while the signal is 1
 const pin=(id,i,s=1)=>{const k=chipAt[id];return at(k.b,k.c+i%k.n,s*(1.142+.254*(i%2)))};const W1=(a,b,c,f)=>wire(a,b,c,null,f),ld=(c)=>at(3,c,-1.65);
 const g=k=>o=>o[k];
 W1(pin('555',2),pin('c1',0),0xf2f2ee,o=>o.CLK);W1(pin('555',3),pin('c2',1),0xf2f2ee,o=>o.CLK);
 [['c1',2,'a1',1,'q0',0x35a7ff],['c1',5,'a1',3,'q1',0x4fd07a],['c2',3,'a1',5,'q2',0xffd23c],['c2',6,'a2',1,'q3',0xff8a3c],['c1',6,'x',1,'q1',0x4fd07a],['c2',4,'x',3,'q2',0xffd23c],['c2',5,'o1',2,'q2',0xffd23c],['c1',4,'inv',3,'q0',0x35a7ff],['c2',7,'inv',4,'q3',0xff8a3c]].forEach(([a,i,b,j,s,c])=>W1(pin(a,i),pin(b,j,-1),c,g(s)));
 [['a1',2,'c1',1,'T1'],['a1',4,'c2',0,'T2'],['a1',6,'c2',2,'T3']].forEach(([a,i,b,j,s])=>W1(pin(a,i,-1),pin(b,j),0xb58cff,g(s)));
 W1(at(1,57,-1.142),pin('inv',0),0xe0e0e0,g('EM'));W1(pin('inv',1),pin('a3',2,-1),0xc77f4a,o=>o.EM^1);W1(pin('inv',5),pin('add',2,-1),0x35a7ff,o=>o.q0^1);
 W1(pin('ped',2),pin('a4',3,-1),0xff6fb0,g('Q'));W1(at(3,53,1.396),pin('ped',5),0xff6fb0,g('REQ'));
 W1(pin('x',4),pin('a3',5,-1),0x6fe3d0,o=>o.q1^o.q2);
 W1(pin('o1',4),ld(12),GG,g('MG'));W1(pin('a2',3),ld(8),YY,g('MY'));W1(pin('a2',5),ld(4),RR,g('MR'));W1(pin('o2',3),ld(18),RR,g('SR'));W1(pin('a4',1),ld(22),YY,g('SY'));W1(pin('a3',4),ld(26),GG,g('SG'));W1(pin('a4',4),ld(32),0xf2f6ff,g('WALK'));
 [0,1,2,3].forEach(i=>W1(pin('add',i+2),pin('bcd',i+1),0x9fb4c8,o=>o.D>>i&1));
 [...'abcdefg'].forEach((s,i)=>W1(at(2,52+i%2,-1.65+(i>4?i-5+9:i)*.254),at(3,54+i%7,-1.65),0xd9563c,o=>o.segs.includes(s)));
 return{S,hits,set(o){drawDigit(sc.getContext('2d'),120,190,o.segs);st.needsUpdate=true;for(const k in leds){leds[k][0].color.copy(leds[k][o[k]?2:3]);leds[k][0].emissiveIntensity=o[k]?.95:0;leds[k][1].intensity=o[k]?1.2:0}for(const[m,f]of live)m.emissiveIntensity=f(o)?.6:0;btn.position.y=H+(o.REQ?.4:.5);lever.position.z=sp.z+(o.EM?-.45:.45)}};
}

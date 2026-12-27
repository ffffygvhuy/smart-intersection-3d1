import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MAIN,SIDE,STOP_M,STOP_S,cv} from './street.js';

const NAMES=['leon','peugeot308','scenic','focus','beetle','ambulance'];
export const LEON_PLATE={letters:'أ ج ص',digits:'٩٧٢٨'};   // 9728
export async function loadCars(progress){
 // models are GLB bytes in base64 modules: public links do not serve .glb files
 const L=new GLTFLoader(),out={};let got=0;progress(0);
 await Promise.all(NAMES.map(async n=>{const{default:d}=await import(`./models/${n}.js`);const b=Uint8Array.from(atob(d),c=>c.charCodeAt(0));out[n]=(await L.parseAsync(b.buffer,'')).scene;progress(++got/NAMES.length)}));
 const t=await new THREE.TextureLoader().loadAsync('models/ambulance.jpg');t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 out.ambulance.traverse(o=>{if(o.isMesh)o.material.map=t});
 for(const k in out)out[k].traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.material.name=='paint')o.material=new THREE.MeshPhysicalMaterial({color:o.material.color,metalness:o.material.metalness,roughness:.38,clearcoat:1,clearcoatRoughness:.04,side:THREE.DoubleSide,name:'paint'})}});
 return out;
}
function plate(){return cv(1024,512,(g,w,h)=>{const F='Cairo,"Noto Sans Arabic",Tahoma,Arial,sans-serif';g.fillStyle='#f2f4f4';g.fillRect(0,0,w,h);g.fillStyle='#1b75bb';g.fillRect(0,0,w,136);g.strokeStyle='#111';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);
 g.fillStyle='#fff';g.textBaseline='middle';g.direction='ltr';g.textAlign='left';g.font='bold 84px Arial,sans-serif';g.fillText('EGYPT',60,76);g.direction='rtl';g.textAlign='right';g.font='bold 92px '+F;g.fillText('مصر',w-60,74);
 g.fillStyle='#111';g.fillRect(w/2-5,136,10,h-140);g.textAlign='center';
 const put=(ch,x0,x1,size)=>ch.forEach((c,i)=>{g.font=`bold ${size}px ${F}`;g.fillText(c,x0+(x1-x0)*(i+.5)/ch.length,322)});
 put([...LEON_PLATE.digits],40,492,230);put(LEON_PLATE.letters.split(' ').reverse(),540,990,190)})}

export function makeTraffic(S,lib){
 const LANES=[{ax:'x',d:1,o:4.8},{ax:'x',d:1,o:1.6},{ax:'x',d:-1,o:-1.6},{ax:'x',d:-1,o:-4.8},{ax:'z',d:-1,o:2},{ax:'z',d:1,o:-2}].map(l=>({...l,cars:[],stop:l.ax=='x'?STOP_M:STOP_S,box:l.ax=='x'?SIDE+1:MAIN+1}));
 const len={leon:4.3,peugeot308:4.28,scenic:4.4,focus:4.35,beetle:4.1,ambulance:6},END=82;
 const add=(li,kind,s,color)=>{const G=new THREE.Group(),m=lib[kind].clone();G.add(m);const wheels=[];
  m.traverse(o=>{if(/^wheel/.test(o.name)&&!/^wheel/.test(o.parent?.name||''))wheels.push(o)});
  if(color!=null){const c={};m.traverse(o=>{if(o.isMesh&&o.material.name=='paint'){c.m??=o.material.clone();c.m.color.set(color);o.material=c.m}})}
  const bb=new THREE.Box3();if(wheels[0])bb.setFromObject(wheels[0]);
  const L=LANES[li];G.rotation.y=L.ax=='x'?(L.d>0?Math.PI/2:-Math.PI/2):(L.d>0?0:Math.PI);S.add(G);const c={kind,G,wheels,s,v:9,len:len[kind],r:wheels[0]?(bb.max.y-bb.min.y)/2:.3,k:.9+Math.random()*.2,L};L.cars.push(c);return c};
 const leon=add(0,'leon',-22,null);
 const pt=plate(),pm=new THREE.MeshStandardMaterial({map:pt,roughness:.45});
 for(const[z,y,ry]of[[2.175,.47,0],[-2.17,.60,Math.PI]]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,.015),pm);p.position.set(0,y,z);p.rotation.y=ry;p.name='plate';leon.G.add(p)}
 add(0,'beetle',-55);add(0,'scenic',22,0x5d6468);add(1,'peugeot308',-36,0xe9ebec);add(1,'focus',30,0x8d1420);
 add(2,'focus',-30);add(2,'peugeot308',25,0x2f3336);add(3,'scenic',-20,0x7c1c26);add(3,'beetle',38,0xbfd8d6);add(3,'peugeot308',-58,0xb9a98a);
 add(4,'peugeot308',-24,0x2d6a53);add(4,'beetle',-52,0xc9462c);add(5,'scenic',-22,0xdedfdc);add(5,'focus',-48,0x24476e);
 // the Beetle keeps its own yellow only in lane 0
 const amb={c:null,lights:null};
 const {people,walkers}=makePeople(S);
 function spawnAmb(){const L=LANES[1];if(L.cars.some(c=>c.s<-66||c.s>END-6))return;amb.c=add(1,'ambulance',-78);amb.c.v=15;amb.t=0;
  if(!amb.lights){const mk=c=>new THREE.PointLight(c,0,14,1.6);amb.lights=[mk(0xff2010),mk(0x2050ff)]}amb.lights.forEach((l,i)=>{l.position.set(i?-.6:.6,3.1,1.4);amb.c.G.add(l)})}
 function update(dt,o,secsToMainGreen){if(!(dt>0))return;
  if(o.EM&&!amb.c)spawnAmb();
  // who is inside the junction right now
  const inside=ax=>LANES.some(l=>l.ax==ax&&l.cars.some(c=>c.s+c.len/2>-l.box+.2&&c.s-c.len/2<l.box));
  const occ={x:inside('x'),z:inside('z')};const crossing=people.some(p=>p.go);
  for(const L of LANES){const pre=L.ax=='x'?'M':'S',G=o[pre+'G'],Y=o[pre+'Y'];const cs=L.cars.sort((a,b)=>b.s-a.s);
   cs.forEach((c,i)=>{let vmax=(L.ax=='x'?11.5:8)*c.k;if(c.kind=='ambulance')vmax=17;else if(o.EM&&L.ax=='x')vmax=14;
    const front=c.s+c.len/2,ld=cs[i?i-1:cs.length-1];let gap=1e9;if(ld!==c){gap=ld.s-c.s-(ld.len+c.len)/2;if(gap<-1||(!i))gap+=END*2}
    let room=gap-1.8;const toStop=-L.stop-front-.5;
    if(toStop>-.6){const need=c.v*c.v/(2*7.5),blocked=occ[L.ax=='x'?'z':'x']||(L.ax=='x'&&crossing);
     if((!G&&(need<=toStop+.5||(!Y&&c.v<1)))||(G&&blocked&&need<=toStop+1.5))room=Math.min(room,toStop)}
    const want=Math.min(vmax,Math.sqrt(2*4.2*Math.max(0,room)));const a=want>c.v?Math.min(3.8,(want-c.v)/dt):Math.max(-10,(want-c.v)/dt);c.v=Math.max(0,c.v+a*dt);if(room<.05)c.v=0;c.acc=(c.acc||0)+(a-(c.acc||0))*Math.min(1,dt*5);c.s+=c.v*dt});
   for(const c of[...cs]){if(c.s>END){if(c===amb.c&&!o.EM){S.remove(c.G);L.cars.splice(L.cars.indexOf(c),1);amb.c=null;continue}c.s-=END*2}
    const p=c.s*L.d;L.ax=='x'?c.G.position.set(p,.0,L.o):c.G.position.set(L.o,.0,p);c.G.children[0].rotation.x=THREE.MathUtils.clamp(-c.acc*.0035,-.02,.03);for(const w of c.wheels)w.rotation.x+=c.v*dt/c.r}}
  if(amb.c){amb.t+=dt;const f=Math.floor(amb.t*6)%2;amb.lights[0].intensity=f?60:0;amb.lights[1].intensity=f?0:60}
  walkers(dt,o,secsToMainGreen);
 }
 return{update,leon,amb,LANES,people};
}

function makePeople(S){
 const skin=[0xb07a55,0x9a6644,0xc48d66],tops=[0x2f4b6e,0xe8e3d6,0x7c2b2b,0x3d5a45,0x23262b,0xc79a3b],legs=[0x23272f,0x3f4a5c,0x6a5b47];const people=[];
 const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}),cap=(r,l,m)=>{const g=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,4,10),m);g.castShadow=true;return g};
 for(let i=0;i<8;i++){const G=new THREE.Group(),sk=M(skin[i%3]),tp=M(tops[i%6]),lg=M(legs[i%3]);
  const t=cap(.17,.36,tp);t.scale.set(1.15,1,.72);t.position.y=1.2;G.add(t);const hp=cap(.145,.08,lg);hp.scale.set(1.1,1,.8);hp.position.y=.92;G.add(hp);const n=cap(.055,.08,sk);n.position.y=1.5;G.add(n);const h=new THREE.Mesh(new THREE.SphereGeometry(.112,18,14),sk);h.scale.set(.9,1.15,1);h.position.y=1.65;h.castShadow=true;G.add(h);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.12,18,12,0,6.3,0,1.75),M(i%4==1?0x8e3f52:0x17120e));hair.scale.set(.93,1.15,1.02);hair.position.set(0,1.665,-.012);hair.rotation.x=-.25;G.add(hair);
  const limb=(x,y,r1,r2,l,a,b,foot)=>{const J=new THREE.Group();J.position.set(x,y,0);const u=cap(r1,l,a);u.position.y=-l/2-.02;J.add(u);const K=new THREE.Group();K.position.y=-l-.06;const d=cap(r2,l,b);d.position.y=-l/2;K.add(d);if(foot){const f=new THREE.Mesh(new THREE.BoxGeometry(.09,.07,.25),M(0x1a1a1c));f.position.set(0,-l-.06,.05);f.castShadow=true;K.add(f)}J.add(K);G.add(J);return[J,K]};
  const P={G,legs:[limb(.09,.9,.075,.058,.33,lg,lg,1),limb(-.09,.9,.075,.058,.33,lg,lg,1)],arms:[limb(.24,1.4,.05,.042,.22,tp,sk),limb(-.24,1.4,.05,.042,.22,tp,sk)],side:i%2?1:-1,cx:(i%4<2?-1:1)*7.1,ox:(Math.floor(i/4)-.5)*1.3+(i%2?.35:-.35),ph:i,go:false,v:0,delay:i*.12,scale:.95+(i*37%10)/90};
  P.home=MAIN+1.2+(i%3)*.45;P.z=P.side*P.home;G.scale.setScalar(P.scale);S.add(G);people.push(P)}
 const pose=(P,v,t)=>{const w=Math.min(1,v/2),a=.55*w*(1+v*.08);P.ph+=t*(v*2.9);const s=Math.sin(P.ph);P.legs[0][0].rotation.x=-s*a;P.legs[1][0].rotation.x=s*a;P.legs[0][1].rotation.x=Math.max(0,Math.cos(P.ph))*a*1.5;P.legs[1][1].rotation.x=Math.max(0,-Math.cos(P.ph))*a*1.5;P.arms[0][0].rotation.x=s*a*.8;P.arms[1][0].rotation.x=-s*a*.8;for(const A of P.arms)A[1].rotation.x=-.25-w*.35};
 const walkers=(dt,o,left)=>{for(const P of people){const w=o.WALK||o.cross,walkStart=w&&!P.last;P.last=w;if(walkStart&&!P.go){P.go=true;P.wait=P.delay;P.side=-P.side;P.tgt=P.side*P.home;P.v=Math.abs(P.tgt-P.z)/Math.max(2.2,left-P.delay-.5)}
   let v=0;if(P.go){if((P.wait-=dt)<=0){v=P.v;P.z+=P.side*v*dt;if((P.tgt-P.z)*P.side<=0){P.z=P.tgt;P.go=false}}}
   const on=Math.abs(P.z)>MAIN?.16:0;P.G.position.set(P.cx+P.ox,on,P.z);const face=P.go?(P.side>0?0:Math.PI):(P.z>0?Math.PI:0);let d=face-P.G.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));P.G.rotation.y+=d*Math.min(1,dt*7);pose(P,v,dt)}};
 return{people,walkers};
}

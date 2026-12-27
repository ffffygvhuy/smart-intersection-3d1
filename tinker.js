import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {box,cv,drawDigit} from './street.js';
import {WIRES,BATTERY,RES,CAPS,LEDS,CHIPS} from './circuit.js';
// The Tinkercad layout in centimetres (hole pitch 2.54 mm). Offsets are measured from the screenshot.
const P=.254,H=.85,M=(c,r=.5,m=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x});
const PX=7.65,X=i=>(i-505)/PX*P,Z=i=>(i-1062)/PX*P;
const B={T:{c1:304.3,a:849.9,x0:270,x1:790,y0:808,y1:976,lo:-1,hi:62},L:{c1:494.3,a:1021.1,x0:479,x1:730,y0:982,y1:1144,lo:1,hi:30},D:{c1:310.9,a:1187.6,x0:276,x1:797,y0:1145,y1:1314,lo:-1,hi:62}};
const ROW={nt:-4,pt:-3,A:0,B:1,C:2,D:3,E:4,F:7,G:8,H:9,I:10,J:11,j:0,i:1,h:2,g:3,f:4,e:7,d:8,c:9,b:10,a:11,nb:14,pb:15};
const rail=(b,c)=>b=='L'?true:c>0&&c<61&&(c<30?c%6!=0:c>31&&(c-32)%6!=5);
export const pos=h=>{const[,b,c,r]=h.match(/^([TLD])(-?\d+)(\w+)$/);return new THREE.Vector3(X(B[b].c1+(c-1)*PX),H,Z(B[b].a+ROW[r]*PX))};

export function buildTinker(renderer){
 const S=new THREE.Scene();S.background=new THREE.Color(0x54606a);S.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.5;
 const L=new THREE.DirectionalLight(0xfff4e6,2.5);L.position.set(-11,24,8);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-17,right:17,top:14,bottom:-14,near:5,far:50});L.shadow.bias=-.0004;L.shadow.normalBias=.015;S.add(L);
 const mat=cv(1024,1024,(g,w)=>{g.fillStyle='#2f5d56';g.fillRect(0,0,w,w);g.strokeStyle='#cfe3d822';for(let i=0;i<=32;i++){g.lineWidth=i%4?1:3;g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,w);g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}});mat.wrapS=mat.wrapT=THREE.RepeatWrapping;mat.repeat.set(3,3);
 const desk=new THREE.Mesh(new THREE.PlaneGeometry(96,96),M(0xffffff,.85,0,{map:mat}));desk.rotation.x=-Math.PI/2;desk.receiveShadow=true;S.add(desk);
 const add=(g,m,p,sh=true)=>{const q=new THREE.Mesh(g,m);q.position.copy(p);q.castShadow=sh;q.receiveShadow=true;S.add(q);return q},V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const white=M(0xe4e3df,.6),tin=M(0xc9cbcc,.3,.9),black=M(0x1c1d1f,.55);

 // breadboards with every hole where the screenshot has it
 for(const k in B){const b=B[k],w=b.x1-b.x0,h=b.y1-b.y0,s=5;const face=cv(w*s,h*s,(g,W,HH)=>{g.fillStyle='#eae9e4';g.fillRect(0,0,W,HH);const px=c=>(b.c1+(c-1)*PX-b.x0)*s,py=r=>(b.a+r*PX-b.y0)*s;g.fillStyle='#cfcdc6';g.fillRect(0,py(5.1),W,py(5.9)-py(5.1));
   const hole=(x,y)=>{g.fillStyle='#c3c1b9';g.fillRect(x-8,y-8,16,16);g.fillStyle='#232425';g.fillRect(x-5,y-5,10,10)};
   for(let r=0;r<12;r++)if(r<5||r>6)for(let c=b.lo;c<=b.hi;c++)hole(px(c),py(r));for(const r of[-4,-3,14,15])for(let c=1;c<=60&&c<=b.hi;c++)if(rail(k,c))hole(px(c),py(r));
   g.textAlign='center';g.textBaseline='middle';g.font='20px Arial';g.fillStyle='#85837c';for(let c=1;c<=b.hi;c+=c==1?4:5)for(const r of[-.95,11.95])g.fillText(c,px(c),py(r));
   const nm=k=='L'?'jihgfedcba':'ABCDEFGHIJ';for(let i=0;i<10;i++)for(const c of[b.lo-1,b.hi+1])g.fillText(nm[i],px(c),py(i<5?i:i+2));
   g.lineWidth=3;for(const[r,c]of[[-4.65,'#2a62b0'],[-2.35,'#c8322c'],[13.4,'#2a62b0'],[15.6,'#c8322c']]){g.strokeStyle=c;g.beginPath();g.moveTo(30,py(r));g.lineTo(W-30,py(r));g.stroke()}});
  const m=new THREE.Mesh(new THREE.BoxGeometry(w/PX*P,H,h/PX*P),[white,white,M(0xffffff,.6,0,{map:face}),white,white,white]);m.position.set(X((b.x0+b.x1)/2),H/2,Z((b.y0+b.y1)/2));m.castShadow=m.receiveShadow=true;S.add(m)}

 // wires: insulated jumpers that lie flat, the exact colours of the drawing
 const live=[];const wire=(pts,color,hole)=>{const c=new THREE.CatmullRomCurve3(pts,false,'centripetal');const m=M(color,.42,0,{emissive:color,emissiveIntensity:0});add(new THREE.TubeGeometry(c,Math.max(24,pts.length*8),.052,8),m,V(0,0,0));if(hole)live.push([m,hole])};
 for(const w of WIRES){const a=pos(w.from),b=pos(w.to),d=a.distanceTo(b);const vert=Math.abs(a.x-b.x)<.4*Math.abs(a.z-b.z),h=w.lift??(vert?.32:.13);const up=p=>p.clone().setY(H+h),e=Math.min(.13,d*.22);
  wire([a.clone().setY(H-.05),a.clone().setY(H+h*.6),up(a).lerp(up(b),e/d),up(a).lerp(up(b),.5),up(b).lerp(up(a),e/d),b.clone().setY(H+h*.6),b.clone().setY(H-.05)],w.color,w.from)}

 // chips
 for(const[b,c0,n,label]of CHIPS){const a=pos(`${b}${c0}F`),z=pos(`${b}${c0+n/2-1}E`),w=n/2*P+.06,G=new THREE.Group();G.position.set((a.x+z.x)/2,H,(a.z+z.z)/2);S.add(G);const dz=(a.z-z.z)/2;
  box(G,w,.34,dz*2-.2,black,0,.31,0);const t=cv(Math.round(w*220),132,(g,W,h)=>{g.fillStyle='#1c1d1f';g.fillRect(0,0,W,h);g.fillStyle='#e6e6e2';g.font='bold 56px Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(label,W/2,h/2,W-60);g.beginPath();g.arc(24,h-24,8,0,7);g.fill();g.fillStyle='#060607';g.beginPath();g.arc(0,h/2,18,0,7);g.fill()});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w-.03,dz*2-.24),M(0xffffff,.55,0,{map:t}));f.rotation.x=-Math.PI/2;f.position.y=.483;f.receiveShadow=true;G.add(f);
  for(let i=0;i<n/2;i++)for(const s of[1,-1]){const x=(i-(n/2-1)/2)*P;box(G,.12,.05,.14,tin,x,.3,s*(dz-.05),false);box(G,.06,.34,.04,tin,x,.13,s*dz,false)}}

 // resistors, colour bands by value
 const BD={'10k':[0x6b3a1c,0x111111,0xe06a18],'47k':[0xf0c419,0x6a3aa0,0xe06a18],'100':[0x6b3a1c,0x111111,0x6b3a1c]};
 for(const[f,t,v]of RES){const a=pos(f),b=pos(t),G=new THREE.Group(),l=a.distanceTo(b);G.position.copy(a).lerp(b,.5).add(V(0,.17,0));G.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);S.add(G);const seg=(r,len,m,x)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,16),m);q.rotation.z=Math.PI/2;q.position.x=x;q.castShadow=true;G.add(q)};
  seg(.1,.44,M(0xd8b67c,.6),0);for(const s of[1,-1])seg(.12,.12,M(0xd8b67c,.6),s*.24);seg(.022,l,tin,0);[...BD[v],0xc9a227].forEach((c,i)=>seg(.104,.045,M(c,.55),[-.15,-.06,.03,.15][i]));for(const p of[a,b])add(new THREE.CylinderGeometry(.022,.022,.2,6),tin,p.clone().setY(H+.08))}
 // blue disc capacitors
 for(const[f,t]of CAPS){const a=pos(f),b=pos(t),m=a.clone().lerp(b,.5);const d=add(new THREE.SphereGeometry(.24,24,18),M(0x2355a0,.3),m.clone().setY(H+.5));d.scale.set(1,1.15,.5);for(const p of[a,b])add(new THREE.CylinderGeometry(.022,.022,.4,6),tin,p.clone().setY(H+.16))}
 // LEDs
 const HEX={red:0xff1e14,yellow:0xffb300,green:0x10d860},leds={};
 for(const[id,col,k,a]of LEDS){const p=pos(k).lerp(pos(a),.5),c=new THREE.Color(HEX[col]),off=c.clone().multiplyScalar(.2),m=M(0,.22,0,{emissive:HEX[col],emissiveIntensity:0,transparent:true,opacity:.88});
  add(new THREE.CylinderGeometry(.24,.24,.42,28),m,p.clone().setY(H+.6));add(new THREE.SphereGeometry(.24,28,14,0,6.3,0,1.571),m,p.clone().setY(H+.81));add(new THREE.CylinderGeometry(.28,.28,.08,28),m,p.clone().setY(H+.38));for(const q of[k,a])add(new THREE.CylinderGeometry(.025,.025,.42,6),tin,pos(q).setY(H+.18));
  const l=new THREE.PointLight(HEX[col],0,3,1.8);l.position.copy(p).setY(H+1.15);S.add(l);leds[id]=[m,l,c,off]}
 // 7-segment display over columns 49-53
 const p0=pos('D49D'),p1=pos('D53H'),cx=(p0.x+p1.x)/2,cz=(p0.z+p1.z)/2,sw=5*P,sh=7.4*P;box(S,sw,.7,sh,M(0x2c3033,.5),cx,H+.4,cz);const sc=document.createElement('canvas');sc.width=150;sc.height=222;const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;const sf=new THREE.Mesh(new THREE.PlaneGeometry(sw-.06,sh-.06),new THREE.MeshBasicMaterial({map:st,toneMapped:false}));sf.rotation.x=-Math.PI/2;sf.position.set(cx,H+.755,cz);S.add(sf);

 // 3 x AA holder, 4.5 V
 const bx=X(137.5),bz=Z(887.5),bw=167/PX*P,bh=140/PX*P;box(S,bw,.35,bh,black,bx,.18,bz);for(const s of[1,-1]){box(S,.18,1.2,bh,black,bx+s*(bw/2-.09),.6,bz);box(S,bw,.9,.12,black,bx,.45,bz+s*(bh/2-.06))}
 const wrap=cv(512,256,(g,w,h)=>{g.fillStyle='#457a80';g.fillRect(0,0,w,h);g.fillStyle='#6fc3c6';g.fillRect(w*.7,0,w*.3,h);g.fillStyle='#fff';g.font='bold 44px Arial';g.textAlign='center';g.fillText('AA 1.5V',w*.38,h*.5+16)});
 for(let i=0;i<3;i++){const z=bz+(i-1)*1.48,f=i==1?-1:1;const side=M(0xffffff,.35,.3,{map:wrap}),b=add(new THREE.CylinderGeometry(.69,.69,4.75,36),[side,tin,tin],V(bx,.98,z));
  // unwrap the label along the length of the cell
  const uv=b.geometry.attributes.uv,ps=b.geometry.attributes.position,nn=b.geometry.attributes.normal;for(let j=0;j<uv.count;j++)if(Math.abs(nn.getY(j))<.5)uv.setXY(j,.5-ps.getY(j)/4.75,.5-Math.atan2(ps.getZ(j),ps.getX(j))/6.2832);
  b.rotation.z=Math.PI/2;if(f<0)b.rotation.y=Math.PI;const n=add(new THREE.CylinderGeometry(.26,.26,.16,20),tin,V(bx+f*2.45,.98,z))}
 const jx=X(222);for(const[h,c,y0,y1,dx]of[[BATTERY.neg,0x26282a,883,819,8],[BATTERY.pos,0xc8322c,891,827,14]]){const e=pos(h),kx=X(222+dx);wire([V(jx-.05,.5,Z(y0)),V(jx+.12,.5,Z(y0)),V(kx,.6,Z(y0)-.12),V(kx,.95,Z(y0-32)),V(kx+.08,H+.3,e.z+.12),V(X(262),H+.32,e.z),e.clone().add(V(-.12,.3,0)),e.clone().add(V(-.01,.18,0)),e.clone().setY(H-.05)],c)}
 const tag=(t,x,z,w=2.6)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,.62),M(0xffffff,.9,0,{map:cv(512,122,(g,W,h)=>{g.fillStyle='#fbfaf3';g.fillRect(0,0,W,h);g.fillStyle='#17191b';g.font='bold 62px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,W/2,h/2+3,W-24)})}));q.rotation.x=-Math.PI/2;q.position.set(x,.012,z);q.receiveShadow=true;S.add(q)};
 tag('Traffic lights',X(400),Z(1040),3.6);tag('Countdown',X(208),Z(1230),2.9);tag('Clock + logic',X(137),Z(990),3.4);tag('4.5 V',X(137),Z(796),1.6);
 return{S,hits:[],set(o){drawDigit(sc.getContext('2d'),150,222,o.segs,'#ff3b22','#565b5e','#2c3033');st.needsUpdate=true;for(const k in leds){const[m,l,on,off]=leds[k];m.color.copy(o[k]?on:off);m.emissiveIntensity=o[k]?.7:0;l.intensity=o[k]?.8:0}for(const[m,h]of live)m.emissiveIntensity=o.v(h)?.22:0}};
}

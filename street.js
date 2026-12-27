import * as THREE from 'three';
import {Sky} from 'three/addons/objects/Sky.js';

const M=(c,r=.8,m=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x});
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export function box(p,w,h,d,mat,x,y,z,sh=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;p.add(m);return m}
const cyl=(p,r1,r2,h,mat,x,y,z,n=14)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
export const MAIN=6.4,SIDE=4;            // half widths of the two roads
export const STOP_M=10.2,STOP_S=12.4;    // stop lines, metres from the centre

function grain(w,base,spread,cracks){return cv(w,w,(g)=>{g.fillStyle=`rgb(${base})`;g.fillRect(0,0,w,w);
 for(let i=0;i<14;i++){const x=R()*w,y=R()*w,r=60+R()*140,a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,R()>.5?'#ffffff0d':'#00000018');a.addColorStop(1,'#0000');g.fillStyle=a;g.fillRect(0,0,w,w)}
 const d=g.getImageData(0,0,w,w);for(let i=0;i<d.data.length;i+=4){const n=(R()-.5)*spread;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}g.putImageData(d,0,0);
 g.strokeStyle='#0005';for(let i=0;i<cracks;i++){let x=R()*w,y=R()*w;g.lineWidth=.6+R();g.beginPath();g.moveTo(x,y);for(let j=0;j<14;j++)g.lineTo(x+=(R()-.5)*34,y+=(R()-.3)*22);g.stroke()}})}
const rep=(t,x,y)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t};

export function buildStreet(renderer){
 const S=new THREE.Scene();S.fog=new THREE.Fog(0xc9d3d6,75,210);
 const sun=new THREE.Vector3().setFromSphericalCoords(1,THREE.MathUtils.degToRad(48),THREE.MathUtils.degToRad(-62));
 const sky=new Sky();sky.scale.setScalar(900);const u=sky.material.uniforms;u.turbidity.value=5;u.rayleigh.value=1.1;u.mieCoefficient.value=.004;u.mieDirectionalG.value=.8;u.sunPosition.value.copy(sun);
 const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene();es.add(sky);const gm=new THREE.Mesh(new THREE.CircleGeometry(400,32),new THREE.MeshBasicMaterial({color:0x8a8174}));gm.rotation.x=-Math.PI/2;gm.position.y=-2;es.add(gm);
 S.environment=pm.fromScene(es,0,.1,1000).texture;S.environmentIntensity=.8;S.add(sky);
 const L=new THREE.DirectionalLight(0xfff0d8,3.6);L.position.copy(sun).multiplyScalar(90);L.castShadow=true;L.shadow.mapSize.set(4096,4096);const k=L.shadow.camera;k.left=k.bottom=-52;k.right=k.top=52;k.near=10;k.far=190;L.shadow.bias=-.0004;L.shadow.normalBias=.04;S.add(L);

 // ground, roads
 const plane=(w,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;S.add(m);return m};
 const asp=grain(1024,'74,75,77',46,9),pave=cv(512,512,(g,w)=>{g.fillStyle='#8f8779';g.fillRect(0,0,w,w);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=168+R()*26|0;g.fillStyle=`rgb(${v},${v-9},${v-24})`;g.fillRect(x*64+2,y*64+2,60,60)}const d=g.getImageData(0,0,w,w);for(let i=0;i<d.data.length;i+=4){const n=(R()-.5)*20;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}g.putImageData(d,0,0)});
 plane(500,500,M(0xb5a487,1),0,-.06,0);
 plane(320,MAIN*2,M(0xffffff,.93,0,{map:rep(asp,28,1.2)}),0,0,0);
 const a2=asp.clone();a2.needsUpdate=true;for(const s of[1,-1])plane(SIDE*2,150,M(0xffffff,.93,0,{map:rep(a2,.8,13)}),0,0,s*(75+MAIN));
 // pavements and black/white kerbs
 const pt=rep(pave,1,1),geoP=(w,d,x,z)=>{const g=new THREE.BoxGeometry(w,.16,d),uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/3.2,p.getZ(i)/3.2);const m=new THREE.Mesh(g,pm1);m.position.set(x,.08,z);m.receiveShadow=true;S.add(m)};
 const pm1=M(0xffffff,.95,0,{map:pt}),PW=5;
 for(const sx of[1,-1])for(const sz of[1,-1]){geoP(140,PW,sx*(SIDE+70),sz*(MAIN+PW/2));geoP(PW,70,sx*(SIDE+PW/2),sz*(MAIN+PW+35))}
 const kerb=[];for(const sz of[1,-1])for(let x=SIDE;x<70;x+=1)kerb.push([x+.5,sz*MAIN,0,Math.floor(x)%2],[-x-.5,sz*MAIN,0,Math.floor(x)%2]);
 for(const sx of[1,-1])for(let z=0;z<60;z+=1)kerb.push([sx*SIDE,MAIN+.5+z,1,z%2],[sx*SIDE,-MAIN-.5-z,1,z%2]);
 const ki=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.2,.22),M(0xffffff,.8),kerb.length),o=new THREE.Object3D(),col=new THREE.Color();
 kerb.forEach(([x,z,r,b],i)=>{o.position.set(x,.1,z);o.rotation.y=r*Math.PI/2;o.updateMatrix();ki.setMatrixAt(i,o.matrix);ki.setColorAt(i,col.set(b?0x26272a:0xe4e1d8))});ki.receiveShadow=true;S.add(ki);
 // markings, slightly worn
 const worn=cv(256,256,(g,w)=>{g.fillStyle='#e9e7df';g.fillRect(0,0,w,w);g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.globalAlpha=R()*.55;g.fillRect(R()*w,R()*w,1+R()*5,1+R()*4)}});
 const mk=M(0xffffff,.75,0,{map:worn,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),ym=mk.clone();ym.color.set(0xf0b429);
 const mark=(w,d,x,z,m=mk)=>plane(w,d,m,x,.012,z);
 for(const s of[1,-1]){
  for(const e of[.12,-.12])mark(60,.11,s*(STOP_M+30),e,ym);
  for(let x=STOP_M+1;x<70;x+=6)for(const z of[3.2,-3.2])mark(3,.13,s*x,z);
  for(let z=STOP_S+1;z<62;z+=5)mark(.13,2.5,0,s*z);
  mark(.45,MAIN-.3,s*STOP_M,-s*MAIN/2);mark(SIDE-.3,.45,s*SIDE/2,s*STOP_S);
  for(let z=-MAIN+.6;z<MAIN;z+=1.07)mark(3,.55,s*7.1,z);
  for(let x=-SIDE+.55;x<SIDE;x+=.97)mark(.5,2.6,x,s*9);
 }
 // manholes and oil stains
 const iron=M(0x35373a,.6,.6);for(const[x,z]of[[-17,2.4],[21,-4.6],[1.4,19]]){const m=new THREE.Mesh(new THREE.CircleGeometry(.42,24),iron);m.rotation.x=-Math.PI/2;m.position.set(x,.015,z);m.receiveShadow=true;S.add(m)}

 buildings(S);
 const palm=makePalm();for(const[x,z,s]of[[-40,17,1.05],[-48,24,.9],[-34,31,1.1],[-15,33,1],[-25,37,.95],[15,9.6,.8],[31,9.6,.85],[47,9.6,.8],[-19,-9.8,.8],[-36,-9.8,.85],[25,-9.8,.8],[44,-9.8,.85]]){const p=palm.clone();p.position.set(x,.1,z);p.scale.setScalar(s);p.rotation.y=R()*6;S.add(p)}
 // garden corner
 const grass=plane(46,44,M(0xffffff,1,0,{map:rep(grain(512,'92,112,58',60,0),12,12)}),-32.2,.03,33.6);grass.receiveShadow=true;
 const hedge=M(0x44602f,1);for(let x=-54;x<-10;x+=1.5){const h=new THREE.Mesh(new THREE.IcosahedronGeometry(.62+R()*.16,1),hedge);h.position.set(x,.45,12.4+R()*.2);h.scale.set(1.35,1,.9);h.castShadow=h.receiveShadow=true;S.add(h)}
 // street lamps
 const steel=M(0x8b9094,.45,.7),lampM=M(0xf4f2ea,.3);for(const[x,z,d]of[[-24,-7.2,1],[24,7.2,-1],[-46,7.2,-1],[46,-7.2,1]]){cyl(S,.07,.11,8,steel,x,4,z);const a=cyl(S,.045,.045,2.4,steel,x,8,z+d*1.1);a.rotation.x=Math.PI/2;box(S,.3,.12,.8,lampM,x,7.98,z+d*2.2)}

 return{S,sun:L,signals:signals(S)};
}

function buildings(S){
 const wins=[],frames=[],bal=[],rail=[],ac=[],shop=[];const sign=['مخبز القناة','صيدلية','بقالة','كافيه','مكتبة','ميني ماركت','موبايلات','مطعم سمك'];let sn=0;
 const tones=[0xd9c8a6,0xcdb28c,0xe3d9c4,0xc7a98a,0xd8d2c5,0xbfae96];
 const B=(x,z,w,d,fl,face)=>{ // face: 'z' faces +/-z road, 'x' faces the side road
  const h=fl*3.1+1,t=tones[R()*tones.length|0],tex=grain(256,[t>>16,t>>8&255,t&255].join(),20,2);const m=M(0xffffff,.95,0,{map:rep(tex,w/6,h/6)});box(S,w,h,d,m,x,h/2,z);
  box(S,w+.3,.35,d+.3,M(0xeae3d3,.9),x,h+.1,z);box(S,w-.6,.5,d-.6,M(0x99907f,1),x,h+.35,z);
  for(let i=0;i<2;i++){const c=cyl(S,.6,.6,1.3,M(0xe6e6e2,.6),x+(R()-.5)*(w-3),h+1.2,z+(R()-.5)*(d-3))}
  const faces=[[0,Math.sign(-z),w,d/2],[Math.sign(-x),0,d,w/2]];
  for(const[nx,nz,len,off]of faces){const ry=nz?(nz>0?0:Math.PI):(nx>0?Math.PI/2:-Math.PI/2),n=Math.floor(len/2.9),at=(u,y,o)=>nz?[x+u,y,z+nz*(off+o)]:[x+nx*(off+o),y,z+u];
   for(let f=1;f<fl;f++)for(let i=0;i<n;i++){const U=(i-(n-1)/2)*2.9,y=f*3.1+1.75,b=(i%3==1);
    frames.push([at(U,y,.03),ry,b?1.7:1.45,b?2.2:1.6]);wins.push([at(U,y,.06),ry,b?1.5:1.25,b?2.05:1.4]);
    if(b){bal.push([at(U,y-1.2,.6),ry]);rail.push([at(U,y-.68,1.12),ry])}else if(R()>.55)ac.push([at(U+.35,y-1.05,.25),ry])}
   if(nz)for(let i=0;i<Math.floor(len/4.6);i++){const U=(i-(Math.floor(len/4.6)-1)/2)*4.6;shop.push([at(U,1.45,.05),ry,3.9,2.6]);
     const name=sign[sn++%sign.length],bg=['#0f4c81','#8c1c1c','#1d5b3a','#22252a'][sn%4];const tx=cv(512,96,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 60px Cairo,Tahoma,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name,W/2,H/2+4)});
     const s=new THREE.Mesh(new THREE.BoxGeometry(3.9,.72,.14),M(0xffffff,.6,0,{map:tx}));s.position.set(...at(U,3.15,.12));s.rotation.y=ry;s.castShadow=true;S.add(s);
     const aw=new THREE.Mesh(new THREE.BoxGeometry(3.9,.05,1.5),M([0xb33a2e,0x2d5f8b,0xd9d3c4][sn%3],.9));const p=at(U,2.6,.75);aw.position.set(...p);aw.rotation.set(0,ry,0);aw.rotateX(.28);aw.castShadow=true;S.add(aw)}
  }};
 // front row along the main road, second rows behind, and the far ends
 for(const[x,z,w,d,f]of[[18,-19,17,14,5],[37,-19,18,14,7],[57,-20,19,15,4],[79,-20,20,15,6],[-18,-19,17,14,6],[-37,-20,18,15,4],[-57,-19,19,14,7],[-79,-20,20,15,5],[18,20,17,15,4],[37,20,18,15,6],[57,20,19,15,5],[79,20,20,15,7],[-73,21,22,16,5],[17,-40,14,20,7],[-17,-41,14,20,5],[17,43,14,20,6],[17,-63,14,20,5],[-17,-64,14,20,7]])B(x,z,w,d,f);
 const o=new THREE.Object3D(),inst=(g,m,l,f)=>{const i=new THREE.InstancedMesh(g,m,l.length);l.forEach((e,j)=>{o.scale.set(1,1,1);o.position.set(...e[0]);o.rotation.set(0,e[1],0);f?.(e);o.updateMatrix();i.setMatrixAt(j,o.matrix)});i.castShadow=i.receiveShadow=true;S.add(i)};
 const wh=e=>o.scale.set(e[2],e[3],1),b=new THREE.BoxGeometry(1,1,.06);
 inst(b,M(0xf0ece2,.7),frames,wh);inst(b,M(0x24323b,.12,.55),wins,wh);inst(b,M(0x2b3a43,.1,.5),shop,wh);
 inst(new THREE.BoxGeometry(2.6,.14,1.2),M(0xd8d0c0,.9),bal);inst(new THREE.BoxGeometry(2.6,.95,.07),M(0xc9bda6,.9),rail);inst(new THREE.BoxGeometry(.85,.6,.36),M(0xe9e9e4,.6),ac);
}

function makePalm(){
 const G=new THREE.Group(),bark=M(0x7a6248,1),leaf=M(0x55702f,.75,0,{side:THREE.DoubleSide});
 for(let i=0;i<13;i++)cyl(G,.2-.004*i,.15,.56,bark,Math.sin(i*.12)*.12,.25+i*.5,0,9);
 const top=6.7;const pos=[],idx=[];
 for(let f=0;f<26;f++){const a=f*2.4,up=.95-(f/26)*1.5,len=2.5+R()*.5;let px=.12,py=top;const N=11;
  for(let i=0;i<N;i++){const t=i/N,x=len*Math.cos(up*.8)*t,y=top+Math.sin(up)*len*t-1.9*t*t,dx=len/N,lw=.62*Math.sin(Math.PI*Math.min(1,.18+t*.86));
   for(const s of[1,-1]){const b=pos.length/3;const P=(r,h,w)=>pos.push(Math.cos(a)*r-Math.sin(a)*w,h,Math.sin(a)*r+Math.cos(a)*w);P(x,y,0);P(x+dx*.62,y-.03,0);P(x+dx*1.25,y-.2-lw*.25,s*lw);idx.push(b,b+1,b+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,leaf);m.castShadow=true;G.add(m);return G;
}

// ---- signal heads -------------------------------------------------------
export const segRects={a:[14,6,32,8],b:[46,14,8,32],c:[46,54,8,32],d:[14,86,32,8],e:[6,54,8,32],f:[6,14,8,32],g:[14,46,32,8]};
export function drawDigit(g,w,h,segs,on='#ff3b22',off='#26100e',bg='#0b0b0c'){g.fillStyle=bg;g.fillRect(0,0,w,h);const s=Math.min(w/60,h/100)*.86,ox=(w-60*s)/2,oy=(h-100*s)/2;for(const k in segRects){const[x,y,a,b]=segRects[k];g.fillStyle=segs.includes(k)?on:off;g.fillRect(ox+x*s,oy+y*s,a*s,b*s)}}
function signals(S){
 const blk=M(0x141617,.55,.2),pole=M(0x6f757a,.45,.7),col={R:0xff2418,Y:0xffb000,G:0x12e07a};
 const lamps={M:{R:[],Y:[],G:[]},S:{R:[],Y:[],G:[]}},halo=cv(64,64,g=>{const a=g.createRadialGradient(32,32,2,32,32,32);a.addColorStop(0,'#fff');a.addColorStop(.3,'#fff6');a.addColorStop(1,'#fff0');g.fillStyle=a;g.fillRect(0,0,64,64)});
 const dc=document.createElement('canvas');dc.width=96;dc.height=144;const dt=new THREE.CanvasTexture(dc);dt.colorSpace=THREE.SRGBColorSpace;const dm=new THREE.MeshBasicMaterial({map:dt,toneMapped:false});
 const wc=document.createElement('canvas');wc.width=wc.height=128;const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;const wm=new THREE.MeshBasicMaterial({map:wt,toneMapped:false});
 const head=(road,g,x,y,z)=>{const H=new THREE.Group();H.position.set(x,y,z);g.add(H);box(H,.52,1.5,.34,blk,0,0,0);box(H,.78,1.78,.04,blk,0,0,-.12);
  ['R','Y','G'].forEach((c,i)=>{const yy=.48-i*.48,m=new THREE.MeshStandardMaterial({color:0x111111,emissive:col[c],emissiveIntensity:0,roughness:.35});const l=new THREE.Mesh(new THREE.SphereGeometry(.185,20,12,0,6.3,0,1.3),m);l.rotation.x=Math.PI/2;l.scale.y=.4;l.position.set(0,yy,.15);H.add(l);
   const v=new THREE.Mesh(new THREE.CylinderGeometry(.215,.215,.28,18,1,true,Math.PI*.42,Math.PI*1.16),new THREE.MeshStandardMaterial({color:0x141617,side:THREE.DoubleSide,roughness:.6}));v.rotation.x=Math.PI/2;v.rotation.y=Math.PI;v.position.set(0,yy,.3);H.add(v);
   const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:col[c],blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));s.scale.setScalar(1.5);s.position.set(0,yy,.4);H.add(s);lamps[road][c].push([m,s])});
  return H};
 const post=(road,x,z,ry,arm)=>{const G=new THREE.Group();G.position.set(x,.16,z);G.rotation.y=ry;S.add(G);cyl(G,.09,.13,arm?5.9:3.9,pole,0,arm?2.95:1.95,0);cyl(G,.2,.22,.3,pole,0,.15,0);
  head(road,G,0,3,.28);box(G,.62,.86,.2,blk,0,4.28,.2);const d=new THREE.Mesh(new THREE.PlaneGeometry(.5,.74),dm);d.position.set(0,4.28,.31);G.add(d);
  if(arm){const a=cyl(G,.055,.08,4.6,pole,-2.3,5.8,0);a.rotation.z=Math.PI/2;head(road,G,-4.3,5.55,.12)}};
 // each head faces the drivers coming towards it (local +z = towards them, local -x = over the road)
 post('M',-STOP_M-.1,MAIN+.7,-Math.PI/2,1);post('M',STOP_M+.1,-MAIN-.7,Math.PI/2,1);
 post('S',SIDE+.7,STOP_S+.1,0,0);post('S',-SIDE-.7,-STOP_S-.1,Math.PI,0);
 for(const x of[7.1+2,-7.1-2])for(const z of[1,-1]){const G=new THREE.Group();G.position.set(x-Math.sign(x)*.1,.16,z*(MAIN+.9));G.rotation.y=z>0?Math.PI:0;S.add(G);cyl(G,.05,.06,2.5,pole,0,1.25,0);box(G,.44,.44,.2,blk,0,2.5,.05);const p=new THREE.Mesh(new THREE.PlaneGeometry(.36,.36),wm);p.position.set(0,2.5,.16);G.add(p);box(G,.16,.24,.12,M(0xf2b705,.5),0,1.1,.09)}
 return{set(o,segs){for(const[r,k]of[['M','M'],['S','S']])for(const c of'RYG')for(const[m,s]of lamps[r][c]){const on=o[k+c];m.emissiveIntensity=on?2.6:.03;s.material.opacity=on?.55:0}
  drawDigit(dc.getContext('2d'),96,144,segs);dt.needsUpdate=true;const g=wc.getContext('2d');g.fillStyle='#070808';g.fillRect(0,0,128,128);g.strokeStyle=g.fillStyle=o.noWalk?'#202224':o.WALK?'#1cf08a':'#ff3020';g.lineWidth=13;g.lineCap='round';g.beginPath();g.arc(64,24,11,0,7);g.fill();g.beginPath();g.moveTo(64,46);g.lineTo(64,74);if(o.WALK){g.lineTo(44,112);g.moveTo(64,74);g.lineTo(88,110);g.moveTo(42,68);g.lineTo(64,48);g.lineTo(88,66)}else{g.moveTo(56,74);g.lineTo(56,114);g.moveTo(72,74);g.lineTo(72,114);g.moveTo(44,76);g.lineTo(48,48);g.lineTo(80,48);g.lineTo(84,76)}g.stroke();wt.needsUpdate=true}};
}

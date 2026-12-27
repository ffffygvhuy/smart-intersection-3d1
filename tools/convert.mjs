// Converts the third-party OBJ sources to small normalised GLBs:
// metres, ground at y=0, centred, front = +z, wheels as separate nodes.
import fs from 'fs';import sharp from 'sharp';
import {OBJLoader} from 'three/examples/jsm/loaders/OBJLoader.js';
import {Document,NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,quantize,prune,dedup} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';
const [,,ORTS,OUT]=process.argv;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const hex=h=>[16,8,0].map(s=>{const c=(h>>s&255)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
const P=(c,r=.5,m=0)=>({c,r,m});
const glass=P(0x101a22,.08,.3),rub=P(0x17181a,.9),rim=P(0xb9bec4,.3,.8),blk=P(0x1b1c1e,.7),red=P(0xb0121a,.25),wht=P(0xf3f5f6,.15,.1);
const V=ORTS+'/Assets/BlenederObjects/Vehicles/Third_Party_Cars/';
const cars={
 leon:{f:'seat_leon/seat_leon.obj',len:4.3,w:/neumaticos|llantas/,m:[[/chapa/,'paint',P(0x0b4fd0,.28,.35)],[/neum/,'rubber',rub],[/llantas/,'rim',rim],[/crist/,'glass',glass],[/rojos/,'tail',red],[/blan/,'lamp',wht],[/./,'black',blk]]},
 peugeot308:{f:'peugeot-308/peugeot-308.obj',len:4.28,w:/tires|wheels/,m:[[/exterior/,'paint',P(0xe9ebec,.3,.2)],[/tires/,'rubber',rub],[/wheels/,'rim',rim],[/^glass|mirror/,'glass',glass],[/rear-l/,'tail',red],[/front-l|car-number/,'lamp',wht],[/./,'black',blk]]},
 scenic:{f:'renault-scenic/renault-scenic.obj',len:4.4,w:/tires|wheels/,m:[[/beige/,'paint',P(0x8d1f2b,.3,.3)],[/tires/,'rubber',rub],[/wheels/,'rim',rim],[/glass|mirror/,'glass',glass],[/back-l/,'tail',red],[/front-l|plate/,'lamp',wht],[/./,'black',blk]]},
 focus:{f:'fordFocus/fordFocus.obj',len:4.35,simp:.3,w:/^Wheel/,wg:1,m:[[/carPaint/,'paint',P(0xa9afb5,.28,.6)],[/rubber/,'rubber',rub],[/chrome/,'rim',rim],[/glass/,'glass',glass],[/white/,'lamp',wht],[/./,'black',blk]]},
 beetle:{f:'VW-new-beetle/VW-new-beetle.obj',len:4.1,simp:.5,w:/_tire_/,wg:1,m:[[/PAINT_yellow/,'paint',P(0xf2b705,.3,.1)],[/RUBBER/,'rubber',rub],[/METAL/,'rim',rim],[/brake|taill/,'tail',red],[/window|mirror|defrost/,'glass',glass],[/GLASS|license/,'lamp',wht],[/./,'black',blk]]},
 ambulance:{f:'Ambulance/Ambulance.obj',len:6,uv:1,w:/mesh\.(019|018|007|006)_|mesh\.(019|018|007|006)$/,wg:1,m:[[/./,'atlas',P(0xffffff,.45)]]},
};
async function write(doc,name,simp){
 const t=[weld()];if(simp){await MeshoptSimplifier.ready;t.push(simplify({simplifier:MeshoptSimplifier,ratio:simp,error:.004}))}
 await doc.transform(...t,quantize(),dedup(),prune({keepAttributes:true}));const b=await io.writeBinary(doc);fs.writeFileSync(`${OUT}/${name}.js`,`export default "${Buffer.from(b).toString('base64')}";\n`);console.log(name,(b.length/1024|0)+'KB');
}
function mk(){const doc=new Document();return{doc,buf:doc.createBuffer(),sc:doc.createScene()}}
for(const [name,k] of Object.entries(cars)){
 let txt=fs.readFileSync(V+k.f,'latin1');const o=new OBJLoader().parse(txt);const tris=[];
 o.traverse(q=>{if(!q.isMesh)return;const g=q.geometry,mats=[].concat(q.material),gr=g.groups.length?g.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}];
  for(const r of gr)tris.push({g,s:r.start,n:r.count,mat:mats[r.materialIndex||0].name,name:q.name})});
 let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const t of tris){const p=t.g.attributes.position.array;for(let i=t.s*3;i<(t.s+t.n)*3;i++){lo[i%3]=Math.min(lo[i%3],p[i]);hi[i%3]=Math.max(hi[i%3],p[i])}}
 const S=k.len/(hi[2]-lo[2]),off=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];
 const bins={};
 for(const t of tris){const p=t.g.attributes.position.array,n=t.g.attributes.normal.array,u=t.g.attributes.uv?.array;const isW=k.w.test(k.wg?t.name:t.mat);const mm=k.m.find(x=>x[0].test(t.mat));
  for(let i=t.s;i<t.s+t.n;i+=3){let cx=0,cz=0;const v=[];for(let j=i;j<i+3;j++){const q=[0,1,2].map(a=>(p[j*3+a]-off[a])*S);cx+=q[0];cz+=q[2];v.push(q)}
   const node=isW?'wheel_'+(cz>0?'f':'b')+(cx>0?'l':'r'):'body';const b=((bins[node]??={})[mm[1]]??={p:[],n:[],u:[],m:mm[2]});
   for(let j=0;j<3;j++){b.p.push(...v[j]);b.n.push(n[(i+j)*3],n[(i+j)*3+1],n[(i+j)*3+2]);if(k.uv)b.u.push(u[(i+j)*2],1-u[(i+j)*2+1])}}}
 const {doc,buf,sc}=mk(),ms={};const acc=(a,t)=>doc.createAccessor().setType(t).setArray(new Float32Array(a)).setBuffer(buf);
 for(const [nn,ps] of Object.entries(bins)){const mesh=doc.createMesh(nn);let c=[0,0,0];
  if(nn!='body'){let l=[9,9,9],h=[-9,-9,-9];for(const b of Object.values(ps))b.p.forEach((x,i)=>{l[i%3]=Math.min(l[i%3],x);h[i%3]=Math.max(h[i%3],x)});c=l.map((x,i)=>(x+h[i])/2)}
  for(const [mn,b] of Object.entries(ps)){ms[mn]??=doc.createMaterial(mn).setBaseColorFactor([...hex(b.m.c),1]).setRoughnessFactor(b.m.r).setMetallicFactor(b.m.m).setDoubleSided(true);
   const pr=doc.createPrimitive().setMaterial(ms[mn]).setAttribute('POSITION',acc(b.p.map((x,i)=>x-c[i%3]),'VEC3')).setAttribute('NORMAL',acc(b.n,'VEC3'));if(k.uv)pr.setAttribute('TEXCOORD_0',acc(b.u,'VEC2'));mesh.addPrimitive(pr)}
  sc.addChild(doc.createNode(nn).setMesh(mesh).setTranslation(c))}
 await write(doc,name,k.simp);
}
await sharp(V+'Ambulance/Ambulance_BaseColor.png').resize(1024).flatten().jpeg({quality:88}).toFile(OUT+'/ambulance.jpg');

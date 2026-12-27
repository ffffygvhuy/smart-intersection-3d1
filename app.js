import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeController,outputs,settle,clock,SEG} from './logic.js';
import {buildStreet,segRects} from './street.js';
import {loadCars,makeTraffic} from './traffic.js';
import {buildBoard} from './board.js';
import {buildTinker} from './tinker.js';
import {makeCircuit,edge,read} from './circuit.js';
const $=i=>document.getElementById(i),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fail=m=>{$('load').hidden=false;$('load').innerHTML='<b></b>';$('load').firstChild.textContent=m};
try{await start()}catch(e){console.error(e);fail('المشهد ماقدرش يتحمّل. حدّث الصفحة، أو افتحها من متصفح بيدعم WebGL.')}

async function start(){
 const ctl=makeController(),saved=window.claude?.hot?.data;if(saved&&Number.isInteger(saved.q)){ctl.q=saved.q&15;ctl.em=saved.em&1;ctl.latch=saved.latch&1}
 window.claude?.hot?.snapshot?.(()=>({q:ctl.q,em:ctl.em,latch:ctl.latch,mode,cell}));
 const cvs=$('c'),r=new THREE.WebGLRenderer({canvas:cvs,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.8;
 await Promise.race([document.fonts.load('bold 60px Cairo','مخبز').catch(()=>0),new Promise(f=>setTimeout(f,2500))]);
 const lib=await loadCars(p=>{$('bar').style.width=p*100+'%';$('pct').textContent=Math.round(p*100)+'%'});
 const street=buildStreet(r),tr=makeTraffic(street.S,lib),reportBoard=buildBoard(r),tinkerBoard=buildTinker(r);
 // two controllers: the Tinkercad circuit (default) and the 16-state design from the report
 let mode=saved?.mode=='report'?'report':'tinker',board=mode=='tinker'?tinkerBoard:reportBoard;const cir=makeCircuit(),PH=[[0,1],[1,0],[0,0],[1,1]];let cell=0;
 const setCell=i=>{cell=i&15;cir.T=[...PH[cell>>2]];cir.D=[...[[1,0],[0,0],[1,1],[0,1]][cell&3]]};setCell(saved?.cell|0);
 const cam=new THREE.PerspectiveCamera(42,1,.1,1500),oc=new OrbitControls(cam,cvs);oc.enableDamping=!reduce;oc.maxPolarAngle=1.52;
 const V={wide:[[-23,9.5,20.5],[1.5,1,-1.5]],leon:[[6.2,2.1,4.6],[0,.75,0]],street:[[-27,1.75,8.6],[0,2.2,-1]],top:[[-.01,44,3],[0,0,0]],board:[[0,27,16.5],[0,0,.9]]},NOTE={tinker:'دايرتكم من Tinkercad: نفس القطع ونفس خرم كل سلكة. السلك بينوّر لما يبقى عليه 1.',report:'تصميم التقرير: القطع من القايمة، والتوصيل على مستوى البلوكات. دوس على الزرار أو السويتش في الدايرة نفسها.'};let view='wide',last=new THREE.Vector3();
 function setView(v){view=v;for(const b of document.querySelectorAll('#views button'))b.setAttribute('aria-pressed',b.dataset.v==v);$('note').hidden=v!='board';$('note').textContent=NOTE[mode];r.toneMappingExposure=v=='board'?.95:.8;
  const[p,t]=v=='board'&&mode=='tinker'?[[0,20.5,12.5],[0,0,.4]]:V[v],narrow=Math.max(1,Math.min(1.9,1.25/cam.aspect));oc.target.set(...t);cam.position.set(...p).sub(oc.target).multiplyScalar(v=='leon'||v=='street'?Math.min(1.3,narrow):narrow).add(oc.target);oc.minDistance=v=='board'?5:3;oc.maxDistance=v=='board'?60:90;
  if(v=='leon'){last.copy(tr.leon.G.position);cam.position.add(last);oc.target.add(last)}oc.update()}
 for(const b of document.querySelectorAll('#views button'))b.onclick=()=>setView(b.dataset.v);
 const size=()=>{const e=$('stage'),w=e.clientWidth,h=e.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};const ro=new ResizeObserver(size);ro.observe($('stage'));size();

 // panel
 const col=i=>mode=='tinker'?['#3fbf63','#f4c430','#ea5a4f','#f4c430'][i>>2]:i<8?'#3fbf63':i<10?'#f4c430':i<14?'#5b94e0':'#f08c2e';
 $('strip').innerHTML=[...Array(16)].map((_,i)=>`<button style="--k:${col(i)}" data-i="${i}" aria-label="State ${i}">${i}</button>`).join('');
 $('strip').onclick=e=>{const i=e.target.dataset.i;if(i!=null){if(mode=='tinker')setCell(+i);else{ctl.q=+i;settle(ctl)}acc=0;paint()}};
 $('seg').innerHTML=Object.entries(segRects).map(([k,[x,y,w,h]])=>`<rect data-s="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join('');
 let run=!reduce,acc=0,speed=1,clk=1;
 const vals=()=>{if(mode=='tinker'){const o=read(cir);return Object.assign(o,{MG:o.G1,MY:o.Y1,MR:o.R1,SG:o.G2,SY:o.Y2,SR:o.R2,EM:0,WALK:0,Q:0,REQ:0,noWalk:1,cross:o.R1})}const o=outputs(ctl);o.segs=SEG[o.D];o.Q=ctl.latch;o.REQ=ctl.req;o.CLK=clk;return o};
 function tick(){if(mode=='report')return clock(ctl);cell=cell+1&15;edge(cir,'D',1);edge(cir,'D',0);if(!(cell&3)){edge(cir,'T',1);edge(cir,'T',0)}}
 function paint(){const o=vals(),tk=mode=='tinker',now=tk?cell:ctl.q;street.signals.set(o,o.segs);board.set(o);
  for(const e of $('seg').children)e.setAttribute('fill',o.segs.includes(e.dataset.s)?'#ff3b22':'#2a1412');$('seg').setAttribute('aria-label','العداد '+o.D);
  $('phase').textContent=o.MY&&o.SY?'الاتجاهين أصفر':o.EM?'طوارئ: الرئيسي مفتوح':o.MG?'الرئيسي أخضر':o.MY?'الرئيسي أصفر':o.SG?'الجانبي أخضر':'الجانبي أصفر';
  $('sub').textContent=tk?(o.MG?'الجانبي أحمر':o.SG?'الرئيسي أحمر':'الإشارة هتتبدّل'):o.EM?'العداد واقف عند '+ctl.q:o.WALK?'المشاة بيعدّوا':ctl.latch?'طلب المشاة متسجّل':o.SR?'الجانبي أحمر':'الرئيسي أحمر';
  [...$('strip').children].forEach((b,i)=>{b.setAttribute('aria-pressed',i==now);const n=tk?3-(i&3):i;if(b.textContent!=n){b.textContent=n;b.setAttribute('aria-label','State '+i)}b.style.setProperty('--k',col(i))});
  const f=k=>k.map(n=>`${n}=<b>${o[n]}</b>`).join(' ');$('bits').innerHTML=(tk?[f(['Q1','Q2']),f(['R1','Y1','G1']),f(['R2','Y2','G2']),`4511 <b>${o.D}</b> = <b>${o.segs}</b>`]:[f(['q3','q2','q1','q0']),f(['T3','T2','T1','T0']),f(['MG','MY','MR']),f(['SG','SY','SR']),f(['EM','Q','WALK'])]).map(x=>`<span>${x}</span>`).join('');
  $('em').setAttribute('aria-pressed',!!o.EM);$('play').textContent=run?'إيقاف':'تشغيل'}
 const press=()=>{ctl.req=1;settle(ctl);paint();clearTimeout(press.t);press.t=setTimeout(()=>{ctl.req=0;settle(ctl);paint()},250)},flip=()=>{ctl.em^=1;settle(ctl);paint()};
 $('req').onclick=press;$('em').onclick=flip;$('play').onclick=()=>{run=!run;paint()};$('step').onclick=()=>{run=false;tick();acc=0;paint()};
 $('speed').onclick=()=>{speed=speed==1?2:speed==2?.5:1;$('speed').textContent=speed+'x'};$('info').onclick=()=>$('dlg').showModal();$('close').onclick=()=>$('dlg').close();
 const setMode=m=>{mode=m;board=m=='tinker'?tinkerBoard:reportBoard;for(const b of document.querySelectorAll('#mode button'))b.setAttribute('aria-pressed',b.dataset.m==m);$('req').hidden=$('em').hidden=m=='tinker';$('note').textContent=NOTE[m];acc=0;paint();if(view=='board')setView(view)};for(const b of document.querySelectorAll('#mode button'))b.onclick=()=>setMode(b.dataset.m);
 // click the button / switch on the breadboard
 const ray=new THREE.Raycaster(),pt=new THREE.Vector2();let dn=null;const hit=e=>{if(view!='board')return;const b=cvs.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,cam);return ray.intersectObjects(board.hits)[0]?.object.userData.hit};
 cvs.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);cvs.addEventListener('pointerup',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<6){const h=hit(e);h=='req'?press():h=='em'&&flip()}dn=null});cvs.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')cvs.style.cursor=hit(e)?'pointer':'grab'});

 // clock and traffic share the same time, so the cars never drift from the counter
 function advance(dt){acc+=dt;while(acc>=1){acc-=1;tick();paint()}const c=acc<.5?1:0;if(c!=clk){clk=c;if(view=='board')paint()}tr.update(dt,vals(),(mode=='tinker'?16-cell:16-ctl.q)-acc)}
 setMode(mode);setView('wide');for(let i=0;i<90;i++)tr.update(1/30,vals(),16);$('load').hidden=true;
 const T=new THREE.Clock();r.setAnimationLoop(()=>{const dt=Math.min(.05,T.getDelta())*speed;if(run)advance(dt);
  if(view=='leon'){const p=tr.leon.G.position,d=p.clone().sub(last);cam.position.add(d);oc.target.add(d);last.copy(p)}oc.update();r.render(view=='board'?board.S:street.S,cam)});
 window.__sim={setMode,setCell,ctl,tr,advance,paint,setView,cam,oc,flip,press,stop:()=>{run=false}};
}

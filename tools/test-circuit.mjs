import assert from 'assert';import {makeCircuit,edge,read,net,RES,LEDS,SEGPINS,BATTERY,CHIPS,WIRES} from '../circuit.js';
const G=net(BATTERY.neg),V=net(BATTERY.pos);assert.notEqual(G,V,'supply short');
for(const[b,c0,n,k]of CHIPS){const vcc=k=='555'||n?b+c0+'E':0,gnd=k=='555'?b+c0+'F':b+(c0+n/2-1)+'F';assert.equal(net(vcc),V,k+' VCC');assert.equal(net(gnd),G,k+' GND')}
for(const[n,,k]of LEDS){const r=RES.find(r=>net(r[0])==net(k)||net(r[1])==net(k));assert(r,n);assert(r.slice(0,2).some(h=>net(h)==G),n+' to ground')}
const c=makeCircuit(),lights=[],digits=[];
for(let i=0;i<9;i++){const o=read(c);lights.push('RYG'.split('').map(x=>(o[x+1]?x:'-')).join('')+'/'+'RYG'.split('').map(x=>(o[x+2]?x:'-')).join(''));edge(c,'T',1);edge(c,'T',0)}
for(let i=0;i<9;i++){const o=read(c);digits.push(o.D+':'+o.segs);edge(c,'D',1);edge(c,'D',0)}
console.log(WIRES.length,'wires');console.log(lights.join(' '));console.log(digits.join(' '));
assert.deepEqual(lights.slice(0,5),['R--/--G','-Y-/-Y-','--G/R--','-Y-/-Y-','R--/--G']);assert.deepEqual(digits.slice(0,5).map(d=>d[0]),['2','1','0','3','2']);console.log('ok');

import assert from 'assert';import {makeController,outputs,settle,clock} from '../logic.js';
const c=makeController(),dig=[8,7,6,5,4,3,2,1,2,1,4,3,2,1,2,1];
const L=o=>[o.MG,o.MY,o.MR,o.SG,o.SY,o.SR].join('');const want=i=>i<8?'100001':i<10?'010001':i<14?'001100':'001010';
for(let i=0;i<32;i++){const o=outputs(c);assert.equal(c.q,i%16);assert.equal(o.D,dig[i%16]);assert.equal(L(o),want(i%16));clock(c)}
for(let q=0;q<16;q++){c.q=q;c.em=1;const o=outputs(c);assert.equal(L(o),'100001');assert.equal(o.D,dig[q]);clock(c);assert.equal(c.q,q);c.em=0;clock(c);assert.equal(c.q,(q+1)&15)}
for(let q=0;q<16;q++){c.q=q;c.latch=0;c.req=1;settle(c);assert.equal(c.latch,1);assert.equal(outputs(c).WALK,+(q>9&&q<14));c.req=0;settle(c);assert.equal(c.latch,+(q<14))}
console.log('16 states, emergency in every state, request in every state: ok');

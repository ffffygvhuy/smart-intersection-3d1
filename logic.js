// The controller, gate for gate as in the proposal (sections 4 to 7).
export const makeController=()=>({q:0,em:0,req:0,latch:0});
export function outputs(c){
 const b=i=>c.q>>i&1,q0=b(0),q1=b(1),q2=b(2),q3=b(3),EM=c.em,nE=EM^1,n=x=>x^1;
 const T0=nE,T1=q0&nE,T2=T1&q1,T3=T2&q2;
 const mg=n(q3),my=q3&n(q2)&n(q1),sg=q3&(q1^q2),sy=q3&q2&q1;
 const MG=mg|EM,MY=my&nE,MR=q3&(q2|q1)&nE,SG=sg&nE,SY=sy&nE,SR=n(q3)|(n(q2)&n(q1))|EM;
 const A=n(sy)<<3|sg<<2|(sg|my)<<1,D=(A+(~c.q&15)+1)&15;   // 74283: A + NOT count + 1
 return{q0,q1,q2,q3,T0,T1,T2,T3,MG,MY,MR,SG,SY,SR,D,EM,WALK:c.latch&SG};
}
// 7474 with asynchronous PRE (button) and CLR (side yellow)
export function settle(c){if(c.req)c.latch=1;else if(outputs(c).SY)c.latch=0}
export function clock(c){const o=outputs(c);c.q^=o.T3<<3|o.T2<<2|o.T1<<1|o.T0;settle(c)}
// 7447 segments a..g (its 6 has no top bar)
export const SEG=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','cdefg','abc','abcdefg'];

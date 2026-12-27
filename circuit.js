// The team's Tinkercad circuit, transcribed hole by hole from a screenshot.
// Boards: T = top, L = LED board, D = display board. Hole = board + column + row; rails are n/p (-/+) then t/b.
const C={k:0x26282a,r:0xc8322c,y:0xf0d44a,g:0x57a94c,b:0x3f93c9,o:0xe08a3a,v:0x5f3a86,m:0xb23a86,t:0x7cc4d0,w:0x8d9296};
// [board, colour, "from to", lift?]
const raw=`T r 5pt 5A;T r 15pt 15A;T r 16pt 16A;T r 19pt 19A;T r 28pt 28A;T r 39pt 39C;T r 50pt 50A
T o 0C 5C;T o 4D 6D;T y 6C 11C;T b 7D 9D;T b 9E 9F;T b 6G 9G;T b 3I 6I;T k 2J 2nb;T k 5J 5nb;T r 8J 8pb;T g 7H 17H
T b 16G 20G;T b 17D 21D;T v 18C 22C;T v 22D 22G;T v 19H 22H;T r 15J 15pb;T r 18J 17pb;T k 21J 21nb
T m 21B 23B;T m 23C 23G;T m 23H 30H .1*;T o 19I 28I .1*;T g 27I 29I .24;T g 27E 27G;T g 27D 40D;T g 26H 31H .3;T g 26D 26G;T g 26C 41C
T y 25G 28G;T y 25C 25F;T y 25B 43B;T y 24A 44A;T y 24B 24G;T y 24H 30H .2*;T y 31H 43H .2*;T y 28J 42J;T r 29G 39G;T r 30I 40I
T g 42D 46D;T y 44G 50G;T y 45C 49C;T y 49D 49H;T y 49I 51I;T k 34J 34nb;T k 45J 45nb;T k 56J 54nb
T k 59nt 59nb;T r 60pt 60pb
L r 13g 16g;L g 21g 23g .26;L y 18g 27g .14;L g 3j 23j;L g 6i 18i;L g 3i 3e;L g 6h 6e;L g 10f 13f;L g 10g 10e;L k 12a 12nb;L k 17a 17nb;L k 22a 22nb
D r 5pt 5A;D r 14pt 14A;D r 15pt 15A;D r 19pt 18A;D r 25pt 25A;D r 35pt 35A
D o 0C 5C;D o 4D 6D;D y 6B 11B;D b 7D 9D;D b 9E 9F;D b 6G 9G;D b 3I 6I;D k 2J 2nb;D k 5J 5nb;D r 8J 8pb;D g 7H 16H
D b 15G 19G;D b 16D 20D;D g 17C 21C;D g 21D 21G;D g 18H 21H;D r 14J 14pb;D r 17J 17pb;D k 20J 20nb;D o 20B 22B;D o 22C 22G;D o 22H 35H;D m 18I 41I
D k 36J 36nb;D r 37J 36pb;D r 38J 38pb;D r 39J 39nb;D k 40J 40nb;D k 42J 42nb
D t 36C 50C .12;D t 37D 49D .12;D t 38B 52B;D t 39A 53A;D w 40C 45C .24;D w 45C 45I;D w 45J 52J;D w 41D 46D .24;D w 46D 46H;D w 46I 50I;D w 42E 47E;D w 47E 47G;D w 47H 49H
D k 59nt 59nb;D r 60pt 60pb`;
export const WIRES=raw.split(/[;\n]/).map(s=>{const[b,c,f,t,l]=s.trim().split(' ');return{from:b+f,to:b+t,color:C[c],lift:l?parseFloat(l):null,hidden:!!l&&l.endsWith('*')}});
for(const[f,t,c]of[['T41G','L16h','r'],['T46E','L21h','g'],['T52G','L27h','y'],['T56nb','L30nb','k'],['T57nb','D56nt','k'],['T58pb','D57pt','r']])WIRES.push({from:f,to:t,color:C[c],lift:c=='k'||c=='r'?.5:.42,link:1});
export const BATTERY={neg:'T1nt',pos:'T1pt'};
export const RES=[['T0B','T4B','10k'],['T7A','T11A','47k'],['D0B','D4B','10k'],['D7A','D11A','47k'],['D51nt','D51A','100'],['L12f','L12d','100'],['L17f','L17d','100'],['L22f','L22d','100'],['L2b','L2nb','100'],['L5b','L5nb','100'],['L9b','L9nb','100']];
export const CAPS=[['T2H','T3H'],['D2H','D3H']];
export const LEDS=[['R1','red','L12h','L13h'],['Y1','yellow','L17h','L18h'],['G1','green','L22h','L23h'],['R2','red','L2d','L3d'],['Y2','yellow','L5d','L6d'],['G2','green','L9d','L10d']]; // cathode, anode
export const CHIPS=[['T',5,8,'555'],['T',15,14,'74HC74'],['T',28,14,'74HC04'],['T',39,14,'74HC08'],['T',50,14,'74HC32'],['D',5,8,'555'],['D',14,14,'74HC74'],['D',35,16,'CD4511']];
// 7-segment, common cathode: pins 10..6 on row D, 1..5 on row H
export const SEGPINS={g:'D49D',f:'D50D',a:'D52D',b:'D53D',e:'D49H',d:'D50H',c:'D52H',com:'D51D'};

const node=h=>{const[,b,c,r]=h.match(/^([TLD])(-?\d+)(\w+)$/);if(r.length==2)return b+r;const top='ABCDE'.includes(r)||'fghij'.includes(r);return b+c+(top?'u':'d')};
const up={};const find=x=>{up[x]??=x;while(up[x]!=x)x=up[x];return x},join=(a,b)=>{up[find(node(a))]=find(node(b))};
for(const w of WIRES)join(w.from,w.to);
export const net=h=>find(node(h));
const GND=net(BATTERY.neg),VCC=net(BATTERY.pos);
const pin=(b,c0,n,p)=>p<=n/2?b+(c0+p-1)+'F':b+(c0+n-p)+'E';
const drv=new Map(),parts=[];
const chip=(b,c0,n,kind)=>{const N=p=>net(pin(b,c0,n,p));
 if(kind=='74HC74'){parts.push({kind,b,clk:[N(3),N(11)],d:[N(2),N(12)],clr:[N(1),N(13)],pre:[N(4),N(10)],q:[N(5),N(9)],nq:[N(6),N(8)]})}
 const gate=(out,ins,f)=>drv.set(N(out),v=>f(...ins.map(i=>v(N(i)))));
 if(kind=='74HC04')for(const[a,y]of[[1,2],[3,4],[5,6],[9,8],[11,10],[13,12]])gate(y,[a],a=>a^1);
 if(kind=='74HC08')for(const[a,b2,y]of[[1,2,3],[4,5,6],[9,10,8],[12,13,11]])gate(y,[a,b2],(a,b)=>a&b);
 if(kind=='74HC32')for(const[a,b2,y]of[[1,2,3],[4,5,6],[9,10,8],[12,13,11]])gate(y,[a,b2],(a,b)=>a|b);
 if(kind=='CD4511'){const T=['abcdef','bc','abged','abgcd','fgbc','afgcd','fgcde','abc','abcdefg','abcfg'];const P={a:13,b:12,c:11,d:10,e:9,f:15,g:14};for(const s in P)gate(P[s],[7,1,2,6,3,4,5],(A,B,C,D,LT,BL,LE)=>!LT?1:!BL||LE?0:+(T[A|B<<1|C<<2|D<<3]||'').includes(s))}
 if(kind=='555')parts.push({kind,b,out:N(3)});
};
CHIPS.forEach(c=>chip(...c));
export const makeCircuit=()=>({T:[0,0],D:[0,0],clk:{T:0,D:0}});     // flip-flop bits [Q1,Q2] per board, 555 levels
export function solve(c){const memo=new Map([[GND,0],[VCC,1]]);
 for(const p of parts)if(p.kind=='555')memo.set(p.out,c.clk[p.b]);else for(const i of[0,1]){memo.set(p.q[i],c[p.b][i]);memo.set(p.nq[i],c[p.b][i]^1)}
 const v=n=>{if(memo.has(n))return memo.get(n);memo.set(n,0);const f=drv.get(n);const r=f?f(v):0;memo.set(n,r);return r};
 const f=h=>v(net(h));f.byNet=v;return f}
// 555 output edge on board b: rising edges ripple through the flip-flops
export function edge(c,b,level){const p=parts.find(p=>p.kind=='74HC74'&&p.b==b);let clk=p.clk.map(solve(c).byNet);c.clk[b]=level;
 for(let k=0;k<4;k++){const v=solve(c).byNet,now=p.clk.map(v),d=p.d.map(v);let hit=false;for(const i of[0,1])if(now[i]&&!clk[i]){c[b][i]=d[i];hit=true}clk=now;if(!hit)break}}
export function read(c){const v=solve(c),o={};for(const[n,,k,a]of LEDS)o[n]=v(a);o.segs='abcdefg'.split('').filter(s=>v(SEGPINS[s])).join('');o.D=v('D41F')|v('D35F')<<1;o.Q1=c.T[0];o.Q2=c.T[1];o.v=v;return o}

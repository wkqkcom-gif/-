// 모든 소리는 브라우저가 직접 만듭니다(녹음 파일 없음).
const midi=n=>440*2**((n-69)/12);
let noiseBuf=null;
function noise(c,len){if(!noiseBuf||noiseBuf.sampleRate!==c.sampleRate){noiseBuf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=c.createBufferSource();s.buffer=noiseBuf;s.loop=true;return s}
function env(c,out,t,pts){const g=c.createGain();g.gain.setValueAtTime(0.0001,t);pts.forEach(([dt,v])=>g.gain.linearRampToValueAtTime(Math.max(v,.0001),t+dt));g.connect(out);return g}
function osc(c,to,type,t,d,freqs){const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(freqs[0][1],t);freqs.slice(1).forEach(([dt,f])=>o.frequency.exponentialRampToValueAtTime(f,t+dt));o.connect(to);o.start(t);o.stop(t+d);return o}
function filt(c,to,type,f,q=1){const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b}
function wob(c,param,t,d,rate,depth){const l=c.createOscillator(),g=c.createGain();l.frequency.value=rate;g.gain.value=depth;l.connect(g);g.connect(param);l.start(t);l.stop(t+d)}
function bell(c,out,t,n,v=.3,d=1.8){[[1,1],[2,.33],[4.02,.14]].forEach(([m,a])=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*a,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d/(m**.6));g.connect(out);osc(c,g,'sine',t,d,[[0,midi(n)*m]])})}
const SFX={
star(c,o,t){[84,91,88,96,91,100].forEach((n,i)=>bell(c,o,t+i*.16,n,.27,1.5));return 1.9},
love(c,o,t){[72,76,79,84].forEach((n,i)=>bell(c,o,t+i*.16,n,.24,1.8));[60,72,76].forEach(n=>bell(c,o,t+.75,n,.16,2));return 2},
// 타박타박 걷는 소리
steps(c,o,t){for(let i=0;i<6;i++){const s=t+i*.34,g=env(c,o,s,[[.006,.5],[.13,0]]);osc(c,g,'triangle',s,.15,[[0,i%2?250:210],[.1,i%2?130:110]]);const g2=env(c,o,s,[[.004,.3],[.07,0]]),n=noise(c);n.connect(filt(c,g2,'bandpass',i%2?1500:1250,1.2));n.start(s);n.stop(s+.09)}return 2.2},
// 자장자장: 고요한 밤 첫 마디
lullaby(c,o,t){[[0,79],[.66,81],[.88,79],[1.32,76]].forEach(([d,n])=>{bell(c,o,t+d,n,.27,1.9);bell(c,o,t+d,n-12,.08,1.6)});return 2.6},
// 응애응애: 작고 부드러운 아기 울음
baby(c,o,t){[[0,.62],[.82,.8]].forEach(([d,l])=>{const s=t+d,g=env(c,o,s,[[.07,.85],[l*.55,.7],[l,0]]);[[950,3.2],[1500,4],[3100,5]].forEach(([f,q],i)=>{const b=filt(c,g,'bandpass',f,q);if(i===0){b.frequency.setValueAtTime(600,s);b.frequency.linearRampToValueAtTime(1150,s+l*.4);b.frequency.linearRampToValueAtTime(800,s+l)}const k=osc(c,b,'sawtooth',s,l,[[0,390],[l*.35,510],[l,370]]);wob(c,k.frequency,s,l,7,9)})});return 1.8},
// 바스락바스락 짚 소리
hay(c,o,t){[0,.16,.27,.6,.74,.9].forEach((d,i)=>{for(let j=0;j<5;j++){const s=t+d+j*.022,g=env(c,o,s,[[.003,.8-(j%3)*.18],[.03,0]]),n=noise(c);n.connect(filt(c,filt(c,g,'highpass',1600,.5),'lowpass',4200+(i*j%4)*900,.7));n.start(s,(i*.31+j*.17)%1.5);n.stop(s+.045)}});return 1.2},
elephant(c,o,t){const g=env(c,o,t,[[.06,.3],[.5,.4],[.95,.28],[1.25,0]]);const p=filt(c,g,'lowpass',2600,.7);[760,1500].forEach((f,i)=>{const b=filt(c,p,'bandpass',f,2.2);for(const k of[1,1.012]){const s=osc(c,b,'sawtooth',t,1.3,[[0,300*k],[.16,520*k],[.55,640*k],[1.25,390*k]]);wob(c,s.frequency,t,1.3,27,16)}});return 1.3},
rabbit(c,o,t){[0,.24,.48].forEach((d,i)=>{const g=env(c,o,t+d,[[.012,.34],[.2,0]]);osc(c,g,'triangle',t+d,.22,[[0,260+i*50],[.16,640+i*90]])});return .8},
sheep(c,o,t){[[0,.62],[.8,.75]].forEach(([d,l])=>{const g=env(c,o,t+d,[[.05,1.6],[l*.6,1.4],[l,0]]);const trem=c.createGain();trem.gain.value=.65;trem.connect(g);wob(c,trem.gain,t+d,l,8.5,.35);[[650,4],[1250,5],[2500,6]].forEach(([f,q])=>{const b=filt(c,trem,'bandpass',f,q);const s=osc(c,b,'sawtooth',t+d,l,[[0,330],[.12,365],[l,300]]);wob(c,s.frequency,t+d,l,8.5,14)})});return 1.6},
lion(c,o,t){const g=env(c,o,t,[[.12,.42],[.55,.5],[1.3,0]]);const lp=filt(c,g,'lowpass',620,1.4);lp.frequency.setValueAtTime(380,t);lp.frequency.linearRampToValueAtTime(900,t+.4);lp.frequency.linearRampToValueAtTime(320,t+1.25);const tr=c.createGain();tr.gain.value=.7;tr.connect(lp);wob(c,tr.gain,t,1.3,24,.3);osc(c,tr,'sawtooth',t,1.3,[[0,105],[.4,150],[1.3,78]]);osc(c,tr,'sawtooth',t,1.3,[[0,158],[.4,226],[1.3,118]]);const n=noise(c),ng=c.createGain();ng.gain.value=.35;n.connect(ng);ng.connect(tr);n.start(t);n.stop(t+1.3);return 1.35},
dove(c,o,t){[[0,.26],[.34,.5],[.95,.42]].forEach(([d,l])=>{const g=env(c,o,t+d,[[.05,.34],[l*.6,.26],[l,0]]);const s=osc(c,g,'sine',t+d,l,[[0,430],[l*.4,540],[l,440]]);wob(c,s.frequency,t+d,l,22,12)});return 1.45},
door(c,o,t){[0,.24,.48].forEach(d=>{const g=env(c,o,t+d,[[.003,.6],[.14,0]]);osc(c,g,'sine',t+d,.16,[[0,230],[.1,120]]);const g2=env(c,o,t+d,[[.002,.18],[.03,0]]);const n=noise(c);n.connect(filt(c,g2,'bandpass',900,1));n.start(t+d);n.stop(t+d+.05)});return .75},
hammer(c,o,t){[0,.3,.6,.9].forEach((d,i)=>{const g=env(c,o,t+d,[[.002,.5],[.12,0]]);osc(c,g,'triangle',t+d,.14,[[0,i%2?620:820],[.1,i%2?420:560]])});return 1.1},
rain(c,o,t,d=3){const g=env(c,o,t,[[.5,.3],[d-.7,.3],[d,0]]);const n=noise(c);n.connect(filt(c,filt(c,g,'highpass',700,.4),'lowpass',5200,.4));n.start(t);n.stop(t+d);for(let i=0;i<d*9;i++){const s=t+.2+Math.random()*(d-.5),q=env(c,o,s,[[.004,.09],[.06,0]]);osc(c,q,'sine',s,.07,[[0,900+Math.random()*900],[.05,1500+Math.random()*900]])}return d},
rainbow(c,o,t){[60,64,67,72,76,79,84].forEach((n,i)=>bell(c,o,t+i*.13,n,.26));return 2.2},
sun(c,o,t){[72,76,79,84].forEach((n,i)=>bell(c,o,t+i*.09,n,.24,1.1));return 1.2},
yay(c,o,t){[67,72,76,79].forEach((n,i)=>bell(c,o,t+i*.11,n,.3,1.4));[72,76,79].forEach(n=>bell(c,o,t+.5,n,.2,1.8));return 1.9}};
// 오늘의 3곡(곡은 ../hymns.js): 날짜로만 정해서 같은 날엔 어느 기기에서나 같은 곡이 나와요.
// 어제 나온 곡은 뒤로 미루고 오래 안 나온 곡부터 골라서, 어제와 똑같은 3곡은 나오지 않아요.
// 성탄 주간(12/18~25)에는 성탄 찬송 두 곡과 다른 찬송 한 곡이 나와요.
const CAROLS=[109,115,123];
function todaySongs(now=new Date()){
 const last={},end=Math.round((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(2026,11,1))/864e5);let pick=[];
 for(let d=0;d<=Math.max(end,0);d++){
  let r=(d+1)*2654435761>>>0;const rnd=()=>{r=r+0x6D2B79F5>>>0;let x=Math.imul(r^r>>>15,1|r);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296};
  const md=new Date(Date.UTC(2026,11,1+d)).toISOString().slice(5,10),xmas=md>='12-18'&&md<='12-25';
  const take=(pool,n)=>pool.map(h=>{const age=d-(last[h.no]??-9);return[age<2?rnd()*.1:Math.min(age,9)+rnd()*3,h]}).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
  const carol=HYMNS.filter(h=>CAROLS.includes(h.no)),rest=HYMNS.filter(h=>!CAROLS.includes(h.no));
  pick=xmas?[...take(carol,2),...take(rest,1)]:take(rest,3);
  pick.forEach(h=>last[h.no]=d)}
 return pick}
// 한 곡을 오르골로 들려주고 걸리는 시간(초)을 돌려줘요. 긴 음에는 한 옥타브 아래를 작게 겹쳐요.
function hymn(c,o,t,h){let b=0;for(const[n,d]of h.mel){if(n&&d>=1)bell(c,o,t+b*h.beat,n-12,.1,1.8);b+=d}return hymnSchedule(c,o,h,t)+1.5}

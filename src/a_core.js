'use strict';
/* ==== PERON 11 — ayarlar: buradan kolayca değiştirilebilir ==== */
const AYAR={vakitSaniye:80,isUcreti:5,kosuPay:9,yaziHizi:42,yuruHiz:300,acilisSn:4.2};
const W=1280,H=720,AUTO=/[?&]auto/.test(location.search);
const $=s=>document.querySelector(s),cv=$('#cv'),X=cv.getContext('2d');
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos;
const RNG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k,d){try{const v=localStorage.getItem('peron11.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('peron11.'+k,JSON.stringify(v))}catch(e){}}};
const OPT=Object.assign({ses:1,muzik:1,q:1.5},store.get('opt',{}));
const yeniS=()=>({stage:0,sehir:null,para:6,gun:0,vakit:0,hafta:1,koltuk:9,belge:{},bilet:0,esya:[],pul:[],dogru:0,mektup:[],kelime:[],f:{},son:null});
let S=yeniS(),scene=null,mini=null,T=0,GEN=0,paused=false,shake=0,fade=0,fadeTo=0;
let SC=1,ROT=false;
function size(){const w=innerWidth,h=innerHeight;ROT=h>w*1.05;const a=ROT?h:w,b=ROT?w:h;SC=Math.min(a/W,b/H);
 const st=$('#stage').style;st.transform=`translate(-50%,-50%) ${ROT?'rotate(90deg)':''} scale(${SC})`;
 cv.width=W*OPT.q;cv.height=H*OPT.q}
addEventListener('resize',size);
function pt(e){const cx=innerWidth/2,cy=innerHeight/2;let dx=(e.clientX-cx)/SC,dy=(e.clientY-cy)/SC;if(ROT)[dx,dy]=[dy,-dx];return{x:dx+W/2,y:dy+H/2}}
const keys={};
/* ---------- ses ---------- */
let AC=null,MG,SG,ambN=null,ambId='';
function audio(){if(AC){if(AC.state!=='running')AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)();SG=AC.createGain();MG=AC.createGain();SG.connect(AC.destination);
 const dl=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain();dl.delayTime.value=.31;fb.gain.value=.34;wet.gain.value=.3;MG.connect(AC.destination);MG.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(AC.destination);vol();amb(ambId,1)}catch(e){AC=null}}
function vol(){if(!AC)return;SG.gain.value=OPT.ses?.8:0;MG.gain.value=OPT.muzik?.42:0}
function tone(f,d=.12,type='sine',v=.2,to=0,at=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(SG);o.start(t);o.stop(t+d+.02)}
let nb=null;function nbuf(){if(!nb){nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb}
function noise(d=.1,f=900,v=.2,type='lowpass',at=0){if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+at;s.buffer=nbuf();b.type=type;b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(SG);s.start(t,Math.random());s.stop(t+d)}
const sfx={step(){noise(.06,500+Math.random()*200,.12)},click(){tone(620,.05,'triangle',.12)},ok(){tone(523,.14,'triangle',.18);tone(659,.14,'triangle',.18,0,.1);tone(784,.3,'triangle',.2,0,.2)},no(){tone(190,.22,'sawtooth',.09,120)},stamp(){noise(.16,260,.8);tone(90,.14,'sine',.5,45)},coin(){tone(1180,.08,'square',.05);tone(1570,.2,'square',.05,0,.07)},paper(){noise(.18,3200,.12,'bandpass')},whistle(){[0,.55].forEach((a,i)=>{const d=i?1.1:.4;tone(587,d,'triangle',.13,580,a);tone(698,d,'triangle',.11,690,a);tone(880,d,'triangle',.08,870,a);noise(d,1800,.07,'bandpass',a)})},hit(){noise(.18,400,.6);tone(120,.18,'square',.12,60)},jump(){tone(260,.16,'sine',.14,520)},slide(){noise(.28,1500,.16,'bandpass')},chop(){noise(.09,1200,.6);tone(150,.1,'triangle',.4,70)},lock(){tone(1500,.03,'square',.06);noise(.03,4000,.12,'highpass')},open(){noise(.08,900,.4);tone(330,.1,'triangle',.2,0,.05);tone(495,.25,'triangle',.2,0,.13)},door(){noise(.3,300,.4);tone(110,.3,'sawtooth',.05,80)},pul(){[784,988,1175,1568].forEach((f,i)=>tone(f,.25,'sine',.12,0,i*.07))}};
/* bağlama benzeri telli ses, özgün ezgi */
const plk={};function pluck(f,v,at){if(!AC)return;const k=Math.round(f);let b=plk[k];if(!b){const sr=AC.sampleRate,n=sr*1.7|0;b=plk[k]=AC.createBuffer(1,n,sr);const d=b.getChannelData(0),p=Math.max(2,Math.round(sr/f)),r=new Float32Array(p);for(let i=0;i<p;i++)r[i]=Math.random()*2-1;for(let i=0,j=0;i<n;i++){const q=(j+1)%p,x=(r[j]*.52+r[q]*.48)*.9965;d[i]=r[j];r[j]=x;j=q}}
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(MG);s.start(at)}
const SCL=[0,1.7,3,5,7,8.5,10,12,13.7,15,17],MOOD={huzun:{r:147,t:.36,p:.62},kos:{r:165,t:.17,p:.9},umut:{r:175,t:.3,p:.75},gizem:{r:131,t:.46,p:.45},fabrika:{r:123,t:.23,p:.7}};
let mood='huzun',mN=0,mI=4,mNext=0;const mR=RNG(1961);let phr=[];
function music(){if(!AC||!OPT.muzik||paused)return;const M=MOOD[mood];if(mNext<AC.currentTime)mNext=AC.currentTime+.05;while(mNext<AC.currentTime+.4){const b=mN%16;if(b==0){if(mR()<.45||!phr.length){phr=[];let i=mI;for(let k=0;k<16;k++){i=cl(i+[-2,-1,-1,0,1,1,2][mR()*7|0],0,9);phr.push(mR()<M.p||k%8==0?i:-1)}phr[14]=0;phr[15]=-1;mI=4}}
 const n=phr[b];if(n>=0){pluck(M.r*2*2**(SCL[n]/12),.5+.2*(b%4==0),mNext);if(mR()<.18)pluck(M.r*2*2**(SCL[Math.min(10,n+1)]/12),.2,mNext-.05<AC.currentTime?mNext:mNext-.05)}
 if(b%4==0)pluck(M.r*(b==8?1.5:1),.55,mNext);if((mood=='kos'||mood=='fabrika')&&b%2==0)noise(.05,b%4==0?160:2600,b%4==0?.22:.03,b%4==0?'lowpass':'highpass',mNext-AC.currentTime);mNext+=M.t;mN++}}
function amb(id,force){if(id===ambId&&!force)return;ambId=id;if(!AC)return;if(ambN){try{ambN.s.stop()}catch(e){}ambN=null}const A={ruzgar:[420,.05],tren:[210,.22],gar:[600,.05],fabrika:[150,.24],gece:[300,.025]}[id];if(!A)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf();s.loop=true;f.type='lowpass';f.frequency.value=A[0];g.gain.value=A[1];s.connect(f);f.connect(g);g.connect(SG);s.start();ambN={s,g}}
let ambT=0;function ambTick(dt){ambT-=dt;if(ambT>0||!AC||paused)return;if(ambId=='tren'){noise(.07,700,.2);noise(.07,600,.16,'lowpass',.13);ambT=.86}else if(ambId=='fabrika'){noise(.12,240,.4);tone(70,.12,'square',.05);ambT=.95}else if(ambId=='gar'){ambT=6+Math.random()*8;noise(1.4,900,.05,'bandpass')}else ambT=1}
/* ---------- çizim yardımcıları ---------- */
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const RR=(g,x,y,w,h,r,c)=>{g.fillStyle=c;rr(g,x,y,w,h,r);g.fill()};
const lg=(g,x0,y0,x1,y1,...c)=>{const l=g.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l};
const PO=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const EL=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
const LN=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const PA=(g,d,f,s,w)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w||2;g.stroke(p)}};
function glow(g,x,y,r,c,a=1){const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,`rgba(${c},${a})`);l.addColorStop(.4,`rgba(${c},${a*.35})`);l.addColorStop(1,`rgba(${c},0)`);g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2)}
const SERIF='"Rockwell","Roboto Slab","Bookman Old Style",Georgia,serif';
const TX=(g,s,x,y,z,c,al='center',f=SERIF,w='bold')=>{g.fillStyle=c;g.font=`${w} ${z}px ${f}`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
const mk=(w,h,k=1)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext('2d');g.scale(k,k);return[c,g]};
let grainC=null;function grain(g,w,h,a=.1){if(!grainC){const[c,q]=mk(256,256);const d=q.createImageData(256,256);const r=RNG(5);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);grainC=c}g.save();g.globalAlpha=a;g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(grainC,'repeat');g.fillRect(0,0,w,h);g.restore()}
/* zemin dokusu: benek ve çizik */
function speck(g,x,y,w,h,n,c,r,sz=3){g.fillStyle=c;for(let i=0;i<n;i++){const s=r()*sz+.6;g.fillRect(x+r()*w,y+r()*h,s*2.4,s)}}
function vig(g,a=.55){const l=g.createRadialGradient(W/2,H*.52,300,W/2,H*.52,820);l.addColorStop(0,'rgba(14,8,16,0)');l.addColorStop(1,`rgba(14,8,16,${a})`);g.fillStyle=l;g.fillRect(0,0,W,H)}
function shade(c,k){const n=parseInt(c.slice(1),16),f=v=>cl(Math.round(k>0?v+(255-v)*k:v*(1+k)),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
/* ---------- insanlar ---------- */
const SK='#c98d64';
const LOOK={
 yusuf:{coat:'#6b4836',pant:'#33333f',cap:'#8b7a63',hair:'#1e1512',shirt:'#e6dcc4',skin:SK,brow:1},
 elif:{coat:'#c25b46',pant:'#2f3d57',hair:'#3a2318',shirt:'#f1e7d6',skin:'#d7a27b',w:1,long:1},
 anne:{coat:'#6d3d49',skirt:'#3f2f45',scarf:'#e9dfc9',pat:'#b5382f',skin:'#c08760',w:1,old:.6},
 muhtar:{coat:'#4a4a3c',pant:'#38352f',cap:'#55503f',hair:'#77706a',mus:'#6d665f',skin:'#bd8058',shirt:'#d9d2bd',old:.7,fat:1},
 memur:{coat:'#3a4a5c',pant:'#2a303a',hair:'#2a201b',shirt:'#f3efe4',tie:'#8c2f2a',skin:'#cf9870',mus:'#2a201b',glass:1},
 kurum:{coat:'#5a5048',pant:'#38322d',hair:'#58504a',shirt:'#eee8d8',tie:'#2f5b57',skin:'#cb936b',glass:1,old:.5},
 oduncu:{coat:'#7a4a2c',pant:'#45372c',cap:'#3d4a43',hair:'#2b1d15',mus:'#2b1d15',skin:'#b87850',shirt:'#c9b78e',fat:1},
 pazarci:{coat:'#37604f',pant:'#3a332e',cap:'#d8cdb2',hair:'#4e443c',mus:'#4e443c',skin:'#c0835a',shirt:'#e8dcc0',old:.4},
 depocu:{coat:'#4f5563',pant:'#33333a',hair:'#17110f',mus:'#17110f',skin:'#b97c55',shirt:'#b9b19c'},
 kaptan:{coat:'#2c3c55',pant:'#24262e',cap:'#22304a',hair:'#3a2d25',mus:'#3a2d25',skin:'#c58a62',shirt:'#e9e3d3',visor:1},
 doktor:{coat:'#ece9e0',pant:'#4a4a50',hair:'#8b8278',shirt:'#dfe5ea',tie:'#3a4a5c',skin:'#e3b596',glass:1,old:.6},
 yabanci:{coat:'#2b2b33',pant:'#1f1f25',hat:'#26262d',hair:'#1e1512',shirt:'#8b8478',skin:'#b98260',beard:'#2b201b'},
 kemal:{coat:'#4c5a52',pant:'#2f3038',hair:'#241a15',shirt:'#e2d8c2',skin:'#bf865f',beard:'#2b201b',brow:1},
 hasan:{coat:'#55483c',pant:'#37312c',cap:'#4a4238',hair:'#8d857c',mus:'#8d857c',skin:'#b77d57',shirt:'#c7bca3',old:.8},
 polis:{coat:'#3f5241',pant:'#333f35',cap:'#334437',hair:'#5b4632',shirt:'#dcd9c8',tie:'#22291f',skin:'#dfae8c',visor:1},
 weber:{coat:'#a9483f',skirt:'#4a3a44',hair:'#b98a4e',shirt:'#f4eddd',skin:'#e8bd9e',w:1},
 marco:{coat:'#3d6287',pant:'#2c3a50',hair:'#1b1412',shirt:'#e9e2d2',skin:'#cb9168',mus:'#1b1412',cap:'#44678a'},
 krueger:{coat:'#4c4c52',pant:'#2e2e33',hair:'#9a958d',shirt:'#f0eee6',tie:'#1f1f26',skin:'#e2ad90',old:.6,fat:1,hat:'#3b3b42'},
 bekci:{coat:'#2e3a4e',pant:'#222a38',cap:'#26324a',hair:'#77706a',skin:'#dba888',visor:1,shirt:'#cfd3d8'},
 dede:{coat:'#7d6a55',pant:'#4a453f',hair:'#eeeae2',mus:'#eeeae2',skin:'#c48d67',shirt:'#e9e2d2',old:1,cap:'#8b7a63'},
 cocuk:{coat:'#d18a34',pant:'#3e5470',hair:'#2a1b14',shirt:'#fff',skin:'#d9a47d',kid:1},
 kiz:{coat:'#b5485a',skirt:'#7c3a55',hair:'#55341f',shirt:'#fff',skin:'#ddab86',kid:1,w:1,long:1}};
function limb(g,x,y,a,b,L1,L2,w1,w2,c,bend){const dx=a-x,dy=b-y,d=Math.min(Math.hypot(dx,dy),L1+L2-.5),A=Math.atan2(dy,dx),q=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d||1),-1,1))*bend,kx=x+cos(A+q)*L1,ky=y+sin(A+q)*L1;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.lineWidth=w1;g.beginPath();g.moveTo(x,y);g.lineTo(kx,ky);g.stroke();g.lineWidth=w2;g.beginPath();g.moveTo(kx,ky);g.lineTo(a,b);g.stroke();return[kx,ky]}
function bavul(g,x,y,w=44,h=30){RR(g,x-w/2,y,w,h,3,lg(g,0,y,0,y+h,'#a9683a','#6a391d'));LN(g,'#3b1f12',1.5,x-w/2,y+h*.32,x+w/2,y+h*.32);[[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>R(g,x-w/2+a*(w-7),y+b*(h-7),7,7,'#40230f'));R(g,x-w*.27,y,3,h,'#e0c48c');R(g,x+w*.2,y,3,h,'#e0c48c');g.strokeStyle='#2b1710';g.lineWidth=3;g.beginPath();g.arc(x,y,6,PI,0);g.stroke()}
/* kişi: ayakları (x,y); o: dir,ph(yürüme fazı),mv(0-1),pose,bag,s */
function kisi(g,L,x,y,o={}){if(typeof L=='string')L=LOOK[L];const s=(o.s||1)*(L.kid?.64:1),d=o.dir||1,ph=o.ph||0,mv=o.mv||0,ps=o.pose,run=o.run?1.45:1,br=sin(T*2.1+x)*.8;
 g.save();g.translate(x,y);if(!o.noSh){g.save();g.scale(s,s);const l=g.createRadialGradient(0,0,2,0,0,46);l.addColorStop(0,'rgba(10,5,12,.55)');l.addColorStop(1,'rgba(10,5,12,0)');g.fillStyle=l;g.scale(1,.2);g.beginPath();g.arc(0,(o.air||0)*0,46,0,TAU);g.fill();g.restore()}
 g.translate(0,-(o.air||0));g.scale(d*s,s);if(L.old>.85)g.transform(1,0,-.05,1,0,0);
 let hy=-92,lean=mv*(o.run?.13:.03);if(ps=='slide'){g.translate(-26,-6);g.rotate(-1.12);hy=-84}if(ps=='sit')hy=-54;
 const bob=mv?-Math.abs(cos(ph))*5*run:0;g.translate(0,ps=='sit'?0:bob*.7);
 const pc=L.pant||L.skirt,p2=shade(pc,-.28);
 const foot=(q,back)=>{let fx,fy;if(ps=='jump'){fx=back?-24:20;fy=back?-26:-34}else if(ps=='slide'){fx=back?14:4;fy=back?-18:-2}else if(ps=='sit'){fx=back?26:34;fy=-3}else{fx=sin(q)*26*run*mv+(back?-5:6)*(1-mv*.6);fy=-5-Math.max(0,cos(q))*17*run*mv}return[fx,fy]};
 const leg=(q,back)=>{const[fx,fy]=foot(q,back),c=back?p2:pc;const k=limb(g,back?-4:3,hy,fx,fy-5,43,ps?45:40,back?17:19,14,c,-1);g.save();g.translate(fx,fy);const a=Math.max(0,-sin(q))*mv*.5+(ps=='jump'?.4:0);g.rotate(a);PA(g,'M-8 -8Q0 -11 6 -7L15 -2Q18 3 15 5L-8 5Q-11 -1 -8 -8Z',back?'#1a1111':'#2a1a15');g.restore()};
 const sh=hy-60+br*.4,sx=lean*60;
 const arm=(q,back)=>{let ax=sx+(back?-9:6)-sin(q)*30*run*mv*(o.bag&&!back?.25:1),ay=hy+4-Math.abs(sin(q))*9*mv;if(o.run){ax+=10;ay-=14}if(ps=='sit'){ax=20;ay=hy-8}if(o.arm&&!back){ax=o.arm[0];ay=o.arm[1]}if(ps=='jump'&&back){ax=-28;ay=hy-34}if(back&&L.w&&0);
  const c=back?shade(L.coat,-.36):shade(L.coat,-.12);if(o.bag&&!back&&ps!='sit'){bavul(g,ax,ay+7)}limb(g,sx+(back?-5:0),sh+10,ax,ay,31,30,14,11,c,ax>40?-1:1);EL(g,ax,ay+3,6,7,back?shade(L.skin,-.25):L.skin)};
 if(!L.skirt||ps=='jump'||ps=='slide')leg(ph+PI,1);arm(ph+PI,1);if(!L.skirt||ps=='jump'||ps=='slide')leg(ph,0);
 if(L.skirt&&ps!='jump'&&ps!='slide'){const[f1]=foot(ph,0),[f2]=foot(ph+PI,1),m=Math.max(f1,f2),n=Math.min(f1,f2);EL(g,m,-3,9,4,'#241615');EL(g,n,-3,9,4,'#1a1010');g.fillStyle=lg(g,-24,0,26,0,shade(L.skirt,-.35),L.skirt,shade(L.skirt,.12));g.beginPath();g.moveTo(-15,hy-12);g.quadraticCurveTo(-24,hy+40,Math.min(-20,n-8),-9);g.quadraticCurveTo(0,-3,Math.max(20,m+8),-9);g.quadraticCurveTo(22,hy+40,15,hy-12);g.fill()}
 /* gövde */
 const fw=L.fat?1.24:1,hem=L.w?hy+6:hy+16;g.save();g.transform(1,0,-lean,1,0,hy*lean);g.fillStyle=lg(g,-20,0,24,0,shade(L.coat,-.38),L.coat,shade(L.coat,.2));
 g.beginPath();g.moveTo(-9,sh-3);g.quadraticCurveTo(-19*fw,sh,-18*fw,sh+20);g.quadraticCurveTo(-15*fw,hy-14,-18*fw,hem);g.quadraticCurveTo(0,hem+6,19*fw,hem);g.quadraticCurveTo(17*fw+2,hy-18,18*fw,sh+20);g.quadraticCurveTo(17*fw,sh+1,8,sh-3);g.closePath();g.fill();
 PO(g,L.shirt||'#ddd',3,sh-4,12,sh-1,12,sh+22);if(L.tie)PO(g,L.tie,8,sh+1,12,sh+3,12,sh+22);LN(g,shade(L.coat,-.45),1.4,12,sh+20,13*fw,hem);LN(g,shade(L.coat,-.3),1.6,-12*fw,hy-5,4,hy-3);g.restore();
 /* baş */
 g.save();g.translate(sx+1,sh-24+br*.3);if(ps=='slide')g.rotate(.7);if(o.nod)g.rotate(sin(T*6)*.05);bas(g,L);g.restore();
 arm(ph,0);g.restore()}
function bas(g,L){const sk=L.skin,sd=shade(sk,-.25);RR(g,-6,8,13,18,4,sd);
 if(L.long)PA(g,'M-15 -14Q-26 10 -20 32Q-8 36 -4 20L0 -10Z',shade(L.hair,-.1));
 PA(g,'M-14 -6Q-15 -20 0 -20Q14 -20 14 -7L16 1Q20 5 15 6.5L14 11Q13 19 4 19Q-6 19 -10 11Z',lg(g,-14,0,16,0,sd,sk,shade(sk,.14)));
 PA(g,'M-7 2Q-11 -2 -8 -5Q-3 -6 -3 1Q-4 6 -7 5Z',shade(sk,-.12));
 if(L.beard)PA(g,'M-8 4Q-6 14 -4 17Q4 24 12 18Q15 14 14 9Q8 12 5 8Q0 10 -3 4Z',L.beard);
 if(L.hair&&!L.scarf)PA(g,'M-15 2Q-20 -20 -4 -24Q14 -27 15 -12Q8 -15 2 -14Q-3 -12 -4 -5L-9 -4L-10 6Z',L.hair);
 EL(g,9,-2,1.7,2.3,'#1b1110');LN(g,L.hair&&!L.old?L.hair:'#5a4a42',2.2,5,-7,13,-7.5);if(L.mus)PA(g,'M6 9Q12 5 17 8Q18 12 13 11.5Q9 13 5 12Z',L.mus);else LN(g,shade(sk,-.45),1.4,9,12,14,11.5);
 if(L.glass){g.strokeStyle='#2a2320';g.lineWidth=1.5;g.beginPath();g.arc(9,-1,5,0,TAU);g.stroke();LN(g,'#2a2320',1.3,4,-1,-6,-2)}
 if(L.old>.5)LN(g,shade(sk,-.3),1,4,4,8,6);
 if(L.scarf){PA(g,'M12 -13Q8 -26 -6 -24Q-22 -20 -19 2Q-19 22 -24 30Q-6 36 6 22Q0 20 -3 10Q-8 -6 12 -13Z',lg(g,-22,0,12,0,shade(L.scarf,-.3),L.scarf));for(let i=0;i<6;i++)EL(g,-15+i%2*7,-12+i*7,1.6,1.6,L.pat)}
 if(L.cap){PA(g,L.visor?'M-16 -12Q-20 -28 0 -29Q18 -29 16 -14L24 -10Q22 -7 14 -9Q-2 -13 -16 -12Z':'M-17 -10Q-22 -26 -2 -29Q17 -30 19 -16L25 -12Q22 -9 14 -11Q-2 -15 -17 -10Z',lg(g,-16,0,20,0,shade(L.cap,-.35),shade(L.cap,.1)));if(L.visor)EL(g,10,-18,2.4,2.4,'#e0b34f')}
 if(L.hat){PA(g,'M-24 -11Q0 -20 26 -9Q28 -6 20 -7Q0 -13 -22 -8Z',shade(L.hat,-.2));PA(g,'M-15 -13L-12 -31Q0 -35 13 -30L16 -11Q0 -17 -15 -13Z',L.hat);PA(g,'M-15 -13L-14 -19Q0 -24 15 -17L16 -11Q0 -17 -15 -13Z','#15151a')}}
/* konuşma portresi: önden büst, 260x280 */
function portre(g,L,talk){if(typeof L=='string')L=LOOK[L];const sk=L.skin,sd=shade(sk,-.22),sd2=shade(sk,-.4),bl=(T%3.7)<.13,o=L.old||0,k=L.kid?.9:1,f=L.fat?1.1:1;g.save();g.translate(130,150);g.scale(k,k);
 if(L.long)PA(g,'M-62 -50Q-92 40 -70 120L70 120Q92 40 62 -50Z',lg(g,-80,0,80,0,shade(L.hair,-.4),L.hair));
 PA(g,'M-118 150Q-116 88 -58 78L58 78Q116 88 118 150Z',lg(g,-110,0,110,0,shade(L.coat,-.42),L.coat,shade(L.coat,.12)));
 PA(g,'M-26 40H26V84Q0 104 -26 84Z',sd);PA(g,'M-32 74L0 118L32 74L40 96L8 150H-8L-40 96Z',L.shirt||'#ddd');if(L.tie)PA(g,'M-8 106L8 106L13 150H-13Z',L.tie);
 PA(g,'M-44 74L-58 82L-20 150H-2Z',shade(L.coat,-.18));PA(g,'M44 74L58 82L20 150H2Z',shade(L.coat,.06));
 if(!L.scarf){EL(g,-55*f,2,9,15,sd);EL(g,55*f,2,9,15,sk)}
 g.save();g.scale(f,1);PA(g,'M-54 -30Q-54 -84 0 -84Q54 -84 54 -30Q56 18 38 44Q20 66 0 66Q-20 66 -38 44Q-56 18 -54 -30Z',lg(g,-54,0,54,0,sd,sk,sk,shade(sk,.16)));PA(g,'M-38 44Q-20 66 0 66Q20 66 38 44Q20 58 0 57Q-20 58 -38 44Z',sd);g.restore();
 g.globalAlpha=.25;EL(g,-28,18,15,9,'#c04a34');EL(g,30,18,15,9,'#c04a34');g.globalAlpha=1;
 if(L.beard){PA(g,'M-54 2Q-50 50 -30 64Q0 84 30 64Q50 50 54 2Q46 22 28 24Q0 16 -28 24Q-46 22 -54 2Z',L.beard);PA(g,'M-20 36Q0 30 20 36Q0 46 -20 36Z',shade(sk,-.2))}
 /* gözler */
 for(const q of[-1,1]){const x=q*23;PA(g,`M${x-15} -10Q${x} -21 ${x+15} -10Q${x} -1 ${x-15} -10Z`,bl?sd:'#f6efe6');if(!bl){EL(g,x+1,-10.5,6,6.4,L.skin>'#d'?'#4d6a7a':'#4a2a18');EL(g,x+1,-10.5,3,3.2,'#120a08');EL(g,x+3,-13,1.6,1.6,'#fff')}PA(g,`M${x-16} -10Q${x} -22 ${x+16} -10`,null,'#2a1712',L.w?3.4:2.4);
  LN(g,o>.55?'#8d857c':shade(L.hair||'#3a2a22',-.1),L.w?4:L.brow?8:6.5,x-q*13,-29,x+q*2,-33,x+q*15,-27);if(o>.4)PA(g,`M${x-12} 1Q${x} 7 ${x+12} 1`,null,sd2,1.4)}
 PA(g,'M-3 -14Q-8 8 -13 15Q-9 22 0 21Q10 22 13 15Q9 12 7 4',null,sd2,2.2);PA(g,'M3 -12Q7 8 13 15Q8 21 0 21Q5 6 3 -12Z',shade(sk,.1));
 const m=talk?Math.abs(sin(T*13))*7:0;PA(g,`M-17 35Q0 ${38-m*.3} 17 35Q0 ${45+m*1.7} -17 35Z`,m>1?'#4a1712':L.w?'#a8433c':sd2);if(L.w)PA(g,'M-17 35Q-7 33 0 37Q7 33 17 35',null,'#a8433c',3);
 if(L.mus)PA(g,'M0 25Q-12 21 -26 30Q-34 38 -36 34Q-30 42 -20 38Q-8 36 0 33Q8 36 20 38Q30 42 36 34Q34 38 26 30Q12 21 0 25Z',L.mus);
 if(o>.55){PA(g,'M-24 22Q-32 30 -30 40M24 22Q32 30 30 40M-24 -52Q0 -58 24 -52M-20 -44Q0 -49 20 -44',null,sd2,1.5)}
 if(L.hair&&!L.scarf)PA(g,L.w?'M-58 -8Q-66 -92 0 -96Q66 -92 58 -8Q50 -52 22 -62Q-14 -56 -40 -42Q-52 -32 -58 -8Z':'M-56 -14Q-64 -88 0 -94Q64 -88 56 -14Q52 -30 46 -48Q10 -62 -34 -54Q-50 -44 -56 -14Z',lg(g,-50,-90,50,-20,shade(L.hair,.16),L.hair));
 if(L.glass){g.strokeStyle='#241c1a';g.lineWidth=3.4;for(const q of[-1,1]){g.beginPath();g.ellipse(q*24,-9,19,16,0,0,TAU);g.stroke();g.globalAlpha=.12;g.fillStyle='#fff';g.fill();g.globalAlpha=1}LN(g,'#241c1a',3,-5,-11,5,-11)}
 if(L.scarf){PA(g,'M0 -98Q-78 -96 -70 0Q-68 60 -86 104Q-40 128 0 112Q40 128 86 104Q68 60 70 0Q78 -96 0 -98ZM0 -66Q48 -64 50 -8Q50 34 34 52Q0 82 -34 52Q-50 34 -50 -8Q-48 -64 0 -66Z',null);g.fillStyle=lg(g,-70,0,70,0,shade(L.scarf,-.3),L.scarf,L.scarf);g.fill(new Path2D('M0 -98Q-78 -96 -70 0Q-68 60 -86 104Q-40 128 0 112Q40 128 86 104Q68 60 70 0Q78 -96 0 -98ZM0 -66Q48 -64 50 -8Q50 34 34 52Q0 82 -34 52Q-50 34 -50 -8Q-48 -64 0 -66Z'),'evenodd');for(let i=0;i<22;i++){const a=i/22*TAU;EL(g,cos(a)*62,sin(a)*78+4,3.4,3.4,i%2?L.pat:'#3e6b56')}}
 if(L.cap)PA(g,L.visor?'M-62 -48Q-72 -112 0 -114Q72 -112 62 -48Q0 -66 -62 -48Z':'M-66 -46Q-86 -104 0 -112Q86 -104 66 -46Q0 -70 -66 -46Z',lg(g,-60,0,60,0,shade(L.cap,-.32),L.cap,shade(L.cap,.16))),PA(g,'M-58 -50Q0 -72 58 -50Q46 -34 0 -38Q-46 -34 -58 -50Z',shade(L.cap,-.45));if(L.cap&&L.visor)EL(g,0,-78,8,8,'#e0b34f');
 if(L.hat){PA(g,'M-52 -56L-44 -118Q0 -132 44 -118L52 -56Q0 -72 -52 -56Z',lg(g,-50,0,50,0,shade(L.hat,-.3),shade(L.hat,.14)));PA(g,'M-53 -56L-51 -72Q0 -88 51 -72L53 -56Q0 -72 -53 -56Z','#121216');PA(g,'M-92 -48Q0 -84 92 -48Q0 -34 -92 -48Z',shade(L.hat,-.25))}
 g.restore()}

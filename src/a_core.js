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
let deneme=0,ilk=1,MENU_T=null;/* deneme: hileyle açılan bölüm, gerçek kaydı değiştirmez */
let S=yeniS(),scene=null,mini=null,T=0,GEN=0,paused=false,shake=0,fade=0,fadeTo=0;
let SC=1,ROT=false,EX=0,EY=0,KL=0,KR=W;/* EX/EY: 16:9 sahnenin dışında kalan ekran payı; KL..KR: karede gerçekten çizilen aralık */
const DOK=matchMedia('(pointer:coarse)').matches,genis=()=>{KL=-EX;KR=W+EX};
const cen=document.createElement('div');cen.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';document.body.appendChild(cen);
function size(){const w=innerWidth,h=innerHeight;if(!w||!h)return;ROT=h>w*1.05;const a=ROT?h:w,b=ROT?w:h;SC=Math.min(a/W,b/H);
 EX=Math.min(220,Math.ceil((a/SC-W)/2));EY=Math.min(300,Math.ceil((b/SC-H)/2));if(EX<2)EX=0;if(EY<2)EY=0;
 const c=getComputedStyle(cen),p=k=>(parseFloat(c['padding'+k])||0)/SC,[l,u,r,d]=(ROT?['Top','Right','Bottom','Left']:['Left','Top','Right','Bottom']).map(p),e=$('#stage'),st=e.style,v=(k,x)=>st.setProperty(k,Math.round(x)+'px');
 st.left=w/2+'px';st.top=h/2+'px';st.transform=`translate(-50%,-50%) ${ROT?'rotate(90deg)':''} scale(${SC})`;v('--ex',EX);v('--ey',EY);v('--sl',EX-l);v('--sr',EX-r);v('--st',EY-u);v('--sb',EY-d);e.classList.toggle('kucuk',SC<.66);
 const cs=cv.style;cs.left=-EX+'px';cs.top=-EY+'px';cs.width=W+2*EX+'px';cs.height=H+2*EY+'px';cv.width=(W+2*EX)*OPT.q;cv.height=(H+2*EY)*OPT.q}
addEventListener('resize',size);addEventListener('orientationchange',()=>{for(const t of[120,400,900])setTimeout(size,t)});
/* sahnenin bittiği yerden ekran kenarına kadar: kenarın bulanık yansıması, dışa doğru kararır */
let kenC=null;
function kenar(g,q){const f=(sx,sy,w,h,dx,dy,yat,ters)=>{if(w<1||h<1)return;g.save();g.translate(dx+(yat?w:0),dy+(yat?0:h));g.scale(yat?-1:1,yat?1:-1);const z=yat?14:11,cw=Math.max(2,Math.ceil(w/z)),ch=Math.max(2,Math.ceil(h/z));if(!kenC)kenC=mk(200,200);const[kc,kg]=kenC;kg.drawImage(cv,(sx+EX)*q,(sy+EY)*q,w*q,h*q,0,0,cw,ch);g.drawImage(kc,.5,.5,cw-1,ch-1,0,0,w,h);g.restore();const l=yat?lg(g,ters?dx:dx+w,0,ters?dx+w:dx,0,'rgba(11,7,13,.12)','rgba(11,7,13,.82)'):lg(g,0,ters?dy:dy+h,0,ters?dy+h:dy,'rgba(11,7,13,.12)','rgba(11,7,13,.82)');g.fillStyle=l;g.fillRect(dx,dy,w,h)};
 const a=KL+EX,b=W+EX-KR;if(a>0)f(KL,0,a,H,-EX,0,1,0);if(b>0)f(KR-b,0,b,H,KR,0,1,1);
 if(EY>0){if(mini&&mini.film){g.fillStyle='#0b070d';g.fillRect(-EX,-EY,W+2*EX,EY);g.fillRect(-EX,H,W+2*EX,EY)}else{f(-EX,0,W+2*EX,EY,-EX,-EY,0,0);f(-EX,H-EY,W+2*EX,EY,-EX,H,0,1)}}}
function pt(e){const cx=innerWidth/2,cy=innerHeight/2;let dx=(e.clientX-cx)/SC,dy=(e.clientY-cy)/SC;if(ROT)[dx,dy]=[dy,-dx];return{x:dx+W/2,y:dy+H/2}}
const keys={};
/* ---------- ses ---------- */
let AC=null,MG,SG,ambN=null,ambId='';
function audio(){if(AC){if(AC.state!=='running')AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)();SG=AC.createGain();MG=AC.createGain();SG.connect(AC.destination);
 const dl=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain();dl.delayTime.value=.31;fb.gain.value=.34;wet.gain.value=.3;MG.connect(AC.destination);MG.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(AC.destination);vol();amb(ambId,1)}catch(e){AC=null}}
var vol=function(){if(!AC)return;SG.gain.value=OPT.ses?.8:0;MG.gain.value=OPT.muzik?.42:0}
function tone(f,d=.12,type='sine',v=.2,to=0,at=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(SG);o.start(t);o.stop(t+d+.02)}
let nb=null;function nbuf(){if(!nb){nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb}
function noise(d=.1,f=900,v=.2,type='lowpass',at=0){if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+at;s.buffer=nbuf();b.type=type;b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(SG);s.start(t,Math.random());s.stop(t+d)}
const sfx={step(){noise(.06,500+Math.random()*200,.12)},click(){tone(620,.05,'triangle',.12)},ok(){tone(523,.14,'triangle',.18);tone(659,.14,'triangle',.18,0,.1);tone(784,.3,'triangle',.2,0,.2)},no(){tone(190,.22,'sawtooth',.09,120)},stamp(){noise(.16,260,.8);tone(90,.14,'sine',.5,45)},coin(){tone(1180,.08,'square',.05);tone(1570,.2,'square',.05,0,.07)},paper(){noise(.18,3200,.12,'bandpass')},whistle(){[0,.55].forEach((a,i)=>{const d=i?1.1:.4;tone(587,d,'triangle',.13,580,a);tone(698,d,'triangle',.11,690,a);tone(880,d,'triangle',.08,870,a);noise(d,1800,.07,'bandpass',a)})},hit(){noise(.18,400,.6);tone(120,.18,'square',.12,60)},jump(){tone(260,.16,'sine',.14,520)},slide(){noise(.28,1500,.16,'bandpass')},chop(){noise(.09,1200,.6);tone(150,.1,'triangle',.4,70)},lock(){tone(1500,.03,'square',.06);noise(.03,4000,.12,'highpass')},open(){noise(.08,900,.4);tone(330,.1,'triangle',.2,0,.05);tone(495,.25,'triangle',.2,0,.13)},door(){noise(.3,300,.4);tone(110,.3,'sawtooth',.05,80)},pul(){[784,988,1175,1568].forEach((f,i)=>tone(f,.25,'sine',.12,0,i*.07))}};
/* bağlama benzeri telli ses, özgün ezgi */
const plk={};function pluck(f,v,at){if(!AC)return;const k=Math.round(f);let b=plk[k];if(!b){const sr=AC.sampleRate,n=sr*1.7|0;b=plk[k]=AC.createBuffer(1,n,sr);const d=b.getChannelData(0),p=Math.max(2,Math.round(sr/f)),r=new Float32Array(p);for(let i=0;i<p;i++)r[i]=Math.random()*2-1;for(let i=0,j=0;i<n;i++){const q=(j+1)%p,x=(r[j]*.52+r[q]*.48)*.9965;d[i]=r[j];r[j]=x;j=q}}
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(MG);s.start(at)}
const SCL=[0,1.7,3,5,7,8.5,10,12,13.7,15,17],MOOD={huzun:{r:147,t:.36,p:.62},kos:{r:165,t:.17,p:.9},umut:{r:175,t:.3,p:.75},gizem:{r:131,t:.46,p:.45},fabrika:{r:123,t:.23,p:.7}};
let mood='huzun',mN=0,mI=4,mNext=0;try{document.fonts.load('700 20px P11','Ağş');document.fonts.load('400 20px P11','Ağş')}catch(e){}const mR=RNG(1961);let phr=[];
var music=function(){if(!AC||!OPT.muzik||paused)return;const M=MOOD[mood]||MOOD.huzun;if(mNext<AC.currentTime)mNext=AC.currentTime+.05;while(mNext<AC.currentTime+.4){const b=mN%16;if(b==0){if(mR()<.45||!phr.length){phr=[];let i=mI;for(let k=0;k<16;k++){i=cl(i+[-2,-1,-1,0,1,1,2][mR()*7|0],0,9);phr.push(mR()<M.p||k%8==0?i:-1)}phr[14]=0;phr[15]=-1;mI=4}}
 const n=phr[b];if(n>=0){pluck(M.r*2*2**(SCL[n]/12),.5+.2*(b%4==0),mNext);if(mR()<.18)pluck(M.r*2*2**(SCL[Math.min(10,n+1)]/12),.2,mNext-.05<AC.currentTime?mNext:mNext-.05)}
 if(b%4==0)pluck(M.r*(b==8?1.5:1),.55,mNext);if((mood=='kos'||mood=='fabrika')&&b%2==0)noise(.05,b%4==0?160:2600,b%4==0?.22:.03,b%4==0?'lowpass':'highpass',mNext-AC.currentTime);mNext+=M.t;mN++}}
var amb=function(id,force){if(id===ambId&&!force)return;ambId=id;if(!AC)return;if(ambN){try{ambN.s.stop()}catch(e){}ambN=null}const A={ruzgar:[420,.05],tren:[210,.22],gar:[600,.05],fabrika:[150,.24],gece:[300,.025]}[id];if(!A)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf();s.loop=true;f.type='lowpass';f.frequency.value=A[0];g.gain.value=A[1];s.connect(f);f.connect(g);g.connect(SG);s.start();ambN={s,g}}
let ambT=0;var ambTick=function(dt){ambT-=dt;if(ambT>0||!AC||paused)return;if(ambId=='tren'){noise(.07,700,.2);noise(.07,600,.16,'lowpass',.13);ambT=.86}else if(ambId=='fabrika'){noise(.12,240,.4);tone(70,.12,'square',.05);ambT=.95}else if(ambId=='gar'){ambT=6+Math.random()*8;noise(1.4,900,.05,'bandpass')}else ambT=1}
/* ---------- çizim yardımcıları ---------- */
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;if(g===X&&x===0&&w===W)g.fillRect(-EX,y,W+2*EX,h);else g.fillRect(x,y,w,h)};
const RR=(g,x,y,w,h,r,c)=>{g.fillStyle=c;rr(g,x,y,w,h,r);g.fill()};
const lg=(g,x0,y0,x1,y1,...c)=>{const l=g.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l};
const PO=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const EL=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
const LN=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const PA=(g,d,f,s,w)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w||2;g.stroke(p)}};
function glow(g,x,y,r,c,a=1){const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,`rgba(${c},${a})`);l.addColorStop(.4,`rgba(${c},${a*.35})`);l.addColorStop(1,`rgba(${c},0)`);g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2)}
const SERIF='P11,"Rockwell","Roboto Slab","Bookman Old Style",Georgia,serif';
let TX=(g,s,x,y,z,c,al='center',f=SERIF,w='bold')=>{g.fillStyle=c;g.font=`${w} ${z}px ${f}`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
const mk=(w,h,k=1)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext('2d');g.scale(k,k);return[c,g]};
let grainC=null;function grain(g,w,h,a=.1){if(!grainC){const[c,q]=mk(256,256);const d=q.createImageData(256,256);const r=RNG(5);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);grainC=c}g.save();g.globalAlpha=a;g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(grainC,'repeat');g.fillRect(0,0,w,h);g.restore()}
/* zemin dokusu: benek ve çizik */
function speck(g,x,y,w,h,n,c,r,sz=3){g.fillStyle=c;for(let i=0;i<n;i++){const s=r()*sz+.6;g.fillRect(x+r()*w,y+r()*h,s*2.4,s)}}
function vig(g,a=.55){const l=g.createRadialGradient(W/2,H*.52,300,W/2,H*.52,820);l.addColorStop(0,'rgba(14,8,16,0)');l.addColorStop(1,`rgba(14,8,16,${a})`);g.fillStyle=l;R(g,0,0,W,H,l)}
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
/* kişi: ayakları (x,y). Eklemli iskelet: kalça → gövde → omuz → dirsek; kalça → diz → bilek.
   o: dir, ph(yürüme fazı), mv(0-1), run, pose('sit'), jw(zıplama 0-1), sw(kayma 0-1), bag, arm/arm2:[x,y] el hedefi, lean, tut(g,el,el2) */
const EL_={};
function kisi(g,L,x,y,o={}){if(typeof L=='string')L=LOOK[L];const s=(o.s||1)*(L.kid?.64:1),d=o.dir||1,ph=o.ph||0,mv=cl(o.mv||0,0,1),ot=o.pose=='sit',jw=o.pose=='jump'?1:o.jw||0,sw=o.pose=='slide'?1:o.sw||0,kos=o.run?1:0,air=o.air||0,sk=L.skirt&&!jw&&!sw;
 g.save();g.translate(x,y);if(!o.noSh){g.save();const z=s*(1-cl(air/420,0,.5));g.scale(z,z);const l=g.createRadialGradient(0,0,2,0,0,46);l.addColorStop(0,`rgba(10,5,12,${.55-cl(air/500,0,.3)})`);l.addColorStop(1,'rgba(10,5,12,0)');g.fillStyle=l;g.scale(1,.2);g.beginPath();g.arc(0,0,46,0,TAU);g.fill();g.restore()}
 g.translate(0,-air);g.scale(d*s,s);
 const mix=(a,b,c)=>lerp(lerp(a,b,jw),c,sw),A1=43,A2=41;
 /* bacak açıları: t uyluk (öne +), k diz bükümü */
 const bacak=(q,arka)=>{const c=cos(q),sn=sin(q);let t,k,r;if(ot){t=arka?1.5:1.42;k=t-.02;r=0}else{const G=kos?.74:sk?.3:.4,sal=Math.max(0,cos(q+(kos?.35:.1)));t=(kos?.2:.02)*mv+G*sn*mv+(arka?-.05:.05)*(1-mv);k=(1-mv)*.05+mv*((kos?.28:.08)+(kos?1.55:.85)*sal*sal+(kos?.35:.12)*Math.max(0,-sn));r=mv*(Math.max(0,-sn)*(c>-.35?.75:.2)+sal*.35-Math.max(0,sn)*(1-sal)*.16);t=mix(t,arka?-.5:1.2,arka?2.12:1.42);k=mix(k,arka?1.15:1.25,arka?1.55:.06);r=mix(r,arka?.9:.15,arka?-.2:-.5)}
  const X1=sin(t)*A1,Y1=cos(t)*A1,u=t-k;return{kx:X1,ky:Y1,ax:X1+sin(u)*A2,ay:Y1+cos(u)*A2,r}};
 const b1=bacak(ph,0),b2=bacak(ph+PI,1),alt=b=>b.ay+8+Math.max(0,sin(b.r))*13;let hy=-Math.max(alt(b1),alt(b2));if(kos&&mv)hy-=Math.max(0,cos(ph*2+.5))*7*mv*(1-jw)*(1-sw);hy=lerp(hy,-19,sw);if(ot)hy=-50;
 const br=sin(T*2.1+x)*.7,le=(o.lean??mix((kos?.25:.055)*mv,.2,-.98))+(L.old>.85?.13:0)-(ot&&o.lean==null?.05:0),fw=L.fat?1.2:1;
 const pc=L.pant||L.skirt,p2=shade(pc,-.3);
 const cizB=(b,arka)=>{const c=arka?p2:pc,ox=arka?-3:2;g.lineCap='round';g.lineJoin='round';if(!arka){g.strokeStyle=shade(pc,-.42);g.lineWidth=20;g.beginPath();g.moveTo(ox,hy+3);g.lineTo(ox+b.kx,hy+b.ky);g.stroke()}g.strokeStyle=c;g.lineWidth=18;g.beginPath();g.moveTo(ox,hy);g.lineTo(ox+b.kx,hy+b.ky);g.stroke();
  /* baldır: aşağı doğru incelir */const dx=b.ax-b.kx,dy=b.ay-b.ky,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,K=[ox+b.kx,hy+b.ky],B=[ox+b.ax,hy+b.ay];g.fillStyle=c;g.beginPath();g.arc(K[0],K[1],8.8,0,TAU);g.fill();g.beginPath();g.moveTo(K[0]+nx*8.8,K[1]+ny*8.8);g.lineTo(B[0]+nx*7,B[1]+ny*7);g.lineTo(B[0]-nx*7,B[1]-ny*7);g.lineTo(K[0]-nx*8.8,K[1]-ny*8.8);g.closePath();g.fill();
  g.save();g.translate(B[0],B[1]);g.rotate(b.r);PA(g,'M-8 -5Q0 -8 6 -4L15 1Q18.5 4 17 8L-8 8Q-10 1 -8 -5Z',arka?'#1a1111':'#2b1a15');R(g,-8,6.4,25,1.8,'#0f0a0a');g.restore()};
 /* gövde çerçevesindeki noktayı kök çerçeveye çevir */
 const kok=(a,b)=>[a*cos(le)-b*sin(le),hy+a*sin(le)+b*cos(le)],yerel=(a,b)=>{b-=hy;return[a*cos(le)+b*sin(le),-a*sin(le)+b*cos(le)]};
 const U1=28,U2=27,omuz=a=>[(a?-4:-1)*fw,-50-br*.4];
 const kol=(q,arka)=>{const[ox,oy]=omuz(arka),hd=arka?o.arm2:o.arm;let ex,ey,hx,hy_;if(hd){let[a,b]=yerel(hd[0],hd[1]);let dx=a-ox,dy=b-oy,D_=Math.hypot(dx,dy)||1;const m=U1+U2-1;if(D_>m){dx*=m/D_;dy*=m/D_;D_=m}const w=Math.atan2(dy,dx),z=Math.acos(cl((U1*U1+D_*D_-U2*U2)/(2*U1*D_),-1,1));const e1=w+z,e2=w-z,sec=sin(e1)>sin(e2)?e1:e2;ex=ox+cos(sec)*U1;ey=oy+sin(sec)*U1;hx=ox+dx;hy_=oy+dy}
  else{const sn=sin(q);let a,e;if(ot){a=arka?.62:.5;e=.8}else if(o.bag&&!arka){a=mix(.04-sn*(kos?.2:.1)*mv+(kos?.12:0)*mv,.7,.42);e=mix(.08+.3*kos*mv,.5,.35)}else{a=mix(-sn*(kos?.95:.42)*mv+(arka?-.06:.04),arka?-1.15:1.1,arka?-.75:.7);e=mix(.12+mv*(kos?1.35:.25+.2*Math.max(0,-sn)),arka?.55:.9,.25)}a-=le*(ot?0:.5)*(1-sw);ex=ox+sin(a)*U1;ey=oy+cos(a)*U1;hx=ex+sin(a+e)*U2;hy_=ey+cos(a+e)*U2}return{ox,oy,ex,ey,hx,hy:hy_}};
 const cizK=(k,arka)=>{const c=shade(L.coat,arka?-.38:-.05);g.lineCap='round';g.lineJoin='round';if(!arka){g.strokeStyle=shade(L.coat,-.42);g.lineWidth=15.5;g.beginPath();g.moveTo(k.ox,k.oy+2);g.lineTo(k.ex,k.ey);g.lineTo(k.hx,k.hy);g.stroke()}const dx=k.hx-k.ex,dy=k.hy-k.ey,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
  g.save();g.translate(k.hx+ux*2,k.hy+uy*2);g.rotate(Math.atan2(uy,ux));const sc=arka?shade(L.skin,-.28):L.skin;RR(g,-3,-4.6,12,9.4,4.5,sc);RR(g,1,-6.6,7,4.2,2,sc);g.restore();
  g.strokeStyle=c;g.lineWidth=13.4;g.beginPath();g.moveTo(k.ox,k.oy);g.lineTo(k.ex,k.ey);g.stroke();g.lineWidth=11.6;g.beginPath();g.moveTo(k.ex,k.ey);g.lineTo(k.hx-ux*3,k.hy-uy*3);g.stroke();LN(g,shade(L.coat,arka?-.5:-.32),2,k.hx-ux*1+uy*5.6,k.hy-uy*1-ux*5.6,k.hx-ux*1-uy*5.6,k.hy-uy*1+ux*5.6)};
 const k1=kol(ph,0),k2=kol(ph+PI,1),gv=f=>{g.save();g.translate(0,hy);g.rotate(le);f();g.restore()};
 const e1=kok(k1.hx,k1.hy),e2=kok(k2.hx,k2.hy);EL_.x=e1[0];EL_.y=e1[1];
 gv(()=>cizK(k2,1));if(!sk)cizB(b2,1);
 if(!sk)cizB(b1,0);
 if(sk){const f1=b1.ax,f2=b2.ax,m=Math.max(f1,f2),n=Math.min(f1,f2);for(const[q,c]of[[n,'#1a1010'],[m,'#241615']])PA(g,`M${q-8} -8Q${q} -11 ${q+6} -7L${q+15} -2Q${q+17} 1 ${q+15} 1H${q-8}Z`,c);g.fillStyle=lg(g,-24,0,26,0,shade(L.skirt,-.38),L.skirt,shade(L.skirt,.12));g.beginPath();g.moveTo(-15,hy-8);g.quadraticCurveTo(-23,hy+36,Math.min(-19,n-7),-9);g.quadraticCurveTo(0,-3,Math.max(20,m+9),-9);g.quadraticCurveTo(22,hy+36,16,hy-8);g.closePath();g.fill();LN(g,shade(L.skirt,-.4),1.4,-6,hy+16,(n-4)*.6,-10);LN(g,shade(L.skirt,-.35),1.4,7,hy+16,(m+4)*.6,-10)}
 gv(()=>{const hm=ot?7:L.w?9:17,c=L.coat;
  /* boyun */PA(g,'M-7 -66L7 -72L11 -58L-6 -54Z',shade(L.skin,-.26));
  g.save();g.scale(fw,1);PA(g,`M-7 -63Q-19 -61 -20 -44Q-20 -24 -16 -4L-18 ${hm}Q0 ${hm+6} 18 ${hm}Q18 -6 20 -26Q21 -46 14 -57Q9 -63 3 -62Z`,lg(g,-20,0,21,0,shade(c,-.42),shade(c,-.05),shade(c,.2)));
  PA(g,'M2 -62L13 -57Q17 -48 17 -34L12 -30Z',L.shirt||'#ddd');if(L.tie)PO(g,L.tie,9,-58,13,-56,16,-36,12,-32);PA(g,'M-2 -63L5 -62L13 -29L6 -41Z',shade(c,.13));PA(g,'M13 -57L17 -50L18 -32L14 -30Z',shade(c,.24));LN(g,shade(c,-.5),1.3,13,-29,14,hm+2);EL(g,11,-20,1.5,1.5,shade(c,-.55));EL(g,11.5,-7,1.5,1.5,shade(c,-.55));if(!L.w)LN(g,shade(c,-.36),1.6,-1,-3,9,-1);else if(!L.scarf)LN(g,shade(c,-.45),3,-16,-2,17,-2);PA(g,'M-8 -64Q-1 -60 5 -62L4 -58Q-3 -56 -10 -60Z',shade(c,-.16));g.restore();
  g.save();g.translate(5+(L.old>.85?2:0),-80+br*.25);g.rotate(-le*(sw>.3?.86:.62)+(o.nod?.18+sin(T*1.4)*.08:0)+(kos*mv*.03*sin(ph*2)));bas(g,L);g.restore()});
 if(o.tut)o.tut(g,e1,e2);if(o.bag&&!ot){g.save();g.translate(e1[0],e1[1]);g.rotate(sw?-.2:-sin(ph)*.07*mv);bavul(g,2,8);g.restore()}
 gv(()=>cizK(k1,0));g.restore();return EL_}
/* önden görünen, oturan kişi: (x,y) oturma yüzeyi. o: eg(yaslanma), bag(bağdaş), sol/sag kol: 'diz' | 'sar' | 'kolluk' | 'yok' */
function oturan(g,L,x,y,s=.4,o={}){if(typeof L=='string')L=LOOK[L];const k=L.kid?.68:1,p=L.pant||L.skirt,c=L.coat,uz=L.kid?.66:1,br=sin(T*1.6+x)*2.2;g.save();g.translate(x,y);g.scale(s*k,s*k);const lw=(w,q,...P_)=>{g.strokeStyle=q;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<P_.length;i+=2)g.lineTo(P_[i],P_[i+1]);g.stroke()};
 g.fillStyle='rgba(10,5,12,.3)';g.beginPath();g.ellipse(0,o.bag?46:8,o.bag?190:125,20,0,0,TAU);g.fill();
 if(!o.bag){for(const q of[-1,1]){const B=74+176*uz,a=q*(L.skirt?40:78),f=q*(L.skirt?34:72);/* baldır: gölgede, bileğe doğru incelir */PA(g,`M${a-30} 60L${a+30} 60L${f+19} ${B}L${f-19} ${B}Z`,lg(g,0,70,0,B,shade(p,-.5),shade(p,-.24),shade(p,-.36)));PA(g,`M${f-24} ${B-10}H${f+24}Q${f+q*12+34} ${B+10} ${f+q*12+30} ${B+26}Q${f+q*10} ${B+40} ${f+q*12-30} ${B+26}Q${f+q*12-34} ${B+10} ${f-24} ${B-10}Z`,'#2b1a15');R(g,f+q*12-30,B+28,60,6,'#120b0a')}
  if(L.skirt)PA(g,'M-88 -40Q-104 30 -84 84Q-70 100 0 98Q70 100 84 84Q104 30 88 -40Z',lg(g,0,-40,0,98,shade(p,-.22),shade(p,.2),shade(p,.02)),shade(p,-.4),2.5);
  else for(const q of[-1,1])/* uyluk: kucaktan dize doğru öne gelir */PA(g,`M${q*3} -40Q${q*2} 10 ${q*36} 74Q${q*52} 104 ${q*84} 98Q${q*122} 90 ${q*116} 48Q${q*106} -10 ${q*88} -42Z`,lg(g,0,-44,0,100,shade(p,-.34),shade(p,.06),shade(p,.24),shade(p,-.06)),shade(p,-.45),2.5)}
 else{const f=(q,z)=>{lw(58,shade(p,-.4),q*56,4,q*150,34);lw(52,shade(p,z),q*56,2,q*150,32);lw(50,shade(p,-.42),q*150,36,-q*34,62);lw(44,shade(p,z-.06),q*150,34,-q*34,60);PA(g,`M${-q*30} 44Q${-q*84} 40 ${-q*92} 64Q${-q*70} 84 ${-q*26} 78Z`,'#2a1a15')};f(-1,-.14);f(1,.06)}
 g.rotate(o.eg||0);
 const kol=(q,m)=>{if(!m||m=='yok')return;const S_=[q*92,-150+br],z=q<0?-.16:.06;let E_,H_;if(m=='diz'){E_=[q*126,-46];H_=[q*(L.kid&&!o.bag?46:74),o.bag?-4:34]}else if(m=='kolluk'){E_=[q*146,-62];H_=[q*176,-20]}else if(m=='sar'){E_=[q*168,-112];H_=[q*250,-92]}else if(m=='uzat'){E_=[q*142,-66];H_=[q*232,-18]}else{E_=[q*150,-196];H_=[q*170,-280+sin(T*6)*14]}lw(50,shade(c,-.45),...S_,...E_,...H_);const d=Math.atan2(H_[1]-E_[1],H_[0]-E_[0]);g.save();g.translate(H_[0]+cos(d)*20,H_[1]+sin(d)*20);g.rotate(d);RR(g,-16,-16,40,32,15,L.skin);for(let i=0;i<3;i++)LN(g,shade(L.skin,-.3),2.2,8,-8+i*8,23,-8+i*8);g.restore();lw(43,shade(c,z),...S_,...E_,...H_);LN(g,shade(c,-.4),4,H_[0]+cos(d+1.57)*20,H_[1]+sin(d+1.57)*20,H_[0]-cos(d+1.57)*20,H_[1]-sin(d+1.57)*20)};
 if(o.sag=='sar')kol(1,'sar');
 /* gövde: düşük omuz, hafif geriye yaslı */PA(g,'M-112 -128Q-104 -60 -88 -6Q0 22 88 -6Q104 -60 112 -128Q60 -176 0 -176Q-60 -176 -112 -128Z',lg(g,-110,0,110,0,shade(c,-.42),shade(c,-.04),shade(c,.1)));
 g.save();g.translate(-130,-150-250+br);portre(g,L);g.restore();
 g.globalAlpha=.35;EL(g,0,-2,88,13,'#120a0c');g.globalAlpha=1;PA(g,'M-26 -132L0 -66L26 -132Z',L.shirt||'#ddd');LN(g,shade(c,-.45),3.5,0,-68,0,6);for(const b of[-46,-12])EL(g,10,b,5,5,shade(c,-.55));
 kol(-1,o.sol||'diz');if(o.sag!='sar')kol(1,o.sag||'diz');g.restore()}
/* öne açık bavul: içinde üç hatıra */
function bavulAcik(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);EL(g,0,4,92,13,'rgba(10,5,12,.4)');PO(g,'#6a391d',-78,-58,78,-58,70,-134,-70,-134);PO(g,'#d9b98a',-70,-62,70,-62,63,-127,-63,-127);for(const q of[-30,30])LN(g,'#a88552',4,q,-62,q*.92,-127);RR(g,-84,-58,168,58,6,lg(g,0,-58,0,0,'#a9683a','#6a391d'));R(g,-76,-56,152,9,'#3a2010');RR(g,-58,-78,42,26,2,'#e9dfc9');RR(g,-8,-82,30,30,2,'#f4ead0');for(let i=0;i<3;i++)R(g,-3,-76+i*6,20,2,'#8b7a63');RR(g,30,-80,34,27,2,'#fff');R(g,33,-77,28,18,'#a08560');for(const q of[-48,44])R(g,q,-58,8,58,'#e0c48c');RR(g,-12,-40,24,17,3,'#d8b05a');g.restore()}
function bas(g,L){const sk=L.skin,sd=shade(sk,-.25);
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

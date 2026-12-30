/* ---------- arayüz ---------- */
const WHO={yusuf:'Yusuf',elif:'Elif',anne:'Annem',muhtar:'Muhtar Rıza',memur:'Nüfus Memuru',kurum:'Kurum Memuru',oduncu:'Oduncu Bekir',pazarci:'Pazarcı Halil',depocu:'Depocu Sami',kaptan:'Kaptan Nuri',doktor:'Dr. Lehmann',yabanci:'Fötrlü Yabancı',kemal:'Kemal',hasan:'Hasan Usta',polis:'Sınır Memuru',weber:'Frau Weber',marco:'Marco',krueger:'Ustabaşı Krüger',bekci:'Bekçi',dede:'Yusuf (yaşlı)',cocuk:'Can',kiz:'Küçük Elif'};
const dlg=$('#dlg'),pc=$('#por').getContext('2d');let D=null,panelEl=null,panelDone=null;
const nap=ms=>{const g=GEN;return new Promise(r=>{if(AUTO)return setTimeout(r,0);let left=ms,l=performance.now();const f=()=>{if(g!==GEN)return;const n=performance.now();if(!paused)left-=n-l;l=n;left<=0?r():setTimeout(f,30)};f()})};
function say(w,t,opt){const g=GEN;if(AUTO){AUTOLOG.push(w+': '+t);return nap(0)}return new Promise(r=>{D={w,t,n:0,ch:opt,r:v=>{if(g===GEN)r(v)}};dlg.className='on'+(w?'':' anlat');$('#ad').textContent=w?WHO[w]:'';$('#yazi').textContent='';$('#sec').innerHTML='';tbtn()})}
const an=t=>say('',t);const AUTOLOG=[];
/* soru: seçenekler dizisi, indis döner */
function ask(w,t,ops,auto=0){if(AUTO){AUTOLOG.push('? '+t);return nap(0).then(()=>typeof auto=='function'?auto():auto)}return say(w,t,ops)}
function dlgFull(){D.n=D.t.length;$('#yazi').textContent=D.t;if(D.ch&&!D.sh){D.sh=1;const s=$('#sec');D.ch.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c;b.onclick=e=>{e.stopPropagation();sfx.click();dlgEnd(i)};s.appendChild(b)});D.foc=-1}}
function dlgEnd(v){const r=D.r;D=null;dlg.className='';tbtn();r(v)}
function dlgNext(){if(!D)return;if(D.n<D.t.length)dlgFull();else if(!D.ch){sfx.click();dlgEnd()}}
dlg.addEventListener('click',dlgNext);
let toastT=0;function toast(s,k='',ms=2600){const e=$('#toast');e.innerHTML=s;e.className='on '+k;toastT=ms/1000}
function hud(){const h=$('#hud');let s='';if(S.f.kasaba==1){const g=['Pazartesi','Salı','Çarşamba','Perşembe'][S.gun]||'Cuma',v=['Sabah','Öğle','İkindi'][S.vakit];s+=`<b>${g} · ${v}</b><i><u style="width:${cl(100-S.f.sure/AYAR.vakitSaniye*100,0,100)}%"></u></i><b>${S.para} lira</b><b>Boş koltuk: ${S.koltuk}</b>`}if(h.dataset.s!==s){h.dataset.s=s;h.innerHTML=s}$('#hedef').textContent=(!mini&&!D&&!panelEl&&scene&&scene.hedef)?(typeof scene.hedef=='function'?scene.hedef():scene.hedef):'';$('#hedef').style.display=$('#hedef').textContent?'':'none'}
const show=(id,b)=>$(id).classList.toggle('on',!!b);
function tbtn(){show('#kos',mini&&mini.kos);$('#kos').classList.toggle('tek',!!(mini&&mini.tek));show('#cbt',scene&&!mini&&!D&&!panelEl)}
/* bulmaca paneli: kur(el,bitir) */
function panel(baslik,ipucu,kur,auto,{kapat=true,cls=''}={}){const g=GEN;if(AUTO)return nap(0).then(()=>auto);return new Promise(r=>{const p=$('#panel');p.className='on '+cls;p.innerHTML=`<div class="kart"><header><h2>${baslik}</h2><span></span>${ipucu?'<button class="ip">İpucu</button>':''}${kapat?'<button class="kp" aria-label="Kapat">✕</button>':''}</header><p class="ipy"></p><div class="ic"></div></div>`;panelEl=p;tbtn();const bit=v=>{if(panelEl!==p||g!==GEN)return;panelEl=null;panelDone=null;p.className='';p.innerHTML='';tbtn();r(v)};panelDone=kapat?()=>bit(null):null;if(kapat)p.querySelector('.kp').onclick=()=>{sfx.click();bit(null)};if(ipucu)p.querySelector('.ip').onclick=()=>{p.querySelector('.ipy').textContent=ipucu;sfx.click()};kur(p.querySelector('.ic'),bit,p)})}
const h=(t,c,x='',p)=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=x;p&&p.appendChild(e);return e};
/* tam ekran küçük oyun (canvas) */
function play(o,auto){const g=GEN;if(AUTO&&!o.autoRun)return nap(0).then(()=>{o.test&&o.test();return auto});return new Promise(r=>{o.end=v=>{if(mini!==o||g!==GEN)return;mini=null;tbtn();r(v)};mini=o;tbtn();o.init&&o.init()})}
async function kara(fn,ms=420){fadeTo=1;await nap(ms);const v=await(fn&&fn());fadeTo=0;await nap(120);return v}
const SPOK={};
function pulBul(id){if(S.pul.includes(id))return;S.pul.push(id);sfx.pul();toast(`Hatıra pulu bulundu <b>${S.pul.length}/11</b>`,'altin')}
/* gezilebilir sahne */
function gez(o){const g=GEN;return new Promise(r=>{const c=scene;o.w=o.w||W;for(const s of o.spots)if(s.w<=80&&s.h>=180&&s.y>=380&&s.y<=430){s.y-=66;s.h+=66}o.zemin=o.zemin||612;o.px=o.px??200;o.dir=o.dir||1;o.ph=0;o.mv=0;o.cam=0;o.end=v=>{if(g===GEN)r(v)};if(o._bg!==o.bg){const k=Math.min(OPT.q,o.w>2600?1.25:2),[c,q]=mk(o.w,H,k);o.bg(q,o.w);o.c=c;o._bg=o.bg}o.cam=cl(o.px-W/2,0,o.w-W);scene=o;fadeTo=0;amb(o.amb||'');if(o.mood)mood=o.mood;tbtn();if(o.giris)yap(o,o.giris);if(AUTO)autoGez(o,g)})}
async function yap(o,f){if(o.busy)return;o.busy=true;o.hx=null;o.mv=0;const g=GEN;try{await f(o)}catch(e){console.error(e);window.__err=(window.__err||'')+e.stack}if(g===GEN)o.busy=false;tbtn()}
const acik=s=>!s.if||s.if();
async function autoGez(o,g){let n=0;while(scene===o&&g===GEN&&n++<400){while(o.busy)await nap(0);if(scene!==o)return;const l=o.spots.filter(acik);const s=l[(n*7)%l.length];if(s){await yap(o,()=>s.on(o))}await nap(0)}}
function gezTick(o,dt){if(!o.busy&&!mini&&!panelEl&&!D){let v=0;if(keys.ArrowLeft||keys.a)v=-1;if(keys.ArrowRight||keys.d)v=1;if(v)o.hx=null,o.hs=null;else if(o.hx!=null){const d=o.hx-o.px;if(Math.abs(d)<8){o.hx=null;const s=o.hs;o.hs=null;if(s){if(s.x+(s.w||0)/2<o.px-6)o.dir=-1;else if(s.x+(s.w||0)/2>o.px+6)o.dir=1;yap(o,()=>s.on(o))}}else v=Math.sign(d)}
  if(v){o.dir=v;o.px=cl(o.px+v*AYAR.yuruHiz*(o.hiz||1)*dt,o.min??50,(o.max??o.w-50));const p=o.ph;o.ph+=dt*8.6;if(sin(p)*sin(o.ph)<0)sfx.step()}o.mv=lerp(o.mv,v?1:0,cl(dt*12,0,1));
  o.yak=null;let b=95;for(const s of o.spots)if(acik(s)&&!s.gizli){const d=Math.abs(s.x+(s.w||0)/2-o.px)-(s.w||0)/2;if(d<b){b=d;o.yak=s}}
 }else o.mv=lerp(o.mv,0,cl(dt*12,0,1));
 o.cam=lerp(o.cam,cl(o.px-W/2+o.dir*70,0,o.w-W),cl(dt*3.4,0,1));o.tick&&o.tick(dt)}
function gezDraw(g,o){const c=Math.round(o.cam*2)/2,k=o.c.width/o.w;o.arka&&o.arka(g,c);g.drawImage(o.c,c*k,0,W*k,H*k,0,0,W,H);g.save();g.translate(-c,0);o.live&&o.live(g,c);for(const n of o.kisiler||[])if(!n.if||n.if())kisi(g,n.l,n.x,n.y||o.zemin-8,{s:o.ks||1.35,dir:n.dir||(o.px<n.x?-1:1),pose:n.pose,ph:n.ph||0,mv:n.mv||0,nod:n.nod});
 if(!o.gizle)kisi(g,o.ben||'yusuf',o.px,o.zemin+4,{s:o.ks||1.35,dir:o.dir,ph:o.ph,mv:o.mv,bag:o.bag,pose:o.pose});o.on&&o.on(g,c);
 if(!o.busy)for(const s of o.spots){if(!acik(s))continue;const x=s.x+(s.w||0)/2,y=s.y-14+sin(T*3+x)*4;if(s.gizli){const a=.5+.5*sin(T*3);glow(g,x,s.y+(s.h||0)/2,22,'255,220,140',.25+.35*a);continue}const n=o.yak===s;g.globalAlpha=n?1:.8;if(n){g.font=`bold 22px ${SERIF}`;const w=g.measureText(s.ad).width+34;RR(g,x-w/2,y-42,w,38,19,'rgba(20,14,22,.86)');g.strokeStyle='#f2b347';g.lineWidth=2;g.stroke();TX(g,s.ad,x,y-22,22,'#fff1d2')}else{EL(g,x,y-14,9,9,'rgba(20,14,22,.6)');EL(g,x,y-14,5,5,'#f2b347')}g.globalAlpha=1}
 g.restore();o.fg&&o.fg(g,c);vig(g,o.vig??.45);if(o.sc)o.sc(g)}
function gezDown(o,p){if(o.busy)return;const x=p.x+o.cam;let best=null,bd=1e9;for(const s of o.spots)if(acik(s)){const w=Math.max(70,s.w||0),hh=Math.max(90,s.h||0),cx=s.x+(s.w||0)/2,cy=s.y+(s.h||0)/2-10;if(Math.abs(x-cx)<w/2+20&&Math.abs(p.y-cy)<hh/2+42){const d=Math.abs(x-cx)+Math.abs(p.y-cy);if(d<bd){bd=d;best=s}}}
 if(best){o.hs=best;o.hx=cl(best.git??(best.x+(best.w||0)/2),o.min??50,o.max??o.w-50)}else{o.hs=null;o.hx=cl(x,o.min??50,o.max??o.w-50)}}
function eylem(){if(D)return dlgNext();if(scene&&!mini&&!scene.busy&&scene.yak){const s=scene.yak;yap(scene,()=>s.on(scene))}}
/* ara film: kare(g,t,p) süre sn, altyazılar [sn,metin] */
function film(sure,kare,alt=[],o={}){if(AUTO){const n=GEN;for(let i=0;i<=10;i++)kare(X,sure*i/10,i/10);return nap(0)}let t=0;return play({film:1,update(dt){t+=dt;const a=alt.filter(q=>q[0]<=t).pop();const s=$('#alt');s.textContent=a?a[1]:'';s.className=a&&a[1]?'on':'';if(t>=sure){s.className='';this.end()}if(o.tick)o.tick(t,dt)},draw(g){g.save();g.translate(0,-36);kare(g,t,cl(t/sure,0,1));g.restore();g.restore();g.save();const b=cl(t*2,0,1);R(g,0,0,W,40*b,'#0b070d');R(g,0,H-78*b,W,78*b+1,'#0b070d');const f=Math.min(cl(t/.6,0,1),cl((sure-t)/.6,0,1));if(f<1){g.globalAlpha=1-f;R(g,0,0,W,H,'#0b070d');g.globalAlpha=1}},atla(){if(!o.atlanmaz&&t>.8)t=Math.max(t,sure-.5)}})}
/* ---------- döngü ---------- */
let last=0;function loop(n){requestAnimationFrame(loop);let dt=Math.min(.05,(n-last)/1000||0);last=n;pad();if(paused)return;T+=dt;music();ambTick(dt);if(toastT>0&&(toastT-=dt)<=0)$('#toast').className='';
 if(D&&D.n<D.t.length){D.n+=dt*AYAR.yaziHizi;if(D.n>=D.t.length)dlgFull();else $('#yazi').textContent=D.t.slice(0,D.n|0)}
 if(mini)mini.update&&mini.update(dt);else if(scene)gezTick(scene,dt);
 const g=X,q=cv.width/W;g.setTransform(q,0,0,q,0,0);g.save();if(shake>0){shake=Math.max(0,shake-dt*30);g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)}
 try{if(mini&&mini.draw)mini.draw(g);else if(scene)gezDraw(g,scene);else R(g,0,0,W,H,'#0b070d')}catch(e){if(!window.__err)console.error(e);window.__err=e.stack}g.restore();
 fade+=cl(fadeTo-fade,-dt*2.8,dt*2.8);if(fade>0){g.globalAlpha=fade;R(g,0,0,W,H,'#0b070d');g.globalAlpha=1}
 if(D&&D.w){pc.clearRect(0,0,260,280);portre(pc,D.w,D.n<D.t.length)}hud()}
/* ---------- girdi ---------- */
addEventListener('keydown',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;if(e.target.tagName=='INPUT')return;if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();if(e.repeat){return}audio();keys[k]=1;if(k=='Escape'){if(panelDone)return panelDone();return dur()}if(paused)return;
 if(D&&D.sh){const n=+k;if(n>0&&n<=D.ch.length)return $('#sec').children[n-1].click();if(k=='ArrowDown'||k=='ArrowUp'){const b=$('#sec').children;D.foc=(D.foc+(k=='ArrowDown'?1:-1)+b.length*2)%b.length;b[D.foc].focus()}return}
 if(D&&(k==' '||k=='Enter'||k=='e'))return dlgNext();if(panelEl)return;if(mini){if(mini.film&&(k==' '||k=='Enter'))mini.atla();return mini.key&&mini.key(k)}if(k==' '||k=='e'||k=='Enter')eylem()});
addEventListener('keyup',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;keys[k]=0;mini&&mini.keyup&&mini.keyup(k)});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(paused)return;if(D)return dlgNext();const p=pt(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}if(mini){if(mini.film)mini.atla();mini.down&&mini.down(p)}else if(scene)gezDown(scene,p)});
cv.addEventListener('pointermove',e=>{if(mini&&mini.move)mini.move(pt(e))});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(mini&&mini.up)mini.up(pt(e))});
/* oyun kolu: A onay/zıpla, B geri/kay, X yana geç, Y bavul, Start duraklat; panellerde sol çubuk imleci, yön tuşları seçimi gezdirir */
let pb={},im={x:640,y:380,on:0},imD=null;
const ekran=(x,y)=>{let a=(x-W/2)*SC,b=(y-H/2)*SC;if(ROT)[a,b]=[-b,a];return[innerWidth/2+a,innerHeight/2+b]};
const imMod=()=>!!(panelEl||paused||$('#menu').className||(mini&&mini.imlec)||(D&&D.sh));
function imOlay(t){const[x,y]=ekran(im.x,im.y);if(t=='pointerdown')imD=document.elementFromPoint(x,y);if(!imD)return;imD.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));if(t=='pointerup'){const b=imD.closest('button')||imD;imD=null;if(b!==cv&&b.click)b.click()}}
function gezin(dx,dy){const kok=paused?$('#dur'):panelEl||($('#menu').className?$('#menu'):D&&D.sh?$('#sec'):null);if(!kok)return;let e=null,en=1e9;for(const b of kok.querySelectorAll('button:not(:disabled),.yap canvas')){if(!b.offsetParent)continue;const r=b.getBoundingClientRect(),q=pt({clientX:r.left+r.width/2,clientY:r.top+r.height/2}),a=q.x-im.x,c=q.y-im.y,u=a*dx+c*dy;if(u<14)continue;const v=u+Math.abs(a*dy+c*dx)*2.2;if(v<en){en=v;e=q}}if(e){im.x=e.x;im.y=e.y;sfx.click()}}
function pad(){let p=null;try{p=[...(navigator.getGamepads?navigator.getGamepads():[])].find(Boolean)}catch(e){return}if(!p)return;const B=n=>!!(p.buttons[n]&&p.buttons[n].pressed),ax=p.axes[0]||0,ay=p.axes[1]||0,im2=imMod();
 const now={A:B(0),B:B(1),X:B(2),Y:B(3),St:B(9),L:B(14),R:B(15),U:B(12),Dn:B(13),sl:ax<-.4,sr:ax>.4,su:ay<-.6,sd:ay>.6},bas=k=>now[k]&&!pb[k],bir=k=>!now[k]&&pb[k],tus=(t,k)=>dispatchEvent(new KeyboardEvent(t?'keydown':'keyup',{key:k}));if(Object.values(now).some(Boolean))im.t=T,audio();
 const kok=!im2?null:paused?$('#dur'):panelEl||($('#menu').className?$('#menu'):D&&D.sh?$('#sec'):mini);if(kok&&kok!==im.kok){const k=kok.querySelectorAll?[...kok.querySelectorAll('.ic button:not(:disabled),.ic .yap canvas,.ic .shr'),...kok.querySelectorAll('button')].find(e=>e.offsetParent):null;if(k){const r=k.getBoundingClientRect(),q=pt({clientX:r.left+r.width/2,clientY:r.top+r.height/2});im.x=q.x;im.y=q.y}for(const k in keys)keys[k]=0}im.kok=kok;
 im.on=im2;const el=$('#imlec');el.style.display=im2?'block':'none';if(im2){const h_=B(5)||B(7)?1.8:1,dt=1/60;if(Math.hypot(ax,ay)>.16){im.x=cl(im.x+ax*Math.abs(ax)*820*h_*dt,4,W-4);im.y=cl(im.y+ay*Math.abs(ay)*820*h_*dt,4,H-4);if(imD)imOlay('pointermove')}el.style.left=im.x+'px';el.style.top=im.y+'px';if(bas('L'))gezin(-1,0);if(bas('R'))gezin(1,0);if(bas('U'))gezin(0,-1);if(bas('Dn'))gezin(0,1);if(bas('A'))imOlay('pointerdown');if(bir('A'))imOlay('pointerup');if(bas('B')){if(paused)dur();else if(panelDone)panelDone()}}
 else{const c={ArrowLeft:['L','sl'],ArrowRight:['R','sr'],ArrowUp:['U','su'],ArrowDown:['Dn','sd'],' ':['A'],x:['X']};if(mini&&mini.kos)c.ArrowDown.push('B');for(const k in c){const n=c[k].some(q=>now[q]),o=c[k].some(q=>pb[q]);if(n!==o)tus(n,k)}if(bas('Y'))canta()}
 if(bas('St'))dur();pb=now}
/* ---------- koşu oyunu ---------- */
/* o:{tema,uzun(sn),sure(sn),kapilar:[{t,soru,ops,dogru}],engel,bitis,seed} → true/false */
function kosu(o){const hiz=430,L=o.uzun*hiz,r=RNG(o.seed||7),E=[];let x=1500;while(x<L-700){const z=r(),tip=o.tipler?o.tipler[z*o.tipler.length|0]:z<.42?'al':z<.68?'yuk':'kisi';E.push({x,tip,v:r()*4|0,l:['muhtar','oduncu','anne','memur','depocu','kurum','marco','weber'][r()*8|0]});if(r()<.3&&tip=='al')E.push({x:x+80,tip:'simit',y:170});const p=x/L;x+=lerp(720,470,p)+r()*260}
 for(const k of o.kapilar||[]){k.x=k.t*hiz;for(let i=E.length;i--;)if(Math.abs(E[i].x-k.x-100)<520)E.splice(i,1)}
 if(o.pul&&!S.pul.includes(o.pul)){const s=E.filter(e=>e.tip=='al')[4];if(s)E.push({x:s.x,tip:'pul',y:225})}
 let jw=0,sw=0,ln_=0;let d=0,v=0,air=0,vy=0,sl=0,yan=0,ph=0,stun=0,sure=o.sure+AYAR.kosuPay*(S.f.zor||0),bit=0,parts=[],seen={},cok=0,win=null,wt=0;const bgs=o.tema();
 const zip=()=>{if(air<=0&&stun<=0&&win==null){vy=930;air=.1;sl=0;sfx.jump()}else if(air>0&&vy<300)cok=.12},kay=()=>{if(win!=null)return;if(air>0)vy=-1300;sl=.62;sfx.slide()},yana=()=>{if(yan<=0&&win==null){yan=.78;sfx.step()}};
 return play({kos:1,autoRun:1,get d(){return d},E,zip,kay,yana,
 key(k){if(k==' '||k=='ArrowUp'||k=='w')zip();if(k=='ArrowDown'||k=='s')kay();if(k=='x'||k=='Shift'||k=='ArrowRight'||k=='d')yana()},
 down(p){this.sx=p.x;this.sy=p.y;this.st=T},up(p){if(this.sx==null)return;const dx=p.x-this.sx,dy=p.y-this.sy;this.sx=null;if(dy>45&&dy>Math.abs(dx))kay();else if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))yana();else zip()},
 update(dt){if(D||panelEl)return;if(win!=null){wt+=dt;v=win?hiz*.9:lerp(v,0,dt*4);d+=v*dt;ph+=dt*13*v/hiz;if(wt>(win?1.5:1.1))this.end(win);return}
  sure-=dt;cok-=dt;jw=lerp(jw,air>6?1:0,cl(dt*(air>6?16:20),0,1));sw=lerp(sw,sl>0&&air<=6?1:0,cl(dt*17,0,1));for(const e of E)if(e.x-d<W+200&&e.x-d>-300&&!e.ok)e.x-=(e.tip=='kisi'?62:e.tip=='yuk'&&e.v<3?46:0)*dt;const hv=hiz*(1+.16*d/L)*(stun>0?.38:1);v=lerp(v,hv,dt*5);d+=v*dt;const op=ph;ph+=dt*13*v/hiz;if(air<=0&&sl<=0&&sin(op)*sin(ph)<0)sfx.step();if(air>0){air+=vy*dt;vy-=2500*dt;if(air<=0){air=0;vy=0;noise(.05,300,.2);for(let i=0;i<6;i++)parts.push({x:275+i*6,y:640,a:Math.random()*160-80,b:-Math.random()*120,t:.4});if(cok>0)zip()}}sl-=dt;yan-=dt;if(stun>0)stun-=dt;
  if(AUTO)for(const e of E){const q=e.x-d-260;if(q>0&&q<150&&!e.b){e.b=1;e.tip=='al'?zip():e.tip=='yuk'?kay():e.tip=='kisi'&&yana()}}
  for(const e of E){const q=e.x-d-260;if(e.ok||q>70||q<-60)continue;if(e.tip=='simit'||e.tip=='pul'){if(Math.abs(q)<48&&Math.abs(air+80-e.y)<(e.tip=="pul"?95:62)){e.ok=1;if(e.tip=='pul')pulBul(o.pul);else{sure+=1.5;sfx.coin();toast('Simit! +1,5 saniye','',900)}}continue}
   if(Math.abs(q)<34&&stun<=0){const kac=e.tip=='al'?air>52:e.tip=='yuk'?sl>0:yan>0;if(!kac){e.ok=2;stun=.75;shake=10;sfx.hit();if(vy>0)vy=0;for(let i=0;i<9;i++)parts.push({x:290,y:560,a:Math.random()*300-150,b:-Math.random()*320,t:.7})}}}
  for(const p of parts){p.t-=dt;p.x+=(p.a-v*.5)*dt;p.y+=p.b*dt;p.b+=900*dt}parts=parts.filter(p=>p.t>0);
  for(const k of o.kapilar||[])if(!k.ok&&d+260>k.x-90){k.ok=1;tabela(k).then(ok=>{if(ok){sfx.ok();toast('Doğru yön!','',1100)}else{sure-=5;sfx.no();toast('Yanlış yön! 5 saniye kaybettin','kotu',1500)}});this.dur=1}
  if(sure<=0){win=false;sfx.no()}else if(d>=L){win=true;sfx.whistle()}},
 draw(g){bgs(g,d,L,win,wt);const kY=642;
  const ln=E.filter(e=>e.x-d>-200&&e.x-d<W+260);for(const e of ln)if(e.tip=='kisi')engel(g,e,e.x-d,kY);for(const e of ln)if(e.tip!='kisi'&&e.tip!='al')engel(g,e,e.x-d,kY);
  const yy=yan>0?sin(cl(yan/.78,0,1)*PI):0;const bx=260+(win?wt*220:0);const ben=()=>kisi(g,'yusuf',bx,kY-yy*34,{s:1.32-yy*.1,ph,mv:cl(v/hiz,0,1),run:1,bag:1,air,jw,sw});if(yy>.2){ben();for(const e of ln)if(e.tip=='kisi'&&e.x-d>200&&e.x-d<360){engel(g,e,e.x-d,kY+12)}}for(const e of ln)if(e.tip=='al')engel(g,e,e.x-d,kY);if(yy<=.2)ben();
  if(stun>0)for(let i=0;i<3;i++)TX(g,'✦',bx+cos(T*6+i*2)*30,kY-270+sin(T*6+i*2)*9,22,'#ffd76a');
  for(const p of parts)EL(g,p.x,p.y,4,4,`rgba(230,200,160,${p.t})`);
  vig(g,.4);RR(g,340,26,600,22,11,'rgba(15,10,18,.75)');RR(g,343,29,cl(594*d/L,10,594),16,8,'#f2b347');EL(g,343+594*cl(d/L,0,1),37,15,15,'#fff1d2');EL(g,343+594*cl(d/L,0,1),37,9,9,'#b5382f');TX(g,o.ikon||'TREN',976,37,18,'#fff1d2','left');
  const sn=Math.max(0,sure);RR(g,586,60,108,44,10,sn<8&&T%.6<.3?'#b5382f':'rgba(15,10,18,.78)');TX(g,sn.toFixed(1),640,83,28,'#fff1d2');
  if(d<900){g.globalAlpha=cl((900-d)/300,0,1);RR(g,250,130,780,58,14,'rgba(15,10,18,.8)');TX(g,'Zıpla: Boşluk / ↑     Kay: ↓     Yana geç: X / →',640,160,24,'#fff1d2');g.globalAlpha=1}}})}
function engel(g,e,x,y){if(e.tip=='al'){if(e.ok==2)g.globalAlpha=.6;EL(g,x,y+2,52,9,'rgba(10,5,12,.4)');if(e.v==0){RR(g,x-40,y-56,80,56,3,lg(g,0,y-56,0,y,'#b98a55','#7a5230'));for(let i=0;i<3;i++)LN(g,'#55371d',2,x-40,y-42+i*16,x+40,y-42+i*16);LN(g,'#55371d',6,x-36,y-52,x+36,y-4)}else if(e.v==1){bavul(g,x-16,y-46,64,46);bavul(g,x+20,y-34,48,34);bavul(g,x-8,y-76,46,28)}else if(e.v==2){R(g,x-46,y-44,92,9,'#8a5a33');R(g,x-46,y-30,92,5,'#5f3c20');R(g,x-40,y-36,7,36,'#26202a');R(g,x+33,y-36,7,36,'#26202a')}else{PA(g,`M${x-44} ${y}Q${x-50} ${y-48} ${x-12} ${y-50}Q${x-2} ${y-62} ${x+8} ${y-50}Q${x+50} ${y-46} ${x+44} ${y}Z`,lg(g,x-40,y-50,x+40,y,'#d8c39a','#8f7650'));LN(g,'#6e5836',3,x-12,y-49,x+8,y-49)}g.globalAlpha=1}
 else if(e.tip=='yuk'){if(e.v<3){kisi(g,'depocu',x+92,y-14,{s:1.28,dir:-1,ph:T*5.4,mv:.65,arm:[4,-176],arm2:[-6,-174]});kisi(g,'oduncu',x-112,y-26,{s:1.24,dir:-1,ph:T*5.4+2,mv:.65,arm:[4,-176],arm2:[-6,-174]});g.save();g.translate(x,y-214);RR(g,-170,-13,340,30,4,lg(g,0,-13,0,17,'#c79a5e','#805632'));LN(g,'#6b4526',1.5,-160,-3,160,-5);LN(g,'#6b4526',1.5,-160,7,160,9);R(g,-62,17,5,64,'#3a2a20');R(g,57,17,5,64,'#3a2a20');RR(g,-68,64,136,44,4,'#7d3b2d');TX(g,'DİKKAT',0,87,22,'#f6e7c6');g.restore()}else{R(g,x-90,y-520,6,400,'#241a24');R(g,x+84,y-520,6,400,'#241a24');RR(g,x-110,y-196,220,74,6,'#1d4a7a');g.strokeStyle='#f6ead0';g.lineWidth=4;g.stroke();TX(g,'BAGAJ',x,y-158,32,'#fff6e0')}}
 else if(e.tip=='kisi'){kisi(g,e.l,x,y,{s:1.36,dir:-1,ph:T*6.2+e.v*2,mv:.8,bag:e.v%2})}
 else if(!e.ok){const b=y-e.y-30+sin(T*4+e.x)*6;glow(g,x,b,46,'255,215,120',.6);if(e.tip=='simit'){g.strokeStyle='#b06a2c';g.lineWidth=12;g.beginPath();g.arc(x,b,16,0,TAU);g.stroke();g.strokeStyle='#e3b065';g.lineWidth=3;g.setLineDash([3,6]);g.beginPath();g.arc(x,b,16,0,TAU);g.stroke();g.setLineDash([])}else pulCiz(g,x,b,1)}}
function pulCiz(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.rotate(sin(T*2)*.1);R(g,-17,-21,34,42,'#f8edd5');R(g,-13,-17,26,34,'#b5382f');TX(g,'11',0,0,18,'#f8edd5');g.restore()}
function tabela(k){return panel(k.soru,k.ip||'Tahtada çözdüğün kelimeleri hatırla.',(el,bit)=>{const w=h('div','tab','',el);shuffle(k.ops).forEach(o=>{const b=h('button','tbl',o,w);b.onclick=()=>bit(o===k.dogru)})},true,{kapat:false})}

/* ---------- dil: kaynak metin Türkçe; sözlük dil.txt içinde ---------- */
const DILLER=['tr','de','en'],dilBul=()=>{const l=(navigator.language||'tr').slice(0,2).toLowerCase();return DILLER.includes(l)?l:'en'};
if(!DILLER.includes(OPT.dil))OPT.dil=dilBul();
let cOn=new Map(),KAL=null;const EKSIK=new Set();
function kaliplar(){KAL=Object.keys(SOZ).filter(k=>/\{\d\}/.test(k)).sort((a,b)=>b.replace(/\{\d\}/g,'').length-a.replace(/\{\d\}/g,'').length).map(k=>[new RegExp('^'+k.replace(/[.*+?^$()|[\]\\\/]/g,'\\$&').replace(/\{(\d)\}/g,'([\\s\\S]+?)')+'$'),k])}
function C(s){if(OPT.dil==='tr'||typeof s!='string'||!s)return s;let r=cOn.get(s);if(r!==undefined)return r;const n=OPT.dil=='en'?0:1;if(SOZ[s])r=SOZ[s][n];else if(!/[A-Za-zçğıöşü]{2}/.test(s))r=s;else{KAL||kaliplar();for(const[x,k]of KAL){const m=x.exec(s);if(m){r=SOZ[k][n].replace(/\{(\d)\}/g,(_,i)=>C(m[+i+1]));break}}if(r===undefined){r=s;EKSIK.add(s)}}if(cOn.size>1500)cOn.clear();cOn.set(s,r);return r}
/* eşleştirme kartı: Almanca sürümde kelimenin tarifi gösterilir */
const Ce=s=>OPT.dil!='tr'&&SOZ['≡'+s]?SOZ['≡'+s][OPT.dil=='en'?0:1]:C(s);
{const e=TX;TX=(g,s,x,y,z,c,al='center',f=SERIF,w='bold')=>{if(OPT.dil!='tr'&&typeof s=='string'){const q=C(s);if(q!==s){g.font=`${w} ${z}px ${f}`;const a=g.measureText(s).width,b=g.measureText(q).width;if(b>a*1.1)z*=Math.max(.66,a*1.1/b);s=q}}e(g,s,x,y,z,c,al,f,w)}}
function dilSec(l){OPT.dil=l;cOn.clear();store.set('opt',OPT);document.documentElement.lang=l;document.querySelectorAll('[data-c]').forEach(e=>e.textContent=C(e.dataset.c));document.querySelectorAll('.pul').forEach(b=>{b.classList.toggle('sec',b.dataset.d==l);b.setAttribute('aria-pressed',b.dataset.d==l)});ayarYaz();if($('#menu').className)devamYaz();yolYaz()}
/* duraklatma ekranındaki yolculuk hattı */
const DURAK=['Yola Çıkış','Tren','Peron 11','Fabrika','Final'],HANGI=[0,0,0,0,1,1,2,2,2,3,3,4,4];
function yolYaz(){const n=HANGI[S.stage]||0;$('#yol').innerHTML=DURAK.map((d,i)=>`<li class="${i<n?'gec':i==n?'bur':''}"><i></i><span>${C(d)}</span></li>`).join('');$('#nere').textContent=C(BOLUM_AD[S.stage]||'')}
function devamYaz(){const k=store.get('kayit',null);$('#devam').style.display=k?'':'none';if(k)$('#dnere').textContent=C(BOLUM_AD[k.stage]);const hk=store.get('hile',0);$('#bjen').style.display=hk&1?'':'none';$('#bbol').style.display=hk&2?'':'none';$('#dsay').textContent=defAcik()+'/11'}

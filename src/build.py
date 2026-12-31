import json
S={}
for l in open('dil.txt').read().split('\n'):
    if l.strip():
        k,en,de=l.split(' ¦ ');S[k]=[en,de]
open('a35_soz.js','w').write('/* dil.txt dosyasından üretilir */\nconst SOZ='+json.dumps(S,ensure_ascii=False)+';\n')
s=open('shell.html').read();c='\n'.join(open(f).read() for f in ['a_core.js','a2_ses.js','a3_calar.js','a35_soz.js','a4_dil.js','b_engine.js','c_bg.js','d_puzzle.js','e_story.js','f_ek.js','h_defter.js','i_ek2.js','k_konus.js','g_son.js'])
import base64,glob,os
# KONUSSUZ=1 → Almanca sesler olmadan (itch / CrazyGames paketi)
kn={} if os.environ.get('KONUSSUZ') else {os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('../konus/oyun/*.mp3'))}
c=c.replace('/*KONUS*/{}',json.dumps(kn))
for k,f in(('/*F1*/','p11-latin.woff2'),('/*F2*/','p11-ext.woff2')):s=s.replace(k,base64.b64encode(open(f,'rb').read()).decode())
s=s.replace('<!--INTRO-->',open('qulvaris-intro.html').read())
open(os.environ.get('CIKTI','../index.html'),'w').write(s.replace('/*KOD*/',c));print(len(s)+len(c))

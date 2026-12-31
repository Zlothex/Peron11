import json
S={}
for l in open('dil.txt').read().split('\n'):
    if l.strip():
        k,en,de=l.split(' ¦ ');S[k]=[en,de]
open('a35_soz.js','w').write('/* dil.txt dosyasından üretilir */\nconst SOZ='+json.dumps(S,ensure_ascii=False)+';\n')
s=open('shell.html').read();c='\n'.join(open(f).read() for f in ['a_core.js','a2_ses.js','a3_calar.js','a35_soz.js','a4_dil.js','b_engine.js','c_bg.js','d_puzzle.js','e_story.js','f_ek.js','h_defter.js','g_son.js'])
s=s.replace('<!--INTRO-->',open('qulvaris-intro.html').read())
open('../index.html','w').write(s.replace('/*KOD*/',c));print(len(s)+len(c))

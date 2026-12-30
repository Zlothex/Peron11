s=open('shell.html').read();c='\n'.join(open(f).read() for f in ['a_core.js','b_engine.js','c_bg.js','d_puzzle.js','e_story.js'])
open('../index.html','w').write(s.replace('/*KOD*/',c));print(len(s)+len(c))

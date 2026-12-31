# Peron 11 için sahne müzikleri: tamamen kodla üretilen, telifsiz özgün besteler
import numpy as np,subprocess,sys
sr=44100;rng=np.random.default_rng(1961)
hz=lambda m:440*2**((m-69)/12)
def env(n,a,r,s=1.):
    e=np.ones(n)*s;A=min(int(a*sr),n);R=min(int(r*sr),n);e[:A]*=np.linspace(0,1,A)**.7;e[-R:]*=np.linspace(1,0,R)**1.4;return e
def alc(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/(1+(q/f)**4)**.5,len(x))
def yuk(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X*(1/(1+(f/np.maximum(q,1))**4)**.5),len(x))
_t={}
def tel(m,d,par=.5,son=.996,cift=0):# telli çalgı (Karplus-Strong), cift: bağlamanın çift teli
    k=(round(m*4),round(d,2),par,son,cift)
    if k in _t:return _t[k]
    n=int((d+.9)*sr);o=np.zeros(n)
    for dt in((0,) if not cift else(0,.06,-12.03)):
        f=hz(m+dt);P=sr/f;L=int(P-.5);fr=P-.5-L;b=rng.uniform(-1,1,L+2);b=np.convolve(b,np.ones(int(1+(1-par)*8))/int(1+(1-par)*8),'same')
        y=np.zeros(n+L+3);y[:L+2]=b
        # blok blok geri besleme
        i=L+2
        while i<n:
            j=min(i+L,n);s=np.arange(i,j);a=y[s-L];c=y[s-L-1];e=y[s-L-2] if L>2 else c
            y[i:j]=son*((1-fr)*(a+c)*.5+fr*(c+e)*.5);i=j
        o+=y[:n]*(.6 if dt==-12.03 else 1)
    o*=env(n,.001,.25);o/=np.abs(o).max()+1e-9;_t[k]=o;return o
def ses(m,d,harm,a=.05,r=.2,vib=.0,vh=5.2,nef=0,kay=0):
    n=int((d+r)*sr);t=np.arange(n)/sr;v=vib*np.clip((t-.18)/.35,0,1)*np.sin(2*np.pi*vh*t);g=kay*np.exp(-t*18)
    ph=2*np.pi*np.cumsum(hz(m+v+g))/sr;o=sum(h*np.sin(ph*(i+1)) for i,h in enumerate(harm) if hz(m)*(i+1)<15000)
    if nef:o=o+nef*alc(rng.normal(0,1,n),hz(m)*3)
    o=o*env(n,a,r);return o/np.abs(o).max()
klarnet=lambda m,d:ses(m,d,[1,.05,.55,.04,.32,.03,.14,.02,.08],.045,.13,.22,5.4,.05,-.5)
kaval=lambda m,d:ses(m,d,[1,.35,.12,.05],.07,.2,.28,5,.22,-.7)
keman=lambda m,d:alc(ses(m,d,[1/(i+1)**.9 for i in range(16)],.11,.28,.2,5.7,.03,-.3),4200)
def akordeon(m,d):return (ses(m,d,[1,.7,.55,.5,.3,.25,.2,.12,.1],.06,.12,.04)+ses(m+.09,d,[1,.7,.55,.5,.3,.25,.2,.12,.1],.06,.12,.04))*.5
def piyano(m,d):
    n=int((d+1.4)*sr);t=np.arange(n)/sr;f=hz(m);o=sum((.75**i)*np.sin(2*np.pi*f*(i+1)*np.sqrt(1+.0004*(i+1)**2)*t)*np.exp(-t*(1.1+.55*i)*(f/260)**.4) for i in range(9) if f*(i+1)<14000);o+=.05*alc(rng.normal(0,1,n),1800)*np.exp(-t*60);o*=env(n,.003,.5);return o/np.abs(o).max()
def celesta(m,d):
    n=int(1.9*sr);t=np.arange(n)/sr;f=hz(m);o=np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*7)+.16*np.sin(2*np.pi*f*6.3*t)*np.exp(-t*12);return o*env(n,.002,.4)/1.4
def bas(m,d):
    n=int((d+.15)*sr);t=np.arange(n)/sr;f=hz(m);o=(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))*np.exp(-t*1.5);return o*env(n,.006,.1)/1.4
def yay(m,d):# geniş yaylı grubu
    n=int((d+.9)*sr);o=np.zeros(n);t=np.arange(n)/sr
    for c in(-.09,-.03,.04,.1):
        ph=2*np.pi*np.cumsum(hz(m+c+.05*np.sin(2*np.pi*(4.7+c*5)*t+c*40)))/sr;o+=sum(np.sin(ph*(i+1)+c*30*i)/(i+1) for i in range(9) if hz(m)*(i+1)<9000)
    o=alc(o*env(n,.45,.85),2300);return o/np.abs(o).max()
def dum(d=.4,f=92):
    n=int(.5*sr);t=np.arange(n)/sr;return (np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*30))/30*4))*np.exp(-t*9)+.2*alc(rng.normal(0,1,n),900)*np.exp(-t*55))
def tek_(f=310):
    n=int(.2*sr);t=np.arange(n)/sr;return np.sin(2*np.pi*f*t)*np.exp(-t*38)*.7+yuk(rng.normal(0,1,n),2200)*np.exp(-t*60)*.35
def zil(d=.07):
    n=int(.25*sr);t=np.arange(n)/sr;return yuk(rng.normal(0,1,n),6500)*np.exp(-t/d)*.4
def firca():
    n=int(.22*sr);t=np.arange(n)/sr;return yuk(alc(rng.normal(0,1,n),7000),1500)*np.exp(-t*22)*np.clip(t*60,0,1)*.4
def ray():
    n=int(.12*sr);t=np.arange(n)/sr;return (alc(rng.normal(0,1,n),1100)*np.exp(-t*50)+.4*np.sin(2*np.pi*160*t)*np.exp(-t*45))
class P:
    def __init__(s,bpm,vurus):s.b=60/bpm;s.N=int(vurus*s.b*sr);s.L=np.zeros((2,s.N+8*sr));s.w=np.zeros((2,s.N+8*sr))
    def c(s,x,v,g=.5,pan=0,rev=.25,sal=.006):# x: çalgı sesi, v: vuruş konumu; döngü başa sarar
        i=max(0,int(v*s.b*sr+rng.normal(0,sal)*sr));x=x[:s.L.shape[1]-i];g*=1+rng.normal(0,.05);l=np.cos((pan+1)*np.pi/4);r=np.sin((pan+1)*np.pi/4)
        for k,q in((0,l),(1,r)):s.L[k,i:i+len(x)]+=x*g*q;s.w[k,i:i+len(x)]+=x*g*q*rev
    def ezgi(s,cal,notlar,v0=0,g=.5,pan=0,rev=.3,leg=.94,**k):
        v=v0;u=sum(d for _,d in notlar);assert u%8==0 or u%12==0,(u,notlar[:3])
        for m,d in notlar:
            if m is not None:s.c(cal(m,d*s.b*leg),v,g,pan,rev)
            v+=d
        return v
    def bitir(s,ad,oda=1.7,kes=9000,rms=.115):
        n=int(oda*sr);out=[]
        for k in(0,1):
            ir=rng.normal(0,1,n)*np.exp(-np.arange(n)/sr*(6.2/oda));ir=alc(ir,4200);ir[:int(.012*sr)]=0;ir/=np.sqrt((ir**2).sum())
            M=2**int(np.ceil(np.log2(s.w.shape[1]+n)));y=np.fft.irfft(np.fft.rfft(s.w[k],M)*np.fft.rfft(ir,M),M);z=np.zeros(max(len(y),s.L.shape[1]));z[:s.L.shape[1]]+=s.L[k];z[:len(y)]+=y
            o=np.zeros(s.N)
            for a in range(0,len(z),s.N):q=z[a:a+s.N];o[:len(q)]+=q # kuyruk başa sarar: dikişsiz döngü
            out.append(alc(yuk(o,35),kes))
        o=np.array(out);o*=rms/np.sqrt((o**2).mean());o=np.tanh(o*1.15)/1.15;o=np.concatenate([o,o[:,:int(.13*sr)]],1)
        subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',ad+'.mp3'],input=o.T.astype('<f4').tobytes(),check=True)
        print(ad,round(s.N/sr,1),'sn tepe %.2f'%np.abs(o).max())
baglama=lambda m,d:tel(m,d,.75,.9965,1)
gitar=lambda m,d:tel(m,d,.45,.9975)
sazbas=lambda m,d:tel(m,d,.25,.996)
def kasaba():# Anadolu kasabası: 9/8'lik değil, sakin 4/4 türkü havası, hüseyni la
    p=P(92,96);A=57
    m1=[(76,1),(74,.5),(76,.5),(79,1),(76,1),(74,.5),(72,.5),(74,1),(71.5,.5),(69,1.5),(69,.5),(71.5,.5),(72,.5),(74,.5),(76,1),(74,.5),(72,.5),(71.5,.5),(72,.5),(71.5,.5),(69,2.5)]
    m2=[(81,1.5),(79,.5),(81,1),(76,1),(79,1),(78,.5),(76,.5),(74,2),(76,.5),(77.5,.5),(79,1),(76,.5),(74,.5),(72,1),(71.5,.5),(72,.5),(74,.5),(71.5,.5),(69,2)]
    for v,m,c,g in((0,m1,baglama,.5),(16,m1,baglama,.5),(32,m2,baglama,.52),(48,m1,kaval,.34),(64,m2,kaval,.34),(80,m1,baglama,.5)):p.ezgi(c,m,v,g,-.15,.35)
    for v,m in((48,m1),(64,m2)):p.ezgi(baglama,[(x-12 if x else x,d) for x,d in m],v,.22,.3)
    for b in range(24):
        v=b*4;k=[57,57,50,57,55,57][b%6];p.c(sazbas(k-12,1.2),v,.5,0,.1);p.c(sazbas(k-5,.7),v+2,.32,0,.1)
        for i,x in enumerate((0,7,12,7,0,12,7,12)):p.c(gitar(k+x,.3),v+i*.5,.13,.45,.25)
        if b>3:
            for q,f,g in((0,dum,.34),(1,tek_,.13),(1.5,tek_,.1),(2,dum,.24),(3,tek_,.15),(3.5,tek_,.08)):p.c(f(),v+q,g,.05,.12)
    p.bitir('kasaba')
def istanbul():# vapur valsi: 3/4, nihavent, klarnet ve akordeon
    p=P(112,96);A=[50,50,55,57,50,46,57,50,50,50,57,57,55,55,57,50]*2
    m=[(69,1.5),(70,.5),(69,.5),(67,.5),(65,2),(64,1),(62,3),(None,1),(65,1),(69,1),(74,2),(72,1),(70,1.5),(69,.5),(67,1),(69,3),(None,1),(69,1),(70,1)]
    m=[(x,d) for x,d in m];m2=[(74,2),(76,1),(77,2),(76,.5),(74,.5),(73,3),(None,1),(74,1),(76,1),(77,1.5),(76,.5),(74,1),(70,2),(69,1),(67,1),(65,1),(64,1),(62,3)]
    p.ezgi(klarnet,m,0,.33,-.2,.4);p.ezgi(klarnet,m2,24,.33,-.2,.4);p.ezgi(akordeon,[(x-0 if x else x,d) for x,d in m],48,.24,.25,.35);p.ezgi(klarnet,m2,72,.33,-.2,.4);p.ezgi(akordeon,[(x-12 if x else x,d) for x,d in m2],72,.15,.3,.3)
    for b in range(32):
        v=b*3;k=A[b];mj={50:(3,7),55:(3,7),57:(4,7),46:(4,7)}[k];p.c(bas(k-12,1.3),v,.42,0,.08)
        for q in(1,2):
            for x in(12,)+tuple(12+z for z in mj):p.c(gitar(k+x,.45),v+q,.11,.4,.25)
        p.c(yay(k+mj[0]+12,2.8*p.b),v,.09,-.5,.5);p.c(yay(k+12,2.8*p.b),v,.08,.5,.5);p.c(firca(),v+1,.16,.1,.1);p.c(firca(),v+2,.12,.1,.1)
    p.bitir('istanbul',2.1)
def tren():# rayların ritmi: gitar parmaklama, uzak keman, kar
    p=P(84,96);e_=(52,(0,7,12,15,19));c_=(48,(0,7,12,16,19));K=[e_,c_,(55,(-5,2,7,11,14)),(50,(0,7,12,16,19)),e_,c_,(45,(0,7,12,15,19)),e_]
    m=[(76,2),(79,1),(78,1),(76,3),(74,1),(71,2),(74,1),(71,1),(69,4),(67,2),(71,1),(74,1),(76,3),(74,1),(72,1),(71,1),(69,1),(66,1),(64,4)]
    for b in range(24):
        v=b*4;k,ac=K[b%8]
        for i,x in enumerate((0,2,3,4,3,2,1,3)):p.c(gitar(k+ac[x],.7),v+i*.5,.26 if i%4==0 else .19,-.25,.35)
        p.c(sazbas(k-12,2),v,.36,0,.12)
        for q,g in((0,.2),(.27,.15),(2,.17),(2.27,.13)):p.c(ray(),v+q,g,.1,.2,0)
        if b>=8:p.c(yay(k+ac[2],3.8*p.b),v,.09,.4,.5);p.c(yay(k+ac[3],3.8*p.b),v,.08,-.4,.5)
    p.ezgi(kaval,m,0,.22,-.1,.55);p.ezgi(keman,m,32,.19,.2,.55);p.ezgi(kaval,m,64,.22,-.1,.55);p.ezgi(keman,[(x-12,d) for x,d in m],64,.11,.3,.55)
    p.bitir('tren',2.6,8000)
def munih():# yabancı şehir: sis içinde akordeon valsi
    p=P(96,72);K1=[(52,1),(52,1),(47,0),(52,1),(48,0),(45,1),(47,0),(52,1)];K=K1+[(52,1),(45,1),(48,0),(47,0),(45,1),(52,1),(47,0),(52,1)]+K1
    m=[(71,2),(76,1),(79,2),(78,1),(76,1.5),(75,.5),(76,1),(71,3),(72,2),(71,1),(69,2),(72,1),(71,1.5),(69,.5),(66,1),(64,3)]
    m2=[(83,3),(81,1),(79,1),(78,1),(79,2),(76,1),(78,3),(76,1),(74,1),(72,1),(71,2),(69,1),(71,1),(75,1),(78,1),(76,3)]
    p.ezgi(akordeon,m,0,.27,-.1,.5);p.ezgi(akordeon,m2,24,.25,-.1,.5);p.ezgi(keman,m,48,.21,.2,.5);p.ezgi(akordeon,[(x-12,d) for x,d in m],48,.13,-.35,.4)
    for b in range(24):
        v=b*3;k,mi=K[b];t3=3 if mi else 4;p.c(piyano(k-12,1.6),v,.3,-.1,.25)
        for q in(1,2):
            for x in(12,12+t3,19):p.c(piyano(k+x,.5),v+q,.085,.3,.3)
        if b%8==0:p.c(celesta(88,1),v,.07,.6,.7)
    p.bitir('munih',2.4,8000)
def yurt():# gece yurdu: yalnız gitar ve kaval
    p=P(66,64);K=[(45,(0,7,12,15,19)),(53,(-12,-5,0,4,7)),(48,(-12,-5,0,4,7)),(52,(-12,-5,0,4,8))]*4
    m=[(76,2),(74,.5),(72,.5),(71,1),(72,3),(69,1),(67,1.5),(69,.5),(72,1),(71,1),(68,4)]
    for b in range(16):
        k,ac=K[b]
        for i,x in enumerate((0,2,3,4,3,2,3,1)):p.c(gitar(k+ac[x],1.),b*4+i*.5,.27 if i==0 else .17,-.1,.45)
    p.ezgi(kaval,m,16,.24,.15,.6);p.ezgi(kaval,[(x+(0 if i%2 else 0),d) for i,(x,d) in enumerate(m)],48,.24,.15,.6);p.ezgi(piyano,[(x-12,d) for x,d in m],32,.18,.3,.5)
    p.bitir('yurt',2.6,7000)
def arsiv():# gece arşivi: gerilim, saat tıkırtısı, alçak yaylı
    p=P(76,64)
    for b in range(16):
        v=b*4;k=[38,38,39,38,41,39,37,38][b%8];p.c(yay(k,4*p.b),v,.26,-.2,.4);p.c(yay(k+7,4*p.b),v,.12,.3,.4)
        for q in range(4):p.c(tek_(1500 if q%2 else 1150)*.6,v+q,.09,.5,.35,0)
        p.c(dum(),v,.2,0,.4);p.c(dum(),v+.6,.12,0,.4)
        for q,x in((1,62),(1.5,65),(2,68),(3.5,63)) if b%2 else((2,74),(2.5,73)):p.c(piyano(x+(b%4),.5),v+q,.12,-.4,.7)
    p.ezgi(klarnet,[(50,3),(51,1),(50,4),(53,2),(51,2),(49,4)],16,.2,.1,.6);p.ezgi(klarnet,[(62,3),(63,1),(62,4),(65,2),(63,2),(61,4)],40,.17,.1,.6)
    p.bitir('arsiv',3,6000)
def telefon():# jetonlu telefon: tek piyano, celesta
    p=P(72,48);K=[(45,3),(41,4),(48,4),(43,4)]*2
    for b in range(12):
        k,t=K[b%8];
        for i,x in enumerate((0,7,12,12+t,19,12+t,12,7)):p.c(piyano(k+x,.8),b*4+i*.5,.17 if i else .26,-.15,.4)
    m=[(76,1.5),(77,.5),(76,1),(72,1),(69,3),(72,1),(76,1.5),(74,.5),(72,1),(67,1),(71,4)]
    p.ezgi(celesta,m,0,.13,.3,.6);p.ezgi(celesta,m,16,.2,.3,.6);p.ezgi(keman,m,32,.15,.1,.6)
    p.bitir('telefon',2.4)
def yol():# 1973 izin yolu: Anadolu rock havası, elektro bağlama, davul
    p=P(124,96);K=[45,48,43,45]*6
    ebag=lambda m,d:np.tanh(tel(m,d,.9,.9975,1)*2.4)*.7
    m=[(69,.5),(72,.5),(74,1),(76,.5),(74,.5),(72,1),(74,.5),(72,.5),(69,1),(67,2),(69,.5),(72,.5),(74,1),(79,.5),(76,.5),(74,1),(72,.5),(74,.5),(72,.5),(69,2.5)]
    m2=[(81,1),(79,.5),(76,.5),(79,1),(76,1),(74,.5),(76,.5),(74,.5),(72,.5),(74,2),(76,1),(74,.5),(72,.5),(74,1),(72,.5),(70,.5),(69,4)]
    for v,x in((0,m),(16,m),(32,m2),(48,m),(64,m2),(80,m)):p.ezgi(ebag,x,v,.27,-.15,.25)
    p.ezgi(akordeon,[(x,d) for x,d in m2],64,.12,.4,.3)
    for b in range(24):
        v=b*4;k=K[b]
        for q,x in((0,0),(.75,0),(1.5,12),(2,0),(2.5,7),(3,10),(3.5,7)):p.c(bas(k-12+x,.42*p.b),v+q,.42,0,.05)
        for q in(0,2,2.5):p.c(dum(f=70),v+q,.55,0,.06)
        for q in(1,3):p.c(yuk(rng.normal(0,1,int(.18*sr)),700)*np.exp(-np.arange(int(.18*sr))/sr*28),v+q,.17,.05,.15)
        for q in range(8):p.c(zil(.035 if q%2 else .055),v+q*.5,.13,.35,.05)
        t=4 if k in(48,43,41) else 3
        for q in(.5,1.5,2.5,3.5):
            for x in(12,12+t,19):p.c(gitar(k+x,.16),v+q,.085,.5,.1)
    p.bitir('yol',1.1,11000,.13)
def defter():# hatıra defteri: müzik kutusu ve eski plak cızırtısı
    p=P(80,48);a_=[(48,4),(45,3),(41,4),(43,4)];K=a_+[(48,4),(45,3),(43,4),(48,4)]+a_;m=[(79,1),(76,1),(72,1),(74,1),(76,2),(72,2),(77,1),(76,1),(72,1),(69,1),(71,2),(67,2),(79,1),(81,1),(79,1),(76,1),(74,1),(72,1),(69,2),(72,1),(74,1),(71,1),(69,.5),(71,.5),(72,4)]
    p.ezgi(celesta,m,0,.3,.1,.5);p.ezgi(keman,[(x-12,d) for x,d in m[:12]],32,.13,-.2,.6)
    for b in range(12):
        k,t=K[b]
        for i,x in enumerate((0,7,12+t,7)):p.c(piyano(k+x,.9),b*4+i,.14,-.25,.45)
        p.c(yay(k+12,3.9*p.b),b*4,.06,.4,.5)
    n=p.N;z=(rng.random(n)<7/sr)*rng.uniform(-1,1,n);z=alc(z,5000)*3+alc(rng.normal(0,1,n),3500)*.004;p.L[:,:n]+=z*.35
    p.bitir('defter',2.2,6500,.1)
for f in(kasaba,istanbul,tren,munih,yurt,arsiv,telefon,yol,defter):
    if len(sys.argv)<2 or f.__name__ in sys.argv:f()

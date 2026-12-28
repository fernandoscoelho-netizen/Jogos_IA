"""Texturas próprias, repetíveis: paralelo e lajeado de granito, silhar, telha e azulejos (padrões geométricos originais)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
O='/home/user/jogos_ia/Linha_20/recursos/tex/';import os,shutil;os.makedirs(O,exist_ok=True)
rng=np.random.default_rng(7);N=512
def ruido(n,b,s=0):
    f=np.fft.fft2(np.random.default_rng(s).normal(size=(n,n)));k=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n));k[0,0]=1
    r=np.fft.ifft2(f/k**b).real;return (r-r.mean())/r.std()
def normal(h,f): 
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*f;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*f;z=1/np.sqrt(gx*gx+gy*gy+1);return np.dstack([-gx*z,gy*z,z])*127.5+127.5
def grava(n,c,h=None,f=2.,q=84):
    Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(O+n+'_c.webp',quality=q)
    if h is not None: Image.fromarray(np.clip(normal(h,f),0,255).astype(np.uint8)).save(O+n+'_n.webp',quality=82)
g1,g2,g3=ruido(N,.35,1),ruido(N,1.2,2),ruido(N,1.9,3)
def blocos(cols,rows,junta,jit,rnd,desl=.5):
    """distância à junta e valor aleatório por bloco"""
    y,x=np.mgrid[0:N,0:N]/N;d=np.ones((N,N))*9;v=np.zeros((N,N));wx,wy=nd.map_coordinates(g3,np.mgrid[0:N,0:N],order=0),np.roll(g3,99,0)
    X=x+wx*jit;Y=y+wy*jit;r=np.floor(Y*rows)%rows;fx=X*cols+(r%2)*desl+np.random.default_rng(5).normal(size=rows)[r.astype(int)]*rnd;c=np.floor(fx)%cols
    ax=np.abs(fx-np.floor(fx)-.5);ay=np.abs(Y*rows-np.floor(Y*rows)-.5);ex=(.5-ax)/cols;ey=(.5-ay)/rows
    d=np.minimum(ex,ey);R=np.random.default_rng(9).random((rows,cols));return d*N,R[r.astype(int),c.astype(int)]
def pedra(cols,rows,j,jit,rnd,tom,var,boleado):
    d,v=blocos(cols,rows,j,jit,rnd);m=np.clip((d-j)/2.2,0,1);h=np.minimum(1,np.clip(d-j,0,None)/boleado)**.6*boleado*.55+g1*.35+g2*.5+v*1.5*m
    t=np.array(tom)[None,None]*(1+(v[...,None]-.5)*var+g1[...,None]*.075+g2[...,None]*.05);t=t*(1+(v[...,None]-.5)*np.array([.10,0,-.10])[None,None])
    return t*m[...,None]+np.array([46,43,39])[None,None]*(1-m[...,None])*(1+g1[...,None]*.12),h*m
c,h=pedra(18,18,1.6,.0016,.35,(122,119,115),.42,7);grava('setts',c,h,.55)
c,h=pedra(4,7,1.5,.0008,.4,(148,143,134),.2,3);grava('laje',c,h,.5)
c,h=pedra(4,8,1.8,.0012,.4,(150,141,126),.24,5);grava('silhar',c,h,.6)
# telha de canudo
y,x=np.mgrid[0:N,0:N]/N;co=10;ro=8;r=np.floor(y*ro);f=y*ro-r;u=(x*co)%1;k=np.floor(x*co);R=np.random.default_rng(4).random((ro,co))[r.astype(int),k.astype(int)]
perf=np.abs(np.sin(u*np.pi))**.7;h=perf*13+(1-f)*-5+g1*.3;t=np.array([164,86,56])[None,None]*(.72+.42*R[...,None])*(1+g2[...,None]*.09)*(.35+.65*np.clip(perf*1.5,0,1)[...,None])*(1-.45*np.exp(-f*16)[...,None]);t+=np.clip(g3-1,0,1)[...,None]*np.array([-26,-6,2]);grava('telha',t,h,.45)
# azulejos: 5 padrões 2x2 (cada textura cobre 28 cm)
Z=256;S=4
def az(i):
    M=Z*S//2;im=Image.new('RGB',(M,M),'#eef0ea');d=ImageDraw.Draw(im);q=lambda a,b,r,**k:d.ellipse([M*(a-r),M*(b-r),M*(a+r),M*(b+r)],**k)
    A='#2c5298 #dfe8ef #86a6cf'.split();V='#2f6b4c #e9ecdd #c9a44a'.split();Y='#d9a43a #f1ead6 #35589a'.split();C='#7b2f2a #efe6d6 #c7985a'.split()
    if i==0:
        for a in(0,1):
            for b in(0,1): q(a,b,.36,fill=A[0]);q(a,b,.27,fill=A[1]);q(a,b,.13,fill=A[2])
        d.polygon([(M*.5,M*.16),(M*.62,M*.5),(M*.5,M*.84),(M*.38,M*.5)],fill=A[0]);d.polygon([(M*.16,M*.5),(M*.5,M*.38),(M*.84,M*.5),(M*.5,M*.62)],fill=A[0]);q(.5,.5,.09,fill=A[1])
    if i==1:
        d.rectangle([0,0,M,M],fill=V[1]);d.polygon([(M*.5,0),(M,M*.5),(M*.5,M),(0,M*.5)],fill=V[0]);d.polygon([(M*.5,M*.2),(M*.8,M*.5),(M*.5,M*.8),(M*.2,M*.5)],fill=V[1]);q(.5,.5,.14,fill=V[2])
    if i==2:
        d.rectangle([0,0,M,M],fill=Y[1])
        for a in(0,1):
            for b in(0,1): q(a,b,.46,outline=Y[2],width=M//16);q(a,b,.2,fill=Y[0])
        q(.5,.5,.16,fill=Y[2]);q(.5,.5,.08,fill=Y[0])
    if i==3:
        d.rectangle([0,0,M,M],fill=C[1])
        for t in range(-1,3): d.polygon([(M*(t*.5),0),(M*(t*.5+.25),0),(M*(t*.5+1.25),M),(M*(t*.5+1),M)],fill=C[0]) if t<0 or t<2 else 0
        q(.5,.5,.2,fill=C[1]);q(.5,.5,.12,fill=C[2])
    if i==4:
        d.rectangle([0,0,M,M],fill='#e8ede8')
        for a in(.25,.75):
            for b in(.25,.75): q(a,b,.17,outline='#4a7a96',width=M//26)
        d.line([(0,0),(M,M)],fill='#4a7a96',width=M//34);d.line([(M,0),(0,M)],fill='#4a7a96',width=M//34);q(.5,.5,.09,fill='#c9a44a')
    d.rectangle([0,0,M-1,M-1],outline='#c4c2b8',width=max(2,M//60));im=im.filter(ImageFilter.GaussianBlur(1.3)).resize((Z//2,Z//2),Image.LANCZOS);W=Image.new('RGB',(Z,Z));[W.paste(Image.eval(im,lambda v,k=k:int(v*(1-.02*k))),((k%2)*Z//2,(k//2)*Z//2)) for k in range(4)];return np.asarray(W)
Image.fromarray(np.vstack([az(i) for i in range(5)])).save(O+'azulejo_c.webp',quality=90)
I='/home/user/jogos_ia/Ilha_dos_Blocos/tex/'
for n in['reboco_c','reboco_n','relva_c','relva_n','rocha_c','rocha_n','madeira_c','madeira_n','metal_n','agua_n','casca_c','folha_oak','folha_ash']:
    p=I+n+('.png' if n.startswith('folha') else '.jpg');im=Image.open(p);z=min(im.size[0],512);im.resize((z,int(z*im.size[1]/im.size[0])),Image.LANCZOS).save(O+n+'.webp',quality=82)
im=Image.new('RGB',(2100,520));x=0
for n in['setts_c','laje_c','silhar_c','telha_c']: im.paste(Image.open(O+n+'.webp'),(x,0));x+=520
im.paste(Image.open(O+'azulejo_c.webp').resize((104,520)),(1996,0));im.save('/tmp/tx.png')

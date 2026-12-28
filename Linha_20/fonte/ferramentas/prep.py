"""Prepara os dados do mundo: relevo, edifícios, chão, carris e margens, em ETRS89 / PT-TM06 com origem local."""
import numpy as np, shapely, json, base64, zlib, math, pyarrow.parquet as pq, hashlib
from shapely import STRtree
from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import unary_union, linemerge
from scipy import ndimage as nd
from PIL import Image, ImageDraw
from pyproj import Transformer
T=Transformer.from_crs(4326,3763,always_xy=True)
OX,OY=-40900,163800
EX=box(-42050,162950,-39750,164550)
def geo(n):
    for b in pq.read_table(f'/root/dados/{n}.parquet').to_pylist():
        g=shapely.transform(shapely.from_wkb(b['geometry']),lambda a:np.column_stack(T.transform(a[:,0],a[:,1])))
        if g.intersects(EX): yield b,g
def polys(g):
    if g.geom_type=='Polygon': yield g
    elif hasattr(g,'geoms'):
        for x in g.geoms: yield from polys(x)
def lines(g):
    if g.geom_type=='LineString': yield g
    elif hasattr(g,'geoms'):
        for x in g.geoms: yield from lines(x)
nome=lambda b:(b['names'] or {}).get('primary') or ''
# ---------- rio
rio=unary_union([p for b,g in geo('agua') for p in polys(g) if p.area>50000]).intersection(EX.buffer(60))
rio=max(polys(rio),key=lambda p:p.area).simplify(.35)
print('rio',rio.area,len(rio.exterior.coords),len(rio.interiors))
# ---------- relevo (malha de 5 m, já em memória), limpo de edifícios
D=np.load('/root/dados/dem.npy');X0,Y1,S=-42150,164650,5
gx,gy=np.meshgrid(X0+np.arange(D.shape[1])*S,Y1-np.arange(D.shape[0])*S)
H=nd.gaussian_filter(nd.minimum_filter(D,footprint=np.hypot(*np.mgrid[-6:7,-6:7])<=6),3.2)
pts=shapely.points(gx,gy);dist=shapely.distance(pts,rio)
porto=gy>np.interp(gx,[-42150,-41600,-41000,-40600,-40300,-39990,-39650],[164180,164000,163780,163480,163460,163520,163560])
leste=np.clip((gx+40150)/60,0,1)
capA=5+.11*np.maximum(0,dist-12)+.55*np.maximum(0,dist-135)
capB=5+.11*np.maximum(0,dist-10)+.85*np.maximum(0,dist-42)
capP=capA*(1-leste)+capB*leste
lg=np.clip((gx+40060)/50,0,1);capG=(4+.05*np.maximum(0,dist-12)+.35*np.maximum(0,dist-90))*(1-lg)+(4+.1*np.maximum(0,dist-10)+1.1*np.maximum(0,dist-45))*lg
H=np.where(porto,np.minimum(np.maximum(H,4.6+.03*np.minimum(dist,120)),capP),np.minimum(np.maximum(H,3.8),capG))
H=nd.gaussian_filter(H,1.6);near=np.clip((dist-6)/14,0,1);H=(4.6*porto+3.8*~porto)*(1-near)+H*near
# ---------- carris da linha marginal: perfil suave e terreno nivelado à volta
rail=[l for b,g in geo('vias') if b['subtype']=='rail' and b['class']=='tram' for l in lines(g)]
P=[]
def liga(a,b): return math.hypot(a[0]-b[0],a[1]-b[1])<1.5
# percorre de Massarelos (oeste) ao Infante (leste), sempre pela margem
import networkx as nx
G=nx.Graph()
for l in rail:
    c=[(round(x,1),round(y,1)) for x,y in l.coords]
    for a,b in zip(c,c[1:]): G.add_edge(a,b,w=math.dist(a,b))
near_=lambda x,y:min(G.nodes,key=lambda n:math.hypot(n[0]-x,n[1]-y))
com=nx.node_connected_component(G,near_(-41000,163940));print('comp',len(com))
a=min(com,key=lambda n:n[0]*1+0);print('oeste',a)
sub=G.subgraph(com)
A=min(com,key=lambda n:math.hypot(n[0]+41975,n[1]-164372));B=min(com,key=lambda n:math.hypot(n[0]+40499,n[1]-163627))
way=nx.shortest_path(sub,A,B,weight='w');L=LineString(way);print('linha',L.length,A,B)
hs=lambda x,y,F=None:nd.map_coordinates(H if F is None else F,[[ (Y1-y)/S],[(x-X0)/S]],order=1)[0]
n=int(L.length//4);sp=[L.interpolate(i/n,normalized=True) for i in range(n+1)]
prof=nd.gaussian_filter1d(np.array([hs(p.x,p.y) for p in sp]),14,mode='nearest')
tr=STRtree([L]);dl=shapely.distance(pts,L);ix=np.argwhere(dl<26)
for i,j in ix:
    s=L.project(pts[i,j])/L.length*n;h=np.interp(s,range(n+1),prof);k=np.clip((dl[i,j]-9)/16,0,1);k=k*k*(3-2*k);H[i,j]=h*(1-k)+H[i,j]*k
print('perfil',prof[::40].round(1))
# ---------- edifícios
ED=[(b,p) for b,g in geo('edif') for p in polys(g) if p.area>9]
ESP={'Museu dos Transportes e Comunicações':(1,16),'Centro de Congressos do Porto':(1,16),'Palácio da Bolsa':(2,19),'Igreja de São Francisco':(3,17),'Hard Club':(4,12),'Sé do Porto':(3,24),'Igreja e Torre dos Clérigos':(3,20),'Paço Episcopal do Porto':(5,24),'Convento dos Grilos':(5,20),'Igreja de São Lourenço':(3,24),'Muro da Ribeira':(6,5.2),'Mosteiro da Serra do Pilar':(7,14),'Igreja dos Terceiros Franciscanos':(3,15),'Igreja de São Nicolau':(3,15),'Super Bock Arena - Pavilhão Rosa Mota':(9,20),'Ponte Pênsil Dona Maria II':(8,12)}
corr=unary_union([L,LineString([(-40500,163625),(-40400,163590),(-40330,163590),(-40000,163620)])])
polysL=[p for _,p in ED];tree=STRtree(polysL);out=[];stat=[0]*10;nomes={}
rng=np.random.default_rng(20)
def altura(b,p):
    c=p.centroid;pt=bool(porto[int(np.clip((Y1-c.y)/S,0,H.shape[0]-1)),int(np.clip((c.x-X0)/S,0,H.shape[1]-1))]);r=int(hashlib.md5(b['id'].encode()).hexdigest()[:6],16);e=ESP.get(nome(b),(0,0))[1]
    if e: return e
    if b['height'] and b['height']>7: return b['height']
    if b['num_floors']: return b['num_floors']*3.15+1.2
    if p.area<28: return 3.5+r%3
    if p.area>1500: return 8+r%4
    return [12.4,15.4,15.6,18.4][r%4] if -40560<c.x<-39900 and pt and p.distance(rio)<220 else [6.6,9.6,9.8,12.6][r%4]
ALT=[altura(b,p) for b,p in ED]
for k,(b,p) in enumerate(ED):
    c=p.centroid;dr=p.distance(rio);pt=bool(porto[int((Y1-c.y)/S),int((c.x-X0)/S)])
    if dr>(620 if pt else 430) or p.distance(rio)<=0 and p.intersection(rio).area>p.area*.5: continue
    nm=nome(b);dc=p.distance(corr);est,he=ESP.get(nm,(0,0))
    # antiga central termoelétrica de Massarelos (Museu do Carro Eléctrico)
    if p.contains(Point(-41925,164405)) or (p.distance(Point(-41925,164405))<5 and p.area>2000): est,he=8,13;nm='Museu do Carro Eléctrico'
    if nm=='Centro de Congressos do Porto' or est==1:
        if p.area>3500 and nm.startswith('Museu'): pass
    lx,lz=c.x-OX,OY-c.y
    if est in(0,1) and -225<lx<15 and -190<lz<5 and (lx+125)*.64+(lz+127)*-.77<3 and p.area>120: est,he=1,(19.5 if abs((lx+99)*.77+(lz+85)*.64)<22 else 15);print('alfandega',round(lx),round(lz),round(p.area),nm)
    p=p.simplify(.25 if dc<150 else .7)
    if p.is_empty or p.geom_type!='Polygon': continue
    p=shapely.geometry.polygon.orient(Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>12]),1)
    r=int(hashlib.md5(b['id'].encode()).hexdigest()[:6],16)
    if not he:
        rib=-40560<c.x<-39900 and pt and dr<220
        he=b['height'] if b['height'] and b['height']>7 else (b['num_floors']*3.15+1.2 if b['num_floors'] else 0)
        if not he:
            if p.area<28: he=3.5+r%3
            elif p.area>1500: he=8+r%4
            elif rib: he=[12.4,15.4,15.6,18.4][r%4]
            else: he=[6.6,9.6,9.8,12.6][r%4]
    ex=list(p.exterior.coords);hh=[hs(x,y) for x,y in ex];b0=min(hh);top=float(np.mean(hh))+he
    # arestas partilhadas com vizinhos ficam cegas
    viz=[polysL[i] for i in tree.query(p.buffer(1.2)) if i!=k and ALT[i]>he*.62 and ESP.get(nome(ED[i][0]),(0,0))[0]!=6]
    cega=''
    def edges(co):
        s=''
        for (xa,ya),(xb,yb) in zip(co,co[1:]):
            l=math.hypot(xb-xa,yb-ya) or 1;m=Point((xa+xb)/2+(yb-ya)/l*.9,(ya+yb)/2-(xb-xa)/l*.9);s+='1' if any(v.contains(m) for v in viz) else '0'
        return s
    aneis=[ex]+[list(x.coords) for x in p.interiors];cega=''.join(edges(a) for a in aneis)
    # telhado: recuo para dentro
    mr=p.minimum_rotated_rectangle;mc=list(mr.exterior.coords) if mr.geom_type=='Polygon' else ex
    w=min(math.dist(mc[0],mc[1]),math.dist(mc[1],mc[2]));ins=[];rec=0
    if est not in(6,9) and p.area<9000 and w>3 and not p.interiors:
        for f in(.44,.36,.26,.16):
            q=p.buffer(-w*f,join_style=2)
            if q.geom_type=='Polygon' and not q.is_empty and q.area>.4: ins=list(shapely.geometry.polygon.orient(q.simplify(.15),1).exterior.coords)[:-1];rec=w*f;break
    dm=lambda co:[int(round(v)) for x,y in co for v in((x-OX)*10,(OY-y)*10)]
    nv=0 if dc<70 else 1 if dc<230 else 2
    out.append([est,nv,int(b0*10),int(top*10),r%4096,cega,[dm(a[:-1]) for a in aneis],dm(ins),int(rec*10)])
    if nm and est: nomes[nm]=[round(c.x-OX),round(OY-c.y),round(top,1)]
    stat[nv]+=1
print('edif',len(out),stat)
# ---------- textura do chão
W=4096;k=W/2300;HH=int(1600*k);x0,y1=-42050,164550
Q=2
def pix(co): return [((x-x0)*k*Q,(y1-y)*k*Q) for x,y in co]
def cam(): return Image.new('L',(W*Q,HH*Q),0)
via,relva,asf,edi=cam(),cam(),cam(),cam();dv,dr_,da,de=map(ImageDraw.Draw,(via,relva,asf,edi))
LARG=dict(motorway=14,trunk=12,primary=10,secondary=9,tertiary=7.5,residential=5.5,unclassified=5.5,living_street=4.5,service=4)
def traco(d,l,w):
    c=pix(l.coords);d.line(c,fill=255,width=max(1,int(w*k*Q)),joint='curve')
    for x,y in(c[0],c[-1]): r=w*k*Q/2;d.ellipse([x-r,y-r,x+r,y+r],fill=255)
for b,g in geo('uso'):
    if b['subtype'] in('park','horticulture','recreation','golf','protected') or b['class'] in('park','garden','grass','meadow','orchard','flowerbed','village_green'):
        for p in polys(g):
            if p.area<90000: dr_.polygon(pix(p.exterior.coords),fill=255)
RD=[]
for b,g in geo('vias'):
    if b['subtype']!='road': continue
    tun=any('is_tunnel' in (f['values'] or []) for f in (b['road_flags'] or []));pon=any('is_bridge' in (f['values'] or []) for f in (b['road_flags'] or []))
    if tun or (pon and 'Luiz' in nome(b)): continue
    w=LARG.get(b['class']) 
    for l in lines(g):
        if w: traco(dv,l,w);RD.append((l,w))
        if b['class'] in('motorway','trunk','primary','secondary') and l.distance(L)>12: traco(da,l,w)
        if not w: ImageDraw.Draw(relva).line(pix(l.coords),fill=0,width=int(2.6*k*Q))
traco(dv,L,6.5)
for est,nv,_,_,_,_,an,_,_ in out:
    de.polygon([((x/10+OX-x0)*k*Q,(y1-(OY-y/10))*k*Q) for x,y in zip(an[0][::2],an[0][1::2])],fill=255)
    for h in an[1:]: de.polygon([((x/10+OX-x0)*k*Q,(y1-(OY-y/10))*k*Q) for x,y in zip(h[::2],h[1::2])],fill=0)
agua=cam();ImageDraw.Draw(agua).polygon(pix(rio.exterior.coords),fill=255)
R=lambda im:np.asarray(im.resize((W,HH),Image.BOX))
def sdf(a,m): 
    a=a>127;d=nd.gaussian_filter((nd.distance_transform_edt(a)-nd.distance_transform_edt(~a)),1.6);return np.clip(128+d/k*127/m,0,255).astype(np.uint8)
wat,bd,va=R(agua),R(edi),R(via)
rel=np.where((R(relva)>127)&(va<90)&(bd<60)&(wat<60),255,0).astype(np.uint8)
# encostas sem uso definido, longe das ruas, também são verdes
decl=np.hypot(*np.gradient(H,S));dd=nd.map_coordinates(decl,np.mgrid[0:HH,0:W].astype(np.float32)*np.array(1/k/S,dtype=np.float32)+20,order=1)
longe=nd.distance_transform_edt(va<90)/k>7;lb=nd.distance_transform_edt(bd<60)/k>4
rel=np.where((dd>.22)&longe&lb&(wat<60),255,rel).astype(np.uint8)
Image.fromarray(np.dstack([sdf(va,4),nd.uniform_filter(rel,3),sdf(wat,8)])).save('/root/dados/chao1.png')
Image.fromarray(np.dstack([nd.uniform_filter(R(asf),3),nd.uniform_filter(rel,3),sdf(bd,4)])).save('/root/dados/chao2.png')
# ---------- margens, muros e cais flutuantes
rl=[ [int(round(v)) for x,y in r.coords for v in((x-OX)*10,(OY-y)*10)] for r in [rio.exterior]+[i for i in rio.interiors if Polygon(i).area>30]]
muros=[]
for b,g in geo('infra'):
    if b['class'] in('retaining_wall','city_wall','wall') :
        for l in lines(g):
            if l.distance(corr)<160 and l.length>4: muros.append([1 if b['class']=='wall' else 2,[int(round(v)) for x,y in l.simplify(.3).coords for v in((x-OX)*10,(OY-y)*10)]])
piers=[[int(round(v)) for x,y in l.coords for v in((x-OX)*10,(OY-y)*10)] for b,g in geo('infra') if b['class']=='pier' for l in lines(g)]
ponte=[(b['class'],nome(b),b['level'] if 'level' in b else 0,[(round(x-OX,1),round(OY-y,1)) for l in lines(g) for x,y in l.coords]) for b,g in geo('vias') if 'Luiz' in nome(b)]
arv=[(round(g.x-OX,1),round(OY-g.y,1)) for b,g in geo('infra') if g.geom_type=='Point' and b['class']=='tree']
arv+=[(round(g.x-OX,1),round(OY-g.y,1)) for b,g in geo('terra') if g.geom_type=='Point' and b['class']=='tree']
bs=np.asarray(Image.open('/root/dados/chao2.png'))[...,2];ws=np.asarray(Image.open('/root/dados/chao1.png'))[...,2]
def livre(x,y,m=1.):
    i,j=int((y1-y)*k),int((x-x0)*k)
    return 0<=i<HH and 0<=j<W and bs[i,j]<128-m*127/4 and ws[i,j]<100
alvo_l=[]
lz=[(round(g.x-OX,1),round(OY-g.y,1)) for b,g in geo('infra') if g.geom_type=='Point' and b['class']=='street_lamp']
margem=rio.exterior
for l,w in RD:
    if l.distance(corr)>330 and l.distance(margem)>70: continue
    m=int(l.length//25)+1
    for q in range(m):
        s=(q+.5)*l.length/m;a,b=l.interpolate(max(0,s-1)),l.interpolate(min(l.length,s+1));d=math.dist((a.x,a.y),(b.x,b.y)) or 1;sg=1 if q%2 else -1
        for e in(sg,-sg):
            x=(a.x+b.x)/2+e*(b.y-a.y)/d*(w/2+1);y=(a.y+b.y)/2-e*(b.x-a.x)/d*(w/2+1)
            if livre(x,y,.4): alvo_l.append((x-OX,OY-y));break
q=margem.length
for s in np.arange(0,q,19):
    p0=margem.interpolate(s);p1=margem.interpolate(s+1);d=math.dist((p0.x,p0.y),(p1.x,p1.y)) or 1
    for e in(1,-1):
        x=p0.x+e*(p1.y-p0.y)/d*3.2;y=p0.y-e*(p1.x-p0.x)/d*3.2
        if livre(x,y,.8): alvo_l.insert(0,(x-OX,OY-y));break
for x,z in alvo_l:
    if L.distance(Point(x+OX,OY-z))<2.6: continue
    if all((x-a)**2+(z-b)**2>15**2 for a,b in lz): lz.append((round(x,1),round(z,1)))
arv=[(x,z) for x,z in arv if livre(x+OX,OY-z,1.2) and L.distance(Point(x+OX,OY-z))>3]
print('arvores',len(arv),'candeeiros',len(lz),'muros',len(muros),'pontoes',len(piers))
i16=lambda a:base64.b64encode(np.asarray(a,'<i2').tobytes()).decode()
trk=[[int(round(v)) for x,y in l.coords for v in((x-OX)*10,(OY-y)*10)] for l in rail if l.distance(L)<40]
json.dump(dict(rel=dict(x0=X0-OX,z0=OY-Y1,s=S,nx=H.shape[1],nz=H.shape[0],h=i16(H*20)),ed=out,rio=rl,muros=muros,piers=piers,linha=[round(v,1) for p,h in zip(sp,prof) for v in(p.x-OX,h,OY-p.y)],carris=trk,arv=arv,luz=lz,chao=dict(x0=x0-OX,z0=OY-y1,w=2300,d=HH/k)),open('/root/dados/mundo.json','w'),separators=(',',':'))
import os;print(os.path.getsize('/root/dados/mundo.json'),[os.path.getsize(f'/root/dados/chao{i}.png') for i in(1,2)])

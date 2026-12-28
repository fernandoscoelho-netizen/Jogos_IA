import urllib.request, io, math, numpy as np, ssl, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from pyproj import Transformer
from scipy import ndimage as nd
T=Transformer.from_crs(3763,4326,always_xy=True)
Z=15;n=2**Z
X0,Y0,X1,Y1=-42150,162850,-39650,164650
def tx(lon,lat): return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
c=[tx(*T.transform(x,y)) for x in(X0,X1) for y in(Y0,Y1)]
a0,a1=int(min(p[0] for p in c)),int(max(p[0] for p in c));b0,b1=int(min(p[1] for p in c)),int(max(p[1] for p in c))
def g(t):
    u=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t[0]}/{t[1]}.png';r=urllib.request.urlopen(u);h=dict(r.headers);return t,np.asarray(Image.open(io.BytesIO(r.read())).convert('RGB')).astype(float),h.get('x-amz-meta-x-imagico-sources')
M=np.zeros(((b1-b0+1)*256,(a1-a0+1)*256))
with ThreadPoolExecutor(8) as ex:
    for t,a,h in ex.map(g,[(x,y) for x in range(a0,a1+1) for y in range(b0,b1+1)]):
        print(t,h) if t==(a0,b0) else 0
        M[(t[1]-b0)*256:(t[1]-b0+1)*256,(t[0]-a0)*256:(t[0]-a0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
S=5
xs=np.arange(X0,X1+1,S);ys=np.arange(Y1,Y0-1,-S)
gx,gy=np.meshgrid(xs,ys);lo,la=T.transform(gx,gy)
px=((lo+180)/360*n-a0)*256-.5;py=((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-b0)*256-.5
H=nd.map_coordinates(M,[py,px],order=1);np.save('/root/dados/dem.npy',H);print(H.shape,H.min(),H.max())
def at(x,y):return round(float(H[int((Y1-y)/S),int((x-X0)/S)]),1)
for k,p in dict(museu=(-41920,164400),alfandega=(-41000,163870),frente=(-40950,163880),infante=(-40470,163690),ribeira=(-40290,163600),se=(-40139,163847),clerigos=(-40389,164178),pilar=(-39862,163352),tabsup=(-40040,163760),tabsupG=(-39960,163370),caisgaia=(-40300,163330),rio=(-40250,163500)).items():print(k,at(*p))

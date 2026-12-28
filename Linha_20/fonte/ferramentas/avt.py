import glob
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
S='/home/user/jogos_ia/Linha_20/recursos/pessoas/'
def f(t):
    a,n=t;d=f'/root/ref/rb/Assets/Avatars/Adults/{a}/Textures/'
    for p in glob.glob(d+'*.tga'):
        k=p[:-4].split('_');q,c=k[-2],k[-1];im=Image.open(p)
        if q=='opacity':
            if c=='color': im.convert('RGBA').resize((512,512),Image.LANCZOS).save(S+n+'_opacity.webp',quality=82)
            continue
        z={'color':768 if n in('tecnica','tecnico') else 512,'normal':512,'specular':256}[c]
        im.convert('RGB').resize((z,z),Image.LANCZOS).save(f'{S}{n}_{q}_{c[0]}.webp',quality={'color':82,'normal':80,'specular':70}[c])
L=[x.split(':') for x in 'Female_Adult_01:ana Female_Adult_08:rita Female_Adult_17:ines Female_Adult_13:tecnica Male_Adult_01:tiago Male_Adult_09:rui Male_Adult_12:edson Male_Adult_08:tecnico'.split()]
with ThreadPoolExecutor(4) as e:list(e.map(f,L))
I='/home/user/jogos_ia/Ilha_dos_Blocos/pessoas/'
import shutil
for n in['graca','pescador','rapaz','vizinha']:
    shutil.copy(I+n+'.json',S)
    for p in glob.glob(I+n+'_*'):
        o=p.split('/')[-1]
        if 'opacity' in o: Image.open(p).save(S+o,quality=80)
        else: 
            im=Image.open(p).convert('RGB');z=256 if o.endswith('_s.jpg') else 512;im.resize((z,z),Image.LANCZOS).save(S+o[:-4]+'.webp',quality=80)
for m in'fm':shutil.copy(I+f'mov_{m}.json',S)

cd ~/tools; v/bin/python -W ignore prep.py | grep alfa; R=/home/user/jogos_ia/Linha_20/recursos; cp ~/dados/mundo.json $R/; v/bin/python -c "
from PIL import Image
for i in(1,2): Image.open(f'/root/dados/chao{i}.png').save(f'$R/chao{i}.webp',lossless=True,method=4)"

#!/bin/bash
# Arma los encabezados y el pie del flyer a partir de diseno.html
set -e
cd "$(dirname "$0")"
# La primera vez saca la foto del flyer original (attachment.txt) y borra ese archivo
if [ -f attachment.txt ]; then
python3 - <<'P'
import re,base64
open('foto.jpg','wb').write(base64.b64decode(re.search(r"hdr:'data:image/jpeg;base64,([^']+)'",open('attachment.txt',encoding='utf-8').read())[1]))
P
rm attachment.txt
fi
# El logo es el mismo del panel, con "LIBRERIA" en oscuro para fondo blanco
python3 - <<'P'
import qrcode
q=qrcode.QRCode(error_correction=0,border=0);q.add_data('https://wa.me/5491154848915');q.make()
qr=''.join(f'M{x} {y}h1v1h-1z' for y,r in enumerate(q.get_matrix()) for x,v in enumerate(r) if v)
assert len(q.get_matrix())==29
s=open('../logo.svg').read()
s=s.replace('<path fill="#fff" d="M87','<path fill="#16162e" d="M87',1).replace('\\','')
h=open('diseno.html').read().replace('d="QR"',f'd="{qr}"').replace('LOGO\n',"if($('logo'))$('logo').outerHTML=`"+s.replace('<svg ','<svg class="logo" ',1)+"`\n",1)
open('armado.html','w').write(h)
P
for t in oficina artistico escolar pie; do
  alto=620; [ $t = pie ] && alto=250
  google-chrome --headless=new --no-sandbox --disable-gpu --allow-file-access-from-files --hide-scrollbars --virtual-time-budget=8000 --window-size=1200,$((alto+200)) --screenshot=$t.png "file://$PWD/armado.html#$t" 2>/dev/null
  python3 -c "
from PIL import Image
Image.open('$t.png').convert('RGB').crop((0,0,1200,$alto)).save('$t.jpg',quality=88)"
  rm $t.png
done
rm armado.html

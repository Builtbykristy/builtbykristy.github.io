# Makes the light web copies of every work screenshot (run after adding a new <key>-d.jpg / <key>-m.jpg):
#   python portfolio-drafts/make-thumbs.py
# <key>-d.webp 1200px (hero stage), <key>-d-sm.webp 720px (work stacks), <key>-m.webp 400px (hero phone), <key>-m-sm.webp 240px (stack phones).
import glob, os
from PIL import Image
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shared', 'work')
for src in sorted(glob.glob(os.path.join(here, '*.jpg'))):
    base, v = src[:-6], src[-5]
    im = Image.open(src).convert('RGB')
    sizes = [('', 1200), ('-sm', 720)] if v == 'd' else [('', 400), ('-sm', 200)]
    for suf, w in sizes:
        out = f'{base}-{v}{suf}.webp'
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if im.width > w else im
        r.save(out, 'WEBP', quality=66 if suf else 74, method=6)
    print(os.path.basename(src), 'ok')

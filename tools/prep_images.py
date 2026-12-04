"""Crop the snowflake sheet into sprites and resize the decorations for web."""
import sys, os
from PIL import Image
root = sys.argv[1]
art, out = os.path.join(root, 'art'), os.path.join(root, 'img')

def save(im, name, maxw):
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name), 'WEBP', quality=86, method=6)
    print(name, im.size)

sheet = Image.open(os.path.join(art, '1.webp')).convert('RGBA')
W, H = sheet.size
names = [['flake-crystal', 'flake-pearl', 'flake-filigree'],
         ['flake-frost', 'flake-thin', None],
         [None, 'sparkle', 'flake-double']]
for r in range(3):
    for c in range(3):
        if names[r][c]:
            cell = sheet.crop((c * W // 3, r * H // 3, (c + 1) * W // 3, (r + 1) * H // 3))
            save(cell, names[r][c] + '.webp', 700 if names[r][c] == 'flake-crystal' else 220)
for src, name, w in [('2.webp', 'corner.webp', 900), ('3.webp', 'garland.webp', 1100),
                     ('4.webp', 'baubles.webp', 760), ('5.webp', 'bells.webp', 520),
                     ('6.webp', 'gifts.webp', 900)]:
    save(Image.open(os.path.join(art, src)).convert('RGBA'), name, w)

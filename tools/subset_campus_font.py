"""Make a local game font from the full Fusion Pixel 12px SC TTF using fontTools."""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

out = Path(__file__).resolve().parents[1] / 'afterschool'
font = TTFont(sys.argv[1])
text = ''.join(f.read_text() for f in out.iterdir() if f.suffix in ('.html', '.js', '.css'))
sub = subset.Subsetter()
sub.populate(text=text + ''.join(map(chr, range(32, 127))))
sub.subset(font)
for entry in font['name'].names:
    if entry.nameID in (1, 3, 4, 6, 16):
        entry.string = 'XiliRecess'.encode(entry.getEncoding())
font.flavor = 'woff'
font.save(out / 'pixel.woff')

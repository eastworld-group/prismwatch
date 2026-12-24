"""The drawing half of marks.mts: reads the bosses and their marks as JSON, writes one overview picture."""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

ART = Path(__file__).resolve().parents[2] / 'src/art/pixel'
LOCK = json.loads((Path(__file__).parent / 'lock.json').read_text())
UNIT, ZOOM, WIDE, TALL, COLUMNS = 1.385, 1.0, 400, 340, 5
COLOUR = {'tap': '#ff3243', 'slide': '#ffe14d', 'hold': '#5ab8ff', 'order': '#ffffff'}


def sprite(name):
    e = LOCK.get(name)
    if not isinstance(e, dict):
        return None
    x, y, w, h = e['box']
    s = Image.open(ART / 'sheets' / f"{e['sheet']}.png").convert('RGBA').crop((x, y, x + w, y + h))
    k = UNIT * ZOOM
    return s.resize((round(w * k), round(h * k)), Image.Resampling.NEAREST), e['data']['pivot'][0] * k, e['data']['pivot'][1] * k


bosses = json.load(sys.stdin)
rows = -(-len(bosses) // COLUMNS)
sheet = Image.new('RGB', (COLUMNS * WIDE, rows * TALL), '#26324f')
draw = ImageDraw.Draw(sheet)
for n, boss in enumerate(bosses):
    ox, oy = n % COLUMNS * WIDE + WIDE // 2, n // COLUMNS * TALL + TALL // 2
    draw.rectangle((ox - WIDE // 2, oy - TALL // 2, ox + WIDE // 2 - 1, oy + TALL // 2 - 1), outline='#46557a')
    art = sprite(f"boss/{boss['id']}")
    if art:
        sheet.paste(art[0], (round(ox - art[1]), round(oy - art[2])), art[0])
    draw.text((ox - WIDE // 2 + 6, oy - TALL // 2 + 4), boss['id'] + ('' if art else ' (no picture)'), fill='#ffffff')
    for i, attack in enumerate(boss['marks']):
        for m in attack['marks']:
            x, y, r, c = ox + m['x'], oy + m['y'], m['radius'], COLOUR[m.get('gesture', 'tap')]
            draw.ellipse((x - r, y - r, x + r, y + r), outline=c, width=2)
            at = (x, y)
            for p in m.get('path', []):
                to = (x + p['x'], y + p['y'])
                draw.line((*at, *to), fill=c, width=4)
                at = to
            if 'to' in m:
                tx, ty = ox + m['to']['x'], oy + m['to']['y']
                draw.line((x, y, tx, ty), fill=c, width=1)
                draw.ellipse((tx - 5, ty - 5, tx + 5, ty + 5), outline=c)
            draw.text((x - 3, y - 5), 'abcdefgh'[i], fill='#ffffff', stroke_width=2, stroke_fill='#000000')
        draw.text((ox - WIDE // 2 + 6 + i % 4 * 96, oy + TALL // 2 - 26 + i // 4 * 12), f"{'abcdefgh'[i]} {attack['id']}"[:15], fill='#c9d4ef')
sheet.save(sys.argv[1])

"""Master layers for a Rusty look. All marks are local to the PNG until compose()."""
from dataclasses import dataclass
import json
import math
from statistics import median

import numpy as np
from PIL import Image


def helmet_width(image, crown, height):
    """Widest continuous run near the middle of the helmet, above the scarf."""
    band = np.asarray(image.getchannel('A'))[int(crown + height * .07):int(crown + height * .16)] > 0
    widths = []
    for row in band:
        edges = np.flatnonzero(np.diff(np.r_[False, row, False]))
        widths.extend(edges[1::2] - edges[::2])
    return max(widths, default=0)


def read(folder):
    """Check once per part, even if many weapons share it. Unfinished states may be absent."""
    path = folder / 'parts.json'
    marks = json.loads(path.read_text()) if path.is_file() else {}
    available = {'bodies': {}, 'weapons': {}}
    heights, helmets, crouched = {}, {}, {}
    for group, files in available.items():
        body = group == 'bodies'
        for png in sorted((folder / group).glob('*.png')):
            key = png.stem
            if body and key.endswith('-front'):
                continue
            info = marks.get(group, {}).get(key, {})
            for field in ('grip', 'feet' if body else 'muzzle'):
                point = info.get(field)
                if not isinstance(point, list) or len(point) != 2 or not all(isinstance(v, (int, float)) for v in point):
                    raise ValueError(f'{png.name}: missing or invalid {field} point in parts.json')
            scale = info.get('scale', 1)
            if not isinstance(scale, (int, float)) or scale <= 0:
                raise ValueError(f'{png.name}: scale must be positive')
            if body:
                front = png.with_name(key + '-front.png')
                if not front.is_file():
                    print(f'  {front.name} is missing, skipping this pose')
                    continue
                if not 0 <= info.get('crown', -1) < info.get('soles', 0):
                    raise ValueError(f'{png.name}: give crown and soles in parts.json, crown above soles')
                height = info['soles'] - info['crown']
                with Image.open(png) as back, Image.open(front) as glove:
                    if back.size != glove.size:
                        raise ValueError(f'{front.name}: canvas differs from {png.name} ({glove.size} vs {back.size})')
                    width = helmet_width(back.convert('RGBA'), info['crown'], height) / scale
                if key.endswith(('-wind', '-release')):
                    crouched[key] = width
                else:
                    helmets[key] = width
                    heights[key] = height / scale
            files[key] = info
    for sizes, reference, what in ((heights, heights, 'crown to soles'), (crouched, helmets or crouched, 'helmet width')):
        for key, size in sizes.items():
            others = [n for name, n in reference.items() if name != key]
            if not others:
                continue
            typical = median(others)
            if abs(size - typical) > typical * .08:
                print(f'  {key}.png: Rusty is more than 8% {"larger" if size > typical else "smaller"} '
                      f'than usual ({what} {size:g}, usual {typical:g})')
    return available


@dataclass
class Layers:
    body: dict
    weapon: dict
    files: tuple
    standing: float


def poses(folder, available, outfit, part):
    """A firing layer can reuse the other layer at the same angle."""
    grip, file = part['grip'], part['file']
    bodies, weapons = available['bodies'], available['weapons']
    prefix = f'{outfit}-{grip}-'
    side = bodies.get(prefix + 'side')
    standing = (side['soles'] - side['crown']) / side.get('scale', 1) if side else 0
    if grip in ('throw', 'swing'):
        # The rig holds ! for the empty hand after the first instant (^!) of release.
        states = {'': 'side', '^': 'wind', '^!': 'release', '!': 'release-fire'}
    else:
        states = {'': 'side', '!': 'side-fire', '^': 'up', '^!': 'up-fire'}
    result = {}
    for tag, pose in states.items():
        b, w = prefix + pose, f'{file}-{pose}'
        if pose.endswith('-fire'):
            if b not in bodies and w not in weapons and pose != 'release-fire':
                continue
            if b not in bodies:
                b = b.removesuffix('-fire')
            if w not in weapons:
                w = w.removesuffix('-fire')
        if b in bodies and w in weapons:
            files = (folder / 'bodies' / f'{b}.png', folder / 'weapons' / f'{w}.png',
                     folder / 'bodies' / f'{b}-front.png')
            result[tag] = Layers(bodies[b], weapons[w], files, standing if pose.startswith(('wind', 'release')) else 0)
    return result


def compose(layers, minimum=620):
    """Fit the union of both canvases and a paper margin. Never interpolate the pixel art."""
    body, weapon = layers.body, layers.weapon
    height = layers.standing or (body['soles'] - body['crown']) / body.get('scale', 1)
    # Small true-pixel masters need enough samples for the ordinary outline and palette cutter.
    zoom = max(1, math.ceil(minimum / height))
    bs, ws = zoom / body.get('scale', 1), zoom / weapon.get('scale', 1)

    def load(path, scale):
        with Image.open(path) as source:
            image = source.convert('RGBA')
        if scale == 1:
            return image
        return image.resize(tuple(max(1, round(n * scale)) for n in image.size), Image.Resampling.NEAREST)

    back, tool, front = (load(path, scale) for path, scale in zip(layers.files, (bs, ws, bs)))
    dx, dy = (round(a * bs) - round(b * ws) for a, b in zip(body['grip'], weapon['grip']))
    bx, by = 4 - min(dx, 0), 4 - min(dy, 0)
    wx, wy = bx + dx, by + dy
    size = max(bx + back.width, wx + tool.width) + 4, max(by + back.height, wy + tool.height) + 4
    canvas = Image.new('RGBA', size)
    canvas.alpha_composite(back, (bx, by))
    canvas.alpha_composite(tool, (wx, wy))
    canvas.alpha_composite(front, (bx, by))

    def point(pair, x, y, scale):
        return x + round(pair[0] * scale), y + round(pair[1] * scale)

    soles = by + body['soles'] * bs
    marks = dict(body=(soles - height * zoom, soles), feet=point(body['feet'], bx, by, bs),
                 muzzle=point(weapon['muzzle'], wx, wy, ws), faces=body.get('faces', 'left'))
    if 'lens' in body:
        marks['lens'] = point(body['lens'], bx, by, bs)
    # The rig can carry a strip to the left of the legs. Measure it before losing the weapon mask.
    belt = round(soles - height * zoom * .42)
    low = tool.getchannel('A').crop((0, max(0, min(tool.height, belt - wy)), tool.width, tool.height)).getbbox()
    if low:
        legs = back.getchannel('A').crop((0, max(0, belt - by), back.width, back.height)).getbbox()
        if legs and wx + low[0] < bx + legs[0]:
            marks['held'] = min(wx + low[2], bx + legs[0])
    return canvas, marks

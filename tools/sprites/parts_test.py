"""Run with python3 tools/sprites/parts_test.py. No project masters, sheets or lock needed."""
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

import build
import parts
import table


def original_looks():
    # Frozen before the kit. Check the fields a rebuild writes even when reusing old cuts.
    old = json.loads(Path(__file__).with_name('legacy.json').read_text())
    names = {'c', 'd'}
    for family, (first, second, special) in old['weapons'].items():
        assert [table.WEAPONS[family][i] for i in range(3)] == [first, second, special]
        names.update([family, f'{family}-{second}', f'{family}-{special}', f'legendary-{family}',
                      f'legendary-{family}-{second}', f'legendary-{family}-{special}', f'mythic-{family}',
                      f'plain-{family}-{first}', f'plain-{family}-{second}'])
    assert len(names) == 65 and names <= table.LOOKS.keys()
    for look in names:
        for tag in ('', '!', '^', '^!', '@menu'):
            data = build.traits('rusty/' + look + tag, {})
            assert data['throws'] == (look in old['throws']), look
            assert data['strikes'] == (look in old['strikes']), look
            assert data['grip'] == old['grip'].get(look + tag, 0), (look, tag)


def new_rows():
    table.WEAPON_PARTS['drill'] = dict(grip='shoulder', file='drill', slot=('rook', 3))
    table.OUTFITS['pilot'] = 'rook'
    try:
        looks = dict(table.looks(table.arsenal()))
        for family in ('pilot', 'rook'):
            assert looks[f'plain-{family}-drill'][:2] == ('plain', 'drill')
            assert looks[f'{family}-drill'][:2] == (family, 'drill')
            assert looks[f'legendary-{family}-drill'][:2] == ('legendary-' + family, 'drill')
        assert looks['mythic-pilot'][:2] == ('mythic-pilot', 'rocket')
        assert 'plain-pilot-volcano' not in looks and 'mythic-pilot-drill' not in looks
    finally:
        del table.WEAPON_PARTS['drill'], table.OUTFITS['pilot']


def check(base):
    folder = base / 'hero/parts'
    bodies, weapons = folder / 'bodies', folder / 'weapons'
    bodies.mkdir(parents=True)
    weapons.mkdir()
    marks = {'bodies': {}, 'weapons': {}}

    def save():
        (folder / 'parts.json').write_text(json.dumps(marks))

    def body(key, h=40, helmet=10):
        image = Image.new('RGBA', (20, h + 4))
        image.paste('navy', (5, 2, 5 + helmet, 12))
        image.paste('navy', (5, 12, 15, h + 2))
        image.save(bodies / f'{key}.png')
        glove = Image.new('RGBA', image.size)
        glove.putpixel((6, 14), (255, 0, 0, 255))
        glove.save(bodies / f'{key}-front.png')
        marks['bodies'][key] = dict(grip=[6, 14], feet=[11, h + 2], crown=2, soles=h + 2, lens=[9, 6])

    def weapon(key):
        # Twice the scale. The muzzle sticks out above and left of the body canvas.
        image = Image.new('RGBA', (36, 44))
        image.paste('green', (0, 0, 8, 36))
        image.paste('green', (0, 32, 36, 40))
        image.save(weapons / f'{key}.png')
        marks['weapons'][key] = dict(grip=[28, 36], muzzle=[4, 2], scale=2)

    def jobs(old=None):
        save()
        return {j[0]: j for j in build.heroes(base, old or {})}

    key, name = 'plain-shoulder-side', 'rusty/plain-rook-rocket'
    body(key)
    weapon('rocket-side')
    body(key + '-fire')
    weapon('rocket-up')
    body('plain-shoulder-up')
    job = jobs()[name]
    layers = job[1]
    assert jobs()[name + '@menu'][1] == layers
    assert jobs()[name + '!'][1].weapon == layers.weapon
    assert jobs()[name + '^'][1].files[1].stem == 'rocket-up'
    assert jobs()[name + '^!'][1] is None  # kick the raised rest
    image, points = parts.compose(layers, minimum=0)
    assert image.size == (36, 56)
    assert points['muzzle'] == (6, 5) and points['feet'] == (23, 50)
    assert points['body'] == (10, 50) and points['lens'] == (21, 14)
    assert image.getpixel((18, 22)) == (255, 0, 0, 255)  # fingers
    assert image.getpixel((19, 22)) == (0, 128, 0, 255)  # weapon over body
    assert image.getpixel((20, 25)) == (0, 0, 128, 255)
    assert image.getpixel(points['muzzle']) == (0, 128, 0, 255)
    assert len(image.getcolors()) == 4  # no interpolated colours
    stamp = build.stamp(layers, job[3])
    layers.weapon['muzzle'][0] += 1
    assert build.stamp(layers, job[3]) != stamp
    layers.weapon['muzzle'][0] -= 1

    # Exercise the ordinary cut, including its crop and outline, on this one tiny made-up master.
    _, sprite, data, _ = build.make(job)
    assert data['parts'] and data['belt'] == round(data['pivot'][1] - table.HERO * .42)
    assert abs(data['pivot'][1] - sprite.height) <= 1
    assert abs(data['pivot'][0] - data['muzzle'][0] - 17 * table.HERO / 40) <= 1
    assert abs(data['pivot'][1] - data['lens'][1] - 36 * table.HERO / 40) <= 1

    # Crouching changes his height, not the scale. The same release holds for an empty hand.
    for pose in ('side', 'wind', 'release'):
        body('plain-throw-' + pose, 30 if pose == 'wind' else 40)
        weapon('saw-' + pose)
    saw = 'rusty/plain-bram-saw'
    rows = jobs()
    assert rows[saw + '^'][3]['wind'] and rows[saw + '^'][1].standing == 40
    assert rows[saw + '^!'][1] == rows[saw + '!'][1]
    assert rows[saw + '!'][1].files[1].stem == 'saw-release'
    low = rows[saw][1]
    low.body['grip'][1] = 32
    assert parts.compose(low, minimum=0)[1]['held'] == 17

    # A cached painting wins, and a fresh painting retires every cached composition.
    assert jobs({name: {'data': {}}})[name + '!'][1] is None
    painted = base / 'hero/plain/rook-rocket.png'
    painted.parent.mkdir()
    image.save(painted)
    rows = jobs({name + '!': {'data': {'parts': True}}})
    assert rows[name][1] == painted and name + '!' not in rows and rows[name + '^'][1] is None
    shot = painted.with_name('rook-rocket-fire.png')
    painted.rename(shot)
    rows = jobs({name: {'data': {'parts': True}}})
    assert rows[name][1] == rows[name + '!'][1] == rows[name + '@menu'][1] == shot

    # The painting and the parts can also live in separate masters directories.
    other = base / 'other'
    (other / 'hero/plain').mkdir(parents=True)
    shot.rename(other / 'hero/plain' / shot.name)
    rows = {j[0]: j for j in build.heroes(other, {}, folder)}
    assert rows[name][1].name == shot.name and isinstance(rows[saw][1], parts.Layers)

    def error(expected):
        try:
            jobs()
        except ValueError as exc:
            assert expected in str(exc), exc
        else:
            assert False, expected

    body('plain-throw-release', 30, 12)
    body('plain-hands-side', 45)
    body('plain-hands-up', 36)
    report = StringIO()
    with redirect_stdout(report):
        jobs()
    warnings = report.getvalue()
    assert 'plain-throw-wind' not in warnings
    assert 'plain-throw-release.png' in warnings and 'helmet width' in warnings
    assert 'plain-hands-side.png' in warnings and 'larger' in warnings
    assert 'plain-hands-up.png' in warnings and 'smaller' in warnings
    del marks['weapons']['rocket-side']['grip']
    error('rocket-side.png: missing or invalid grip')
    weapon('rocket-side')
    Image.new('RGBA', (3, 3)).save(bodies / f'{key}-front.png')
    error(f'{key}-front.png: canvas differs')


if __name__ == '__main__':
    original_looks()
    new_rows()
    with TemporaryDirectory() as tmp:
        check(Path(tmp))
    print('Rusty parts passed')

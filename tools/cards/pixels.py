"""Sample the centre of each 6 by 6 block in the card masters."""
import argparse
from pathlib import Path

from PIL import Image

GAME = Path(__file__).resolve().parents[2] / 'src/ui/game'
OUT = GAME / 'pixelcards'


def convert(path):
    with Image.open(path) as image:
        if image.size != (336, 504):
            raise ValueError(f'expected 336 x 504, got {image.size}')
        rgba = image.convert('RGBA')
        if rgba.getchannel('A').getextrema() != (255, 255):
            raise ValueError('expected a fully opaque picture')
        card = Image.new('RGB', (56, 84))
        card.putdata([rgba.getpixel((6*x + 3, 6*y + 3))[:3] for y in range(84) for x in range(56)])
        card.save(OUT / path.name, optimize=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--masters', type=Path, required=True)
    args = parser.parse_args()
    folder = args.masters
    if (folder / 'cards').is_dir():
        folder /= 'cards'
    if not folder.is_dir():
        parser.error('missing card directory')
    OUT.mkdir(exist_ok=True)
    names = sorted(p.stem for p in (GAME / 'renders').glob('*.webp'))
    missing, invalid = [], []
    for name in names:
        path = folder / f'{name}.png'
        if not path.is_file():
            missing.append(name)
            continue
        try:
            convert(path)
        except (OSError, ValueError) as error:
            invalid.append(f'{name}: {error}')
    print(f'Wrote {len(names) - len(missing) - len(invalid)} cards. Missing: {", ".join(missing) or "none"}')
    if invalid:
        raise SystemExit('\n'.join(invalid))


if __name__ == '__main__':
    main()

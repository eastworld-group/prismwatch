"""Run with Pillow to rebuild trial.png. Coordinates are zero-based, y down.
The art already contains the turn. Never scale or rotate a part at assembly.
"""
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent
PARTS = json.loads((ROOT / "parts.json").read_text())
SOURCES = {
    "rocket": ("shoulder", "rook-rocket"),
    "laser": ("hands", "juno-laser"),
    "swarm": ("hands", "hive-swarm"),
    "ray": ("hands", "cosmo-ray"),
    "blade": ("throw", "nix-blade"),
    "hammer": ("swing", "bram-hammer"),
}
SUFFIX = {"side": "", "side-fire": "-fire", "up": "-up",
          "up-fire": "-up-fire", "wind": "-wind", "release": "-up-fire"}


def assemble(name, pose):
    body = f"plain-{SOURCES[name][0]}-{pose}"
    weapon = f"{name}-{pose}"
    b = PARTS["bodies"][body]
    w = PARTS["weapons"][weapon]
    back = Image.open(ROOT / "bodies" / f"{body}.png")
    gun = Image.open(ROOT / "weapons" / f"{weapon}.png")
    front = Image.open(ROOT / "bodies" / f"{body}-front.png")
    assert front.size == back.size and b["turn"] == 0
    x, y = (a - c for a, c in zip(b["grip"], w["grip"]))
    # Expand the canvas for overhangs such as the released blade.
    l, t = min(0, x), min(0, y)
    r, d = max(back.width, x + gun.width), max(back.height, y + gun.height)
    result = Image.new("RGBA", (r - l, d - t))
    result.alpha_composite(back, (-l, -t))
    result.alpha_composite(gun, (x - l, y - t))
    result.alpha_composite(front, (-l, -t))
    return result.crop(result.getbbox())


def original(name, pose):
    """Key out the neutral studio ground on the comparison copy only."""
    path = ROOT.parent / "plain" / (SOURCES[name][1] + SUFFIX[pose] + ".png")
    source = Image.open(path).convert("RGB")
    # The two hammer action paintings were framed farther away.
    size = 159 if name == "hammer" and pose != "side" else 116
    source = source.resize((size * 3, size * 3), Image.Resampling.BOX)
    red, green, blue = source.split()
    low = ImageChops.darker(ImageChops.darker(red, green), blue)
    key = low.point(lambda v: 255 if v > 220 else 0)
    toes = int(key.height * .89)
    key.paste(low.crop((0, toes, key.width, key.height)).point(
        lambda v: 255 if v > 145 else 0), (0, toes))
    ImageDraw.floodfill(key, (0, 0), 128)
    # Clear white ground enclosed by the handle, arms and ring.
    gaps = low.point(lambda v: 255 if v > 237 else 0)
    gaps = gaps.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
    source.putalpha(ImageChops.subtract(key.point(lambda v: 0 if v == 128 else 255), gaps))
    sample = source.resize((size, size), Image.Resampling.NEAREST)
    source = Image.blend(source.resize((size, size), Image.Resampling.LANCZOS), sample, .35)
    source.putalpha(source.getchannel("A").point(lambda v: 255 if v >= 110 else 0))
    return source.crop(source.getbbox())


def trial():
    pairs = []
    for name in ("rocket", "laser", "swarm", "ray"):
        for aim in ("side", "up"):
            pairs.append(((name, aim), (name, aim + "-fire")))
    pairs.extend((("blade", p), ("hammer", p)) for p in ("side", "wind", "release"))
    width = 996
    page = Image.new("RGB", (2 * width, 5600), "#0d1c34")
    draw = ImageDraw.Draw(page)
    gold, ice, pale = "#ffc879", "#89e1dc", "#e2ecff"

    def label(x, y, text, size=15, color=pale, anchor="lm"):
        draw.text((x, y), text, fill=color, font=ImageFont.load_default(size), anchor=anchor)

    label(24, 34, "RUSTY    /    PLAIN", 25, gold)
    label(292, 34, "Grip trials     /     14 poses     /     6 weapons", 19)
    label(2 * width - 24, 34, "Body   +   weapon   +   front", 17, ice, "rm")
    top = 68
    for row, pair in enumerate(pairs):
        panels = [(name, pose, assemble(name, pose), original(name, pose)) for name, pose in pair]
        height = max(395, 3 * max(im.height for panel in panels for im in panel[2:]) + 85)
        for col, (name, pose, kit, ref) in enumerate(panels):
            x = col * width
            draw.rectangle((x + 2, top, x + width - 3, top + height - 5), "#172e50")
            draw.rectangle((x + 2, top, x + width - 3, top + 37), "#213c61")
            label(x + 21, top + 18, f"{row * 2 + col + 1:02}    {name.upper()}", 17, gold)
            label(x + 185, top + 18, pose.replace("-", "  /  ").upper(), 16)
            label(x + width - 23, top + 18, SOURCES[name][0].upper(), 14, ice, "rm")
            for im, cx, desc, color, dy in ((kit, 213, "KIT", ice, -1),
                                             (ref, 783, "ORIGINAL", pale, 1)):
                for zoom, center, base in ((3, cx, height - 23),
                                           (1, 498, (height + 40) // 2 + (dy + 1) * 84 - 9)):
                    tile = im.resize((im.width * zoom, im.height * zoom), Image.Resampling.NEAREST)
                    label(x + center, top + base - tile.height - 14, f"{desc}   {zoom}x", 13, color, "mm")
                    page.paste(tile, (x + center - tile.width // 2, top + base - tile.height), tile)
        top += height
    page.crop((0, 0, page.width, top)).save(ROOT / "trial.png")


if __name__ == "__main__":
    trial()

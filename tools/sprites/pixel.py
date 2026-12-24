"""Turns a large generated picture into a true-pixel sprite. Only numpy and PIL."""
import numpy as np
from PIL import Image

MAX_COLOURS = 48
_A = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
_B = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
_A1, _B1 = np.linalg.inv(_A), np.linalg.inv(_B)


def lab(rgb):
    """sRGB 0..255 to OKLab, where equal distances look equally far."""
    c = np.asarray(rgb, float) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    return np.cbrt(c @ _A.T) @ _B.T


def unlab(l):
    c = np.clip((np.asarray(l) @ _B1.T) ** 3 @ _A1.T, 0, 1)
    c = np.where(c > .0031308, 1.055 * c ** (1 / 2.4) - .055, 12.92 * c)
    return np.clip(np.round(c * 255), 0, 255).astype(np.uint8)


def shift(m, dy, dx):
    o = np.zeros_like(m)
    h, w = m.shape[:2]
    o[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = m[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return o


def grow(m, n=1):
    for _ in range(n):
        m = m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
    return m


def flood(seed, allow):
    """Everything in `allow` that touches `seed`. Sweeps in four directions until nothing changes."""
    s = seed & allow
    while True:
        before = s.sum()
        for a, b in ((s, allow), (s[::-1], allow[::-1]), (s.T, allow.T), (s.T[::-1], allow.T[::-1])):
            row = np.zeros(a.shape[1], bool)
            for i in range(a.shape[0]):
                row = (row | a[i]) & b[i]
                a[i] |= row
        if s.sum() == before:
            return s


def islands(m):
    """The separate parts of a mask, largest first, as (size, mask)."""
    left, out = m.copy(), []
    while left.any():
        y, x = np.unravel_index(np.argmax(left), left.shape)
        seed = np.zeros_like(m)
        seed[y, x] = True
        part = flood(seed, left)
        left &= ~part
        out.append((int(part.sum()), part))
    return sorted(out, key=lambda p: -p[0])


def box(m):
    ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
    return ys[0], ys[-1] + 1, xs[0], xs[-1] + 1


def paper(rgb, shadow=True, holes=True):
    """True where the plain background shows: around the figure, in enclosed holes, and under the soft ground shadow."""
    a = rgb.astype(int)
    h, w = a.shape[:2]
    edge = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    base = np.median(edge, 0)
    grey = a.max(2) - a.min(2)
    # The background drifts a little between corners, so it is a neutral tone near the edge colour, not one colour.
    near = (np.abs(a - base).max(2) < 16) & (grey < 12)
    rim = np.zeros((h, w), bool)
    rim[0] = rim[-1] = rim[:, 0] = rim[:, -1] = True
    out = flood(rim, near)
    if shadow:
        # A shadow is a flat neutral grey that touches the background low in the picture. The figure's own dark outline stops it.
        y0, y1, _, _ = box(~out)
        low = np.zeros((h, w), bool)
        low[int(y0 + (y1 - y0) * .86):] = True
        soft = (grey < 14) & (a.mean(2) > 92) & (a.mean(2) < base.mean() + 8)
        out = flood(out, out | (soft & low) | near)
    if holes:
        # A hole shows the same even tone inside a dark outline. White cloth is shaded, warmer, and has light around it.
        inner = near & ~out
        calm = ~grow(~inner, 2)
        ink = a.mean(2) < 95
        spots = np.zeros((h, w), bool)
        for size, part in islands(calm):
            if size < 40:
                break
            rim = grow(part, 7) & ~grow(part, 6)
            if a[part].std(0).max() < 4.5 and (ink | out)[rim].mean() > .7:
                spots |= part
        if spots.any():
            out |= flood(spots, (near | (soft & low) if shadow else near) & ~out)
    # A master that was enlarged softly has a pale seam between background and outline. It is no part of the figure.
    pale = (a.mean(2) > 118) & (grey < 40)
    for _ in range(4):
        out |= grow(out) & pale
    return out


def cuts(profile, pitch, start, stop):
    """Grid lines between `start` and `stop`: about `pitch` apart, moved onto the real edges of the irregular squares."""
    n = max(1, int(round((stop - start) / pitch)))
    step = (stop - start) / n
    p = np.convolve(profile, [.5, 1, .5], 'same')
    p = p / (np.percentile(p, 90) + 1e-6)
    reach = max(1, int(step * .28))
    offs = np.arange(-reach, reach + 1)
    cost = np.zeros(len(offs))
    back = []
    for i in range(1, n):
        at = np.clip(np.round(start + i * step).astype(int) + offs, 0, len(p) - 1)
        stretch = np.abs(offs[None, :] - offs[:, None]) / step   # change of width between neighbours
        total = cost[:, None] + stretch * 1.6
        k = total.argmin(0)
        back.append(k)
        cost = total.min(0) - np.clip(p[at], 0, 1.5) * .5 + (offs / step) ** 2 * .6
    lines, k = [stop], int(cost.argmin())
    for i in range(n - 1, 0, -1):
        lines.append(int(round(start + i * step)) + int(offs[k]))
        k = int(back[i - 1][k])
    lines.append(start)
    return [int(round(v)) for v in lines[::-1]]


def palette(points, weights, count):
    """k-means in OKLab, started far apart, so a small bright lens keeps a colour of its own."""
    first = [int(np.argmax(weights))]
    d = ((points - points[first[0]]) ** 2).sum(1)
    for _ in range(count - 1):
        i = int(np.argmax(d * weights ** .35))
        first.append(i)
        d = np.minimum(d, ((points - points[i]) ** 2).sum(1))
    centres = points[first].copy()
    for _ in range(14):
        near = ((points[:, None] - centres[None]) ** 2).sum(2).argmin(1)
        for k in range(len(centres)):
            m = near == k
            if m.any():
                centres[k] = np.average(points[m], axis=0, weights=weights[m])
    return centres


def plain(image):
    """A picture that already has one colour per pixel: only its background goes."""
    a = np.array(image).astype(int)
    paper = (a.min(2) > 226) & (a.max(2) - a.min(2) < 14)
    rim = np.zeros(paper.shape, bool)
    rim[0] = rim[-1] = rim[:, 0] = rim[:, -1] = True
    gone = flood(rim, paper)
    # A seam that is almost background is background.
    gone |= grow(gone) & (a.min(2) > 205)
    y0, y1, x0, x1 = box(~gone)
    return Image.fromarray(np.dstack([a, np.where(gone, 0, 255)]).astype(np.uint8)[y0:y1, x0:x1])


def turned(sprite, degrees):
    """A sprite turned to the right on the same pixel grid: enlarged, turned, and every square takes the colour most of it shows."""
    if degrees % 360 == 0:
        return sprite
    k = 6
    a = np.array(sprite)
    h, w = a.shape[:2]
    colours, code = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    code = code.reshape(h, w)
    # One more colour than there are: nothing.
    empty = len(colours)
    code = np.where(a[..., 3] > 0, code, empty)
    side = int(np.ceil(np.hypot(w, h))) + 3
    t = np.radians(degrees)
    yy, xx = np.mgrid[0:side * k, 0:side * k]
    dx, dy = (xx + .5) / k - side / 2, (yy + .5) / k - side / 2
    sx, sy = np.floor(dx * np.cos(t) + dy * np.sin(t) + w / 2).astype(int), np.floor(-dx * np.sin(t) + dy * np.cos(t) + h / 2).astype(int)
    inside = (sx >= 0) & (sx < w) & (sy >= 0) & (sy < h)
    big = np.full((side * k, side * k), empty)
    big[inside] = code[sy[inside], sx[inside]]
    out = np.zeros((side, side, 4), np.uint8)
    for j in range(side):
        for i in range(side):
            v, n = np.unique(big[j * k:j * k + k, i * k:i * k + k], return_counts=True)
            if n[v == empty].sum() * 2 > k * k:
                continue
            solid = v != empty
            out[j, i] = colours[v[solid][n[solid].argmax()]]
    y0, y1, x0, x1 = box(out[..., 3] > 0)
    return Image.fromarray(out[y0:y1, x0:x1])


def straight(image, degrees):
    """The master turned to the left, on its own background."""
    ground = tuple(int(v) for v in np.median(np.array(image)[:6].reshape(-1, 3), 0))
    return image.rotate(degrees, Image.Resampling.BICUBIC, expand=True, fillcolor=ground)


def soot(sprite, count=16):
    """Where a wrecked boss is scorched: small squares that lie inside its body, spread out, the same every time."""
    inner = ~grow(~(np.array(sprite)[..., 3] > 0), 3)
    ys, xs = np.where(inner)
    if len(ys) < 40:
        return []
    rng, spots = np.random.default_rng(7), []
    for _ in range(400):
        i = rng.integers(len(ys))
        w, h = int(rng.integers(2, 7)), int(rng.integers(1, 4))
        y, x = int(ys[i]), int(xs[i])
        if y + h < inner.shape[0] and x + w < inner.shape[1] and inner[y:y + h, x:x + w].all() and all(abs(x - a) + abs(y - b) > 14 for a, b, _, _ in spots):
            spots.append([x, y, w, h])
        if len(spots) == count:
            break
    return spots


def cut(path, pitch, colours=MAX_COLOURS, shadow=True, holes=True, crop=None, detail=1.0, outline=True):
    """Returns (RGBA sprite, left, top, pitch): the sprite and where its first pixel lies in the master."""
    image = path if isinstance(path, Image.Image) else Image.open(path).convert('RGB')
    rgb = np.array(image)
    if crop:
        x0, y0, x1, y1 = crop
        rgb = rgb[y0:y1, x0:x1]
    empty = paper(rgb, shadow, holes)
    solid = ~empty
    # Specks that belong to nothing.
    for size, part in islands(solid):
        if size < pitch * pitch * 1.5:
            solid &= ~part
    empty = ~solid
    L = lab(rgb)
    dark = (L[..., 0] < .36)
    # The drawn outline, up to about one and a half squares deep. A new one, exactly one pixel wide, takes its place.
    depth = max(3, int(min(pitch * .75, 13)))
    ring = flood(grow(empty, 3) & solid, grow(empty, depth) & solid & (dark | grow(empty, 3)))
    inner = solid & ~ring
    y0, y1, x0, x1 = box(solid)
    pad = int(pitch)
    d = np.abs(np.diff(L, axis=1, prepend=L[:, :1])).sum(2) * solid
    e = np.abs(np.diff(L, axis=0, prepend=L[:1])).sum(2) * solid
    xs = cuts(np.minimum(d, .3).sum(0), pitch, x0, x1)
    ys = cuts(np.minimum(e, .3).sum(1), pitch, y0, y1)
    H, W = len(ys) - 1, len(xs) - 1
    quiet = inner & ~grow(empty, 2)
    # Master colours first fall into a rich palette, so a square chooses among clean tones.
    flat = L[quiet]
    grid = np.round(flat * [60, 90, 90]).astype(int)
    keys, back, n = np.unique(grid, axis=0, return_inverse=True, return_counts=True)
    back = back.reshape(-1)
    mean = np.stack([np.bincount(back, flat[:, i]) / n for i in range(3)], 1)
    top = np.argsort(-n)[:6000]
    rich = palette(mean[top], n[top].astype(float), 96)
    full = np.array([((rich - c) ** 2).sum(1).argmin() for c in mean])
    index = np.full(solid.shape, -1)
    index[quiet] = full[back]
    dist = np.sqrt(((rich[:, None] - rich[None]) ** 2).sum(2))
    size = np.bincount(full[back], minlength=len(rich)) / len(back)
    # Rare, strong tones (a lit lens, a rivet's gleam) count for more, or a coarse grid would lose them.
    rare = 1 + detail * np.clip(np.abs(rich[:, 0] - np.average(rich[:, 0], weights=size + 1e-9)) * 1.1 + np.hypot(rich[:, 1], rich[:, 2]) * 1.2, 0, 1)
    # Dark in a broad patch is a lens or a muzzle and must stay. Dark in a thin line is only drawing.
    shade = solid & (L[..., 0] < .34)
    thick = max(4, int(pitch * .75))
    broad = grow(~grow(~shade, thick), thick + 1) & shade
    black = rich[:, 0] < .34
    rare = np.where(black, 1, rare)
    core = np.zeros((H, W), bool)
    body = np.zeros((H, W), bool)
    out = np.zeros((H, W, 3))
    for j in range(H):
        for i in range(W):
            sy, sx = slice(ys[j], ys[j + 1]), slice(xs[i], xs[i + 1])
            area = (ys[j + 1] - ys[j]) * (xs[i + 1] - xs[i])
            cover, deep = solid[sy, sx].sum() / area, inner[sy, sx].sum() / area
            body[j, i] = cover >= .5
            if deep < .4:
                continue
            tone = index[sy, sx]
            tone = tone[tone >= 0]
            if not len(tone):
                continue
            core[j, i] = True
            votes = np.bincount(tone, minlength=len(rich)) * rare
            votes[black] *= .55 + 1.25 * broad[sy, sx].sum() / max(1, shade[sy, sx].sum())
            # The tone closest to all others in the square: between an average, which blurs, and a vote, which drops shape.
            k = np.where(votes > 0)[0]
            out[j, i] = rich[k[(np.sqrt(dist[np.ix_(k, k)]) @ votes[k]).argmin()]]
    if outline:
        core = np.pad(core, 1); body = np.pad(body, 1); out = np.pad(out, ((1, 1), (1, 1), (0, 0)))
        full_mask = grow(core) | (body & grow(grow(core)))
    else:
        full_mask = core
    inkpool = L[ring & dark]
    ink = np.median(inkpool, 0) if len(inkpool) else np.array([.18, .01, -.02])
    ink[0] = min(ink[0], .2)
    line = full_mask & ~core
    out[line] = ink
    # The last word: few colours over the whole sprite.
    pts, back, n = np.unique(np.round(out[full_mask], 4), axis=0, return_inverse=True, return_counts=True)
    back = back.reshape(-1)
    if len(pts) > colours:
        c = palette(pts, n.astype(float), colours)
        pts = c[((pts[:, None] - c[None]) ** 2).sum(2).argmin(1)]
    rgba = np.zeros((*full_mask.shape, 4), np.uint8)
    rgba[full_mask, :3] = unlab(pts[back])
    rgba[full_mask, 3] = 255
    b0, b1, b2, b3 = box(full_mask)
    off = 1 if outline else 0
    return Image.fromarray(rgba[b0:b1, b2:b3]), (x0 + (b2 - off) * (x1 - x0) / W, y0 + (b0 - off) * (y1 - y0) / H, (x1 - x0) / W, (y1 - y0) / H)

# Adding Rusty’s parts

Use transparent PNGs in `docs/design/pixel/hero/parts/`. Face left. Aim for 1,000 pixels from crown to soles, weapons at the same scale. Smaller sets work too. Give a double-size file `"scale": 2` in its marks. The build keeps edges sharp and cuts Rusty to 70 pixels in battle and 124 in menus.

**Weapon** — Add one row to `WEAPON_PARTS` in `tools/sprites/table.py` with the game’s family and build number.

```py
'drill': dict(grip='shoulder', file='drill', slot=('rook', 3)),
```

For `shoulder` or `hands`, draw `weapons/drill-side.png` and `drill-up.png`. Add `-fire` where the weapon changes. For `throw` or `swing`, draw `side`, `wind` and `release`. An empty hand can use a transparent release with the muzzle at the fingertips.

**Outfit** — Add `'pilot': 'rook',` to `OUTFITS` for Pilot with Rook’s weapons. Draw `bodies/pilot-shoulder-side.png` for each needed grip and pose, including firing poses. Save just the fingers or glove in front on an identical canvas ending in `-front.png`. Higher tiers use `legendary-pilot` and `mythic-pilot`. Early tiers share `plain`.

**Marks** — In `parts.json`, count pixels from each file’s top left. The grips meet. Mark the feet between the boots at ground level. An optional `lens` goes between the eyes.

```json
{
  "bodies": {"pilot-shoulder-side": {"grip": [300, 440], "feet": [500, 1050], "crown": 50, "soles": 1050}},
  "weapons": {"drill-side": {"grip": [580, 180], "muzzle": [20, 80]}}
}
```

**Icons** — Put `weapon-drill.png` or `pilot-glove.png` in `items/icons/`, with optional `plain/` and `grand/` variants. For a separate item, add `ICONS.append('pilot-badge')` after `ICONS` in the table.

A painting, even one saved on a sheet, wins for the whole look. Missing poses use the nearest available picture.

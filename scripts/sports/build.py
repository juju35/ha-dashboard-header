#!/usr/bin/env python3
"""Draws sports/<scene>.svg, the people of the sports scenes, from people.json.

    python3 scripts/sports/build.py            # writes sports/
    python3 scripts/sports/build.py --check    # fails when a file is not what people.json draws

One <svg id> per person. The clothes listed in `vary` take the colors of the teams: they are drawn in two test colors to
find, in the drawing, every shade that comes from them, written `hex:a,b` (a * channel + b) in `data-<garment>`.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from draw import drawing  # noqa: E402

OUT = HERE.parent.parent / "sports"
HEX = re.compile(r"#[0-9a-f]{6}(?![0-9a-f])")
TESTS = ("#28323c", "#c8beb4")


def rgb(color):
    return [int(color[i:i + 2], 16) for i in (1, 3, 5)]


def to_hex(channels):
    return "#" + "".join(f"{max(0, min(255, round(v))):02x}" for v in channels)


def render(spec):
    svg = re.sub(r"#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])(?![0-9a-fA-F])", r"#\1\1\2\2\3\3", drawing(spec))
    return re.sub(r"#[0-9a-fA-F]{6}(?![0-9a-fA-F])", lambda m: m[0].lower(), svg)


def tone(first, second):
    """a and b of a shade, from what it is in the two test colors."""
    low, high = map(rgb, TESTS)
    a = round(sum((q - p) / (v - u) for p, q, u, v in zip(rgb(first), rgb(second), low, high)) / 3, 2)
    b = [round((p + q) / 2 - a * (u + v) / 2) for p, q, u, v in zip(rgb(first), rgb(second), low, high)]
    return a, [sorted(b)[1]] * 3 if max(b) - min(b) <= 1 else b


def nudged(color, step):
    """The same color to the eye: two garments may share a shade, which could then follow only one of them."""
    return to_hex(c + (step // 3**k) % 3 - 1 for k, c in enumerate(rgb(color))) if step else color


def dressed(spec, vary):
    """The drawing and its `data-` attributes."""
    clothes = spec.get("o") or spec
    groups = {}  # the garments of one color change together
    for garment in vary:
        groups.setdefault(clothes[garment], []).append(garment)

    def wear(garments, color):
        clothes.update(dict.fromkeys(garments, color))

    for step in range(27):
        worn = {}
        for i, (color, garments) in enumerate(groups.items()):
            worn[garments[0]] = (garments, nudged(color, step and step + i))
            wear(*worn[garments[0]])
        svg = render(spec)
        shades = HEX.findall(svg)
        owner = [None] * len(shades)
        tones = {}
        for name, (garments, color) in worn.items():
            seen = []
            for test in TESTS:
                wear(garments, test)
                seen.append(HEX.findall(render(spec)))
            wear(garments, color)
            for n, (shade, first, second) in enumerate(zip(shades, *seen, strict=True)):
                if first != second:
                    owner[n] = name
                    tones.setdefault(name, {})[shade] = tone(first, second)
        if all(len({o for s, o in zip(shades, owner) if s == shade}) == 1 for shade in set(shades)):
            break
        for color, garments in groups.items():
            wear(garments, color)
    else:
        raise SystemExit(f"no way to tell the clothes apart: {vary}")
    data = ""
    for name, found in tones.items():
        items = []
        for shade, (a, b) in found.items():
            shift = "" if not any(b) else f",{b[0]}" if len(set(b)) == 1 else "," + ",".join(map(str, b))
            items.append(f"{shade[1:]}:{a:g}{shift}")
        data += f' data-{name}="{worn[name][1]} {" ".join(items)}"'
    return svg.replace('font-family="inherit"', 'font-family="Arial, Helvetica, sans-serif"'), data


def sheet(people):
    parts, x, y, row, width, count = [], 0, 0, 0, 0, 0
    for person in people:
        svg, data = dressed(json.loads(json.dumps(person["spec"])), person["vary"])
        left, top, w, h = person["box"]
        if x and x + w > 900:
            x, y, row = 0, y + row + 8, 0
        ids = {}
        for name in re.findall(r' id="([\w-]+)"', svg):
            ids[name] = f"g{count:x}"
            count += 1
        svg = re.sub(r' id="([\w-]+)"', lambda m, ids=ids: f' id="{ids[m[1]]}"', svg)
        svg = re.sub(r"url\(#([\w-]+)\)", lambda m, ids=ids: f"url(#{ids[m[1]]})", svg)
        parts.append(
            f'<svg xmlns="http://www.w3.org/2000/svg" id="{person["id"]}" x="{x}" y="{y}" width="{w}" height="{h}" '
            f'viewBox="{left} {top} {w} {h}" fill="none"{data}>{svg}</svg>'
        )
        x, row, width = x + w + 8, max(row, h), max(width, x + w)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {y + row}">\n' + "\n".join(parts) + "\n</svg>\n"


def main():
    check = "--check" in sys.argv
    scenes = json.loads((HERE / "people.json").read_text())
    OUT.mkdir(exist_ok=True)
    wrong = {p.stem for p in OUT.glob("*.svg")} - set(scenes)
    for scene, people in scenes.items():
        target, text = OUT / f"{scene}.svg", sheet(people)
        if not check:
            target.write_text(text)
        elif not target.is_file() or target.read_text() != text:
            wrong.add(scene)
    for scene in sorted(wrong):
        print(f"sports/{scene}.svg is not what scripts/sports/people.json draws", file=sys.stderr)
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())

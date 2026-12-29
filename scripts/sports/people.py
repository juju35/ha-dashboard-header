"""A person seen from the front with real proportions, lit from the left: `figure()`.

The one of the themes' holidays (juju35/ha-seasons, scripts/people.py) in sports clothes: shorts, socks, a number, a judo
jacket, helmets, and hands put where a pose wants them."""
from __future__ import annotations

import math
import random


def F(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


SKINS = ["#f3d0ae", "#e0ae84", "#c4875a", "#9a6038", "#6e4226", "#f0c49a"]


def lin(id_, stops, x2=0, y2=1) -> str:
    st = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}">{st}</linearGradient>'


def blend(c1, c2, t):
    c1, c2 = (("#" + "".join(ch * 2 for ch in c[1:])) if len(c) == 4 else c for c in (c1, c2))
    a = [int(c1[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(c2[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(x + (y - x) * t):02x}" for x, y in zip(a, b, strict=True))


GOLD = [(0, "#8a6418"), (.25, "#f2d27a"), (.5, "#c9982e"), (.75, "#f6e2a0"), (1, "#9a7020")]


def nightc(c, dark, t=.28):
    """A color as seen at night: pulled toward the blue of the sky."""
    return blend(c, "#141a40", t) if dark else c


def _collect(gid, d):
    _DEFS.setdefault(gid, d)
    return gid


def skin_grad(c):
    """The shading of a skin tone, lit from the top-left (collected for the scene being drawn)."""
    return _collect(f"sk{c[1:]}", lin(f"sk{c[1:]}", [(0, blend(c, "#ffffff", .14)), (.6, c), (1, blend(c, "#000000", .18))], 1, 1))


ARMS = {  # hand position per pose, in units of h/100 from the shoulder side, (dx outward, y)
    "down": (1.5, -46), "up": (3, -114), "out": (16, -74), "wave": (8, -100), "front": (-7, -57),
    "chest": (-10, -68), "hip": (3, -54), "raise": (11, -92), "forward": (9, -62),
}
_DEFS: dict[str, str] = {}  # the shading gradients of the figures of the scene being rendered
IRIS = ["#5a3a22", "#3a2a1a", "#4a6a8a", "#5a7a4a", "#7a5a32"]


def _grad(c, kind="h"):
    """A shading gradient for a garment or limb of color `c`, lit from the left: collected once per
    scene render and written into the scene's <defs> by svg(), so every layer has it."""
    gid = f"g{kind}{c[1:]}"
    if gid not in _DEFS:
        lo, hi, dk = blend(c, "#ffffff", .2), c, blend(c, "#000000", .32)
        if kind == "h":
            _DEFS[gid] = (f'<linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{blend(c, "#000000", .12)}"/><stop offset=".22" stop-color="{lo}"/>'
                          f'<stop offset=".5" stop-color="{hi}"/><stop offset="1" stop-color="{dk}"/></linearGradient>')
        else:  # down a skirt or a coat: lighter at the waist, deeper at the hem
            _DEFS[gid] = f'<linearGradient id="{gid}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="{lo}"/><stop offset=".55" stop-color="{hi}"/><stop offset="1" stop-color="{dk}"/></linearGradient>'
    return gid


def _limb(pts, widths):
    """A tapered limb along its joints: the outline of the strip whose half-width varies along it, rounded at
    the elbow or the knee."""
    def beside(a, b, t, w, sg):
        n = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        return a[0] + (b[0] - a[0]) * t - sg * (b[1] - a[1]) / n * w, a[1] + (b[1] - a[1]) * t + sg * (b[0] - a[0]) / n * w

    def show(q):
        return f"{F(q[0])} {F(q[1])}"
    if len(pts) == 2:
        return f"M{show(beside(*pts, 0, widths[0], 1))}L{show(beside(*pts, 1, widths[1], 1))}L{show(beside(*pts, 1, widths[1], -1))}L{show(beside(*pts, 0, widths[0], -1))}Z"
    (a, b, c), (wa, wb, wc) = pts, widths
    side = []
    for sg in (1, -1):
        p0, p1 = beside(a, b, 0, wa, sg), beside(a, b, .62, wa + (wb - wa) * .62, sg)
        p2, p3 = beside(b, c, .38, wb + (wc - wb) * .38, sg), beside(b, c, 1, wc, sg)
        m0, m1 = beside(a, b, 1, wb, sg), beside(b, c, 0, wb, sg)
        side.append((p0, p1, ((m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2), p2, p3))
    (p0, p1, pm, p2, p3), (q0, q1, qm, q2, q3) = side
    return f"M{show(p0)}L{show(p1)}Q{show(pm)} {show(p2)}L{show(p3)}L{show(q3)}L{show(q2)}Q{show(qm)} {show(q1)}L{show(q0)}Z"


def _elbow(sx, sy, hx, hy, sg, u):
    """Where the elbow of an arm falls, from its shoulder and its hand: it hangs below the arm, or points
    outwards when the hand is down along the body, in front of it or at the face."""
    dx, dy = hx - sx, hy - sy
    ln = math.hypot(dx, dy) or 1
    spare = math.sqrt(max(0, (16.6 * u) ** 2 - (ln / 2) ** 2))  # both bones are 16.6 units long
    bend = min(7 * u, max(1.1 * u, spare * .55))
    px, py = -dy / ln, dx / ln
    outwards = sg * dx < max(0, .45 * dy)
    if (sg * px < 0) if outwards else (py < 0 or (py == 0 and sg * px < 0)):
        px, py = -px, -py
    return (sx + hx) / 2 + px * bend, (sy + hy) / 2 + py * bend


def _arm(sx, sy, ex, ey, wx, wy, u, k=1.0):
    """A sleeve from the ball of the shoulder to the wrist: (outline, its two edges below the armpit).
    Each edge is straight along the bones and rounded at the elbow."""
    a = (sx + (ex - sx) * .66, sy + (ey - sy) * .66)
    b = (ex + (wx - ex) * .34, ey + (wy - ey) * .34)
    n1, n2 = math.hypot(ex - sx, ey - sy) or 1, math.hypot(wx - ex, wy - ey) or 1
    ux, uy, vx, vy = (ex - sx) / n1, (ey - sy) / n1, (wx - ex) / n2, (wy - ey) / n2
    mx, my = -(uy + vy), ux + vx  # the bisector of the elbow
    m = math.hypot(mx, my) or 1
    mx, my = mx / m, my / m
    miter = min(1.7, 1 / max(.3, mx * -uy + my * ux))
    r = 2.75 * k * u
    start = min(.6, 5.4 * u / n1)  # the edges show from the armpit down
    pt = lambda q, n, w: f"{F(q[0] + n[0] * w)} {F(q[1] + n[1] * w)}"  # noqa: E731
    sides, edges = [], ""
    for sg in (1, -1):
        n, o = (-uy * sg, ux * sg), (-vy * sg, vx * sg)
        elbow = pt((ex, ey), (mx * sg, my * sg), 1.95 * k * u * miter)
        s0 = (sx + (ex - sx) * start, sy + (ey - sy) * start)
        sides.append((pt((sx, sy), n, r), pt(a, n, 2.2 * k * u), elbow, pt(b, o, 1.95 * k * u), pt((wx, wy), o, 1.45 * k * u)))
        edges += f"M{pt(s0, n, r - (r - 2.2 * k * u) * start / .66)}L{sides[-1][1]}Q{elbow} {sides[-1][3]}L{sides[-1][4]}"
    (p0, p1, p2, p3, p4), (q0, q1, q2, q3, q4) = sides
    return f"M{p0}L{p1}Q{p2} {p3}L{p4}L{q4}L{q3}Q{q2} {q1}L{q0}A{F(r)} {F(r)} 0 0 0 {p0}Z", edges


def _hand_shape(hx, hy, ang, u, skin_g, edge, inner, open_=False):
    """A hand from the wrist, pointing along `ang` (degrees): palm, fingers side by side or spread, the thumb
    on the side of the body (`inner`: -1 to the left, 1 to the right), or up when the hand points sideways."""
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    flip = -1 if (c < 0 if abs(c) > .8 else s * inner < 0) else 1
    line = f'stroke="{edge}" stroke-width="{F(.28 * u)}" stroke-linejoin="round" stroke-linecap="round"'
    d = lambda *pts: " ".join(f"{F(a * u)} {F(b * u)}" for a, b in pts)  # noqa: E731
    thumb = f'<path d="M{d((.2, -.9))}C{d((.9, -2.1), (2, -2.4), (2.5, -1.9))}C{d((2.6, -1.3), (1.7, -1), (1.3, -.5))}z" fill="url(#{skin_g})" {line}/>'
    if open_:
        tips = "".join(f"M{d((1.4, y))}L{d((4.3 - abs(y - .1) * .5, y * 1.75))}" for y in (-1, -.32, .36, 1.02))
        body = (f'<path d="{tips}" stroke="{edge}" stroke-width="{F(1.05 * u)}" stroke-linecap="round"/>'
                f'<path d="M{d((-.9, -.95))}C{d((0, -1.2), (.8, -1.4), (1.9, -1.35))}Q{d((2.5, 0), (1.9, 1.4))}C{d((.8, 1.4), (0, 1.2), (-.9, .95))}z" fill="url(#{skin_g})" {line}/>'
                f'<path d="{tips}" stroke="url(#{skin_g})" stroke-width="{F(.62 * u)}" stroke-linecap="round"/>')
    else:
        body = (f'<path d="M{d((-.9, -.95))}C{d((0, -1.2), (.8, -1.4), (1.7, -1.35))}C{d((3.2, -1.25), (4.4, -.9), (4.5, -.2))}C{d((4.5, .6), (3.6, 1.2), (2.4, 1.3))}C{d((1.2, 1.4), (.2, 1.2), (-.9, .95))}z" fill="url(#{skin_g})" {line}/>'
                f'<path d="M{d((2.3, -.62))}L{d((4.1, -.6))}M{d((2.2, .02))}L{d((4.3, .02))}M{d((2.2, .66))}L{d((3.7, .62))}" {line} opacity=".7"/>')
    return f'<g transform="translate({F(hx)} {F(hy)}) rotate({F(ang)}) scale(1 {flip})" fill="none">{body}{thumb}</g>'


def figure(x, foot, h, top, bottom, skin, hair, *, kind="adult", dress=None, coat=None, pose=("down", "down"),
           hold=None, hold_back=None, hat=None, hair_style="short", beard=None, apron=None, shoes="#2a2220",
           dark=False, scarf=None, smile=True, cast=True, eyes="front", collar=None, belt=None, sleeves=None, seed=0,
           hat_color=None, legs=None, shorts=None, socks=None, trim='#ffffff', number='', hands_at=None, head_only=False, accent=None, gloves=None, cap_sleeve=False):
    """A person seen from the front, lit from the left, drawn with real proportions: a head of 1/7.4
    of the height for an adult (1/5 for a child), shoulders, waist and hips that differ between men
    and women, tapered limbs bent at the elbow and knee, hands with a thumb and fingers, a face with
    lids, irises, a nose, lips and brows, hair with volume and strands, clothes shaded by gradients
    with seams, folds, buttons and cuffs. `dress` is a skirt hem (a y in units, e.g. -18), `coat` a
    coat hem; `pose` the (right, left) arms, from ARMS or (dx, y); `hold(hr, hl, u)` draws what the
    hands hold, in front, `hold_back` behind the body. Hats: cap, beret, bonnet, tyrolean, crown,
    candles, cone, chef, wreath, straw, party, flatcap."""
    u = h / 100
    child = kind == "child"
    female = dress is not None or hair_style in ("long", "bun", "braids", "ponytail")
    r = random.Random(seed or int(x * 13 + foot * 7 + h))
    top, bottom = nightc(top, dark), nightc(bottom, dark)
    sl_c = nightc(sleeves, dark) if sleeves and sleeves != "bare" else top
    skin_c = nightc(skin, dark, .18)
    hair = nightc(hair, dark, .15)
    edge = blend(skin_c, "#000000", .38)
    sk = SKINS.index(skin) if skin in SKINS else 0
    skin_g = skin_grad(skin_c)
    G = _grad

    if child:
        hy_, hrx, hry = -85, 7.6, 9.2
        sh_y, sw, ww, hw, wy, hip_y, knee = -71, 9.8, 7.4, 8, -54, -44, -21
    else:
        hy_, hrx, hry = -92.5, 5.3, 6.7
        sh_y, sw, ww, hw = -80, (10.2 if female else 11.6), (6.8 if female else 8.4), (9.4 if female else 8.8)
        wy, hip_y, knee = -59, -48, -24
    X = lambda v: x + v * u  # noqa: E731
    Y = lambda v: foot + v * u  # noqa: E731
    o = []
    hands = {"right": _hand_pos("right", pose[0], child), "left": _hand_pos("left", pose[1], child)}
    if hands_at:
        hands = {"right": hands_at[0], "left": hands_at[1]}
    if hold_back:
        o.append(hold_back((X(hands["right"][0]), Y(hands["right"][1])), (X(hands["left"][0]), Y(hands["left"][1])), u))
    # long hair falls behind the shoulders
    if hair_style in ("long", "wavy"):
        o.append(f'<path d="M{F(X(-hrx * 1.12))} {F(Y(hy_ - 1))}C{F(X(-hrx * 1.5))} {F(Y(hy_ + 10))} {F(X(-hrx * 1.3))} {F(Y(hy_ + 18))} {F(X(-hrx * .9))} {F(Y(hy_ + 21))}'
                 f'H{F(X(hrx * .9))}C{F(X(hrx * 1.3))} {F(Y(hy_ + 18))} {F(X(hrx * 1.5))} {F(Y(hy_ + 10))} {F(X(hrx * 1.12))} {F(Y(hy_ - 1))}z" fill="{blend(hair, "#000000", .15)}"/>')
    # legs: the hips run into the thighs down to the crotch, then knee, calf and ankle; trousers with a crease, or bare legs
    bare_legs = dress is not None and dress > -26
    crotch = hip_y + 6
    kn, cf, an = (2.2, 2.45, 1.35) if bare_legs else (2.65, 2.5, 2.15)  # half widths at the knee, the calf, the ankle
    leg_x, ank_x = hw * .5, hw * .46
    if legs is not None:
        o.append(legs)
    for side in (() if legs is not None else (-1, 1)):
        pt = lambda a, b, s=side: f"{F(X(s * a))} {F(Y(b))}"  # noqa: E731
        c = skin_c if bare_legs else bottom
        calf = knee * .72
        leg = (f"M{pt(0, hip_y - 1)}L{pt(hw - .3, hip_y - 1)}C{pt(hw + .1, hip_y + 7)} {pt(leg_x + kn + .7, knee - 7)} {pt(leg_x + kn, knee)}"
               f"C{pt(leg_x + kn - .2, knee + 2)} {pt(leg_x + cf + .2, calf - 1)} {pt(leg_x + cf, calf)}C{pt(leg_x + cf - .3, calf * .6)} {pt(ank_x + an, -7)} {pt(ank_x + an, -2.6)}L{pt(ank_x - an, -2.6)}"
               f"C{pt(ank_x - an, -7)} {pt(leg_x - cf - .1, calf * .6)} {pt(leg_x - cf, calf)}C{pt(leg_x - cf, calf - 2)} {pt(leg_x - kn, knee + 2)} {pt(leg_x - kn, knee)}"
               f"C{pt(leg_x - kn - .3, knee - 7)} {pt(.9, crotch + 5)} {pt(0, crotch)}Z")
        o.append(f'<path d="{leg}" fill="url(#{skin_g if bare_legs else G(c)})" stroke="{blend(c, "#000000", .42)}" stroke-width="{F(.35 * u)}" stroke-linejoin="round"/>')
        if bare_legs:  # the kneecap
            o.append(f'<path d="M{pt(leg_x - 1.1, knee + .6)}Q{pt(leg_x, knee + 1.8)} {pt(leg_x + 1.1, knee + .6)}" stroke="{edge}" stroke-width="{F(.3 * u)}" fill="none" opacity=".6"/>')
        else:
            o.append(f'<path d="M{pt(leg_x + .5, hip_y + 8)}Q{pt(leg_x + .5, knee - 6)} {pt(leg_x + .2, knee)}T{pt(ank_x + .1, -4)}" stroke="{blend(c, "#000000", .25)}" stroke-width="{F(.3 * u)}" fill="none"/>'
                     f'<path d="M{pt(.4, crotch + .4)}Q{pt(2.4, crotch + 1)} {pt(4, crotch - 1.4)}M{pt(leg_x - 1.8, knee - .6)}Q{pt(leg_x - .2, knee + .8)} {pt(leg_x + 1.4, knee - .2)}M{pt(ank_x - 1.8, -5)}Q{pt(ank_x, -4)} {pt(ank_x + 1.8, -5)}" '
                     f'stroke="{blend(c, "#000000", .34)}" stroke-width="{F(.32 * u)}" fill="none" stroke-linecap="round"/>')
        # shoe, turned a little outwards: heel, vamp, toe cap and a lighter sole
        sc = nightc(shoes, dark, .1)
        o.append(f'<path d="M{pt(ank_x - 2.3, -3.5)}L{pt(ank_x + 1.9, -3.5)}C{pt(ank_x + 3.6, -3)} {pt(ank_x + 5, -2.2)} {pt(ank_x + 5, -.7)}L{pt(ank_x + 5, 0)}L{pt(ank_x - 2.5, 0)}Q{pt(ank_x - 2.8, -2)} {pt(ank_x - 2.3, -3.5)}z" fill="{sc}"/>'
                 f'<path d="M{pt(ank_x - 2.5, -.3)}L{pt(ank_x + 5, -.3)}" stroke="{blend(sc, "#ffffff", .35)}" stroke-width="{F(.6 * u)}"/>'
                 f'<path d="M{pt(ank_x + .4, -2.8)}Q{pt(ank_x + 2.4, -2.7)} {pt(ank_x + 3.7, -1.7)}" stroke="#fff" stroke-width="{F(.35 * u)}" fill="none" opacity=".35"/>')
    # skirt or coat skirt: flared, folds radiating from the waist, a hem that catches the light
    hem = dress if dress is not None else coat
    if hem is not None:
        c = top if coat is not None or dress is not None else top
        flare = 5 + (hem - hip_y) * -.18
        sk_path = (f"M{F(X(-ww - .4))} {F(Y(wy + 1))}H{F(X(ww + .4))}C{F(X(hw + 1))} {F(Y(hip_y))} {F(X(hw + flare * .7))} {F(Y((hip_y + hem) / 2))} {F(X(hw + flare))} {F(Y(hem))}"
                   f"Q{F(x)} {F(Y(hem + 2.4))} {F(X(-hw - flare))} {F(Y(hem))}C{F(X(-hw - flare * .7))} {F(Y((hip_y + hem) / 2))} {F(X(-hw - 1))} {F(Y(hip_y))} {F(X(-ww - .4))} {F(Y(wy + 1))}z")
        o.append(f'<path d="{sk_path}" fill="url(#{G(c)})" stroke="{blend(c, "#000000", .42)}" stroke-width="{F(.35 * u)}"/><path d="{sk_path}" fill="url(#{G(c, "v")})" opacity=".55"/>')
        o.append("".join(f'<path d="M{F(X(k * 2.2))} {F(Y(wy + 4))}Q{F(X(k * 3.4))} {F(Y((wy + hem) / 2))} {F(X(k * (hw + flare) / 3.2))} '
            f'{F(Y(hem + .8))}" stroke="{blend(c, "#000000", .28 if k > 0 else .18)}" stroke-width="{F(.4 * u)}" fill="none"/>' for k in (-3, -1.5, 0, 1.5, 3)))
        o.append(f'<path d="M{F(X(-hw - flare + .6))} {F(Y(hem - .4))}Q{F(x)} {F(Y(hem + 2))} {F(X(hw + flare - .6))} {F(Y(hem - .4))}" stroke="{blend(c, "#ffffff", .25)}" stroke-width="{F(.5 * u)}" fill="none"/>')
    if apron:
        ac = nightc(apron, dark)
        ah = (hem if hem is not None else hip_y + 18) - 2
        o.append(f'<path d="M{F(X(-6.4))} {F(Y(wy - 1))}h{F(12.8 * u)}l{F(2.6 * u)} {F((ah - wy + 1) * u)}q{F(-9 * u)} {F(1.6 * u)} {F(-18 * u)} 0z" fill="url(#{G(ac)})"/>'
                 f'<path d="M{F(X(-7))} {F(Y(wy - .6))}h{F(14 * u)}" stroke="{blend(ac, "#000000", .25)}" stroke-width="{F(1.6 * u)}"/>'
                 f'<path d="M{F(X(-3))} {F(Y(wy + 6))}h{F(6 * u)}v{F(5 * u)}h{F(-6 * u)}z" fill="none" stroke="{blend(ac, "#000000", .22)}" stroke-width="{F(.35 * u)}"/>')
    # torso: rounded shoulders, chest, waist and hips; gradient shading, armpit and waist folds
    # the arms are drawn twice: outlined under the torso, then filled over it, so no line cuts the shoulder
    limbs = {}
    for side in ("right", "left"):
        sg = 1 if side == "right" else -1
        sx, sy = X(sg * (sw - 2.6)), Y(sh_y + 3.7)
        hx, hy = X(hands[side][0]), Y(hands[side][1])
        ex, ey = _elbow(sx, sy, hx, hy, sg, u)
        wx, wy_ = hx - (hx - ex) * .17, hy - (hy - ey) * .17
        limbs[side] = (ex, ey, wx, wy_, hx, hy, *_arm(sx, sy, ex, ey, wx, wy_, u, .96 if child or female else 1.06))
    bare = sleeves == "bare"
    arm_c = skin_c if bare else sl_c
    # each arm takes the shade of the side of the body it hangs from, so the shoulder reads as one piece
    arm_fill = {"left": blend(arm_c, "#ffffff", .1), "right": blend(arm_c, "#000000", .17)}
    arm_line = f'stroke="{blend(arm_c, "#000000", .42)}" stroke-width="{F(.35 * u)}" stroke-linejoin="round"'
    for side, arm in limbs.items():
        o.append(f'<path d="{arm[6]}" fill="{arm_fill[side]}" {arm_line}/>')
    # the neck runs down into sloping shoulders
    half = lambda sg: ((X(sg * 2.5), Y(sh_y - 3.9)), (X(sg * 3.3), Y(sh_y - 1.8)), (X(sg * (sw - 4.6)), Y(sh_y - .8)), (X(sg * (sw - 1.6)), Y(sh_y + 1.2)),  # noqa: E731
                       (X(sg * (sw - .1)), Y(sh_y + 2.4)), (X(sg * (sw - .3)), Y(sh_y + 5)), (X(sg * (sw - 1.1)), Y(sh_y + 8.5)),
                       (X(sg * (sw - 1.6)), Y(sh_y + 13)), (X(sg * (ww + .5)), Y(wy - 5)), (X(sg * ww), Y(wy)), (X(sg * (ww + .2)), Y(wy + 4)), (X(sg * hw), Y(hip_y - 3)), (X(sg * hw), Y(hip_y)))
    lf, rt = ([f"{F(a)} {F(b)}" for a, b in half(sg)] for sg in (-1, 1))
    torso = (f"M{lf[0]}C{lf[1]} {lf[2]} {lf[3]}C{lf[4]} {lf[5]} {lf[6]}C{lf[7]} {lf[8]} {lf[9]}C{lf[10]} {lf[11]} {lf[12]}Q{F(x)} {F(Y(hip_y + 1.8))} {rt[12]}"
             f"C{rt[11]} {rt[10]} {rt[9]}C{rt[8]} {rt[7]} {rt[6]}C{rt[5]} {rt[4]} {rt[3]}C{rt[2]} {rt[1]} {rt[0]}z")
    o.append(f'<path d="{torso}" fill="url(#{G(top)})" stroke="{blend(top, "#000000", .42)}" stroke-width="{F(.35 * u)}"/>')
    tl, td = blend(top, "#ffffff", .3), blend(top, "#000000", .3)
    if number != '' or legs is not None:
        tr = nightc(trim, dark)
        o.append(f'<path d="M{F(X(-sw + 2.6))} {F(Y(sh_y + 10))}C{F(X(-sw + 2.6))} {F(Y(sh_y + 15))} {F(X(-ww + .8))} {F(Y(wy - 4))} {F(X(-hw + .9))} {F(Y(hip_y))}M{F(X(sw - 2.6))} {F(Y(sh_y + 10))}C{F(X(sw - 2.6))} {F(Y(sh_y + 15))} {F(X(ww - .8))} {F(Y(wy - 4))} {F(X(hw - .9))} {F(Y(hip_y))}" stroke="{tr}" stroke-width="{F(1.2 * u)}" fill="none"/>')
        if str(number).startswith('@gi'):
            bl=nightc(number[3:],dark); dk=blend(top,"#000000",.26)
            o.append(f'<path d="M-8.6 -50L-10.4 -37.4Q-4 -35.6 1.4 -36.8L2 -40L4.6 -36.6Q8 -36.4 10.4 -38L8.6 -50z" fill="{top}" stroke="{dk}" stroke-width=".5" stroke-linejoin="round"/><path d="M-3.6 -78.6L0 -70.6L3.6 -78.6z" fill="{nightc(skin,dark,.18)}"/><path d="M4.4 -79.6L-6 -50" stroke="{dk}" stroke-width="3.6"/><path d="M4.4 -79.6L-6 -50" stroke="{blend(top,"#ffffff",.35)}" stroke-width="2.7"/><path d="M-4.4 -79.6L4.6 -50" stroke="{dk}" stroke-width="3.6"/><path d="M-4.4 -79.6L4.6 -50" stroke="{blend(top,"#ffffff",.35)}" stroke-width="2.7"/><path d="M-8.8 -51.4Q0 -49.4 8.8 -51.4L9 -47.8Q0 -45.8 -9 -47.8z" fill="{bl}"/><path d="M-.6 -48.4L-4.6 -39.4M.6 -48.4L4 -38.6" stroke="{bl}" stroke-width="2.2"/><rect x="-2" y="-50.8" width="4" height="3.8" rx="1" fill="{blend(bl,"#ffffff",.18)}"/>')
        elif number:
            o.append(f'<text x="{F(x)}" y="{F(Y(-59))}" font-size="{F(13 * u)}" font-weight="800" text-anchor="middle" fill="{tr}" font-family="inherit"@FLIP@>{number}</text>')
    o.append(f'<path d="M{F(X(-sw + 3.4))} {F(Y(sh_y + 9))}q{F(1.6 * u)} {F(.8 * u)} {F(2 * u)} {F(3 * u)}M{F(X(sw - 3.4))} {F(Y(sh_y + 9))}q{F(-1.6 * u)} {F(.8 * u)} {F(-2 * u)} {F(3 * u)}'
             f'M{F(X(-ww + 1))} {F(Y(wy - 1))}q{F(2 * u)} {F(.8 * u)} {F(4 * u)} {F(.4 * u)}M{F(X(ww - 1))} {F(Y(wy - 1.6))}q{F(-2 * u)} {F(.8 * u)} {F(-3.4 * u)} {F(.2 * u)}" stroke="{td}" stroke-width="{F(.35 * u)}" fill="none"/>')
    o.append(f'<path d="M{F(X(-sw + 1.8))} {F(Y(sh_y + 9))}C{F(X(-sw + 2))} {F(Y(sh_y + 13))} {F(X(-ww - .4))} {F(Y(wy - 5))} {F(X(-ww + .4))} {F(Y(wy))}" stroke="{tl}" stroke-width="{F(.7 * u)}" fill="none" opacity=".6"/>')
    if coat is not None or collar in ("shirt", "coat"):
        o.append(f'<path d="M{F(x)} {F(Y(sh_y + 3))}V{F(Y(coat if coat is not None else hip_y))}" stroke="{td}" stroke-width="{F(.45 * u)}"/>'
                 + "".join(f'<circle cx="{F(X(1))}" cy="{F(Y(sh_y + 7 + k * 7))}" r="{F(.65 * u)}" fill="{td}"/><circle cx="{F(X(.8))}" cy="{F(Y(sh_y + 6.8 + k * 7))}" r="{F(.25 * u)}" fill="{tl}"/>' for k in range(4 if not child else 3)))
    if belt:
        bc = nightc(belt, dark)
        o.append(f'<path d="M{F(X(-ww - .2))} {F(Y(wy))}Q{F(x)} {F(Y(wy + 1.4))} {F(X(ww + .2))} {F(Y(wy))}" stroke="{bc}" stroke-width="{F(1.8 * u)}" fill="none"/>'
                 f'<rect x="{F(X(-1.2))}" y="{F(Y(wy - .6))}" width="{F(2.4 * u)}" height="{F(2 * u)}" fill="none" stroke="#c8a858" stroke-width="{F(.35 * u)}"/>')
    # neckline: shirt collar, coat lapels, or a crew neck showing the neck
    o.append(f'<path d="M{F(X(-2.6))} {F(Y(sh_y - 3.7))}q{F(2.6 * u)} {F(3.8 * u)} {F(5.2 * u)} 0z" fill="{blend(skin_c, "#000000", .12)}"/>')
    if collar:
        cc = nightc(collar, dark) if collar.startswith("#") else blend(top, "#ffffff", .5)
        o.append(f'<path d="M{F(X(-3.2))} {F(Y(sh_y - 3.6))}l{F(3.4 * u)} {F(4.4 * u)}l{F(-1.4 * u)} {F(1.6 * u)}l{F(-3 * u)} {F(-4.6 * u)}zM{F(X(3.2))} '
            f'{F(Y(sh_y - 3.6))}l{F(-3.4 * u)} {F(4.4 * u)}l{F(1.4 * u)} {F(1.6 * u)}l{F(3 * u)} {F(-4.6 * u)}z" fill="{cc}" stroke="{blend(cc, "#000000", .3)}" stroke-width="{F(.25 * u)}"/>')
    else:
        o.append(f'<path d="M{F(X(-2.6))} {F(Y(sh_y - 3.7))}q{F(2.6 * u)} {F(3.8 * u)} {F(5.2 * u)} 0" stroke="{td}" stroke-width="{F(.7 * u)}" fill="none"/>')
    # arms: tapered upper arm and forearm, bent at the elbow, cuff, hand with thumb and fingers
    hand_pts = {}
    for side in ("right", "left"):
        ex, ey, wx, wy_, hx, hy, shape, edges = limbs[side]
        sg = 1 if side == "right" else -1
        gx, gy = X(sg * (sw - 2.6)) - .7 * u, Y(sh_y + 3.7) - .5 * u
        shine = f"M{F(gx + (ex - gx) * .3)} {F(gy + (ey - gy) * .3)}L{F(gx + (ex - gx) * .75)} {F(gy + (ey - gy) * .75)}"
        shine += f"Q{F(ex - .6 * u)} {F(ey - .4 * u)} {F(ex + (wx - ex) * .3 - .5 * u)} {F(ey + (wy_ - ey) * .3 - .3 * u)}L{F(ex + (wx - ex) * .8 - .3 * u)} {F(ey + (wy_ - ey) * .8 - .2 * u)}"
        o.append(f'<path d="{shape}" fill="{arm_fill[side]}"/><path d="{shine}" stroke="#ffffff" stroke-width="{F(1.1 * u)}" stroke-linecap="round" fill="none" opacity=".16"/><path d="{edges}" fill="none" {arm_line} stroke-linecap="round"/>')
        # the seam of the sleeve over the shoulder, creases inside the elbow
        cx0, cy0 = X(sg * (sw - 2.6)), Y(sh_y + 3.7)
        o.append(f'<path d="M{F(cx0 - sg * 1.5 * u)} {F(cy0 - 2.3 * u)}Q{F(cx0 - sg * 2.5 * u)} {F(cy0)} {F(cx0 - sg * 1.9 * u)} {F(cy0 + 3.6 * u)}M{F(ex - .9 * u)} {F(ey - .4 * u)}q{F(.9 * u)} {F(.8 * u)} {F(1.8 * u)} 0" '
                 f'stroke="{blend(arm_c, "#000000", .3)}" stroke-width="{F(.3 * u)}" fill="none" stroke-linecap="round"/>')
        if bare and cap_sleeve:
            px, py = X(sg * (sw - 2.6)), Y(sh_y + 3.7)
            t = .74
            qx, qy = px + (ex - px) * t, py + (ey - py) * t
            fc = blend(top, "#ffffff", .1) if side == "left" else blend(top, "#000000", .17)
            o.append(f'<circle cx="{F(px)}" cy="{F(py)}" r="{F(3 * u)}" fill="{fc}"/><path d="{_limb([(px, py), (qx, qy)], [3 * u, 3.1 * u])}" fill="{fc}" stroke="{blend(top, "#000000", .42)}" stroke-width="{F(.3 * u)}"/>'
                     f'<path d="{_limb([(px + (ex - px) * (t - .12), py + (ey - py) * (t - .12)), (qx, qy)], [3.05 * u, 3.1 * u])}" fill="{nightc(trim, dark)}"/>')
        if not bare:
            cx0, cy0 = wx + (ex - wx) * .1, wy_ + (ey - wy_) * .1
            o.append(f'<path d="{_limb([(wx, wy_), (cx0, cy0)], [1.65 * u, 1.7 * u])}" fill="{blend(arm_c, "#000000", .18)}"/>')
        ang = math.degrees(math.atan2(hy - wy_, hx - wx))
        o.append(_hand_shape(wx, wy_, ang, u * (1.6 if gloves else 1.25), G(nightc(gloves, dark)) if gloves else skin_g, edge, -sg, open_=side == "right" and pose[0] in ("wave", "up")))
        hand_pts[side] = (hx, hy)
    if scarf:
        sc = nightc(scarf, dark)
        o.append(f'<path d="M{F(X(-4.4))} {F(Y(sh_y - 4.6))}Q{F(x)} {F(Y(sh_y - 1))} {F(X(4.4))} {F(Y(sh_y - 4.6))}'
                 f'Q{F(X(6))} {F(Y(sh_y - 2.6))} {F(X(4.8))} {F(Y(sh_y - .8))}Q{F(x)} {F(Y(sh_y + 2.8))} {F(X(-4.8))} {F(Y(sh_y - .8))}Q{F(X(-6))} {F(Y(sh_y - 2.6))} {F(X(-4.4))} {F(Y(sh_y - 4.6))}z" fill="url(#{G(sc)})"/>'
                 f'<path d="M{F(X(-3.4))} {F(Y(sh_y + 1))}l{F(-1.6 * u)} {F(12 * u)}h{F(3.6 * u)}l{F(.6 * u)} {F(-11 * u)}z" fill="{blend(sc, "#000000", .2)}"/>'
                 + "".join(f'<path d="M{F(X(-4.8 + k * .8))} {F(Y(sh_y + 13))}v{F(1.6 * u)}" stroke="{sc}" stroke-width="{F(.35 * u)}"/>' for k in range(5)))
    # neck and head
    hy = Y(hy_)
    o.append(f'<path d="M{F(X(-1.9))} {F(hy + hry * .62 * u)}L{F(X(-2.3))} {F(Y(sh_y - 3.3))}q{F(2.3 * u)} {F(2.9 * u)} {F(4.6 * u)} 0L{F(X(1.9))} {F(hy + hry * .62 * u)}z" fill="url(#{skin_g})"/>'
             f'<path d="M{F(X(-1.9))} {F(hy + hry * .7 * u)}q{F(1.9 * u)} {F(1.6 * u)} {F(3.8 * u)} 0v{F(1 * u)}q{F(-1.9 * u)} {F(1 * u)} {F(-3.8 * u)} 0z" fill="#000" opacity=".18"/>')
    if head_only:
        o.clear()
    for sg in (-1, 1):
        o.append(f'<path d="M{F(x + sg * hrx * .96 * u)} {F(hy - 1.6 * u)}q{F(sg * 1.8 * u)} {F(-.4 * u)} {F(sg * 1.6 * u)} {F(2 * u)}q{F(-sg * .2 * u)} '
            f'{F(1.8 * u)} {F(-sg * 1.4 * u)} {F(1.6 * u)}z" fill="{skin_c if sg < 0 else blend(skin_c, "#000000", .1)}" stroke="{edge}" stroke-width="{F(.25 * u)}"/>'
                 f'<path d="M{F(x + sg * hrx * 1.08 * u)} {F(hy - .8 * u)}q{F(sg * .7 * u)} {F(.6 * u)} {F(sg * .2 * u)} {F(1.6 * u)}" stroke="{edge}" stroke-width="{F(.2 * u)}" fill="none"/>')
    jaw = .78 if female or child else .9
    face = (f"M{F(x - hrx * u)} {F(hy - hry * .25 * u)}C{F(x - hrx * u)} {F(hy - hry * 1.08 * u)} {F(x + hrx * u)} {F(hy - hry * 1.08 * u)} {F(x + hrx * u)} {F(hy - hry * .25 * u)}"
            f"C{F(x + hrx * u)} {F(hy + hry * .42 * u)} {F(x + hrx * jaw * .62 * u)} {F(hy + hry * .96 * u)} {F(x)} {F(hy + hry * u)}"
            f"C{F(x - hrx * jaw * .62 * u)} {F(hy + hry * .96 * u)} {F(x - hrx * u)} {F(hy + hry * .42 * u)} {F(x - hrx * u)} {F(hy - hry * .25 * u)}z")
    o.append(f'<path d="{face}" fill="url(#{skin_g})" stroke="{edge}" stroke-width="{F(.3 * u)}"/>')
    o.append(f'<path d="M{F(x + hrx * .55 * u)} {F(hy - hry * .7 * u)}C{F(x + hrx * 1 * u)} {F(hy)} {F(x + hrx * .7 * u)} {F(hy + hry * .7 * u)} {F(x + hrx * .1 * u)} {F(hy + hry * .98 * u)}'
             f'C{F(x + hrx * .8 * u)} {F(hy + hry * .6 * u)} {F(x + hrx * u)} {F(hy)} {F(x + hrx * .95 * u)} {F(hy - hry * .5 * u)}z" fill="#000" opacity=".08"/>')
    # eyes: almond whites, coloured irises with pupils and catch-lights, upper lids and lashes
    iris = IRIS[r.randrange(len(IRIS))] if sk < 3 else IRIS[r.choice((0, 1, 4))]
    ey = hy + (.6 if child else .1) * u
    e = hrx * .4 * u
    ew = (1.5 if child else 1.25) * u
    for sg in (-1, 1):
        ex = x + sg * e
        o.append(f'<path d="M{F(ex - ew)} {F(ey)}Q{F(ex)} {F(ey - ew * .85)} {F(ex + ew)} {F(ey)}Q{F(ex)} {F(ey + ew * .55)} {F(ex - ew)} {F(ey)}z" fill="#fbf8f4"/>'
                 f'<circle cx="{F(ex + .1 * u)}" cy="{F(ey - .05 * u)}" r="{F(ew * .52)}" fill="{iris}"/><circle cx="{F(ex + .1 * u)}" cy="{F(ey - .05 * u)}" r="{F(ew * .26)}" fill="#120c08"/>'
                 f'<circle cx="{F(ex - .15 * u)}" cy="{F(ey - .3 * u)}" r="{F(ew * .14)}" fill="#fff"/>'
                 f'<path d="M{F(ex - ew * 1.1)} {F(ey + .05 * u)}Q{F(ex)} {F(ey - ew * 1.05)} {F(ex + ew * 1.1)} {F(ey - .1 * u)}" stroke="#2a1a12" stroke-width="{F(.42 * u)}" fill="none" stroke-linecap="round"/>'
                 f'<path d="M{F(ex - ew * .9)} {F(ey - ew * .9)}Q{F(ex)} {F(ey - ew * 1.5)} {F(ex + ew * .9)} {F(ey - ew * .85)}" stroke="{blend(skin_c, "#000000", .25)}" stroke-width="{F(.2 * u)}" fill="none"/>')
        bx = ex + sg * .2 * u
        o.append(f'<path d="M{F(bx - sg * ew * 1.1)} {F(ey - ew * 1.55)}Q{F(bx)} {F(ey - ew * 2.25)} {F(bx + sg * ew * 1.25)} {F(ey - ew * 1.6)}" '
            f'stroke="{blend(hair, "#000000", .1)}" stroke-width="{F((.55 if not female else .42) * u)}" fill="none" stroke-linecap="round"/>')
    # nose: the bridge shaded on the right, the tip lit, nostrils
    ny = hy + hry * (.36 if child else .32) * u
    o.append(f'<path d="M{F(x + .5 * u)} {F(ey - .4 * u)}Q{F(x + 1.1 * u)} {F(ny - 1.6 * u)} {F(x + 1.3 * u)} {F(ny)}" stroke="{blend(skin_c, "#000000", .22)}" stroke-width="{F(.35 * u)}" fill="none"/>'
             f'<path d="M{F(x - 1.2 * u)} {F(ny + .2 * u)}q{F(.5 * u)} {F(.6 * u)} {F(1.1 * u)} {F(.2 * u)}M{F(x + .1 * u)} '
             f'{F(ny + .4 * u)}q{F(.6 * u)} {F(.2 * u)} {F(1.1 * u)} {F(-.2 * u)}" stroke="{blend(skin_c, "#000000", .38)}" stroke-width="{F(.3 * u)}" fill="none"/>'
             f'<ellipse cx="{F(x - .3 * u)}" cy="{F(ny - .5 * u)}" rx="{F(.5 * u)}" ry="{F(.35 * u)}" fill="#fff" opacity=".25"/>')
    # mouth: lips with a darker upper lip, a smile line, teeth for a broad smile
    my = hy + hry * (.6 if child else .58) * u
    mw = (2 if female or child else 2.2) * u
    lip = blend(skin_c, "#b03a3a", .45 if female else .3)
    if smile:
        o.append(f'<path d="M{F(x - mw)} {F(my)}Q{F(x)} {F(my + 1.9 * u)} {F(x + mw)} {F(my)}Q{F(x)} {F(my + .5 * u)} {F(x - mw)} {F(my)}z" fill="#6a2a24"/>'
                 f'<path d="M{F(x - mw * .7)} {F(my + .35 * u)}Q{F(x)} {F(my + .9 * u)} {F(x + mw * .7)} {F(my + .35 * u)}" stroke="#fbf8f2" stroke-width="{F(.45 * u)}" fill="none"/>'
                 f'<path d="M{F(x - mw * .8)} {F(my + 1.3 * u)}Q{F(x)} {F(my + 2.3 * u)} {F(x + mw * .8)} {F(my + 1.3 * u)}" stroke="{lip}" stroke-width="{F(.45 * u)}" fill="none"/>'
                 f'<path d="M{F(x - mw - .6 * u)} {F(my - .5 * u)}q{F(.4 * u)} {F(.4 * u)} {F(.6 * u)} {F(.5 * u)}M{F(x + mw + .6 * u)} '
                 f'{F(my - .5 * u)}q{F(-.4 * u)} {F(.4 * u)} {F(-.6 * u)} {F(.5 * u)}" stroke="{blend(skin_c, "#000000", .25)}" stroke-width="{F(.25 * u)}" fill="none"/>')
    else:
        o.append(f'<path d="M{F(x - mw * .85)} {F(my)}Q{F(x - mw * .3)} {F(my - .6 * u)} {F(x)} {F(my - .2 * u)}Q{F(x + mw * .3)} '
            f'{F(my - .6 * u)} {F(x + mw * .85)} {F(my)}Q{F(x)} {F(my + .4 * u)} {F(x - mw * .85)} {F(my)}z" fill="{blend(lip, "#000000", .15)}"/>'
                 f'<path d="M{F(x - mw * .7)} {F(my + .1 * u)}Q{F(x)} {F(my + 1.4 * u)} {F(x + mw * .7)} {F(my + .1 * u)}z" fill="{lip}"/>')
    o.append(f'<ellipse cx="{F(x - hrx * .58 * u)}" cy="{F(hy + hry * .32 * u)}" rx="{F(1.5 * u)}" ry="{F(.95 * u)}" fill="#e0604a" opacity="{.28 if child or female else .14}"/>'
             f'<ellipse cx="{F(x + hrx * .58 * u)}" cy="{F(hy + hry * .32 * u)}" rx="{F(1.5 * u)}" ry="{F(.95 * u)}" fill="#e0604a" opacity="{.28 if child or female else .14}"/>')
    if beard:
        b = nightc(beard, dark, .15)
        o.append(f'<path d="M{F(x - hrx * .98 * u)} {F(hy)}C{F(x - hrx * u)} {F(hy + hry * .8 * u)} {F(x - hrx * .5 * u)} {F(hy + hry * 1.25 * u)} {F(x)} {F(hy + hry * 1.3 * u)}'
                 f'C{F(x + hrx * .5 * u)} {F(hy + hry * 1.25 * u)} {F(x + hrx * u)} {F(hy + hry * .8 * u)} {F(x + hrx * .98 * u)} {F(hy)}'
                 f'C{F(x + hrx * .7 * u)} {F(hy + hry * .5 * u)} {F(x + mw)} {F(my + 2.4 * u)} {F(x)} {F(my + 2.2 * u)}C{F(x - mw)} {F(my + 2.4 * u)} {F(x - hrx * .7 * u)} {F(hy + hry * .5 * u)} {F(x - hrx * .98 * u)} {F(hy)}z" fill="{b}"/>'
                 + "".join(f'<path d="M{F(x + k * .9 * u)} {F(my + 2.6 * u)}Q{F(x + k * 1.0 * u)} {F(my + 3.2 * u)} {F(x + k * .85 * u)} '
                           f'{F(hy + hry * (1.22 - .022 * k * k) * u)}" stroke="{blend(b, "#000000", .3)}" stroke-width="{F(.2 * u)}" fill="none"/>' for k in range(-3, 4))
                 + f'<path d="M{F(x - mw - .4 * u)} {F(my + .2 * u)}Q{F(x)} {F(my - 1.8 * u)} {F(x + mw + .4 * u)} {F(my + .2 * u)}Q{F(x)} {F(my - .6 * u)} {F(x - mw - .4 * u)} {F(my + .2 * u)}z" fill="{b}"/>')
    o.append(_hair(x, hy, hrx * u, hry * u, hair, hair_style, u))
    if hat:
        o.append(_helmet(x, hy, u, hat, dark, hat_color, accent) if hat in ('full', 'hockey', 'grid', 'bike', 'swim', 'ski', 'head') else _hat(x, hy, hrx * u, hry * u, hat, u, dark, hat_color))
    if hold:
        o.append(hold(hand_pts["right"], hand_pts["left"], u))
    return "".join(o)


def _hand_pos(side, pose, child):
    if isinstance(pose, tuple):
        dx, y = pose
    else:
        dx, y = ARMS[pose]
        if child:
            y = y * .9 + 2
    sg = 1 if side == "right" else -1
    return (sg * (11 + dx), y)


def _hair(x, hy, rx, ry, c, style, u):
    """Hair with volume: one mass over the skull and a side parting, strands combed from it and a
    sheen, all inside the outline — nothing sticks out against the sky."""
    hi, lo = blend(c, "#ffffff", .28), blend(c, "#000000", .25)
    P = lambda dx, dy: f"{F(x + rx * dx)} {F(hy + ry * dy)}"  # noqa: E731 — a point in head units
    if style == "covered":  # under a scarf
        return ""
    if style == "bald":  # a fringe of hair behind the ears, and a shiny crown
        return ("".join(f'<path d="M{P(s * .93, .1)}C{P(s * 1.14, .02)} {P(s * 1.2, -.42)} {P(s * .95, -.62)}C{P(s * 1.0, -.4)} {P(s * .9, -.2)} {P(s * .93, .1)}z" fill="{c}"/>' for s in (-1, 1))
                + f'<ellipse cx="{F(x - rx * .3)}" cy="{F(hy - ry * .72)}" rx="{F(rx * .38)}" ry="{F(ry * .14)}" fill="#fff" opacity=".22"/>')
    if style == "curly":
        ring = [math.pi * (.93 + 1.14 * k / 13) for k in range(14)]
        curls = "".join(f'<circle cx="{F(x + rx * 1.02 * math.cos(a))}" cy="{F(hy - ry * .36 + ry * .92 * math.sin(a))}" r="{F(rx * .3)}"/>' for a in ring)
        edge = "".join(f'<circle cx="{F(x + rx * .82 * math.cos(a))}" cy="{F(hy - ry * .36 + ry * .42 * math.sin(a))}" r="{F(rx * .17)}"/>' for a in [math.pi * (1 + k / 8) for k in range(9)])
        coils = [(rx * d * math.cos(a), -ry * .36 + ry * d * .88 * math.sin(a)) for d, n, o in ((1.08, 9, .02), (.8, 7, .07)) for a in [math.pi * (1 + o + (1 - 2 * o) * k / (n - 1)) for k in range(n)]]
        coil = lambda dx, dy: f"M{F(x + dx - rx * .11)} {F(hy + dy)}a{F(rx * .11)} {F(rx * .11)} 0 1 1 {F(rx * .17)} {F(rx * .08)}"  # noqa: E731
        return (f'<path d="M{P(-1.02, -.1)}C{P(-1.2, -1.0)} {P(-.7, -1.3)} {P(0, -1.3)}S{P(1.2, -1.0)} {P(1.02, -.1)}Q{P(.8, -.72)} {P(0, -.78)}T{P(-1.02, -.1)}z" fill="{c}"/><g fill="{c}">{curls}{edge}</g>'
                f'<path d="{"".join(coil(*p) for k, p in enumerate(coils) if k % 2)}" stroke="{lo}" stroke-width="{F(.3 * u)}" fill="none"/>'
                f'<path d="{"".join(coil(*p) for k, p in enumerate(coils) if not k % 2)}" stroke="{hi}" stroke-width="{F(.3 * u)}" fill="none" opacity=".75"/>')
    behind = front = ""
    if style == "bun":
        behind = (f'<circle cx="{F(x + rx * .05)}" cy="{F(hy - ry * 1.46)}" r="{F(rx * .44)}" fill="{c}"/><path d="M{P(-.24, -1.5)}Q{P(.05, -1.86)} {P(.36, -1.52)}M{P(-.16, -1.38)}Q{P(.1, -1.62)} {P(.34, -1.36)}" '
                  f'stroke="{hi}" stroke-width="{F(.3 * u)}" fill="none" stroke-linecap="round" opacity=".7"/>')
    elif style == "ponytail":
        behind = (f'<path d="M{P(.8, -.95)}C{P(1.75, -.95)} {P(1.9, .3)} {P(1.5, 1.75)}C{P(1.42, 1.3)} {P(1.3, .9)} {P(1.2, .5)}C{P(1.3, 0)} {P(1.1, -.4)} {P(.8, -.6)}z" fill="{c}"/>'
                  f'<path d="M{P(1.15, -.72)}C{P(1.6, -.4)} {P(1.65, .5)} {P(1.48, 1.3)}" stroke="{lo}" stroke-width="{F(.3 * u)}" fill="none"/>')
    elif style in ("long", "wavy"):
        w = .16 if style == "wavy" else 0
        front = "".join(f'<path d="M{P(s * .98, -.62)}C{P(s * 1.36, -.1)} {P(s * (1.16 - w), .9)} {P(s * (1.3 + w / 2), 2.05)}Q{P(s * 1.12, 2.28)} {P(s * .86, 2.1)}C{P(s * (.98 + w), 1.4)} {P(s * (.98 - w / 2), .5)} {P(s * .86, -.3)}z" fill="{c}"/>'
                        f'<path d="M{P(s * 1.08, -.1)}C{P(s * (1.16 - w), .6)} {P(s * 1.04, 1.2)} {P(s * 1.12, 2.0)}" stroke="{lo if s > 0 else hi}" stroke-width="{F(.3 * u)}" fill="none" stroke-linecap="round" opacity=".8"/>' for s in (-1, 1))
    elif style == "braids":
        front = "".join(f'<path d="M{P(s * .98, -.5)}C{P(s * 1.24, -.2)} {P(s * 1.24, .2)} {P(s * 1.2, .5)}L{P(s * .98, .5)}C{P(s * 1.0, .1)} {P(s * .94, -.1)} {P(s * .9, -.3)}z" fill="{c}"/>'
                        + "".join(f'<ellipse transform="translate({P(s * (1.09 + (.06 if k % 2 else -.06)), .52 + k * .2)}) rotate({38 if k % 2 else -38})" '
                                  f'rx="{F(rx * .2)}" ry="{F(ry * .13)}" fill="{c}" stroke="{lo}" stroke-width="{F(.2 * u)}"/>' for k in range(7))
                        + f'<path d="M{P(s * 1.0, 1.86)}L{P(s * 1.18, 1.86)}L{P(s * 1.22, 2.2)}Q{P(s * 1.09, 2.3)} {P(s * .97, 2.2)}z" fill="{c}"/>'
                        f'<path d="M{P(s * .98, 1.86)}H{F(x + s * rx * 1.2)}" stroke="#d83a5a" stroke-width="{F(.9 * u)}" stroke-linecap="round"/>'
                        for s in (-1, 1))
    mass = (f'<path d="M{P(-1.07, .14)}C{P(-1.3, -.85)} {P(-.78, -1.36)} {P(.05, -1.34)}C{P(.88, -1.34)} {P(1.3, -.85)} {P(1.07, .14)}C{P(1.0, -.1)} {P(.98, -.34)} {P(.8, -.5)}'
            f'C{P(.45, -.74)} {P(-.05, -.6)} {P(-.45, -.8)}C{P(-.68, -.64)} {P(-.96, -.35)} {P(-1.07, .14)}z" fill="{c}"/>')
    lines = {hi: ((-.72, -1.0, -.8, -.66), (-.95, -1.0, -.99, -.32), (.2, -1.04, .34, -.72)), lo: ((.45, -1.1, .68, -.64), (.72, -1.22, .97, -.4), (.0, -.98, .02, -.74))}
    strands = "".join(f'<path d="{"".join(f"M{P(-.4, -1.18)}Q{P(cx, cy)} {P(ex, ey)}" for cx, cy, ex, ey in d)}" stroke="{k}" stroke-width="{F(.28 * u)}" fill="none" stroke-linecap="round" opacity=".6"/>' for k, d in lines.items())
    sheen = f'<path d="M{P(-.05, -1.16)}Q{P(.42, -1.2)} {P(.76, -.88)}" stroke="{hi}" stroke-width="{F(.8 * u)}" fill="none" stroke-linecap="round" opacity=".45"/>'
    return behind + mass + front + strands + sheen


def _hat(x, hy, rx, ry, kind, u, dark, color=None):
    t = hy - ry * .7
    b = hy - ry * .5  # where a hat pulled over the hair rests, on the forehead
    P = lambda dx, dy: f"{F(x + rx * dx)} {F(hy + ry * dy)}"  # noqa: E731 — a point in head units
    if kind == "cap":
        c = nightc(color or "#2a4a8a", dark)
        lo, hi = blend(c, "#000000", .3), blend(c, "#ffffff", .25)
        return (f'<path d="M{P(-1.2, -.3)}C{P(-1.32, -1.1)} {P(-.8, -1.6)} {P(0, -1.6)}S{P(1.32, -1.1)} {P(1.2, -.3)}Q{P(0, -.8)} {P(-1.2, -.3)}z" fill="{c}"/>'
                f'<path d="M{P(.35, -1.55)}C{P(1, -1.45)} {P(1.3, -.95)} {P(1.2, -.3)}Q{P(.9, -.46)} {P(.6, -.52)}Q{P(.75, -1.1)} {P(.35, -1.55)}z" fill="{lo}" opacity=".45"/>'
                f'<path d="M{P(0, -1.6)}V{F(b - ry * .1)}M{P(0, -1.6)}Q{P(-.75, -1.3)} {P(-.72, -.5)}M{P(0, -1.6)}Q{P(.75, -1.3)} {P(.72, -.5)}" stroke="{lo}" stroke-width="{F(.25 * u)}" fill="none" opacity=".8"/>'
                f'<path d="M{P(-.85, -1.05)}Q{P(-.65, -1.38)} {P(-.3, -1.46)}" stroke="{hi}" stroke-width="{F(.6 * u)}" fill="none" stroke-linecap="round" opacity=".7"/>'
                f'<ellipse cx="{F(x)}" cy="{F(hy - ry * 1.6)}" rx="{F(rx * .13)}" ry="{F(ry * .06)}" fill="{lo}"/>'
                # the peak, seen from the front: it juts out over the forehead and shades it
                f'<path d="M{P(-1.02, -.4)}Q{P(0, -.2)} {P(1.02, -.4)}L{P(.9, -.26)}Q{P(0, -.06)} {P(-.9, -.26)}z" fill="#000" opacity=".16"/>'
                f'<path d="M{P(-1.08, -.44)}Q{P(0, -.98)} {P(1.08, -.44)}Q{P(1.1, -.3)} {P(.86, -.33)}Q{P(0, -.2)} {P(-.86, -.33)}Q{P(-1.1, -.3)} {P(-1.08, -.44)}z" fill="{lo}"/>'
                f'<path d="M{P(-.86, -.36)}Q{P(0, -.24)} {P(.86, -.36)}" stroke="{c}" stroke-width="{F(.3 * u)}" fill="none"/>')
    if kind == "kufi":
        c = nightc(color or "#f4f0e6", dark)
        lo = blend(c, "#000000", .16)
        return (f'<path d="M{P(-1.18, -.42)}L{P(-1.06, -1.2)}Q{P(0, -1.75)} {P(1.06, -1.2)}L{P(1.18, -.42)}Q{P(0, -.86)} {P(-1.18, -.42)}z" fill="{c}"/>'
                f'<path d="M{P(-1.06, -1.2)}Q{P(0, -1.5)} {P(1.06, -1.2)}M{P(-1.17, -.6)}Q{P(0, -1.02)} {P(1.17, -.6)}" stroke="{lo}" stroke-width="{F(.35 * u)}" fill="none"/>')
    if kind == "beret":
        c = nightc("#1e2028", dark)
        hi = blend(c, "#ffffff", .22)
        return (f'<path d="M{P(-1.16, -.42)}C{P(-1.5, -.9)} {P(-1.1, -1.5)} {P(-.1, -1.6)}C{P(1, -1.72)} {P(2.05, -1.3)} {P(1.9, -.86)}C{P(1.8, -.6)} {P(1.4, -.56)} {P(1.16, -.42)}Q{P(0, -.86)} {P(-1.16, -.42)}z" fill="{c}"/>'
                f'<path d="M{P(-1.16, -.5)}Q{P(0, -.96)} {P(1.2, -.5)}" stroke="{hi}" stroke-width="{F(.35 * u)}" fill="none" opacity=".7"/>'
                f'<path d="M{P(-.9, -1.12)}Q{P(-.4, -1.44)} {P(.5, -1.46)}" stroke="{hi}" stroke-width="{F(.6 * u)}" fill="none" stroke-linecap="round" opacity=".6"/>'
                f'<path d="M{P(.15, -1.6)}l{F(.3 * u)} {F(-1.1 * u)}" stroke="{c}" stroke-width="{F(.6 * u)}" stroke-linecap="round"/>')
    if kind == "bonnet":
        return (f'<path d="M{F(x - rx * 1.1)} {F(t + 1.8 * u)}q{F(-.2 * u)} {F(-ry * 1.25)} {F(rx * 1.1)} {F(-ry * 1.3)}q{F(rx * 1.3)} 0 {F(rx * 1.1)} {F(ry * 1.3)}z" fill="{nightc(color or "#c83a3a", dark)}"/><path d="M{F(x - rx * 1.15)} '
            f'{F(t + .2 * u)}q{F(rx * 1.15)} {F(-1.4 * u)} {F(rx * 2.3)} 0v{F(2.4 * u)}q{F(-rx * 1.15)} {F(-1.4 * u)} {F(-rx * 2.3)} 0z" '
            f'fill="{nightc(blend(color or "#c83a3a", "#000000", .25), dark)}"/><circle cx="{F(x)}" cy="{F(t - ry * 1.2)}" r="{F(rx * .38)}" fill="#f4efe6"/>')
    if kind == "tyrolean":
        g = nightc("#3a4a2a", dark)
        lo = blend(g, "#000000", .3)
        return (f'<path d="M{P(-1.95, -.5)}Q{P(0, -1.0)} {P(1.95, -.5)}Q{P(1.3, -.28)} {P(0, -.44)}Q{P(-1.3, -.28)} {P(-1.95, -.5)}z" fill="{lo}"/>'
                f'<path d="M{P(-1.14, -.62)}L{P(-.92, -1.6)}Q{P(-.5, -1.95)} {P(0, -1.7)}Q{P(.5, -1.95)} {P(.92, -1.6)}L{P(1.14, -.62)}Q{P(0, -.78)} {P(-1.14, -.62)}z" fill="{g}"/>'
                f'<path d="M{P(-1.12, -.76)}Q{P(0, -.92)} {P(1.12, -.76)}" stroke="#a8241e" stroke-width="{F(1.1 * u)}" fill="none"/>'
                f'<path d="M{P(.9, -.8)}q{F(2 * u)} {F(-4 * u)} {F(1 * u)} {F(-8 * u)}" stroke="#6a5a3a" stroke-width="{F(.8 * u)}" fill="none"/>')
    if kind == "crown":
        pts = "".join(f"l{F(rx * .4)} {F(-3.4 * u)}l{F(rx * .4)} {F(3.4 * u)}" for _ in range(3))
        return (f'<path d="M{F(x - rx * 1.2)} {F(t + 1.6 * u)}v{F(-3 * u)}{pts}v{F(3 * u)}z" fill="url(#{_collect("pgold", lin("pgold", GOLD, 1, 0))})"/>'
                f'<path d="M{F(x - rx * 1.2)} {F(t + .2 * u)}h{F(rx * 2.4)}" stroke="#a87e22" stroke-width="{F(.4 * u)}"/>'
                + "".join(f'<circle cx="{F(x - rx * .8 + k * rx * .8)}" cy="{F(t - 2.2 * u)}" r="{F(.6 * u)}" fill="{c}"/>' for k, c in enumerate(("#c8202a", "#2a7ac8", "#2a9a4a"))))
    if kind == "cone":
        return (f'<path d="M{P(-1.32, -.36)}L{F(x)} {F(t - 16 * u)}L{P(1.32, -.36)}Q{P(0, -.86)} {P(-1.32, -.36)}z" fill="#f6f4ee"/>'
                f'<path d="M{F(x)} {F(t - 16 * u)}L{P(1.32, -.36)}Q{P(.8, -.55)} {P(.4, -.6)}z" fill="#000" opacity=".1"/>'
                + "".join(f'<path d="M{F(x + dx * u)} {F(t + dy * u)}l.6-1.4.6 1.4-1.5-.9h1.8z" fill="#e2b84a" transform="scale(1)"/>' for dx, dy in ((-1, -4), (1.4, -8), (-.4, -11.5))))
    if kind == "chef":
        return (f'<path d="M{P(-1.1, -1.1)}C{P(-1.9, -1.5)} {P(-1.4, -2.3)} {P(-.7, -2.1)}C{P(-.4, -2.6)} {P(.5, -2.6)} {P(.7, -2.1)}C{P(1.5, -2.3)} {P(1.9, -1.5)} {P(1.1, -1.1)}z" fill="#fbfbf8"/>'
                f'<path d="M{P(-.45, -1.3)}Q{P(-.6, -1.7)} {P(-.5, -2)}M{P(.35, -1.3)}Q{P(.5, -1.7)} {P(.4, -2)}" stroke="#d4d4cc" stroke-width="{F(.4 * u)}" fill="none"/>'
                f'<path d="M{P(-1.17, -.4)}L{P(-1.12, -1.2)}Q{P(0, -1.45)} {P(1.12, -1.2)}L{P(1.17, -.4)}Q{P(0, -.82)} {P(-1.17, -.4)}z" fill="#f0f0ea"/>')
    if kind == "wreath":
        return "".join(f'<circle cx="{F(x - rx * 1.05 + k * rx * .3)}" cy="{F(t + 1 * u - math.sin(k / 7 * math.pi) * 1.6 * u)}" r="{F(1 * u)}" fill="{["#f2f2f2", "#f6c8d8", "#ffd86a", "#c8a8e8"][k % 4]}"/>' for k in range(8))
    if kind == "straw":
        return (f'<path d="M{P(-2.1, -.5)}Q{P(0, -1.15)} {P(2.1, -.5)}Q{P(1.3, -.22)} {P(0, -.38)}Q{P(-1.3, -.22)} {P(-2.1, -.5)}z" fill="#e2c27a"/><path d="M{P(-1.9, -.46)}Q{P(-1.2, -.28)} {P(0, -.42)}Q{P(1.2, -.28)} {P(1.9, -.46)}" '
                f'stroke="#b8924a" stroke-width="{F(.4 * u)}" fill="none"/><path d="M{P(-1.16, -.6)}C{P(-1.2, -1.35)} {P(-.8, -1.72)} {P(0, -1.72)}S{P(1.2, -1.35)} {P(1.16, -.6)}Q{P(0, -.76)} {P(-1.16, -.6)}z" fill="#d8b468"/>'
                f'<path d="M{P(-1.16, -.74)}Q{P(0, -.92)} {P(1.16, -.74)}" stroke="#2a4a8a" stroke-width="{F(1.1 * u)}" fill="none"/>')
    if kind == "flatcap":
        return (f'<path d="M{F(x - rx * 1.1)} {F(t + 1 * u)}q{F(rx * .4)} {F(-ry * .9)} {F(rx * 1.4)} {F(-ry * .8)}q{F(rx * .9)} {F(.2 * u)} {F(rx * .9)} {F(ry * .5)}l{F(rx * .5)} {F(ry * .35)}z" fill="{nightc("#5a5048", dark)}"/>')
    if kind == "party":
        # set on the crown of the head, held by an elastic under the chin
        return (f'<path d="M{P(-.62, -1.05)}Q{P(-1.15, -.2)} {P(-.72, .55)}M{P(.62, -1.05)}Q{P(1.15, -.2)} {P(.72, .55)}" stroke="#fff" stroke-width="{F(.25 * u)}" fill="none" opacity=".6"/>'
                f'<path d="M{P(-.68, -1.02)}L{F(x)} {F(t - 13 * u)}L{P(.68, -1.02)}Q{P(0, -1.24)} {P(-.68, -1.02)}z" fill="#e8437a"/>'
                f'<path d="M{P(-.42, -1.45)}L{P(.36, -1.56)}M{P(-.27, -1.9)}L{P(.2, -1.98)}" stroke="#ffd86a" stroke-width="{F(.8 * u)}"/>'
                f'<circle cx="{F(x)}" cy="{F(t - 13 * u)}" r="{F(1.1 * u)}" fill="#ffd86a"/>')
    return ""


def _helmet(x, hy, u, kind, dark, color, accent):
    P = lambda a, b: f"{F(x + a * u)} {F(hy + b * u)}"  # noqa: E731
    c, a = nightc(color, dark), nightc(accent, dark)
    g, ln = _grad(c), f'stroke="{blend(c, "#000000", .5)}" stroke-width="{F(.35 * u)}"'
    shine = f'<path d="M{P(-5, -4)}Q{P(-4, -8)} {P(0, -8.6)}" stroke="#fff" stroke-width="{F(1.1 * u)}" stroke-linecap="round" fill="none" opacity=".6"/>'
    if kind == "full":
        return (f'<path d="M{P(-7.4, 1)}C{P(-8.4, -7)} {P(-5, -10)} {P(0, -10)}S{P(8.4, -7)} {P(7.4, 1)}C{P(7, 6)} {P(4.4, 8.6)} {P(0, 8.6)}S{P(-7, 6)} {P(-7.4, 1)}z" fill="url(#{g})" {ln}/>'
                f'<path d="M{P(-1.8, -9.9)}L{P(-1.4, -4)}H{F(x + 1.4 * u)}L{P(1.8, -9.9)}z" fill="{a}"/>'
                f'<path d="M{P(-6.9, -2.6)}Q{P(0, -5.4)} {P(6.9, -2.6)}Q{P(7.2, 1)} {P(5.8, 2.4)}Q{P(0, 4)} {P(-5.8, 2.4)}Q{P(-7.2, 1)} {P(-6.9, -2.6)}z" fill="#141a26" stroke="#000" stroke-width="{F(.3 * u)}"/>'
                f'<path d="M{P(-5.6, -1.8)}Q{P(-2, -3.6)} {P(1.4, -3.5)}L{P(-.6, 1.8)}Q{P(-4, 1.6)} {P(-5.2, .8)}z" fill="#8fc7ff" opacity=".45"/>'
                f'<path d="M{P(-6.4, 4)}Q{P(0, 6.4)} {P(6.4, 4)}" stroke="{a}" stroke-width="{F(1.2 * u)}" fill="none"/><path d="M{P(-1.6, 6.8)}h{F(3.2 * u)}" stroke="#1b2433" stroke-width="{F(.7 * u)}"/>' + shine)
    if kind == "bike":
        return (f'<path d="M{P(-6.6, -2.4)}C{P(-7.6, -9)} {P(-4, -11)} {P(0, -11)}S{P(7.6, -9)} {P(6.6, -2.4)}Q{P(0, -5.6)} {P(-6.6, -2.4)}z" fill="url(#{g})" {ln}/>'
                f'<path d="M{P(-3.6, -5.4)}Q{P(-4, -8.6)} {P(-2.4, -10)}M{P(0, -5.8)}V{F(hy - 10.4 * u)}M{P(3.6, -5.4)}Q{P(4, -8.6)} {P(2.4, -10)}" stroke="#1b2433" stroke-width="{F(1.3 * u)}" stroke-linecap="round" fill="none"/>'
                f'<path d="M{P(-5.4, -1.6)}Q{P(0, -2.6)} {P(5.4, -1.6)}L{P(4.8, 1.2)}Q{P(2, 2.2)} {P(.6, -.2)}H{F(x - .6 * u)}Q{P(-2, 2.2)} {P(-4.8, 1.2)}z" fill="#1b2433"/><path d="M{P(-4.4, -.9)}l{F(2 * u)} {F(-.3 * u)}M{P(1.6, -1.2)}l{F(2 * u)} {F(.3 * u)}" stroke="#ffb23c" stroke-width="{F(.7 * u)}"/>'
                f'<path d="M{P(-5.6, -2)}Q{P(-4.6, 5)} {P(0, 7)}Q{P(4.6, 5)} {P(5.6, -2)}" stroke="#1b2433" stroke-width="{F(.5 * u)}" fill="none"/>')
    if kind == "swim":
        return (f'<path d="M{P(-6.2, -.6)}C{P(-6.8, -8)} {P(-3.6, -9.4)} {P(0, -9.4)}S{P(6.8, -8)} {P(6.2, -.6)}Q{P(0, -4.6)} {P(-6.2, -.6)}z" fill="url(#{g})" {ln}/><path d="M{P(-5, -1.3)}Q{P(-2.6, -2.8)} {P(-.7, -.8)}Q{P(-2, 1.4)} {P(-4.6, .8)}zM{P(5, -1.3)}Q{P(2.6, -2.8)} {P(.7, -.8)}Q{P(2, 1.4)} {P(4.6, .8)}z" fill="#1b2f4a" stroke="#8fc7ff" stroke-width="{F(.4 * u)}"/><path d="M{P(-.7, -.8)}H{F(x + .7 * u)}M{P(-5, -1)}L{P(-6.2, -1.6)}M{P(5, -1)}L{P(6.2, -1.6)}" stroke="#1b2433" stroke-width="{F(.5 * u)}"/>' + shine)
    if kind == "ski":
        return (f'<path d="M{P(-6.9, 1.4)}C{P(-8, -7.6)} {P(-4.6, -10.4)} {P(0, -10.4)}S{P(8, -7.6)} {P(6.9, 1.4)}L{P(5.6, 1.4)}Q{P(5.6, -3)} {P(4, -4.4)}Q{P(0, -5.6)} {P(-4, -4.4)}Q{P(-5.6, -3)} {P(-5.6, 1.4)}z" fill="url(#{g})" {ln}/><path d="M{P(-5.6, -3.4)}Q{P(0, -5.2)} {P(5.6, -3.4)}L{P(5.4, .8)}Q{P(2.4, 1.8)} {P(.8, .2)}H{F(x - .8 * u)}Q{P(-2.4, 1.8)} {P(-5.4, .8)}z" fill="#e8622a" stroke="#fff" stroke-width="{F(.7 * u)}"/><path d="M{P(-4, -2.6)}L{P(-1.4, -3)}L{P(-3, .4)}z" fill="#fff" opacity=".55"/>' + shine)
    if kind == "head":  # boxing: a padded guard, or just wraps of hair
        return (f'<path d="M{P(-6.4, 3)}C{P(-7.6, -8)} {P(-4, -9.6)} {P(0, -9.6)}S{P(7.6, -8)} {P(6.4, 3)}L{P(4.2, 5)}Q{P(5.2, -1)} {P(4, -3)}Q{P(0, -4.4)} {P(-4, -3)}Q{P(-5.2, -1)} {P(-4.2, 5)}z" fill="url(#{g})" {ln}/>' + shine)
    shell = (f'<path d="M{P(-6.8, 3)}C{P(-8.4, -7.6)} {P(-4.6, -10.4)} {P(0, -10.4)}S{P(8.4, -7.6)} {P(6.8, 3)}L{P(5, 2.6)}Q{P(5.6, -1.6)} {P(4.4, -3.4)}Q{P(0, -5)} {P(-4.4, -3.4)}Q{P(-5.6, -1.6)} {P(-5, 2.6)}z" fill="url(#{g})" {ln}/>')
    if kind == "hockey":
        return (shell + f'<path d="M{P(-4.8, -3.4)}Q{P(0, -5)} {P(4.8, -3.4)}L{P(5, 1.6)}Q{P(0, 3)} {P(-5, 1.6)}z" fill="#bfe0f7" opacity=".42" stroke="#fff" stroke-width="{F(.3 * u)}"/>'
                f'<path d="M{P(-3, -8.8)}v{F(3 * u)}M{P(0, -9.2)}v{F(3 * u)}M{P(3, -8.8)}v{F(3 * u)}" stroke="{blend(c, "#000000", .4)}" stroke-width="{F(.7 * u)}"/><path d="M{P(-5.4, 2.6)}Q{P(-3, 7)} {P(0, 7.4)}Q{P(3, 7)} {P(5.4, 2.6)}" stroke="#1b2433" stroke-width="{F(.6 * u)}" fill="none"/>' + shine)
    return (shell + f'<path d="M{P(-1.5, -10.3)}L{P(-1.2, -4.6)}H{F(x + 1.2 * u)}L{P(1.5, -10.3)}z" fill="{a}"/>'
            f'<path d="M{P(-6, .6)}Q{P(0, 3)} {P(6, .6)}M{P(-6, 3)}Q{P(0, 5.8)} {P(6, 3)}M{P(-5, 5)}Q{P(0, 9.4)} {P(5, 5)}M{P(-2.4, 1.6)}V{F(hy + 7 * u)}M{P(2.4, 1.6)}V{F(hy + 7 * u)}" stroke="#39424f" stroke-width="{F(1.3 * u)}" fill="none"/>'
            f'<path d="M{P(-6, .6)}Q{P(0, 3)} {P(6, .6)}M{P(-6, 3)}Q{P(0, 5.8)} {P(6, 3)}M{P(-5, 5)}Q{P(0, 9.4)} {P(5, 5)}M{P(-2.4, 1.6)}V{F(hy + 7 * u)}M{P(2.4, 1.6)}V{F(hy + 7 * u)}" stroke="#e8edf3" stroke-width="{F(.7 * u)}" fill="none"/>' + shine)

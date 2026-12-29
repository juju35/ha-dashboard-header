// ── Sports: the scenes of a match, a race, a tournament ─────
// Same contract as the scenes of core.js, which gives its helpers and wraps the result. The people are drawings of
// sports/<scene>.svg (catalogue.js); everything else is drawn here.
import { dhCarImage, dhCast } from "./catalogue.js";

export const dhSports = ({ cloudBank, colorOf, dhCityCar, esc, floorStrip, given, glow, grass, hills, lightCone, stars, sun, svgText, tint, tree, truthy }) => {
  // Skins and hairs.
  const S1 = "#e0ae84", S2 = "#f3d0ae", S3 = "#c4875a", S4 = "#6e4226";
  const H1 = "#1a1410", H2 = "#3a2416", H3 = "#6a3a1a", H4 = "#d8b060";
  // A color of the configuration as six hex digits, the form the shades and the drawings are computed from: a name of the
  // palette, #abc, #aabbcc (or aabbcc, as sports integrations give it), rgb(…). Anything else keeps the scene's own.
  const teamColor = (v, fallback) => {
    if (!given(v)) return fallback;
    const s = (colorOf(v, "light", "") || "").toLowerCase().replace(/^(?=[0-9a-f]{6}$)/, "#");
    if (/^#[0-9a-f]{6}$/.test(s)) return s;
    if (/^#[0-9a-f]{3}$/.test(s)) return `#${[...s.slice(1)].map((d) => d + d).join("")}`;
    const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(s);
    return rgb ? `#${rgb.slice(1, 4).map((n) => Math.min(255, Number(n)).toString(16).padStart(2, "0")).join("")}` : fallback;
  };
  // A glow drawn in coordinates of its own (a desk, a cup) is named by its place there: the same for two of them.
  const ownGlow = (key, ...at) => glow(...at).replaceAll("glow-", `glow-${key}-`);
  // Moving parts, only during a match, a race…
  const moving = (c, kind, svg) => (c.live ? `<g class="${kind}">${svg}</g>` : svg);
  // A piece of scenery with many nodes: the banner writes it once and leaves it alone afterwards.
  const part = (c, svg) => (c.part ? c.part(svg) : svg);
  const words = (v) => (given(v) ? String(v).trim().split(/\s+/) : []);
  const pick = (i, n) => Math.floor(Math.abs(Math.sin(i * 12.9898) * 43758.5453) * n) % n;
  // Spectators: heads and shoulders in rows, in the colors of both sides.
  const crowd = (c, x, y, w, rows, colors, { step = 6.4, rise = 6, lean = 0 } = {}) => {
    const out = [];
    for (let r = 0; r < rows; r += 1) {
      let row = "";
      for (let i = 0; i < Math.floor(w / step); i += 1) {
        const n = r * 97 + i * 13 + Math.round(x);
        if (pick(n + 5, 12) === 0) continue;
        const cx = +(x + 3 + i * step + (r % 2) * (step / 2) + r * lean).toFixed(1);
        const cy = y + r * rise + pick(n, 3) * 0.5;
        const skin = ["#f0c8a0", "#c98d62", "#8a5a3c", "#e6b48c"][pick(n + 1, 4)];
        const hair = ["#2a1c14", "#5a3a20", "#c79a4a", "#1b1b20", "#8a8f98"][pick(n + 3, 5)];
        const col = colors[pick(n + 2, colors.length)];
        const what = pick(n + 9, 13);
        row +=
          (what === 0 ? `<path d="M${cx - 2} ${cy + 3}L${cx - 3.4} ${cy - 2.4}M${cx + 2} ${cy + 3}L${cx + 3.4} ${cy - 2.4}" stroke="${skin}" stroke-width="1" stroke-linecap="round"/>` : "") +
          `<path d="M${cx - 2.4} ${cy + 5.6}q0 -3.8 2.4 -3.8t2.4 3.8z" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="1.6" fill="${skin}"/><path d="M${cx - 1.7} ${cy}a1.7 1.7 0 0 1 3.4 0q-1.7 -1 -3.4 0z" fill="${what === 1 || what === 2 ? col : hair}"/>` +
          (what === 3 ? `<path d="M${cx - 4} ${cy - 2.6}h8" stroke="${colors[0]}" stroke-width="1.5"/><path d="M${cx - 1.4} ${cy - 2.6}h2.8" stroke="#fff" stroke-width="1.5"/>` : "") +
          (what === 4 ? `<path d="M${cx + 2} ${cy + 3}V${cy - 5}" stroke="#c9d0db" stroke-width=".6"/><path d="M${cx + 2} ${cy - 5}q2.4 -1 4.6 0v3q-2.4 -1 -4.6 0z" fill="${colors[pick(n, colors.length)]}"/>` : "");
      }
      // One row in two jumps, then the other.
      out.push(moving(c, r % 2 ? "cheer late" : "cheer", row));
    }
    return part(c, `<g opacity="${c.stars ? 0.7 : 0.97}">${out.join("")}</g>`);
  };
  // The joints of a pose, for a person about 100 tall looking to the right: hips, then knee and foot, near then far, then
  // the hands. The drawings of sports/ are in these poses; the plain figure below is built from them.
  const POSES = {
    stand: { b: [0, -45], kf: [4, -23], ff: [5, 0], kb: [-4, -23], fb: [-6, 0], hf: [10, -46], hb: [-9, -45] },
    run: { b: [0, -46], kf: [19, -35], ff: [15, -10], kb: [-8, -24], fb: [-28, -21], hf: [-3, -47], hb: [29, -73], lean: 9 },
    kick: { b: [-2, -45], kf: [16, -36], ff: [36, -26], kb: [-3, -22], fb: [-7, 0], hf: [-37, -74], hb: [21, -70], lean: -9 },
    keep: { b: [0, -43], kf: [13, -25], ff: [17, 0], kb: [-13, -25], fb: [-17, 0], hf: [27, -92], hb: [-27, -92] },
    hit: { b: [-2, -45], kf: [13, -26], ff: [20, 0], kb: [-10, -24], fb: [-22, -3], hf: [30, -66], hb: [-19, -54], lean: 8 },
    swing: { b: [-3, -43], kf: [8, -22], ff: [10, 0], kb: [-9, -22], fb: [-14, 0], hf: [-15, -97], hb: [-14, -95], lean: 3 },
    skate: { b: [-4, -42], kf: [14, -26], ff: [12, 0], kb: [-14, -24], fb: [-32, -7], hf: [30, -40], hb: [12, -38], lean: 24 },
    pass: { b: [0, -45], kf: [13, -24], ff: [20, 0], kb: [-8, -23], fb: [-18, 0], hf: [-13, -95], hb: [27, -76] },
    catch: { b: [-1, -46], kf: [17, -35], ff: [13, -11], kb: [-9, -25], fb: [-27, -19], hf: [29, -96], hb: [24, -100], lean: 7 },
    shoot: { b: [-2, -45], kf: [4, -23], ff: [-2, -2], kb: [-6, -23], fb: [-12, -4], hf: [15, -105], hb: [10, -103] },
    block: { b: [0, -45], kf: [7, -23], ff: [4, -2], kb: [-7, -23], fb: [-10, 0], hf: [16, -106], hb: [-10, -104] },
    crouch: { b: [-8, -24], kf: [12, -26], ff: [8, 0], kb: [-2, -8], fb: [-20, 0], hf: [31, -28], hb: [28, -24], lean: 24 },
    push: { b: [-4, -43], kf: [6, -22], ff: [2, 0], kb: [-12, -22], fb: [-22, 0], hf: [30, -50], hb: [28, -48], lean: 14 },
    signal: { b: [0, -45], kf: [4, -23], ff: [5, 0], kb: [-4, -23], fb: [-6, 0], hf: [18, -99], hb: [-9, -45] },
    ski: { b: [-8, -36], kf: [12, -28], ff: [2, 0], kb: [8, -26], fb: [-3, 0], hf: [30, -46], hb: [14, -34], lean: 36 },
    throw: { b: [0, -48], kf: [17, -42], ff: [9, -18], kb: [-9, -28], fb: [-24, -14], hf: [23, -76], hb: [-19, -98] },
    guard: { b: [-1, -44], kf: [11, -23], ff: [14, 0], kb: [-11, -23], fb: [-18, -2], hf: [17, -76], hb: [6, -74], lean: 7 },
    punch: { b: [2, -43], kf: [17, -24], ff: [21, 0], kb: [-9, -23], fb: [-22, -3], hf: [42, -80], hb: [10, -72], lean: 14 },
    bat: { b: [0, -44], kf: [12, -24], ff: [17, 0], kb: [-11, -24], fb: [-15, 0], hf: [-10, -82], hb: [-14, -79], lean: 4 },
    surf: { b: [-2, -34], kf: [17, -27], ff: [19, 0], kb: [-15, -22], fb: [-20, 0], hf: [36, -66], hb: [-34, -62], lean: 12 },
    dive: { b: [0, -46], kf: [2.4, -24], ff: [3, 0], kb: [-2.4, -24], fb: [-3, 0], hf: [6, -109], hb: [-6, -109] },
    hurdle: { b: [0, -52], kf: [23, -56], ff: [46, -50], kb: [-16, -44], fb: [-32, -56], hf: [34, -84], hb: [-14, -56], lean: 20 },
    sprint: { b: [0, -47], kf: [21, -42], ff: [17, -18], kb: [-6, -24], fb: [-26, -8], hf: [27, -76], hb: [-14, -52], lean: 18 },
    toss: { b: [-2, -45], kf: [7, -23], ff: [10, 0], kb: [-7, -23], fb: [-10, 0], hf: [29, -62], hb: [-11, -46], lean: 8 },
    dart: { b: [0, -45], kf: [8, -23], ff: [15, 0], kb: [-7, -23], fb: [-14, -1], hf: [17, -88], hb: [-10, -47] },
    aim: { b: [0, -45], kf: [6, -23], ff: [9, 0], kb: [-6, -23], fb: [-10, 0], hf: [27, -78], hb: [9, -77] },
    set: { b: [0, -38], kf: [14, -22], ff: [13, 0], kb: [-10, -20], fb: [-17, 0], hf: [28, -56], hb: [22, -52], lean: 4 },
    type: { b: [0, -16], kf: [18, -18], ff: [18, 2], kb: [15, -16], fb: [14, 3], hf: [26, -36], hb: [20, -34], lean: 8 },
    rider: { b: [-6, -30], kf: [14, -24], ff: [4, -2], kb: [12, -24], fb: [2, -2], hf: [30, -44], hb: [24, -42], lean: 20 },
    spike: { b: [-2, -46], kf: [4, -25], ff: [-5, -5], kb: [-6, -25], fb: [-17, -10], hf: [16, -108], hb: [-24, -58] },
    wall: { b: [0, -46], kf: [4, -23], ff: [4, 0], kb: [-4, -23], fb: [-5, 0], hf: [10.5, -110], hb: [-10.5, -110] },
    dig: { b: [0, -38], kf: [14, -23], ff: [14, 0], kb: [-12, -22], fb: [-16, 0], hf: [3.4, -43], hb: [-3.4, -43] },
    lift: { b: [0, -44], kf: [8, -23], ff: [9, 0], kb: [-7, -23], fb: [-10, 0], hf: [6, -101], hb: [-6, -101] },
    grab: { b: [-8, -40], kf: [10, -28], ff: [12, 0], kb: [-8, -22], fb: [-20, 0], hf: [22, -14], hb: [17, -14], lean: 58 },
    grip: { b: [-2, -43], kf: [14, -25], ff: [17, 0], kb: [-10, -23], fb: [-20, 0], hf: [32, -74], hb: [27, -60], lean: 12 },
    seoi: { b: [-6, -40], kf: [9, -23], ff: [4, 0], kb: [-6, -21], fb: [-14, 0], hf: [36, -38], hb: [31, -50], lean: 48 },
    sit: { b: [-2, -16], kf: [16, -17], ff: [17, 2], kb: [14, -15], fb: [14, 3], hf: [15, -24], hb: [13, -22], lean: 3 },
  };
  const night = (c) => Boolean(c.stars);
  // Shown while the drawings cannot be reached: the same pose, the same colors, as plain strokes.
  const plainFigure = ({ b, kf, ff, kb, fb, hf, hb, lean = 0 }, o) => {
    const at = (up, side) => {
      const a = (lean * Math.PI) / 180;
      return [b[0] + up * Math.sin(a) + side * Math.cos(a), b[1] - up * Math.cos(a) + side * Math.sin(a)];
    };
    const neck = at(30, 0), head = at(43, 1);
    // An elbow or a knee: halfway, pushed out by what the limb has left.
    const arm = (side, hand) => {
      const s = at(27, side), dx = hand[0] - s[0], dy = hand[1] - s[1], d = Math.hypot(dx, dy) || 1, out = Math.sqrt(Math.max(0, 256 - (d * d) / 4)) * Math.sign(side);
      return [s, [s[0] + dx / 2 + (-dy / d) * out * -1, s[1] + dy / 2 + (dx / d) * out * -1], hand];
    };
    const line = (pts, col, w) => `<path d="M${pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L")}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const [near, far] = hf[0] >= hb[0] ? [hf, hb] : [hb, hf];
    const leg = (k, f, x) => line([[b[0] + x, b[1]], k, f], o.trousers ? o.shorts : o.skin, 6.6) + (o.trousers ? "" : line([[b[0] + x, b[1]], [b[0] + x + (k[0] - b[0] - x) * 0.6, b[1] + (k[1] - b[1]) * 0.6]], o.shorts, 9) + line([[k[0] + (f[0] - k[0]) * 0.35, k[1] + (f[1] - k[1]) * 0.35], f], o.socks, 6)) + line([f, [f[0] + 5, f[1]]], o.shoes, 4.6);
    const reach = (side, hand) => {
      const [s, e, h] = arm(side, hand);
      return line([s, e, h], o.sleeves ? o.shirt : o.skin, 5.4) + (o.sleeves ? "" : line([s, [s[0] + (e[0] - s[0]) * 0.6, s[1] + (e[1] - s[1]) * 0.6]], o.shirt, 6.4)) + `<circle cx="${h[0]}" cy="${h[1]}" r="3.4" fill="${o.gloves || o.skin}"/>`;
    };
    return leg(kb, fb, -3) + leg(kf, ff, 3) + reach(-9, far) + line([at(4, 0), at(24, 0)], o.shirt, 19) + line([at(1, -3), at(1, 3)], o.shorts, 13) + reach(9, near) + line([neck, head], o.skin, 6) +
      `<circle cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}" r="8.4" fill="${o.skin}"/><path transform="translate(${head[0].toFixed(1)} ${head[1].toFixed(1)})" d="M-8.8 0A8.8 8.8 0 0 1 8.8 0Q0 -5 -8.8 0z" fill="${o.head === "hair" ? o.hair : o.trim}"/>`;
  };
  // A drawing of sports/<scene>.svg: `id` names it there, `colors` are the ones it wears. Nothing while it loads, the
  // plain one when it cannot be reached.
  const drawing = (c, id, colors, plain) => {
    if (c.cast) return c.cast(id, colors) ?? plain();
    return plain();
  };
  // A person: `x` and the pose name the drawing (`id` when it has moved since).
  const figure = (c, x, y, k, pose, { shirt, shorts = "#f4f5f7", socks = shirt, shoes = "#1b2433", skin = S1, hair = H2, trousers = false, sleeves = false, number = "", trim = "#ffffff", head = "hair", gloves, flip = 1, extra = "", under = "", style, beard = "", smile = true, vest, collar, id = `${pose}-${Math.round(x)}` } = {}) => {
    const o = { shirt, shorts, socks, shoes, skin, hair, trousers, sleeves, trim, head, gloves };
    return `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})" fill="none">${under}${drawing(c, id, { shirt, shorts, socks, shoes, trim }, () => plainFigure(POSES[pose], o))}${extra}</g>`;
  };
  const stroke = (d, col, w) => `<path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const plainMoto = (paint, trim, helmet) =>
    [0, 140].map((x) => `<circle cx="${x}" cy="-30" r="26" fill="#0c0d10" stroke="#15171b" stroke-width="8"/><circle cx="${x}" cy="-30" r="17" fill="none" stroke="${trim}" stroke-width="2.4"/>`).join("") +
    `<path d="M27 -84L2 -30M84 -40L140 -30" stroke="#8c97a6" stroke-width="6" stroke-linecap="round"/><path d="M-14 -80Q0 -100 42 -100L62 -82H100L170 -98L160 -80L104 -62L94 -10H46L22 -58z" fill="${paint}"/><path d="M22 -66L62 -60L98 -34V-22L58 -40z" fill="${trim}"/>` +
    stroke("M114 -90L76 -72L100 -42", "#20252f", 14) + stroke("M118 -92Q100 -118 70 -112L60 -86L40 -91", "#20252f", 13) + `<path d="M28 -124Q30 -145 49 -145T67 -126Q66 -112 40 -112Q28 -113 28 -124z" fill="${helmet}"/><path d="M29 -130L52 -133L50 -122L28 -123z" fill="#141a26"/>`;
  const plainCyclist = (shirt, skin) =>
    stroke("M36 -46L30 -36L37 -14", skin, 5) + stroke("M52 -66L33 -46", "#1b2433", 11) + stroke("M24 -72L48 -66", shirt, 14) + stroke("M22 -74L12 -60L0 -50", skin, 4.6) + stroke("M34 -10L40 -9", "#f4f5f7", 4) +
    `<circle cx="17" cy="-88" r="7" fill="${skin}"/><path d="M9 -89Q11 -100 21 -97Q28 -94 26 -87z" fill="${shirt}"/>`;
  const plainCrawl = (cap, skin) =>
    stroke("M14 -2Q34 -7 58 0", skin, 6) + stroke("M42 -2L54 0", cap, 6.4) + stroke("M14 -5L4 -17L-20 -3", skin, 4.6) + `<circle cx="-3" cy="-3" r="6" fill="${skin}"/><path d="M-9 -4Q-7 -11 0 -9L2 -2z" fill="${cap}"/><path d="M-16 1Q24 -1 66 1M78 2l4 -6 4 5 5 -6 3 7" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
  const boardWords = ["SPORT", "ENERGY", "LIVE", "CUP", "FAIR PLAY", "TEAM", "ARENA"];
  const hoardings = (x, y, h, w, n, cols, from = 0) =>
    Array.from({ length: n }, (_, i) => {
      const col = cols[i % cols.length], light = /^#f/i.test(col), ink = light ? "#1b2433" : "#ffffff", word = boardWords[(i + from) % boardWords.length], cx = x + i * w + w / 2;
      return `<rect x="${x + i * w}" y="${y}" width="${w}" height="${h}" fill="${col}"/><path d="M${x + i * w} ${y}h${w}v1.2h-${w}z" fill="#fff" opacity=".35"/><path d="M${x + i * w} ${y + h - 1}h${w}" stroke="#000" opacity=".25"/><path d="M${x + (i + 1) * w} ${y}v${h}" stroke="#000" opacity=".3" stroke-width=".8"/>` +
        `<text x="${cx + 3}" y="${y + h * 0.72}" font-size="${h * 0.6}" font-weight="800" font-style="italic" text-anchor="middle" fill="${ink}" font-family="inherit" letter-spacing=".5">${word}</text><path d="M${x + i * w + 4} ${y + h * 0.72}l3 -${h * 0.45}h2.4l-3 ${h * 0.45}z" fill="${ink}" opacity=".8"/>`;
    }).join("");
  const heli = (x, y, k, col) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22 -9H22" stroke="#39424f" stroke-width="1.2"/><path d="M0 -9v4" stroke="#39424f" stroke-width="2"/><path d="M-12 2Q-12 -6 0 -6Q9 -6 12 -1L30 -3L31 -8H34L33 0L12 4Q8 8 -4 8Q-12 7 -12 2Z" fill="${col}"/><path d="M-11 1Q-10 -5 -2 -5V1Z" fill="#bfe0f7"/><path d="M1 -4h5v4h-5z" fill="#bfe0f7"/><path d="M-9 11H8M-5 8v3M4 8v3" stroke="#39424f" stroke-width="1.2"/><circle cx="33" cy="-5" r="3.4" fill="none" stroke="#39424f" stroke-width=".7"/><path d="M12 1.6L32 -1.4" stroke="#fff" opacity=".6"/></g>`;
  const birds = (x, y) => `<path d="M${x} ${y}q3 -3 5 0q2 -3 5 0M${x + 16} ${y + 5}q2.4 -2.4 4 0q1.6 -2.4 4 0M${x + 22} ${y - 5}q2 -2 3.4 0q1.4 -2 3.4 0" fill="none" stroke="#5c687a" stroke-width=".9" stroke-linecap="round"/>`;
  const cameraman = (c, x, y, k = 0.4, flip = 1) => figure(c, x, y, k, "push", { shirt: "#39424f", shorts: "#1b2433", trousers: true, sleeves: true, trim: "#5c687a", head: "cap", flip, extra: '<path d="M34 -44L24 0M34 -44L46 0M34 -44V0" stroke="#1b2433" stroke-width="2.4"/><rect x="20" y="-60" width="26" height="15" rx="2" fill="#1b2433"/><rect x="45" y="-57" width="10" height="9" fill="#39424f"/><circle cx="24" cy="-56" r="1.6" fill="#ff3b30"/>' });
  const mast = (c, x, on, { top = 6, foot = 84, flip = 1 } = {}) =>
    (on ? glow("#fff3c4", x + 3 * flip, top + 6, 46, 34, c.stars ? 0.75 : 0.32) : "") +
    `<path d="M${x - 1.6} ${foot}L${x - 0.8} ${top + 8}h1.6L${x + 1.6} ${foot}Z" fill="url(#dh-line)"/><path d="M${x - 5} ${foot}h10v-3h-10zM${x - 3} ${foot - 3}l2 -8M${x + 3} ${foot - 3}l-2 -8" fill="${c.line}" stroke="${c.line}" stroke-width=".7"/><path d="M${x + 2.4} ${foot - 8}V${top + 12}" stroke="${c.line}" stroke-width=".5" stroke-dasharray="1 2"/>` +
    `<g transform="translate(${x} ${top}) rotate(${-7 * flip})"><rect x="-13" y="-4" width="26" height="14" rx="1.5" fill="#39424f"/>` +
    [0, 1, 2, 3].map((i) => [0, 1].map((j) => `<circle cx="${-9 + i * 6}" cy="${-0.2 + j * 6}" r="2.2" fill="${on ? "#fff9dc" : "#8c97a6"}" stroke="#222a35" stroke-width=".5"/>`).join("")).join("") + "</g>";
  const led = (x, y, w, h, inner, legs = "") =>
    legs + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#141a24" stroke="#46536a" stroke-width="1"/><path d="M${x + 3} ${y + 1.6}h${w - 6}" stroke="#fff" opacity=".16"/>` + inner;
  const ledText = (x, y, text, fill, size = 9, anchor = "middle") =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="${anchor}" fill="${fill}" font-family="ui-monospace,'Roboto Mono',Menlo,monospace">${esc(text)}</text>`;
  // The board of a match: a color for each side, the score, the clock.
  const scoreboard = (c, x, y, st, { home, away, clock = "clock", posts = true, w = 86 } = {}) =>
    led(x, y, w, 30,
      `<rect x="${x + 5}" y="${y + 6}" width="15" height="11" rx="1.5" fill="${home}"/><rect x="${x + w - 20}" y="${y + 6}" width="15" height="11" rx="1.5" fill="${away}"/>` +
      `<path d="M${x + 5} ${y + 11.5}h15M${x + w - 20} ${y + 11.5}h15" stroke="#fff" opacity=".28" stroke-width="2"/>` +
      ledText(x + w / 2, y + 16, given(st.score) ? st.score : "– : –", "#ffd36b", 12.5) + ledText(x + w / 2, y + 26, given(st[clock]) ? st[clock] : "", "#8fe3b0", 7.6),
      posts ? `<path d="M${x + 14} ${y + 28}V84M${x + w - 14} ${y + 28}V84" stroke="${c.line}" stroke-width="3"/><path d="M${x + 14} ${y + 44}L${x + w - 14} ${y + 34}" stroke="${c.line}" stroke-width=".8"/>` : "");
  const turf = (a, b, line = "#f4f8ee", w = 44) =>
    `<rect x="0" y="78" width="1600" height="12" fill="${a}"/>` +
    Array.from({ length: Math.ceil(1600 / (w * 2)) }, (_, i) => `<path d="M${i * w * 2} 90l5 -12h${w}l-5 12z" fill="${b}"/>`).join("") + `<path d="M0 78.4H1600" stroke="${line}" stroke-width="1" opacity=".85"/>`;
  const shadow = (x, y, rx, ry = 2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0a1420" opacity=".28"/>`;

  // ---- Motorsport ----
  const wheel = (x, r, band) =>
    `<g transform="translate(${x} ${-r})"><circle r="${r}" fill="#15171b"/><circle r="${r - 3}" fill="#22252b"/><circle r="${r - 7}" fill="none" stroke="${band}" stroke-width="2.6" stroke-dasharray="${(r - 7) * 2.2} ${(r - 7) * 0.94}" stroke-dashoffset="${(r - 7) * 0.6}"/>` +
    `<circle r="${r - 12}" fill="#0c0d10"/><circle r="${r - 13.5}" fill="#4a505b"/><circle r="${r - 16}" fill="#2a2e36"/>` +
    [0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => `<path d="M0 -4V${-(r - 14)}" stroke="#8d96a4" stroke-width="2" transform="rotate(${a})"/>`).join("") +
    `<circle r="5" fill="#b9c1cc"/><circle r="2" fill="#c8372d"/><path d="M${-r * 0.72} ${-r * 0.6}A${r * 0.94} ${r * 0.94} 0 0 1 ${r * 0.3} ${-r * 0.89}" fill="none" stroke="#fff" stroke-width="2" opacity=".22"/></g>`;
  // A single-seater seen from the side, in centimeters (560 long), its nose at the left.
  const singleSeater = (x, y, scale, { paint, trim, helmet = "#ffd23c", tyre = "#e23b32", n = "7", id }) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">` +
    `<linearGradient id="car-${id}" x2="0" y2="1"><stop stop-color="${tint(paint, 0.42)}"/><stop offset=".35" stop-color="${paint}"/><stop offset="1" stop-color="${tint(paint, -0.45)}"/></linearGradient>` +
    '<ellipse cx="285" cy="1" rx="292" ry="7" fill="#05080d" opacity=".38"/>' +
    // rear wing: far plate, planes, near plate
    `<path d="M470 -52L486 -84h8L484 -40Z" fill="#23262d"/><path d="M482 -96Q520 -88 556 -99V-90Q520 -80 484 -88Z" fill="${tint(trim, -0.1)}"/><path d="M478 -52Q512 -48 540 -56v6Q510 -42 478 -45Z" fill="#23262d"/>` +
    // far wheels
    '<circle cx="108" cy="-35" r="34" fill="#0d0e11"/><circle cx="468" cy="-35" r="35" fill="#0d0e11"/>' +
    // floor and diffuser
    '<path d="M150 -10L196 -16H430L486 -26L500 -10L486 -5H168Z" fill="#17191f"/><path d="M176 -7H470" stroke="#4d5563" stroke-width="2"/><path d="M196 -16V-28M206 -16V-30M216 -16V-31" stroke="#2f343d" stroke-width="4"/>' +
    // body: nose, tub, engine cover
    `<path d="M14 -20Q22 -31 58 -37L196 -64Q212 -67 222 -61L268 -58Q272 -84 286 -94Q296 -100 306 -95Q352 -82 396 -66T500 -42L494 -26L430 -18H200L150 -21L60 -20Q30 -14 14 -20Z" fill="url(#car-${id})"/>` +
    // sidepod with its undercut
    `<path d="M226 -52Q236 -58 262 -57L352 -54Q402 -46 448 -26L424 -18Q340 -22 262 -20Q246 -30 232 -34Z" fill="${tint(paint, -0.18)}"/><path d="M226 -52Q236 -58 262 -57L352 -54Q402 -46 448 -26Q392 -38 330 -42T229 -43Z" fill="${tint(paint, 0.12)}"/><path d="M225 -51L240 -53L246 -37L231 -35Z" fill="#0b0c0f"/>` +
    // livery
    `<path d="M20 -24Q30 -32 60 -36L196 -62L199 -56L62 -28Z" fill="${trim}"/><path d="M306 -95Q352 -82 396 -66T500 -42L498 -36Q440 -48 392 -58T300 -78Z" fill="${trim}"/><path d="M262 -20Q250 -28 236 -33L420 -26L424 -18Q340 -22 262 -20Z" fill="${trim}"/>` +
    `<path d="M340 -84L404 -78L470 -58L470 -50L396 -66Z" fill="${tint(paint, -0.25)}"/>` +
    `<text x="374" y="-40" font-size="24" font-weight="800" font-style="italic" fill="#fff" text-anchor="middle" font-family="inherit" transform="rotate(6 374 -40)">${esc(n)}</text>` +
    // cockpit, driver, halo, air intake
    `<path d="M206 -63Q224 -58 268 -58L270 -66Q240 -72 212 -66Z" fill="#0b0c0f"/><path d="M228 -64Q228 -84 246 -85Q264 -84 264 -64Z" fill="${helmet}"/><path d="M227 -76Q236 -80 247 -77V-70Q236 -69 228 -70Z" fill="#141a26"/><path d="M229 -75Q235 -78 241 -76" stroke="#9fd0ff" stroke-width="1.6" fill="none"/><path d="M250 -85Q258 -80 262 -68" stroke="${trim}" stroke-width="3" fill="none"/>` +
    '<path d="M200 -65Q208 -84 226 -87Q252 -92 284 -82" fill="none" stroke="#1b1e25" stroke-width="6" stroke-linecap="round"/><path d="M203 -68Q211 -84 227 -88Q252 -93 282 -84" fill="none" stroke="#69717e" stroke-width="1.4"/><path d="M284 -91Q290 -96 298 -94L296 -80L280 -76Z" fill="#0b0c0f"/><path d="M288 -99h12l3 6h-16Z" fill="#23262d"/>' +
    '<path d="M203 -58l-7 -12h12l4 8" fill="#1b1e25"/>' +
    // front wing
    `<path d="M0 -8Q30 -13 74 -11L78 -6H2Z" fill="${tint(paint, -0.3)}"/><path d="M2 -14Q30 -21 70 -17L74 -12Q32 -15 2 -9Z" fill="${paint}"/><path d="M8 -20Q34 -29 64 -24L68 -18Q34 -22 8 -16Z" fill="${trim}"/><path d="M56 -28L82 -22L84 -5H60Z" fill="${tint(paint, -0.12)}"/><path d="M62 -23l15 4" stroke="#fff" opacity=".5" stroke-width="2"/>` +
    // suspension
    '<path d="M150 -50L100 -40M168 -30L104 -30M440 -42L462 -38" stroke="#1b1e25" stroke-width="4"/>' +
    wheel(104, 36, tyre) + wheel(464, 37, tyre) +
    // decals, panel lines, vents, antenna, mirror
    '<g fill="none" stroke="#0b0c0f" stroke-width="1.2" opacity=".45"><path d="M150 -54L156 -22M196 -63L200 -22M300 -96L310 -58M400 -66L404 -30M440 -56L444 -26"/><path d="M330 -70h16m-14 5h16m-14 5h16"/></g>' +
    `<path d="M246 -45h34l-4 8h-28z" fill="#fff"/><path d="M252 -41h20" stroke="${paint}" stroke-width="2.4"/><path d="M296 -44h26m-24 6h20" stroke="#fff" stroke-width="3" opacity=".85"/><path d="M96 -44l34 -7" stroke="#fff" stroke-width="3.4" opacity=".9"/><circle cx="168" cy="-44" r="9" fill="#fff"/><path d="M165 -40l4 -9l2 9" stroke="${paint}" stroke-width="2.4" fill="none"/>` +
    '<path d="M150 -58V-74" stroke="#1b1e25" stroke-width="1.6"/><path d="M60 -34Q130 -52 196 -62" stroke="#fff" stroke-width="1.6" opacity=".55" fill="none"/><path d="M318 -92Q360 -80 400 -64" stroke="#fff" stroke-width="1.6" opacity=".5" fill="none"/><path d="M214 -16v-10m8 9v-11m8 12v-13" stroke="#5c687a" stroke-width="2"/>' +
    `<path d="M492 -101H558Q562 -101 562 -96L556 -58Q553 -48 540 -46L516 -42Q520 -70 492 -80Z" fill="${paint}"/><path d="M492 -101H558Q562 -101 562 -96L561 -90L493 -92Z" fill="${trim}"/><path d="M528 -70l22 -4M526 -62l22 -4" stroke="#0b0c0f" opacity=".5" stroke-width="3"/><rect x="552" y="-34" width="7" height="12" rx="2" fill="#ff3b30"/><path d="M500 -30h52" stroke="#23262d" stroke-width="6"/>` +
    "</g>";
  const chequers = (x, y, cols, rows, s) => `<rect x="${x}" y="${y}" width="${cols * s}" height="${rows * s}" fill="#f7f8fa"/>` +
    Array.from({ length: cols * rows }, (_, k) => ((k % cols) + Math.floor(k / cols)) % 2 ? "" : `<rect x="${x + (k % cols) * s}" y="${y + Math.floor(k / cols) * s}" width="${s}" height="${s}" fill="#16181d"/>`).join("");
  const flagWave = (x, y, dir = 1) =>
    `<g transform="translate(${x} ${y}) scale(${dir} 1)"><path d="M0 0V44" stroke="#c9d0db" stroke-width="1.8" stroke-linecap="round"/><g>` +
    Array.from({ length: 24 }, (_, k) => {
      const i = k % 6, j = Math.floor(k / 6), s = 5;
      const h = (q) => Math.sin(q * 1.05) * 2.2;
      return `<path d="M${i * s + 1} ${(j * s + h(i)).toFixed(1)}L${(i + 1) * s + 1} ${(j * s + h(i + 1)).toFixed(1)}V${((j + 1) * s + h(i + 1)).toFixed(1)}L${i * s + 1} ${((j + 1) * s + h(i)).toFixed(1)}Z" fill="${(i + j) % 2 ? "#f7f8fa" : "#16181d"}"/>`;
    }).join("") + "</g></g>";
  const kerbs = (y, h, w = 14) => Array.from({ length: Math.ceil(1600 / w) }, (_, i) => `<rect x="${i * w}" y="${y}" width="${w}" height="${h}" fill="${i % 2 ? "#d8362d" : "#f4f5f7"}"/>`).join("");
  const track = (c) => {
    const n = c.stars;
    return `<rect x="0" y="70" width="1600" height="20" fill="${n ? "#2b3038" : "#6f7682"}"/><rect x="0" y="70" width="1600" height="1" fill="#fff" opacity=".6"/><g opacity="${n ? 0.72 : 1}">${kerbs(86, 4)}</g><path d="M0 86H1600" stroke="#000" opacity=".3" stroke-width=".7"/>` +
      `<path d="M0 79H1600" stroke="#000" opacity=".12" stroke-width="5"/><path d="M700 76.5Q900 75 1120 77.6T1600 76M760 81.6Q980 83.4 1180 81T1600 82.4M930 78.4h150m70 5.4h120" stroke="#0a0c10" stroke-width="1.5" opacity=".28" fill="none"/>` +
      Array.from({ length: 90 }, (_, i) => `<rect x="${640 + i * 10.6}" y="${72 + pick(i, 13)}" width="${1 + pick(i + 3, 3)}" height=".7" fill="${i % 2 ? "#fff" : "#000"}" opacity=".16"/>`).join("");
  };
  const catchFence = (c, y0, y1) => {
    const col = c.stars ? "#7a879d" : "#7c8898";
    return part(c, `<g stroke="${col}" stroke-width=".45" opacity=".55">${Array.from({ length: 116 }, (_, i) => `<path d="M${690 + i * 8} ${y0}l${y1 - y0} ${y1 - y0}M${690 + i * 8} ${y1}l${y1 - y0} -${y1 - y0}"/>`).join("")}</g>` +
      Array.from({ length: 21 }, (_, i) => `<path d="M${690 + i * 46} ${y1}V${y0}l-4 -3" stroke="${col}" stroke-width="1.4" fill="none"/>`).join("") + `<path d="M690 ${y0}H1600M690 ${(y0 + y1) / 2}H1600" stroke="${col}" stroke-width=".8"/>`);
  };
  const startLights = (c, x, w, lit, color) =>
    `<path d="M${x} 0V72M${x + w} 0V72" stroke="#39424f" stroke-width="5"/><path d="M${x + 1.4} 0V72M${x + w + 1.4} 0V72" stroke="#8c97a6" stroke-width="1"/><rect x="${x - 5}" y="2" width="${w + 10}" height="11" fill="#2a313c"/><path d="${Array.from({ length: Math.floor(w / 10) }, (_, i) => `M${x + i * 10} 13l5 -11l5 11`).join("")}" fill="none" stroke="#5c687a" stroke-width=".9"/>` +
    Array.from({ length: 5 }, (_, i) => {
      const lx = x + w / 2 - 42 + i * 21;
      const on = i < lit;
      return `<rect x="${lx - 6}" y="9" width="12" height="22" rx="2.4" fill="#12161d" stroke="#3c4657" stroke-width=".7"/>` + [15, 25].map((ly) => (on ? glow(color, lx, ly, 13, 12, 0.55) : "") + `<circle cx="${lx}" cy="${ly}" r="3.7" fill="${on ? color : "#3a2022"}"/>${on ? `<circle cx="${lx - 1}" cy="${ly - 1.2}" r="1.1" fill="#fff" opacity=".75"/>` : ""}`).join("");
    }).join("");
  const guardRail = (c, y = 62) => `<rect x="0" y="${y}" width="1600" height="3.4" fill="${c.stars ? "#596377" : "#c3cad4"}"/><rect x="0" y="${y + 4.4}" width="1600" height="3" fill="${c.stars ? "#465064" : "#aab3bf"}"/><path d="M0 ${y + 1}H1600" stroke="#fff" opacity=".45" stroke-width=".7"/>`;
  const grandstand = (c, x, w, colors, { roof = true, top = 18, rows = 5 } = {}) => {
    const n = c.stars, floor = top + 8 + rows * 6, frame = n ? "#54627f" : "#8c98a8";
    const aisles = Array.from({ length: Math.floor(w / 84) }, (_, i) => x + 42 + i * 84);
    return part(c, `<path d="M${x} ${floor + 8}V${top + 4}H${x + w}V${floor + 8}Z" fill="${n ? "#1b2230" : "#cfd6df"}"/>` +
      Array.from({ length: rows }, (_, r) => `<rect x="${x}" y="${top + 11 + r * 6}" width="${w}" height="1" fill="${n ? "#33405a" : "#aeb8c5"}"/>`).join("") +
      crowd(c, x + 2, top + 8, w - 6, rows, colors) +
      aisles.map((a, i) => `<rect x="${a - 3}" y="${top + 6}" width="6" height="${rows * 6 + 2}" fill="${n ? "#2b3650" : "#e6ebf1"}"/>${Array.from({ length: rows * 2 }, (_, r) => `<path d="M${a - 3} ${top + 8 + r * 3}h6" stroke="${n ? "#1b2230" : "#b4bfcd"}" stroke-width=".7"/>`).join("")}<path d="M${a - 3} ${top + 6}v${rows * 6 + 2}M${a + 3} ${top + 6}v${rows * 6 + 2}" stroke="#f4c430" stroke-width=".5"/>` + (i % 2 ? `<path d="M${a - 6} ${floor + 2}v-9h12v9z" fill="${n ? "#0d121c" : "#39424f"}"/><rect x="${a - 4}" y="${floor - 10}" width="8" height="2.6" fill="#22a45d"/>` : "")).join("") +
      `<rect x="${x}" y="${floor + 2}" width="${w}" height="8" fill="${n ? "#2b3650" : "#eef1f5"}"/><path d="M${x} ${floor}h${w}" stroke="${frame}" stroke-width=".9"/>` +
      Array.from({ length: Math.floor(w / 28) }, (_, i) => `<path d="M${x + 6 + i * 28} ${floor + 2.4}h20l-3 5.6h-14z" fill="${colors[i % colors.length]}" opacity=".9"/><path d="M${x + 11 + i * 28} ${floor + 4.6}h10" stroke="#fff" stroke-width=".8" opacity=".7"/>`).join("") +
      (roof
        ? `<path d="M${x} ${top + 4}h${w}v4h-${w}z" fill="#000" opacity=".2"/><path d="M${x - 12} ${top + 2}L${x + 4} ${top - 9}H${x + w - 4}L${x + w + 12} ${top + 2}Z" fill="${n ? "#3a465e" : "#f8fafc"}"/>` +
          Array.from({ length: Math.floor(w / 18) }, (_, i) => `<path d="M${x + 6 + i * 18} ${top - 9}L${x + 2 + i * 18} ${top + 2}" stroke="${n ? "#4c5a78" : "#d5dce5"}" stroke-width=".9"/>`).join("") +
          `<path d="M${x - 12} ${top + 2}H${x + w + 12}v2.4H${x - 12}Z" fill="${n ? "#54627f" : "#9ba7b6"}"/><path d="${Array.from({ length: Math.floor(w / 12) }, (_, i) => `M${x + i * 12} ${top + 4.4}l6 3.6l6 -3.6`).join("")}" fill="none" stroke="${frame}" stroke-width=".6"/>` +
          Array.from({ length: Math.floor(w / 60) + 1 }, (_, i) => `<path d="M${x + 4 + i * 60} ${top + 3}V${floor + 2}" stroke="${frame}" stroke-width="1.8"/><path d="M${x + 4 + i * 60} ${top + 11}l7 -7M${x + 4 + i * 60} ${top + 11}l-7 -7" stroke="${frame}" stroke-width=".9"/><circle cx="${x + 34 + i * 60}" cy="${top + 6}" r="1.4" fill="#fff4c9"/>`).join("") +
          Array.from({ length: Math.floor(w / 70) }, (_, i) => `<path d="M${x + 30 + i * 70} ${top - 9}v-8" stroke="${frame}" stroke-width=".9"/><path d="M${x + 30 + i * 70} ${top - 17}q4 -1.6 8 0v4.4q-4 -1.6 -8 0z" fill="${colors[i % colors.length]}"/>`).join("")
        : ""));
  };
  // The standings: a list of { name, gap, color }, or of names.
  const ranking = (st) => (Array.isArray(st.standings) ? st.standings : []).filter(given).map((r) => (typeof r === "object" ? r : { name: r }));
  const timingTower = (st, x, y) => {
    const rows = ranking(st).slice(0, 5);
    return led(x, y, 66, 62,
      `<rect x="${x}" y="${y}" width="66" height="11" rx="3" fill="#d8362d"/>` + ledText(x + 33, y + 8.4, given(st.lap) ? st.lap : "LAP", "#fff", 7.4) +
      rows.map((r, i) => `<rect x="${x + 4}" y="${y + 13.6 + i * 9.4}" width="58" height="8.2" rx="1" fill="#222b3a"/>${ledText(x + 10, y + 20.4 + i * 9.4, String(i + 1), "#fff", 7)}<rect x="${x + 15}" y="${y + 14.8 + i * 9.4}" width="2.4" height="5.8" fill="${teamColor(r.color, "#888")}"/>${ledText(x + 21, y + 20.4 + i * 9.4, String(r.name ?? "").slice(0, 6), "#fff", 7, "start")}${ledText(x + 60, y + 20.4 + i * 9.4, r.gap || "", "#8fe3b0", 6, "end")}`).join(""),
      `<path d="M${x + 33} ${y + 60}V72" stroke="#39424f" stroke-width="4"/>`);
  };

  // ---- More sports ----
  const bareSkin = (skin, o = {}) => ({ skin, shirt: skin, socks: skin, trim: skin, shoes: skin, vest: true, ...o });
  // A volleyball: the eighteen panels of a cube blown up into a sphere, seen from a corner.
  const VOLLEY = (() => {
    const s2 = Math.SQRT2, s6 = Math.sqrt(6), s3 = Math.sqrt(3), out = [];
    for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
      const a = -1 + k * 2 / 3, b = a + 2 / 3, line = [];
      for (let i = 0; i < 24; i++) {
        const e = (i % 6) / 6, q = i / 6 | 0;
        const u = [-1 + 2 * e, 1, 1 - 2 * e, -1][q], v = [a, a + (b - a) * e, b, b - (b - a) * e][q];
        const w = []; w[axis] = side; w[(axis + 1) % 3] = u; w[(axis + 2) % 3] = v;
        const m = Math.hypot(...w), X = (w[0] - w[1]) / s2 / m, Y = (2 * w[2] - w[0] - w[1]) / s6 / m, z = (w[0] + w[1] + w[2]) / s3 / m;
        const h = z < 0 ? 1 / Math.hypot(X, Y) : 1;
        line.push([X * h, -Y * h, z]);
      }
      if (line.some((q) => q[2] > .02)) out.push([k, line]);
    }
    return out.sort((q, r) => Math.max(...q[1].map((d) => d[2])) - Math.max(...r[1].map((d) => d[2])));
  })();
  const volleyball = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(14)" stroke="#8a6a12" stroke-width="${r * .05}" stroke-linejoin="round">${VOLLEY.map(([k, l]) => `<path d="M${l.map((q) => `${(q[0] * r).toFixed(2)} ${(q[1] * r).toFixed(2)}`).join("L")}z" fill="${["#ffd23c", "#2459bd", "#fff6da"][k]}"/>`).join("")}<circle r="${r}" fill="none" stroke="#5a4a1c" stroke-width="${r * .09}"/></g><ellipse cx="${x - r * .34}" cy="${y - r * .42}" rx="${r * .32}" ry="${r * .2}" fill="#fff" opacity=".4" transform="rotate(-35 ${x - r * .34} ${y - r * .42})"/>`;
  const times = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");
  // A dark hall that fades towards the title, so the title stays on the light side.
  const darkHall = (c, colors, id, drape) => `<linearGradient id="${id}" y2="1" x2="0"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient><rect x="${c.stars ? 0 : 744}" y="0" width="1600" height="90" fill="url(#${id})"/>` +
    // the hall opens behind a drape, so the title keeps its light wall
    times(7, (i) => `<linearGradient id="${id}-${i}" x2="1"><stop stop-color="${tint(drape, -0.45)}"/><stop offset=".4" stop-color="${tint(drape, 0.14)}"/><stop offset="1" stop-color="${tint(drape, -0.5)}"/></linearGradient><path d="M${716 + i * 7.4} 0h8.4Q${724 + i * 7.6} 46 ${718 + i * 6 + 8} 90h-8Q${716 + i * 7.6} 46 ${716 + i * 7.4} 0z" fill="url(#${id}-${i})"/>`) + `<path d="M708 0h70v4q-35 6 -70 0z" fill="${tint(drape, -0.2)}"/><path d="M708 4.4q35 6 70 0" stroke="#f4c430" stroke-width="1.4" fill="none"/><path d="M722 52q22 6 42 0" stroke="#f4c430" stroke-width="2" fill="none"/>`;
  const beam = (x, half, spread, color, o, bottom = 78) => `<linearGradient id="beam-${Math.round(x)}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity="${o}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient><path d="M${x - half} 6L${x - spread} ${bottom}H${x + spread}L${x + half} 6z" fill="url(#beam-${Math.round(x)})"/><path d="M${x - half - 2} 1h${half * 2 + 4}l-1.6 5.4h-${half * 2 + 0.8}z" fill="#2a313c"/><rect x="${x - half}" y="5.6" width="${half * 2}" height="1.8" fill="#fffbe6"/>`;
  const pine = (x, y, h, snowy, n) => `<path d="M${x} ${y}v${-h * 0.2}" stroke="#4a2f1b" stroke-width="${h * 0.07}"/>` + [0, 1, 2].map((i) => {
    const b = y - h * 0.12 - i * h * 0.24, w = h * (0.27 - i * 0.065), top = b - h * 0.4;
    return `<path d="M${x} ${top}L${x + w} ${b}Q${x} ${b + h * 0.05} ${x - w} ${b}z" fill="${n ? ["#143a2c", "#18452f", "#1d5238"][i] : ["#1f6b41", "#2a7d4b", "#379457"][i]}"/><path d="M${x} ${top}L${x + w} ${b}Q${x + w * 0.4} ${b + h * 0.03} ${x + w * 0.12} ${b + h * 0.03}z" fill="#000" opacity=".14"/>` + (snowy ? `<path d="M${x} ${top}L${x + w * 0.62} ${b - h * 0.15}Q${x + w * 0.2} ${b - h * 0.2} ${x} ${b - h * 0.13}T${x - w * 0.62} ${b - h * 0.15}z" fill="#fff" opacity="${n ? 0.75 : 0.97}"/>` : "");
  }).join("");
  const palm = (x, y, h, lean, n) => `<path d="M${x} ${y}Q${x + lean * 0.2} ${y - h * 0.5} ${x + lean} ${y - h}" stroke="${n ? "#5b4632" : "#9a7650"}" stroke-width="4" fill="none" stroke-linecap="round"/>${times(7, (i) => `<path d="M${x + lean * (i / 8) ** 1.6 - 2} ${y - h * (i / 8)}l4 -1" stroke="#5a3f28" stroke-width=".8"/>`)}<g transform="translate(${x + lean} ${y - h})">${[-168, -140, -100, -62, -28, 4, 24].map((a, i) => `<g transform="rotate(${a})"><path d="M0 0Q12 -7 26 2Q13 -1 0 0z" fill="${["#2f7d3c", "#3f9a4a", "#58b04e"][i % 3]}"/><path d="M4 -1.4l1 3m3 -3.6l1.4 3.4m2.8 -3.2l1.4 3.2m2.6 -2.6l1.2 2.8" stroke="#1f5a2c" stroke-width=".6"/></g>`).join("")}<circle cx="-1.6" cy="1.8" r="1.8" fill="#7a4a22"/><circle cx="2" cy="2.2" r="1.8" fill="#8f5a2c"/></g>`;
  const gull = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 -3Q-4 -6 0 0Q4 -6 9 -3Q4 -3 1 2.4h-2Q-4 -3 -9 -3z" fill="#fff" stroke="#8c97a6" stroke-width=".5"/><path d="M-9 -3l2.4 -.6M9 -3l-2.4 -.6" stroke="#39424f" stroke-width="1.2"/></g>`;
  const parasol = (x, y, a, b) => `<path d="M${x} ${y}L${x + 3} ${y - 34}" stroke="#f4f5f7" stroke-width="1.6"/><path d="M${x - 17} ${y - 29}Q${x + 3} ${y - 50} ${x + 23} ${y - 27}Q${x + 3} ${y - 33} ${x - 17} ${y - 29}z" fill="${a}"/><path d="M${x - 5} ${y - 30.6}Q${x - 3} ${y - 39} ${x + 3} ${y - 40}Q${x + 9} ${y - 38} ${x + 11} ${y - 30}Q${x + 3} ${y - 32} ${x - 5} ${y - 30.6}z" fill="${b}"/>`;
  const waves = (y, color, o, from = 640, step = 34) => times(Math.ceil((1600 - from) / step), (i) => `<path d="M${from + i * step + (pick(i + y, 9) - 4)} ${y + pick(i, 3) * 0.7}q4 -1.8 8 0t8 0" stroke="${color}" stroke-width="1" fill="none" opacity="${o}"/>`);
  const banner = (x, y, w, h, col, text, ink = "#fff") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${col}"/><path d="M${x} ${y + 0.6}h${w}" stroke="#fff" opacity=".35"/><text x="${x + w / 2}" y="${y + h * 0.74}" font-size="${h * 0.66}" font-weight="800" font-style="italic" fill="${ink}" text-anchor="middle" font-family="inherit" letter-spacing=".6">${text}</text>`;
  const gymWall = (n, a, b) => `<rect x="700" y="0" width="900" height="74" fill="${n ? a[1] : a[0]}"/><linearGradient id="gym-fade" x2="1"><stop stop-color="${n ? b[1] : b[0]}"/><stop offset="1" stop-color="${n ? b[1] : b[0]}" stop-opacity="0"/></linearGradient><rect x="700" y="0" width="110" height="74" fill="url(#gym-fade)"/>`;

  // A rally car: the drawing of the catalogue, turned to the left, with its plates, lights and crew.
  const YARIS_GLASS = "M336.2 97.5Q344 102 340.5 104.2L339.5 104.8Q336 107 328.5 107.0L326.5 107.0Q319 107 310.0 106.3L149.0 94.7Q140 94 131.1 92.5L125.9 91.5Q117 90 114.4 88.2L113.6 87.8Q111 86 111.0 83.4L111.0 82.6Q111 80 114.5 75.6L115.5 74.4Q119 70 127.5 67.0L130.5 66.0Q139 63 147.9 61.8L181.1 57.2Q190 56 199.0 56.2L234.0 56.8Q243 57 251.6 59.5L279.4 67.5Q288 70 295.8 74.5Z";
  // A car of the catalogue facing left, `cx` its middle: the usual one of the scene with its decoration, which follows the
  // panels of that body, or the `model` and `paint` asked for, bare. The drawn car when there is no internet access.
  const sportsCar = (st, usual, n, cx, y, w, decoration) => {
    const own = given(st.model) && st.model !== usual.model;
    const picture = dhCarImage({ car: own ? st.model : usual.model, paint: given(st.paint) ? st.paint : own ? undefined : usual.paint, redraw: st.redraw, night: n }, cx, y, w);
    return `<g transform="translate(${2 * cx} 0) scale(-1 1)">${picture ?? dhCityCar(cx, y, w)}</g>${picture && !own ? decoration : ""}`;
  };
  const rallyCar = (c, st, cx, y, w, n) => {
    const k = w / 508, col = teamColor(st.car_color, "#d8362d");
    const word = (x, yy, s, size, fill, rot = 0) => `<text x="${x}" y="${yy}" font-size="${size}" font-weight="800" font-style="italic" fill="${fill}" text-anchor="middle" font-family="inherit" transform="rotate(${rot} ${x} ${yy})">${s}</text>`;
    const crew = (x, cap) => `<g transform="translate(${x} 80)"><path d="M-22 36Q-20 14 0 12Q22 14 24 36z" fill="#1f4fa8"/><path d="M-6 14l10 20M8 14l-6 20" stroke="#d8362d" stroke-width="4"/><path d="M-15 2Q-16 -17 1 -18Q17 -17 16 2Q15 12 4 13H-9Q-15 11 -15 2z" fill="${cap}"/><path d="M-15 -6Q-6 -11 5 -8L4 2Q-6 4 -15 1z" fill="#141a26"/><path d="M-13 -5Q-6 -8 2 -6.6" stroke="#8fc7ff" stroke-width="1.6" fill="none"/></g>`;
    return sportsCar(st, { model: "toyota-gr-yaris", paint: "f4f5f7" }, n, cx, y, w,
      `<g transform="translate(${cx - w / 2 + 4 * k} ${y + w * 0.005 - 234 * k}) scale(${k})" opacity="${n ? 0.9 : 1}"><clipPath id="rally-glass"><path transform="translate(500 0) scale(-1 1)" d="${YARIS_GLASS}"/></clipPath><clipPath id="rally-body"><path d="M4 40H500V206H476V189a49 49 0 0 0 -98 0v17H146V189a49 49 0 0 0 -98 0v17H4z"/></clipPath>` +
      `<g clip-path="url(#rally-glass)">${crew(252, "#f4c430")}<path d="M206 112L216 84" stroke="#0b0d11" stroke-width="4"/><path d="M232 104Q220 110 212 100" stroke="#1f4fa8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M160 116L330 48M330 116L240 48" stroke="#c9d0db" stroke-width="3.4" opacity=".75"/><path transform="translate(500 0) scale(-1 1)" d="${YARIS_GLASS}" fill="#12263c" opacity=".28"/></g>` +
      `<g clip-path="url(#rally-body)"><path d="M60 116C150 104 260 112 340 104C400 98 440 74 470 62L474 98L452 100C420 112 380 128 330 136C250 146 160 142 66 122z" fill="${col}"/><path d="M66 122C160 142 250 146 330 136C380 128 420 112 452 100L446 110C420 120 380 138 330 145C250 155 156 152 74 130z" fill="#1b2433"/><path d="M150 176C230 166 310 172 378 160L374 196H160z" fill="${col}"/><path d="M150 172C230 162 310 168 378 156l-1 5C310 173 230 167 151 177z" fill="#f4c430"/></g>` +
      `<path d="M153 112Q152 180 160 195H317Q324 150 322 112Q321 98 317 92" stroke="#39424f" stroke-width="1.4" fill="none"/><path d="M284 120h22" stroke="#1b2433" stroke-width="5" stroke-linecap="round"/><path d="M182 98q2 -16 22 -14l0 16h-20z" fill="#f4f5f7" stroke="#1b2433" stroke-width="1.6"/>` +
      `<rect x="178" y="114" width="66" height="42" rx="3" fill="#fff" stroke="#1b2433" stroke-width="2"/><rect x="178" y="114" width="66" height="10" fill="#1b2433"/>${word(211, 122.4, "RALLY", 8.4, "#fff")}${word(211, 152, esc(st.number || "8"), 30, "#1b2433")}` +
      word(276, 190, "SPORT", 17, "#fff") + word(204, 190, "TEAM", 15, "#fff") + word(110, 134, "ENERGY", 13, "#fff", 8) + word(424, 112, "LIVE", 13, "#fff", -20) +
      // rear wing, roof scoop, lamp pod, mud flaps, hooks
      `<path d="M438 60L452 30M424 56L436 30" stroke="#1b2433" stroke-width="4"/><path d="M416 26L476 20L480 30L420 36z" fill="${col}"/><path d="M470 12h12v28h-12z" fill="#1b2433"/><path d="M262 46Q276 34 300 38L304 47z" fill="#1b2433"/><path d="M40 128Q50 104 92 104L98 122z" fill="#1b2433"/>` + [52, 67, 82].map((x, i) => `<ellipse cx="${x}" cy="${118 - i * 3}" rx="6.4" ry="8.6" fill="#fffbe6" stroke="#8c97a6" stroke-width="2"/>`).join("") + `<path d="M150 190l10 34h6v-34zM478 196l10 26h6v-28z" fill="#d8362d"/></g>` + (n ? glow("#fff3c4", cx - w / 2 + 14, y - 28, 40, 18, 0.7) : ""));
  };

  // A horse over a jump, looking to the right, and its rider.
  const horse = (c, x, y, k, coat, coatDark, rider) => {
    const leg = (pts, w, col, sock) => `<path d="M${pts[0].join(" ")}L${pts[1].join(" ")}" stroke="${col}" stroke-width="${w[0]}" stroke-linecap="round"/><path d="M${pts[1].join(" ")}L${pts[2].join(" ")}" stroke="${col}" stroke-width="${w[1]}" stroke-linecap="round"/><path d="M${pts[2].join(" ")}L${pts[3].join(" ")}" stroke="${sock}" stroke-width="${w[1] * 0.95}" stroke-linecap="round"/><path d="M${pts[3].join(" ")}l${(pts[3][0] - pts[2][0]) * 0.5} ${(pts[3][1] - pts[2][1]) * 0.5}" stroke="#1b1512" stroke-width="${w[1] * 1.35}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke-linejoin="round"><linearGradient id="horse" x2="0" y2="1"><stop stop-color="${tint(coat, 0.2)}"/><stop offset=".45" stop-color="${coat}"/><stop offset="1" stop-color="${coatDark}"/></linearGradient>` +
      leg([[46, -92], [22, -66], [2, -52], [-14, -40]], [15, 6.4], coatDark, coatDark) + leg([[126, -84], [152, -82], [142, -62], [130, -58]], [10, 5.4], coatDark, coatDark) +
      '<path d="M30 -106Q10 -116 0 -98Q-8 -84 -22 -80Q-10 -76 0 -80Q-4 -70 -12 -64Q8 -70 16 -88Q20 -98 32 -98z" fill="#2a1a10"/>' +
      '<path d="M118 -114C124 -128 138 -144 154 -152L157 -161L163 -152C172 -148 180 -138 189 -126C193 -120 190 -114 184 -113C178 -113 174 -117 167 -120C160 -121 156 -116 154 -108C151 -98 149 -90 142 -82C134 -73 120 -69 106 -69C90 -68 76 -74 64 -78C52 -74 38 -74 29 -84C22 -94 25 -108 40 -113C58 -119 78 -112 92 -111C102 -110 111 -110 118 -114Z" fill="url(#horse)" stroke="#2a1a10" stroke-width="1"/>' +
      `<path d="M44 -108Q56 -98 48 -82M132 -100Q126 -86 134 -76M100 -106Q112 -96 108 -76M160 -130Q152 -126 146 -112" stroke="#2a1a10" stroke-width="1" opacity=".45"/><path d="M50 -110Q70 -112 90 -106M126 -120Q136 -134 150 -144" stroke="#fff" stroke-width="2.6" opacity=".25" stroke-linecap="round"/>` +
      leg([[42, -90], [14, -72], [-8, -60], [-26, -50]], [18, 7], coat, "#f4f5f7") + leg([[130, -82], [162, -86], [156, -64], [144, -58]], [12, 6], coat, "#f4f5f7") +
      // mane in braids, eye, nostril, blaze
      '<path d="M116 -114Q126 -136 154 -153L150 -145Q132 -132 124 -114z" fill="#2a1a10"/>' + [[122, -124], [128, -133], [136, -141], [145, -148]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="#2a1a10"/>`).join("") +
      '<circle cx="169" cy="-138" r="2" fill="#120c08"/><circle cx="168.6" cy="-138.8" r=".6" fill="#fff"/><path d="M186 -120q2 1 1 3" stroke="#120c08" stroke-width="1.2"/><path d="M168 -147L186 -127L184 -124L165 -145z" fill="#fff" opacity=".85"/>' +
      // bridle, reins, girth, pad and saddle
      `<path d="M161 -150L166 -121M175 -141L172 -118M166 -128L178 -130" stroke="#1b1512" stroke-width="1.7"/><path d="M173 -119Q146 -112 124 -128" stroke="#1b1512" stroke-width="1.4"/><path d="M92 -108L98 -69" stroke="#1b1512" stroke-width="3"/><path d="M72 -112Q92 -106 108 -112L106 -88Q90 -82 74 -88z" fill="#fff" stroke="#c9d0db" stroke-width=".6"/><path d="M73 -91Q90 -85 106 -91" stroke="${rider}" stroke-width="2"/><path d="M74 -114Q90 -107 106 -116Q110 -112 104 -104L98 -92Q88 -96 78 -108z" fill="#4a2c18"/><path d="M93 -100L99 -80" stroke="#1b1512" stroke-width="1.6"/><path d="M95 -80h9v3h-9z" fill="#c9d0db"/></g>` +
      figure(c, x + 96 * k, y - 79 * k, 1.12 * k, "rider", { shirt: rider, shorts: "#f4f5f7", trousers: true, sleeves: true, head: "cap", trim: "#1b2433", shoes: "#1b1512", gloves: "#1b2433", collar: "#ffffff", extra: '<path d="M9 -21L4 -3" stroke="#1b1512" stroke-width="7" stroke-linecap="round"/>' });
  };

  // A racing yacht: hull, boom, battened mainsail, jib, crew on the rail.
  const yacht = (x, y, k, heel, hull, sail, num, kite = "") => `<g transform="translate(${x} ${y}) rotate(${heel}) scale(${k})">` +
    `<path d="M-2 -104L-40 -13L-2 -13Q-8 -56 -2 -104z" fill="${kite || "#eef2f6"}"/><path d="M-4 -92L-34 -14M-4 -76L-22 -14" stroke="#b9c3cf" stroke-width=".8"/>` +
    `<path d="M1 -112Q26 -62 36 -14L1 -16z" fill="${sail}"/><path d="M1 -112Q26 -62 36 -14L22 -15Q16 -66 1 -112z" fill="#000" opacity=".08"/><path d="M1 -92l9 .4M1 -74l17 .4M1 -56l23 1M1 -38l28 1.4" stroke="#8c97a6" stroke-width=".9"/><text x="12" y="-43" font-size="13" font-weight="800" fill="#1b2433" text-anchor="middle" font-family="inherit">${num}</text><path d="M3 -28Q18 -24 33 -25" stroke="${hull}" stroke-width="4"/>` +
    `<path d="M0 -114V-4" stroke="#39424f" stroke-width="2"/><path d="M0 -13H37" stroke="#39424f" stroke-width="2.2"/><path d="M0 -113L-44 -6M0 -113L46 -7" stroke="#5c687a" stroke-width=".5"/><path d="M0 -114l7 2.4 -7 2.4z" fill="#d8362d"/>` +
    [12, 22, 31].map((q, i) => `<path d="M${q - 4} -4q0 -8 4 -8t4 8z" fill="${["#f4c430", "#d8362d", "#f4c430"][i]}"/><circle cx="${q}" cy="-14.4" r="2.6" fill="${[S1, S3, S2][i]}"/><path d="M${q - 2.8} -15a2.8 2.8 0 0 1 5.6 0z" fill="#fff"/>`).join("") +
    `<path d="M-50 -7L48 -6Q46 6 36 8H-28Q-42 3 -50 -7z" fill="${hull}"/><path d="M-50 -7L48 -6L47.4 -3L-46 -4z" fill="#fff"/><path d="M-38 3Q0 5 40 3" stroke="#fff" stroke-width="1.2" opacity=".5"/><text x="8" y="3.6" font-size="7" font-weight="800" font-style="italic" fill="#fff" text-anchor="middle" font-family="inherit">SAIL TEAM</text></g>`;

  const scenes = {
    motorsport: {
      icon: "mdi:racing-helmet", accent: "red", bg: "sky", keys: ["live", "variant", "lap", "flag", "standings", "car_color", "countdown", "lights", "number", "rival_color"],
      draw: (c, st, p, mode, _h, _v, narrow) => {
        const a = teamColor(st.car_color, "#1f4fc4"), b = teamColor(st.rival_color, "#e8622a");
        const v = /^(grid|pit|race)$/.test(st.variant) ? st.variant : c.live || ranking(st).length ? "race" : "grid";
        if (v === "pit") {
          const box = (x, col, name) => `<path d="M${x} 70V22H${x + 150}V70Z" fill="${mode === "dark" ? "#171c26" : "#5b6472"}"/><path d="M${x + 6} 70V30H${x + 144}V70Z" fill="${mode === "dark" ? "#222a38" : "#e9edf2"}"/>` +
            `<rect x="${x}" y="13" width="150" height="15" fill="${col}"/><path d="M${x} 13h150v3H${x}Z" fill="#fff" opacity=".25"/>${svgText(x + 75, 24, name, "#fff", 9)}` +
            [0, 1, 2].map((i) => `<rect x="${x + 16 + i * 44}" y="31" width="30" height="2.6" rx="1" fill="#fffbe6"/>${glow("#fff6d0", x + 31 + i * 44, 33, 24, 14, 0.5)}`).join("") +
            `<path d="M${x + 6} 58h138" stroke="${col}" stroke-width="3" opacity=".8"/>`;
          const stack = (x, band) => [0, 1, 2].map((i) => `<rect x="${x}" y="${63.4 - i * 7}" width="22" height="6.6" rx="2.2" fill="#1a1c21"/><path d="M${x + 2} ${66.7 - i * 7}h18" stroke="${band}" stroke-width="1.3"/>`).join("");
          return stars(c, [[700, 14, 1.1], [820, 22, 1]]) + sun(c, narrow, 820, 26, 11) + cloudBank(700, 30, .8) +
            `<rect x="880" y="6" width="720" height="8" fill="${mode === "dark" ? "#303a4c" : "#f5f7fa"}"/><path d="M880 14h720" stroke="${c.line}" stroke-width="1"/><path d="M868 14L880 6v64h-6z" fill="${mode === "dark" ? "#2a3342" : "#cbd3dd"}"/>` +
            box(886, b, "BOX 12") + box(1040, a, "BOX 11") + box(1194, "#2b8f5b", "BOX 10") + box(1348, "#6b3fc0", "BOX 9") +
            // tool wall, screens
            `<rect x="1052" y="36" width="24" height="15" rx="1" fill="#141a24"/><path d="M1055 47l4 -5 4 3 5 -7 5 4" fill="none" stroke="#6ee7a8" stroke-width="1.2"/><rect x="1150" y="36" width="28" height="15" rx="1" fill="#141a24"/><path d="M1153 40h14m-14 4h20m-20 4h10" stroke="#79a6f6" stroke-width="1.2"/>` +
            // shelves, banners and mechanics inside
            [886, 1194, 1348].map((x, i) => `<rect x="${x + 14}" y="38" width="34" height="18" fill="${mode === "dark" ? "#141a24" : "#cfd6df"}"/><path d="M${x + 14} 44h34m-34 6h34" stroke="#5c687a" stroke-width="1"/><path d="M${x + 17} 43v-4m4 4v-3m5 3v-4m4 10v-4m-9 4v-3m18 -3v-4m0 10v-4m-22 9v-4m12 4v-4" stroke="${["#e8622a", "#2b8f5b", "#6b3fc0"][i]}" stroke-width="2.4"/><rect x="${x + 58}" y="37" width="30" height="17" rx="1" fill="#141a24"/><path d="M${x + 61} 49l5 -6 5 3 6 -7 8 6" stroke="#79a6f6" fill="none" stroke-width="1.1"/><path d="M${x + 61} 51.6h24" stroke="#6ee7a8" stroke-width=".7"/><rect x="${x + 100}" y="60" width="26" height="10" rx="1" fill="#c8302a"/><path d="M${x + 100} 63.4h26m-26 3.2h26" stroke="#000" opacity=".35"/><circle cx="${x + 104}" cy="70.6" r="1.4" fill="#111"/><circle cx="${x + 122}" cy="70.6" r="1.4" fill="#111"/>`).join("") +
            figure(c, 966, 71, .4, "stand", { shirt: b, shorts: "#1b2433", trousers: true, sleeves: true, head: "cap", trim: "#f4f5f7" }) + figure(c, 1262, 71, .4, "push", { shirt: "#2b8f5b", shorts: "#1b2433", trousers: true, sleeves: true, head: "cap", trim: "#f4f5f7", flip: -1 }) + figure(c, 1306, 71, .4, "stand", { shirt: "#2b8f5b", shorts: "#1b2433", trousers: true, sleeves: true, head: "cap", trim: "#f4f5f7", flip: -1 }) +
            // the pit wall and its timing screens
            `<rect x="746" y="56" width="96" height="16" fill="${mode === "dark" ? "#3a465e" : "#e6ebf1"}"/><path d="M746 56h96v2h-96z" fill="${a}"/><path d="M752 56V34h82v22" fill="none" stroke="#5c687a" stroke-width="2"/><path d="M744 34L752 27h82l8 7z" fill="${a}"/><path d="M752 30h82" stroke="#fff" opacity=".4"/>${[756, 782, 808].map((x) => `<rect x="${x}" y="38" width="22" height="13" rx="1" fill="#141a24"/><path d="M${x + 3} 42h12m-12 3h16m-16 3h9" stroke="#6ee7a8" stroke-width="1"/>`).join("")}` +
            track(c) + `<path d="M0 72.5H1600" stroke="#ffd23c" stroke-width="1.2" opacity=".85"/>` +
            stack(1012, "#e23b32") + stack(988, "#ffd23c") + stack(1206, "#f4f5f7") +
            `<path d="M1048 82h12l5 -7" stroke="#d8362d" stroke-width="2.4" fill="none"/><path d="M1188 82h14l6 -20" stroke="#d8362d" stroke-width="2.4" fill="none"/><circle cx="1202" cy="82" r="2.4" fill="#1a1c21"/>` +
            part(c, singleSeater(1056, 82, 0.235, { paint: a, trim: "#f4c430", id: "pa", n: st.number || "7" })) +
            // the crew at the wheels, the jacks and the stop sign
            figure(c, 1064, 85, .44, "crouch", { shirt: a, shorts: a, trousers: true, sleeves: true, head: "full", trim: "#f4c430", gloves: "#1b2433", extra: '<path d="M26 -28h16v7h-9v8h-5z" fill="#e8622a"/>' }) + figure(c, 1184, 85, .44, "crouch", { shirt: a, shorts: a, trousers: true, sleeves: true, head: "full", trim: "#f4c430", gloves: "#1b2433", flip: -1, extra: '<path d="M26 -28h16v7h-9v8h-5z" fill="#e8622a"/>' }) +
            figure(c, 1216, 84, .5, "push", { shirt: a, shorts: a, trousers: true, sleeves: true, head: "full", trim: "#f4c430", flip: -1 }) +
            figure(c, 1030, 85, .52, "signal", { shirt: a, shorts: a, trousers: true, sleeves: true, head: "full", trim: "#f4c430", extra: '<path d="M18 -99L34 -58" stroke="#c9d0db" stroke-width="2.4"/><circle cx="38" cy="-49" r="11" fill="#d8362d" stroke="#fff" stroke-width="2"/><path d="M33 -49h10" stroke="#fff" stroke-width="3"/>' }) +
            `<g transform="translate(1246 72)"><rect x="0" y="-9" width="12" height="17" rx="2" fill="#d8362d"/><path d="M2 -5h8M6 -9v-3h5" stroke="#fff" stroke-width="1.2" fill="none"/></g>` +
            (given(st.countdown) ? led(1088, 30, 60, 14, ledText(1118, 40.6, st.countdown, "#ffd36b", 9.5)) : "") +
            [1276, 1300, 1324].map((x) => `<path d="M${x - 9} 84h18l-1.4 -2.4h-15z" fill="#c24a18"/><path d="M${x - 6} 82l4 -14h4l4 14z" fill="#e8622a"/><path d="M${x - 3.6} 74h7.2M${x - 5} 78.6h10" stroke="#fff" stroke-width="2"/>`).join("");
        }
        if (v === "race") {
          const smoke = (x, y) => [0, 1, 2, 3].map((i) => `<path d="M${x + i * 7} ${y - 3 - i * 5}h${34 - i * 5}" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="${(mode === "dark" ? 0.32 : 0.75) - i * 0.06}"/>`).join("");
          const flag = { green: "#22a45d", yellow: "#f6c915", red: "#e23b32", blue: "#2f6fe0", white: "#f7f8fa", sc: "#f6c915" }[String(st.flag || "green").toLowerCase()] || "#22a45d";
          return stars(c, [[700, 14, 1.1], [820, 22, 1], [960, 10, 1.3], [1270, 14, 1]]) + sun(c, narrow, 760, 24, 11) + cloudBank(842, 20, .8) + cloudBank(1200, 14, .9) +
            hills(c, "M0 74 Q175 60 350 68 T700 56 T1050 58 T1400 50 V90 H0z") +
            [724, 744, 768, 1240, 1262, 1288, 1326].map((x, i) => `<path d="M${x} 62V44" stroke="#5a3c22" stroke-width="2"/><ellipse cx="${x}" cy="${44 - (i % 3)}" rx="${9 + (i % 3) * 2}" ry="${11 + (i % 2) * 3}" fill="url(#dh-leaf)"/>`).join("") +
            grandstand(c, 1030, 180, [a, b, "#f4f5f7", "#f4c430", "#d8362d"], { top: 20, rows: 4 }) +
            // a big wheel, a TV tower, the fence
            `<g transform="translate(980 38)"><path d="M-9 28L0 0L9 28" stroke="#5c687a" stroke-width="2" fill="none"/><circle r="24" fill="none" stroke="${mode === "dark" ? "#a98bf0" : "#6b3fc0"}" stroke-width="1.6"/><circle r="20" fill="none" stroke="#8c97a6" stroke-width=".7"/>${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30})"><path d="M0 0V-24" stroke="#8c97a6" stroke-width=".7"/><circle cy="-25" r="2.9" fill="${["#d8362d", "#f4c430", "#2459bd", "#22a45d"][i % 4]}"/></g>`).join("")}<circle r="3" fill="#f4f5f7"/></g>` +
            catchFence(c, 42, 63) + hoardings(690, 54, 9, 54, 12, ["#1b2433", "#f4f5f7", "#d8362d", "#1f4fc4", "#f4c430"]) + guardRail(c) + track(c) + heli(1286, 20, .6, "#2459bd") +
            // tyre barrier
            Array.from({ length: 11 }, (_, i) => [0, 1].map((j) => `<ellipse cx="${772 + i * 7.4}" cy="${70 - j * 5}" rx="4" ry="2.8" fill="${(i + j) % 3 ? "#1a1c21" : "#d8362d"}" stroke="#5c687a" stroke-width=".5"/>`).join("")).join("") +
            figure(c, 826, 84, .46, "signal", { shirt: "#e8622a", shorts: "#e8622a", trousers: true, sleeves: true, head: "cap", trim: "#f4f5f7", extra: `<path d="M18 -99V-60" stroke="#c9d0db" stroke-width="2"/><path d="M18 -100q10 -5 20 0t18 0v20q-9 5 -18 0t-20 0z" fill="${flag}"/>` }) + cameraman(c, 780, 84, .44) +
            // marshal panel in the color of the flag
            `<path d="M868 70V40" stroke="#39424f" stroke-width="3"/>${glow(flag, 868, 30, 34, 26, mode === "dark" ? 0.6 : 0.35)}<rect x="852" y="18" width="32" height="24" rx="2.5" fill="#12161d"/><rect x="855" y="21" width="26" height="18" fill="${flag}"/><g fill="#000" opacity=".18">${Array.from({ length: 5 }, (_, i) => `<rect x="${859 + i * 4.6}" y="21" width=".9" height="18"/>`).join("")}</g>` +
            timingTower(st, 904, 6) +
            `<g stroke="#ffb23c" stroke-linecap="round" stroke-width="1.1">${Array.from({ length: 12 }, (_, i) => `<path d="M${1112 + i * 4} ${82 - pick(i, 7)}l${3 + pick(i + 2, 4)} -${1 + pick(i, 3)}"/>`).join("")}</g>` + smoke(1122, 79) + moving(c, "rumble", part(c, singleSeater(990, 83, 0.225, { paint: a, trim: "#f4c430", id: "ra", n: "7" }))) +
            smoke(1296, 79) + moving(c, "rumble", part(c, singleSeater(1166, 83, 0.225, { paint: b, trim: "#1b2433", id: "rb", n: "24", helmet: "#f4f5f7", tyre: "#ffd23c" })));
        }
        const lit = given(st.lights) ? Number.parseInt(st.lights, 10) || 0 : 5;
        const grid = (x) => `<path d="M${x} 74h-9v12" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/>`;
        return stars(c, [[700, 14, 1.1], [820, 22, 1], [1350, 10, 1.3]]) + sun(c, narrow, 748, 26, 12) + cloudBank(842, 24, .9) +
          hills(c, "M0 74 Q175 60 350 68 T700 60 T1050 66 T1400 58 V90 H0z") +
          grandstand(c, 940, 440, [a, b, "#f4f5f7", "#f4c430", "#d8362d", "#22a45d"], { top: 15, rows: 5 }) +
          [886, 906].map((x, i) => `<path d="M${x} 66V24" stroke="#c9d0db" stroke-width="1.4"/><path d="M${x} 24q7 -3 14 0t12 0v9q-6 2 -12 0t-14 0z" fill="${i ? b : a}"/>`).join("") +
          catchFence(c, 44, 62) + hoardings(700, 51, 9, 58, 4, ["#1b2433", "#d8362d", "#f4f5f7", "#1f4fc4"], 2) + guardRail(c, 60) + track(c) + chequers(1003, 71, 2, 5, 3) +
          startLights(c, 1000, 330, lit, "#ff2d23") +
          heli(700, 34, .62, "#d8362d") + birds(800, 44) +
          figure(c, 946, 84, .5, "signal", { shirt: "#e8622a", shorts: "#e8622a", trousers: true, sleeves: true, head: "cap", trim: "#f4f5f7" }) + flagWave(955, 32, -1) + cameraman(c, 900, 84, .46) +
          [1010, 1160].map((q, i) => `<path d="M${q + 1} 60v-14" stroke="#c9d0db" stroke-width="1.2"/><rect x="${q - 7}" y="36" width="17" height="11" rx="1.4" fill="${i ? b : a}"/>${svgText(q + 1.5, 44.6, i ? "P2" : "P1", "#fff", 8)}`).join("") +
          figure(c, 1158, 80, .43, "crouch", { shirt: a, shorts: a, trousers: true, sleeves: true, head: "full", trim: "#f4c430", flip: -1 }) + figure(c, 1312, 80, .43, "stand", { shirt: b, shorts: "#1b2433", trousers: true, sleeves: true, head: "full", trim: "#f4f5f7", flip: -1 }) +
          grid(1024) + grid(1176) +
          part(c, singleSeater(1018, 83, 0.245, { paint: a, trim: "#f4c430", id: "ga", n: st.number || "7" })) + part(c, singleSeater(1172, 83, 0.245, { paint: b, trim: "#1b2433", id: "gb", n: "24", helmet: "#f4f5f7", tyre: "#ffd23c" }));
      },
    },
    soccer: {
      icon: "mdi:soccer", accent: "green", bg: "sky", keys: ["live", "score", "clock", "home_color", "away_color"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const home = teamColor(st.home_color, "#2459bd"), away = teamColor(st.away_color, "#d8362d"), on = c.live, n = mode === "dark";
        const net = `<g stroke="${n ? "#aeb9ca" : "#ffffff"}" stroke-width=".7" opacity="${n ? .55 : .95}">` + Array.from({ length: 17 }, (_, i) => `<path d="M${1212 + i * 6} 35L${1221 + i * 5.4} 74"/>`).join("") + Array.from({ length: 8 }, (_, i) => `<path d="M${1212 + i * 1.1} ${35 + i * 5.4}H${1309}"/>`).join("") + "</g>";
        return stars(c, [[720, 14, 1.1], [850, 10, 1]]) + (on && n ? "" : sun(c, narrow, 760, 26, 12)) + cloudBank(836, 18, .85) +
          mast(c, 906, on, { top: 10, foot: 78 }) + mast(c, 1378, on, { top: 10, foot: 78, flip: -1 }) +
          grandstand(c, 934, 420, [home, home, away, "#f4f5f7", home], { top: 17, rows: 6 }) +
          hoardings(760, 67, 11, 60, 12, [home, "#f4f5f7", away, "#1b2433", "#f4c430"]) +
          turf(n ? "#1f5a35" : "#58a843", n ? "#1a4d2d" : "#4b993a") +
          scoreboard(c, 966, 12, st, { home, away, posts: false }) + `<path d="M980 12V4M1038 12V4" stroke="${c.line}" stroke-width="1.6"/>` +
          // goal
          `<path d="M1208 33H1312V74H1218Z" fill="#fff" opacity=".1"/>${net}<path d="M1208 82V32H1314V82" fill="none" stroke="#24303f" stroke-width="4.6" opacity=".2"/><path d="M1207 82V31.6H1313V82" fill="none" stroke="#fff" stroke-width="3.8"/><path d="M1208.4 82V33M1314.4 82V33" stroke="#b4bfcd" stroke-width="1"/>` +
          // penalty area, dugout, players
          '<path d="M1120 78.6L1086 90M1386 78.6L1410 90M1190 78.6L1180 83H1346L1338 78.6" stroke="#fff" stroke-width="1.3" fill="none" opacity=".85"/>' +
          `<path d="M846 80V62Q846 56 854 56H900Q908 56 910 62L914 80" fill="#bfe0f7" opacity="${n ? .28 : .6}"/><path d="M846 80V62Q846 56 854 56H900Q908 56 910 62L914 80" fill="none" stroke="${home}" stroke-width="2"/><path d="M850 74h58" stroke="#39424f" stroke-width="2.4"/>` + [858, 874, 890].map((x, i) => figure(c, x, 81, .36, "sit", { shirt: i === 1 ? "#1b2433" : home, shorts: "#1b2433", hair: [H2, H4, H1][i], skin: [S1, S2, S4][i] })).join("") +
          figure(c, 1078, 83, .43, "stand", { shirt: "#1b2433", shorts: "#1b2433", trim: "#f4c430", hair: "#8a8f98", extra: '<path d="M8 -52l8 -4 2 5 -8 4z" fill="#f4c430"/>' }) +
          figure(c, 1262, 82, .5, "keep", { shirt: "#f4c430", shorts: "#1b2433", trim: "#1b2433", gloves: "#22a45d", number: "1", flip: -1 }) + figure(c, 1192, 85, .54, "run", { shirt: away, number: "4", hair: H4, skin: S2, flip: -1 }) +
          figure(c, 1128, 86, .58, "kick", { shirt: home, number: "9", skin: S3, hair: H1 }) +
          // corner flag, ball
          `<path d="M942 86V60" stroke="#f4c430" stroke-width="1.6"/><path d="M942 60q7 -2 13 2.4q-7 3 -13 5z" fill="${away}"/>` +
          shadow(1158, 86, 7) + shadow(1128, 86.6, 14) + shadow(1192, 86, 13) +
          `<path d="M1150 73l-8 3m10 1l-7 4" stroke="#fff" stroke-width="1" opacity=".7"/>` + moving(c, "hop", `<g transform="translate(1159 70) scale(.58)"><circle r="10.4" fill="#f7f8fa"/><circle r="10.4" fill="url(#dh-white)" opacity=".55"/><path d="M0 -4.4L4.2 -1.3 2.6 3.6H-2.6L-4.2 -1.3Z" fill="#1b2433"/><path d="M0 -4.4V-8M4.2 -1.3L8 -2.8M2.6 3.6L5 7M-2.6 3.6L-5 7M-4.2 -1.3L-8 -2.8" stroke="#1b2433" stroke-width="1"/><path d="M-3.4 -9.7H3.4L0 -7.4ZM9.2 -4.8L10.2 1.4 7.2 -2.4ZM7.4 7.2L2.6 9.9 4.6 6.4ZM-7.4 7.2L-2.6 9.9 -4.6 6.4ZM-9.2 -4.8L-10.2 1.4 -7.2 -2.4Z" fill="#1b2433"/><circle r="10.4" fill="none" stroke="#5c687a" stroke-width=".7"/></g>`);
      },
    },
    tennis: {
      icon: "mdi:tennis", accent: "amber", bg: "sky", keys: ["live", "home", "away", "home_color", "away_color", "home_sets", "away_sets", "surface"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", surface = (/^(clay|grass|hard)$/.test(st.surface) ? st.surface : "clay");
        const court = { clay: n ? ["#7d3f22", "#8f4a2a"] : ["#cf6b38", "#dc7b46"], grass: n ? ["#1f5a35", "#266a3f"] : ["#58a843", "#68b651"], hard: n ? ["#1f4279", "#264d8b"] : ["#3b76c4", "#4a86d4"] }[surface];
        const racket = (x, y, r, col) => `<g transform="translate(${x} ${y}) rotate(${r})"><g stroke="#f3f0dc" stroke-width=".6">${[-6, -3, 0, 3, 6].map((i) => `<path d="M${i} -45V-21M-9 ${-33 + i * 1.7}H9"/>`).join("")}</g><ellipse cy="-33" rx="9.6" ry="13" fill="none" stroke="${col}" stroke-width="2.8"/><path d="M-7 -41Q-4 -45 1 -45.6" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/><path d="M-5 -22L-1 -13M5 -22L1 -13" stroke="${col}" stroke-width="2.2"/><path d="M0 -14V1" stroke="#1b2433" stroke-width="4" stroke-linecap="round"/><path d="M-2 -9l4 -2m-4 5l4 -2m-4 5l4 -2" stroke="#8c97a6" stroke-width=".7"/></g>`;
        const ball = (x, y, r = 4.6) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#d8ee3f"/><path d="M${-r * .8} ${-r * .6}Q0 0 ${-r * .5} ${r * .86}M${r * .8} ${-r * .6}Q${r * .1} 0 ${r * .6} ${r * .8}" fill="none" stroke="#fff" stroke-width=".9"/><circle r="${r}" fill="none" stroke="#8fa31e" stroke-width=".5"/></g>`;
        return stars(c, [[720, 14, 1.1], [850, 10, 1]]) + sun(c, narrow, 772, 24, 12) + cloudBank(868, 20, .85) +
          // trees behind the windscreen
          Array.from({ length: 13 }, (_, i) => `<ellipse cx="${920 + i * 40}" cy="${34 + (i % 3) * 3}" rx="25" ry="${17 + (i % 2) * 4}" fill="url(#dh-hedge)"/>`).join("") +
          crowd(c, 902, 24, 480, 2, ["#f4f5f7", "#2459bd", "#d8362d", "#f4c430", "#7fc4e8"], { rise: 6, step: 7 }) + `<rect x="900" y="38" width="700" height="38" fill="${n ? "#173a2c" : "#2f7a55"}"/><path d="M900 38.6h700" stroke="#fff" opacity=".5"/>` + Array.from({ length: 15 }, (_, i) => `<path d="M${900 + i * 48} 36v40" stroke="${n ? "#0f271e" : "#23603f"}" stroke-width="1.6"/>`).join("") +
          ["OPEN", "SPORT", "FAIR PLAY"].map((w, i) => `<text x="${[1062, 1206, 1330][i]}" y="56" font-size="10" font-weight="800" letter-spacing="1.5" text-anchor="middle" fill="#fff" opacity=".55" font-family="inherit">${w}</text>`).join("") +
          `<rect x="0" y="74" width="1600" height="16" fill="${court[0]}"/><rect x="900" y="77" width="700" height="13" fill="${court[1]}"/><path d="M900 79H1600M900 77.4L880 90" stroke="#fff" stroke-width="1.4" opacity=".92"/><path d="M0 74.5H1600" stroke="#000" opacity=".12"/>` +
          led(922, 44, 104, 26,
            [0, 1].map((k) => `${`<circle cx="931" cy="${52 + k * 11}" r="2.4" fill="${k ? teamColor(st.away_color, "#d8362d") : teamColor(st.home_color, "#2459bd")}"/>`}${ledText(938, 55 + k * 11, (k ? st.away : st.home) || "", "#fff", 7.4, "start")}${String((k ? st.away_sets : st.home_sets) || "").split(" ").map((s, i) => ledText(980 + i * 13, 55 + k * 11, s, i === 2 ? "#ffd36b" : "#dfe6ef", 8.4)).join("")}`).join("") + '<path d="M926 57h96" stroke="#46536a" stroke-width=".6"/>') +
          // umpire chair
          `<g transform="translate(26 0)"><path d="M1118 82L1126 36M1150 82L1142 36M1121 68h26M1123 58h22M1124.6 48h19" stroke="${n ? "#a9b6c8" : "#f4f5f7"}" stroke-width="2.4"/><rect x="1122" y="32" width="24" height="5" rx="1.6" fill="#1f5c43"/><path d="M1143 33V16" stroke="#1f5c43" stroke-width="3"/><path d="M1108 12Q1134 -4 1160 12Z" fill="#f4c430"/><path d="M1121 12Q1127 1 1134 4Q1141 1 1147 12Z" fill="#fff" opacity=".7"/><path d="M1134 4V32" stroke="${c.line}" stroke-width="1.2"/></g>` + figure(c, 1158, 44, .3, "sit", { shirt: "#1f3f6d", shorts: "#f4f5f7", trousers: true, head: "cap", trim: "#f4f5f7", flip: -1 }) +
          // net in perspective
          `<g transform="translate(226 0) scale(.8 1)">` + `<g stroke="${n ? "#8290a5" : "#24303f"}" stroke-width=".5" opacity=".75">${Array.from({ length: 27 }, (_, i) => `<path d="M${1176 + i * 5} 58V82"/>`).join("")}${[62, 66, 70, 74, 78].map((y) => `<path d="M1174 ${y}H1310"/>`).join("")}</g><path d="M1173 57.5Q1242 61 1311 57.5" stroke="#fff" stroke-width="3.4" fill="none"/><path d="M1173 84V54M1311 84V54" stroke="#39424f" stroke-width="3"/><path d="M1242 60V83" stroke="#fff" stroke-width="2"/>` + "</g>" +
          // bench and bag, ball basket, ball kid
          `<path d="M866 82v-9m32 9v-9" stroke="#5c687a" stroke-width="2"/><rect x="860" y="70" width="44" height="3.4" rx="1" fill="#8f5a37"/><rect x="872" y="60" width="28" height="10" rx="4" fill="#d8362d"/><path d="M878 60q8 -6 16 0" stroke="#1b2433" fill="none" stroke-width="1.4"/><path d="M872 65h28" stroke="#fff" stroke-width="1.4"/><path d="M880 58l-5 -10" stroke="#8c97a6" stroke-width="2"/><ellipse cx="873" cy="43" rx="4" ry="6" fill="none" stroke="#2459bd" stroke-width="1.6" transform="rotate(-24 873 43)"/>` +
          `<path d="M1034 84l2 -11h16l2 11z" fill="none" stroke="#8c97a6" stroke-width="1.2"/><path d="M1035 77h18m-18.6 3.4h19" stroke="#8c97a6" stroke-width=".7"/>` + [1038, 1043, 1048, 1041, 1046].map((x, i) => ball(x, i < 3 ? 73 : 70, 2.6)).join("") +
          figure(c, 1140, 84, .4, "crouch", { shirt: "#f4c430", shorts: "#1b2433", trim: "#1b2433", head: "cap" }) +
          // players
          shadow(1094, 87, 17) + figure(c, 1088, 87, .6, "hit", { shirt: teamColor(st.home_color, "#2459bd"), shorts: "#f4f5f7", socks: "#f4f5f7", trim: "#ffffff", shoes: "#f4f5f7", hair: H3, style: "ponytail" , extra: '<g transform="translate(30 -66) rotate(72) scale(1.15)">' + racket(0, 0, 0, "#d8362d") + "</g>" }) +
          shadow(1310, 85, 16) + figure(c, 1314, 85, .55, "swing", { shirt: teamColor(st.away_color, "#d8362d"), shorts: "#1b2433", socks: "#f4f5f7", shoes: "#f4f5f7", skin: S4, hair: H1, flip: -1, extra: '<g transform="translate(-15 -97) rotate(-38) scale(1.1)">' + racket(0, 0, 0, "#f4c430") + "</g>" }) +
          '<path d="M1140 48Q1200 22 1262 40" stroke="#d8ee3f" stroke-width="1.4" stroke-dasharray="1 4" stroke-linecap="round" fill="none"/>' + moving(c, "hop", ball(1266, 41, 3.8));
      },
    },
    golf: {
      icon: "mdi:golf", accent: "green", bg: "sky", keys: ["standings", "cart_color", "flag_color", "hole"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", col = teamColor(st.flag_color, "#d8362d"), leaders = ranking(st);
        return stars(c, [[720, 14, 1.1], [900, 20, 1], [1180, 12, 1.2]]) + sun(c, narrow, 806, 26, 13) + cloudBank(900, 20, .95) + cloudBank(1262, 16, .8) +
          hills(c, "M0 74 Q175 62 350 66 T700 58 T1050 54 T1400 46 V90 H0z") +
          tree(c, 836, 54, 15) + tree(c, 960, 58, 10) + tree(c, 1336, 40, 20) + tree(c, 1302, 52, 14) +
          `<path d="M0 82Q500 78 800 78Q960 76 1060 68Q1170 58 1270 64Q1380 70 1600 70V90H0Z" fill="${n ? "#235c35" : "#6fbb4c"}"/><path d="M1080 72Q1170 60 1262 66Q1300 70 1286 75Q1180 84 1092 78Q1068 76 1080 72Z" fill="${n ? "#2f7a48" : "#8fd464"}"/><path d="M1080 72Q1170 60 1262 66" fill="none" stroke="#eaffc9" stroke-width=".8" opacity=".6"/>` +
          // clubhouse, mown stripes, flowers, leaderboard, birds
          `<g transform="translate(1238 44)"><path d="M0 20V4H56V20Z" fill="${n ? "#3a4256" : "#f4ead8"}"/><path d="M-5 5L8 -7H48L61 5Z" fill="${n ? "#5b2f22" : "#a8492c"}"/><path d="M20 5L28 -13L36 5Z" fill="${n ? "#6b3526" : "#c05a36"}"/><path d="M28 -13v-6" stroke="#8c97a6"/><path d="M28 -19h8v4h-8z" fill="${col}"/><g fill="${n ? "#f2c15a" : "#7fa9cc"}"><path d="M4 9h7v7h-7zM15 9h7v7h-7zM36 9h7v7h-7zM46 9h7v7h-7z"/></g><path d="M25 20V9h7v11z" fill="#7a4a2c"/><path d="M-3 13h62" stroke="#fff" opacity=".6" stroke-width=".8"/></g>` +
          `<path d="M1112 70l-8 9M1136 67l-10 13M1160 65l-10 17M1210 64l-6 18M1236 64l-2 17M1262 66l2 13" stroke="${n ? "#2a6b40" : "#a2e07a"}" stroke-width="7" opacity=".4"/>` +
          Array.from({ length: 26 }, (_, i) => `<path d="M${700 + i * 25} ${88 - pick(i, 5)}v-3" stroke="#3f8a34" stroke-width=".8"/><circle cx="${700 + i * 25}" cy="${84.6 - pick(i, 5)}" r="1.3" fill="${["#fff", "#f4c430", "#e86f9c", "#fff"][i % 4]}"/>`).join("") + birds(1010, 20) +
          `<path d="M876 82V34M918 82V34" stroke="#7a4a2c" stroke-width="3"/><rect x="868" y="24" width="58" height="42" rx="2" fill="#1f5c43" stroke="#7a4a2c" stroke-width="1.6"/>${svgText(897, 32.6, "LEADERS", "#fff", 6.6)}${[0, 1, 2, 3].map((i) => leaders[i] || {}).map((r, i) => `<rect x="872" y="${35.4 + i * 7.2}" width="50" height="6.2" fill="#f7f3ea"/>${svgText(875, 40.6 + i * 7.2, given(r.name) ? String(r.name).slice(0, 9) : "", "#1b2433", 5.6, "start")}${given(r.name) ? "" : `<path d="M876 ${38.6 + i * 7.2}h26" stroke="#8c97a6" stroke-width="1.6"/>`}${svgText(920, 40.6 + i * 7.2, r.gap, "#c8302a", 5.8, "end")}`).join("")}` +
          // pond, bunker
          `<path d="M948 82Q986 74 1032 79Q1052 84 1024 87Q976 91 950 87Q940 85 948 82Z" fill="url(#dh-water)" stroke="${n ? "#173f2a" : "#4b993a"}" stroke-width="1.4"/><path d="M966 83h22m10 2h18m-32 2h12" stroke="#fff" opacity=".6" stroke-width=".9"/><path d="M946 80v-14m4 14v-10m-8 10v-8" stroke="#4b7a2c" stroke-width="1.2"/><path d="M946 68v-4m4 7v-3" stroke="#7a4a22" stroke-width="2.4" stroke-linecap="round"/>` +
          `<path d="M1268 79Q1296 71 1330 76Q1352 82 1326 86Q1286 90 1268 85Q1258 82 1268 79Z" fill="${n ? "#8c7a52" : "#f3dfa4"}"/><path d="M1268 79Q1296 71 1330 76" fill="none" stroke="${n ? "#1c4a2b" : "#569c3b"}" stroke-width="2"/><path d="M1284 81q14 -3 30 0m-24 3q12 -2 24 0" stroke="#b89a58" stroke-width=".7" fill="none"/>` +
          // hole and flag
          `<ellipse cx="1180" cy="71" rx="6" ry="1.9" fill="#0f2417"/><path d="M1180 71V12" stroke="#f7f8fa" stroke-width="2"/><path d="M1181 71V12" stroke="#8c97a6" stroke-width=".6"/><path d="M1181 13Q1194 9 1206 14T1226 15L1220 22L1226 30Q1214 33 1204 29T1181 31Z" fill="${col}"/><path d="M1181 13Q1194 9 1206 14T1226 15" fill="none" stroke="#fff" opacity=".5"/>${svgText(1201, 26, st.hole, "#fff", 10)}` +
          `<path d="M1268 86L1322 72" stroke="#c99a5b" stroke-width="1.6"/><path d="M1318 69l8 6" stroke="#5c687a" stroke-width="2"/>` + shadow(1128, 78, 13) + figure(c, 1126, 78, .6, "swing", { shirt: "#f4f5f7", shorts: "#2d4a7a", trousers: true, head: "cap", trim: col, shoes: "#f4f5f7", gloves: "#ffffff", flip: 1, under: '<path d="M-15 -96L-52 -80" stroke="#8c97a6" stroke-width="2.4"/><path d="M-52 -80l-4 7 8 1z" fill="#39424f"/>' }) + figure(c, 1206, 74, .46, "stand", { shirt: "#f6c915", shorts: "#39424f", trousers: true, head: "cap", trim: "#ffffff", style: "ponytail", flip: -1 }) + `<g><circle cx="1152" cy="75" r="2.4" fill="#fff" stroke="#97a3b2" stroke-width=".5"/><path d="M1152 77v3" stroke="#d8362d" stroke-width="1"/></g>` +
          // cart
          `<g transform="translate(1008 25) scale(.84)">${shadow(34, 57, 36, 2.4)}<path d="M6 2H60Q64 2 64 5V7H3V5Q3 2 6 2Z" fill="#f7f8fa" stroke="#9ba7b6" stroke-width=".6"/><path d="M10 7L6 36M56 7V34" stroke="#39424f" stroke-width="2"/><path d="M11 9L8 30" stroke="#bfe0f7" stroke-width="2.4" opacity=".7"/><path d="M-1 50V40Q1 34 10 33H18L22 44H36V32H58Q64 34 64 42V50Z" fill="${teamColor(st.cart_color, "#f7f8fa")}" stroke="#9ba7b6" stroke-width=".6"/><path d="M-1 46H64" stroke="${col}" stroke-width="2.4"/><rect x="34" y="28" width="22" height="6" rx="2.4" fill="#7a4a2c"/><path d="M53 30V15Q53 12 56 13L57 30Z" fill="#8f5a37"/><path d="M14 33L23 22" stroke="#1b2433" stroke-width="1.6"/><path d="M19 21l7 4" stroke="#1b2433" stroke-width="2.2" stroke-linecap="round"/>` +
          `<path d="M63 40L69 14H78L76 42Z" fill="${col}"/><path d="M69 14h9l-1 5h-9z" fill="#1b2433"/><path d="M71 14L70 4M74 14V2M77 14L79 5" stroke="#c9d0db" stroke-width="1.2"/><path d="M70 4h-4M74 2h-4M79 5h4" stroke="#39424f" stroke-width="2.6" stroke-linecap="round"/>` +
          [11, 53].map((x) => `<circle cx="${x}" cy="50" r="7.4" fill="#1a1c21"/><circle cx="${x}" cy="50" r="3.8" fill="#d5dbe3"/><circle cx="${x}" cy="50" r="1.4" fill="#5c687a"/>`).join("") + "</g>";
      },
    },
    ice_hockey: {
      icon: "mdi:hockey-sticks", accent: "cyan", keys: ["live", "score", "clock", "home_color", "away_color"],
      band: (mode) => (mode === "dark" ? "linear-gradient(#141b2a,#1d2a3f)" : "linear-gradient(#d9e6f3,#f0f6fb)"),
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#c8302a"), away = teamColor(st.away_color, "#1f4fa8"), on = c.live;
        const stick = (x, y, r, flip, tape) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip} 1)"><path d="M0 0V-66" stroke="#c99a5b" stroke-width="3.2" stroke-linecap="round"/><path d="M.9 -2V-64" stroke="#f0cf97" stroke-width=".8"/><path d="M0 -66v11" stroke="#f4f5f7" stroke-width="3.8" stroke-linecap="round"/><path d="M0 0Q2 6 9 6H24Q28 5 27 1L6 -1Z" fill="${tape}"/><path d="M12 0v6m4 -5.6v5.6m4 -5v5" stroke="#fff" opacity=".35" stroke-width=".8"/></g>`;
        return `<g opacity="${n ? .5 : .55}">${crowd(c, 860, 14, 740, 5, [home, away, "#f4f5f7", home, "#8c97a6"], { rise: 7 })}</g>` +
          // roof beams, spotlights
          `<path d="M700 0H1600V5H700Z" fill="${n ? "#2a3548" : "#aebccc"}"/>` + [800, 910, 1236, 1346].map((x) => `<path d="M${x - 7} 5h14l-2 5h-10z" fill="#39424f"/>${on ? lightCone(c, x, 10, 5, 70, 30, false) + `<rect x="${x - 5}" y="9.4" width="10" height="2" fill="#fffbe6"/>` : ""}`).join("") +
          // boards and glass
          `<rect x="0" y="40" width="1600" height="22" fill="${n ? "#8fc4e8" : "#ffffff"}" opacity="${n ? .1 : .42}"/>` + Array.from({ length: 23 }, (_, i) => `<path d="M${i * 72 + 8} 40V62" stroke="${n ? "#6b86a3" : "#9fb4c9"}" stroke-width="1.4"/>`).join("") + `<path d="M0 40H1600" stroke="${n ? "#6b86a3" : "#9fb4c9"}"/>` +
          `<rect x="0" y="60" width="1600" height="15" fill="${n ? "#c5d2e2" : "#fbfdff"}"/><rect x="0" y="60" width="1600" height="2.6" fill="${away}"/><rect x="0" y="72" width="1600" height="3" fill="#f4c430"/>` +
          [900, 1016, 1250].map((x, i) => `<rect x="${x}" y="63.6" width="62" height="7.4" rx="1" fill="${[home, "#1b2433", away][i]}" opacity=".88"/><path d="M${x + 8} 67.4h46" stroke="#fff" stroke-width="1.8" opacity=".75" stroke-dasharray="14 4"/>`).join("") +
          // ice
          `<rect x="0" y="75" width="1600" height="15" fill="${n ? "#a9c6de" : "#e9f5fd"}"/><path d="M0 75.6H1600" stroke="#7fa3c0" opacity=".7"/><path d="M1096 75l-7 15h7l6 -15z" fill="#d8362d"/><path d="M880 75l-10 15h9l9 -15z" fill="#2459bd"/><g stroke="#fff" opacity=".8" stroke-linecap="round"><path d="M700 82h60m40 4h90M930 84h54m160 3h60m90 -5h40m30 5h90" stroke-width="1.2"/></g>` +
          // scoreboard cube
          `<path d="M1006 5v7M1070 5v7" stroke="#39424f" stroke-width="2"/>` + scoreboard(c, 990, 11, st, { home, away, posts: false, w: 96 }) +
          // goal
          `<path d="M1168 46Q1172 41 1180 41H1232Q1242 41 1244 48L1250 80H1162Z" fill="#fff" opacity="${n ? .12 : .4}"/><g stroke="${n ? "#dbe6f2" : "#8ca0b5"}" stroke-width=".7">${Array.from({ length: 13 }, (_, i) => `<path d="M${1173 + i * 5.6} 42L${1168 + i * 6.4} 80"/>`).join("")}${[49, 56, 63, 70, 76].map((y) => `<path d="M1168 ${y}H1248"/>`).join("")}</g><path d="M1162 84V46Q1162 40 1168 40H1242Q1248 40 1248 46V84" fill="none" stroke="#d8362d" stroke-width="4"/><path d="M1163 84V46Q1163 41.4 1168 41.2" fill="none" stroke="#ff9a90" stroke-width=".9"/><path d="M1158 84H1252" stroke="#d8362d" stroke-width="1.4"/>` +
          // banners, flags, players
          [724, 752, 780].map((x, i) => `<path d="M${x} 5h20v26l-10 -5 -10 5z" fill="${[home, away, "#f4c430"][i]}"/><path d="M${x + 4} 10h12m-12 4h12" stroke="#fff" stroke-width="1.6"/><circle cx="${x + 10}" cy="20" r="3" fill="#fff"/>`).join("") +
          `<path d="M860 46l26 14M1100 42l34 18M1330 42l30 18" stroke="#fff" stroke-width="5" opacity="${n ? .08 : .5}"/>` +
          `<g opacity=".55"><ellipse cx="1080" cy="88" rx="22" ry="2" fill="#5f87a8"/><ellipse cx="1308" cy="88" rx="22" ry="2" fill="#5f87a8"/></g><ellipse cx="1040" cy="82" rx="46" ry="5" fill="none" stroke="#d8362d" stroke-width="1.4" opacity=".6"/>` +
          figure(c, 1206, 83, .5, "keep", { shirt: away, shorts: "#1b2433", socks: "#f4f5f7", trim: "#f4f5f7", head: "hockey", sleeves: true, gloves: "#f4f5f7", number: "1", flip: -1, extra: `<path d="M8 -26L20 -26L24 -2H12ZM-20 -26L-8 -26L-10 -2H-22Z" fill="#f4f5f7" stroke="#8c97a6" stroke-width="1"/><path d="M10 -20h11m-10 7h12M-19 -20h11m-12 7h11" stroke="${away}" stroke-width="2"/><path d="M-27 -92L-34 -30l-14 4" stroke="#f0cf97" stroke-width="4" fill="none"/>` }) +
          figure(c, 1088, 85, .62, "skate", { shirt: home, shorts: "#1b2433", socks: home, trim: "#f4f5f7", head: "hockey", sleeves: true, gloves: "#1b2433", extra: '<path d="M6 -52L52 -4" stroke="#c99a5b" stroke-width="3.4"/><path d="M50 -5q6 4 18 3" stroke="#1b2433" stroke-width="5" fill="none"/><path d="M5 5h16M-38 -1h14" stroke="#8c97a6" stroke-width="1.8"/>' }) +
          figure(c, 1312, 85, .6, "skate", { shirt: away, shorts: "#1b2433", socks: away, trim: "#f4f5f7", head: "hockey", sleeves: true, gloves: "#1b2433", skin: S3, flip: -1, extra: '<path d="M6 -52L52 -4" stroke="#c99a5b" stroke-width="3.4"/><path d="M50 -5q6 4 18 3" stroke="#f4f5f7" stroke-width="5" fill="none"/><path d="M5 5h16M-38 -1h14" stroke="#8c97a6" stroke-width="1.8"/>' }) +
          figure(c, 936, 83, .54, "stand", { shirt: "#f4f5f7", shorts: "#1b2433", trousers: true, trim: "#1b2433", head: "hockey", sleeves: true, extra: '<path d="M-5 -74V-46M0 -75V-45M5 -74V-46" stroke="#1b2433" stroke-width="2.4"/><path d="M-10 -66h5m10 0h5" stroke="#e8622a" stroke-width="4"/><path d="M-3 4h14" stroke="#8c97a6" stroke-width="1.8"/>' }) +
          `<g transform="translate(475 34.6) scale(.6)"><ellipse cx="1130" cy="85" rx="10" ry="3" fill="#0b0d11"/><path d="M1120 81.5v3.5a10 3 0 0 0 20 0v-3.5z" fill="#15181e"/><ellipse cx="1130" cy="81.5" rx="10" ry="3" fill="#2f3540"/><path d="M1146 83h20m-16 3h12" stroke="${n ? "#fff" : "#7fa3c0"}" stroke-linecap="round" opacity=".7"/></g>`;
      },
    },
    rugby: {
      icon: "mdi:rugby", accent: "blue", bg: "sky", keys: ["live", "score", "clock", "home_color", "away_color"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#1f4fa8"), away = teamColor(st.away_color, "#2b8f5b"), on = c.live;
        const posts = (x, k, o = 1) => `<g opacity="${o}"><path d="M${x} 84V2M${x + 74 * k} 84V2M${x} ${84 - 32 * k}H${x + 74 * k}" stroke="#24303f" stroke-width="4.4" opacity=".16"/><path d="M${x} 84V1M${x + 74 * k} 84V1" stroke="#fdfdfd" stroke-width="3.2"/><path d="M${x + 1.2} 84V1M${x + 74 * k + 1.2} 84V1" stroke="#aab6c5" stroke-width=".9"/><path d="M${x} ${84 - 32 * k}H${x + 74 * k}" stroke="#fdfdfd" stroke-width="3"/>` +
          [x, x + 74 * k].map((q) => `<rect x="${q - 5}" y="60" width="10" height="24" rx="2.6" fill="${home}"/><path d="M${q - 5} 67h10m-10 9h10" stroke="#fff" stroke-width="1.6"/><path d="M${q - 3} 62v20" stroke="#fff" opacity=".3" stroke-width="1.6"/>`).join("") + "</g>";
        return stars(c, [[720, 14, 1.1], [850, 10, 1], [1180, 14, 1.2]]) + sun(c, narrow, 756, 26, 12) + cloudBank(832, 20, .9) + cloudBank(1150, 15, 1) +
          hills(c, "M0 74 Q175 62 350 66 T700 60 T1050 58 T1400 54 V90 H0z") +
          mast(c, 1068, on, { top: 12, foot: 78 }) + mast(c, 1380, on, { top: 12, foot: 78, flip: -1 }) +
          // clubhouse and its open terrace
          `<path d="M1088 78V44H1360V78Z" fill="${n ? "#2a3446" : "#e9e2d6"}"/>` + crowd(c, 1092, 48, 266, 4, [home, home, away, "#f4f5f7"], { rise: 6 }) + `<path d="M1078 44L1094 32H1354L1370 44Z" fill="${n ? "#5b2f22" : "#b4552f"}"/><path d="M1078 44H1370v2.6H1078Z" fill="#fff" opacity=".7"/>` + [1106, 1156, 1206, 1256, 1306, 1350].map((x) => `<path d="M${x} 46V74" stroke="${n ? "#8290a5" : "#fff"}" stroke-width="2"/>`).join("") +
          `<path d="M1088 72H1360v6H1088Z" fill="${home}"/><path d="M1088 74.8H1360" stroke="#fff" opacity=".7" stroke-dasharray="16 7"/>` +
          tree(c, 880, 52, 16) + tree(c, 850, 58, 12) + tree(c, 1054, 56, 12) + birds(690, 40) +
          [1112, 1164, 1290, 1336].map((x, i) => `<path d="M${x} 32V14" stroke="#8c98a8" stroke-width="1.2"/><path d="M${x} 14q6 -3 12 0t8 0v9q-5 2 -8 0t-12 0z" fill="${i % 2 ? away : home}"/>`).join("") + Array.from({ length: 15 }, (_, i) => `<path d="M${1096 + i * 18} 32l-3 12" stroke="#000" opacity=".16"/>`).join("") + `<rect x="1202" y="22" width="40" height="11" fill="${n ? "#2a3446" : "#f7f3ea"}"/><path d="M1198 23L1222 13L1246 23Z" fill="${n ? "#6b3526" : "#9a4526"}"/><circle cx="1222" cy="27.6" r="4" fill="#fff" stroke="#39424f"/><path d="M1222 27.6v-2.6m0 2.6h2" stroke="#39424f" stroke-width=".8"/>` +
          turf(n ? "#24613a" : "#63b04a", n ? "#1e5431" : "#58a441", "#fff", 62) + '<path d="M1040 78l-14 12" stroke="#fff" stroke-width="2"/>' +
          scoreboard(c, 928, 24, st, { home, away, w: 108 }) +
          `<path d="M700 74h388M700 70h388" stroke="${n ? "#8290a5" : "#fff"}" stroke-width="1.4"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${706 + i * 29} 79v-11" stroke="${n ? "#8290a5" : "#fff"}" stroke-width="1.6"/>`).join("") + hoardings(740, 70, 8, 46, 4, [home, "#f4f5f7", away]) +
          Array.from({ length: 40 }, (_, i) => `<path d="M${690 + i * 18} ${89 - pick(i, 8)}l1 -2.6l1 2.6" stroke="${n ? "#3a8a55" : "#3f8a34"}" stroke-width=".7" fill="none"/>`).join("") + '<path d="M1170 78l-10 12M1100 83h40m30 0h40m30 0h40" stroke="#fff" stroke-width="1.3" opacity=".8"/>' +
          posts(1186, 1.12) +
          figure(c, 1230, 84, .5, "signal", { shirt: "#f6c915", shorts: "#1b2433", trim: "#1b2433", hair: "#8a8f98", extra: '<path d="M18 -99v-12" stroke="#7a4a2c" stroke-width="2"/><path d="M18 -112h14v9h-14z" fill="#d8362d"/>' }) +
          figure(c, 1312, 86, .6, "run", { shirt: away, shorts: "#f4f5f7", skin: S4, hair: H1, flip: -1, extra: '<g transform="translate(6 -52) rotate(30)"><ellipse rx="11" ry="7" fill="#f7f3ea"/><path d="M-10 0h20" stroke="#8c7a5e"/><path d="M-11 0a11 7 0 0 1 5 -5.8v11.6a11 7 0 0 1 -5 -5.8z" fill="#2b8f5b"/></g>' }) +
          figure(c, 1086, 86, .62, "kick", { shirt: home, shorts: "#f4f5f7", number: "10", hair: H3, beard: "#6a3a1a" }) + shadow(1086, 87, 14) + shadow(1312, 87, 15) +
          // ball on its tee
          shadow(1127, 86, 8) + `<path d="M1122 86l2 -4h7l2 4z" fill="#e8622a"/><g transform="translate(1127 74) rotate(-68) scale(.62)"><ellipse rx="17" ry="10.4" fill="#f7f3ea"/><path d="M-17 0A17 10.4 0 0 1 -8 -9.2Q-4.6 0 -8 9.2A17 10.4 0 0 1 -17 0Z" fill="${away}"/><path d="M17 0A17 10.4 0 0 0 8 -9.2Q4.6 0 8 9.2A17 10.4 0 0 0 17 0Z" fill="${home}"/><path d="M-16.6 0Q0 -4.6 16.6 0M-15 4.6Q0 6 15 4.6" stroke="#8c7a5e" stroke-width=".8" fill="none"/><path d="M-4 -4.6v3.6m3 -4v3.6m3 -3.6v3.6m3 -3.2v3.6" stroke="#5a4a34" stroke-width="1"/><path d="M-10 -6Q0 -10 9 -7" stroke="#fff" stroke-width="1.6" opacity=".9" fill="none"/></g>`;
      },
    },
    american_football: {
      icon: "mdi:football", accent: "amber", bg: "sky", keys: ["live", "score", "clock", "home_color", "away_color"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#0f3f7a"), away = teamColor(st.away_color, "#b3262e"), on = c.live;
        const helmet = (x, y, k, col, stripe) => `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path d="M-17 3Q-19 -19 2 -20Q21 -20 21 -2Q21 6 17 11H6Q3 11 2 7L1 3Q-4 1 -9 4L-11 8H-15Q-17 7 -17 3Z" fill="${col}"/><path d="M-17 3Q-19 -19 2 -20Q21 -20 21 -2" fill="none" stroke="${tint(col, 0.5)}" stroke-width="1.2"/><path d="M-11 -14Q-2 -21 9 -18.6Q18 -15 20 -6L16.4 -5Q14 -13 6 -15.4Q-3 -17 -9 -11Z" fill="${stripe}"/><path d="M-10 -10Q-6 -15 0 -16" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round" fill="none"/><circle cx="7" cy="-1" r="3" fill="${tint(col, -0.4)}"/><path d="M4 -1L-17 -1M3 5L-20 7Q-22 0 -19 -4M-19.6 1.6H-9M-13 -1.6L-13 7" stroke="#e6ebf1" stroke-width="2.1" stroke-linecap="round" fill="none"/></g>`;
        return stars(c, [[720, 14, 1.1], [830, 22, 1]]) + sun(c, narrow, 756, 24, 12) + cloudBank(842, 22, .85) +
          // the bowl: two decks
          `<path d="M900 78L918 22Q1150 8 1600 12V78Z" fill="${n ? "#1a2130" : "#c9d1dc"}"/><path d="M918 22Q1150 8 1600 12v3Q1150 11 917 25Z" fill="${n ? "#4a587a" : "#ffffff"}"/>` +
          crowd(c, 926, 26, 460, 3, [home, away, "#f4f5f7", home, away], { rise: 5.6, lean: -2 }) + `<path d="M908 45H1600v5H907Z" fill="${home}"/><path d="M916 47.5H1600" stroke="#ffd36b" stroke-width="1.6" stroke-dasharray="26 8 9 8"/>` +
          crowd(c, 912, 52, 474, 4, [home, "#f4f5f7", away, home], { rise: 5.6, lean: -1 }) +
          `<path d="M902 74H1600v5H901Z" fill="${n ? "#2b3650" : "#eef1f5"}"/>` +
          mast(c, 892, on, { top: 8, foot: 80 }) +
          `<rect x="0" y="79" width="1600" height="11" fill="${n ? "#1d5733" : "#4f9f3e"}"/><path d="M0 79.5H1600" stroke="#fff" stroke-width="1.6"/>` + Array.from({ length: 34 }, (_, i) => `<path d="M${620 + i * 30} 79l-4 11" stroke="#fff" stroke-width="${i % 2 ? .9 : 1.7}" opacity=".9"/>`).join("") +
          hoardings(908, 73, 7, 48, 15, [home, "#f4f5f7", away, "#1b2433"], 3) +
          // flags on the rim, photographers, chain gang, pylons
          Array.from({ length: 9 }, (_, i) => `<path d="M${1080 + i * 32} ${14 - (i % 2)}v-10" stroke="#8c98a8" stroke-width="1"/><path d="M${1080 + i * 32} ${4 - (i % 2)}h10l-3 2.6 3 2.6h-10z" fill="${i % 2 ? away : home}"/>`).join("") +
          [1100, 1156, 1274, 1330].map((x) => `<path d="M${x} 44v-9h16v9z" fill="${n ? "#0d121c" : "#39424f"}"/><path d="M${x + 2} 35h12" stroke="#22a45d" stroke-width="1.8"/>`).join("") +
          `<path d="M930 84V52M944 84V52" stroke="#e8622a" stroke-width="2"/><circle cx="930" cy="50" r="4.6" fill="#e8622a"/><circle cx="944" cy="50" r="4.6" fill="#e8622a"/><path d="M930 80q7 4 14 0" stroke="#39424f" fill="none" stroke-dasharray="2 1"/>` +
          [1086, 1346].map((x) => `<rect x="${x}" y="76" width="5" height="10" rx="1" fill="#e8622a"/><path d="M${x + 1} 77v8" stroke="#fff" opacity=".5"/>`).join("") + [20, 30, 40].map((t, i) => `<text x="${1000 + i * 120}" y="89" font-size="8" font-weight="800" fill="#fff" text-anchor="middle" font-family="inherit" opacity=".9">${t}</text>`).join("") +
          // giant screen
          `<path d="M972 40V78M1056 40V78" stroke="#39424f" stroke-width="3.4"/>` + scoreboard(c, 956, 8, st, { home, away, posts: false, w: 116 }) +
          // goal post
          `<path d="M1176 1V38H1262V1" fill="none" stroke="#a87a00" stroke-width="4.8" opacity=".4"/><path d="M1176 1V38H1262V1" fill="none" stroke="#ffcf26" stroke-width="3.6" stroke-linejoin="round"/><path d="M1219 38V52Q1219 58 1226 60V84" fill="none" stroke="#ffcf26" stroke-width="4.4"/><rect x="1220.5" y="62" width="11" height="22" rx="2.6" fill="${home}"/><path d="M1175 2V37" stroke="#fff3b8" stroke-width=".9"/><path d="M1176 2l-7 1.6 7 2M1262 2l7 1.6 -7 2" fill="${away}"/>` +
          shadow(1130, 86, 20) + helmet(1130, 72, 1.12, home, "#ffd36b") + shadow(1320, 86, 22) + helmet(1322, 72, -1.12, away, "#f4f5f7") +
          shadow(1084, 87, 15) + figure(c, 1084, 86, .54, "pass", { shirt: home, shorts: "#f4f5f7", socks: home, trim: "#ffd36b", head: "grid", number: "12", extra: '<ellipse cx="-13" cy="-99" rx="9" ry="5.4" fill="#8a4a22" transform="rotate(-24 -13 -99)"/><path d="M-17 -98l8 -3" stroke="#fff" stroke-width="1.4"/><path d="M-13 -74Q0 -82 13 -74L10 -66H-10Z" fill="#fff" opacity=".22"/>' }) +
          shadow(1258, 86, 15) + figure(c, 1262, 85, .56, "catch", { shirt: away, shorts: "#f4f5f7", socks: away, trim: "#f4f5f7", head: "grid", number: "84", skin: S4, flip: -1 }) +
          figure(c, 1032, 84, .42, "stand", { shirt: "#f4f5f7", shorts: "#1b2433", trousers: true, sleeves: true, trim: "#1b2433", head: "cap", extra: '<path d="M-5 -74V-46M0 -75V-45M5 -74V-46" stroke="#1b2433" stroke-width="2.4"/>' }) +
          shadow(1174, 86.6, 15) + `<g transform="translate(1175 77) rotate(-14) scale(.86)"><path d="M-19 0Q-10 -11.6 0 -11.6T19 0Q10 11.6 0 11.6T-19 0Z" fill="#8a4a22"/><path d="M-17 -2Q-9 -10.6 0 -10.6Q8 -10.4 14 -5Q4 -8 -17 -2Z" fill="#b8703a"/><path d="M-12.4 -7.4Q-9.6 0 -12.4 7.4M12.4 -7.4Q9.6 0 12.4 7.4" stroke="#fff" stroke-width="2" fill="none"/><path d="M-6 -3.4H6M-4.6 -5.8v4.8M-1.6 -5.8v4.8M1.6 -5.8v4.8M4.6 -5.8v4.8" stroke="#fff" stroke-width="1.3"/></g>`;
      },
    },
    basketball: {
      icon: "mdi:basketball", accent: "amber", keys: ["live", "score", "clock", "home_color", "away_color", "shot_clock"],
      band: (mode) => (mode === "dark" ? "linear-gradient(#1d1a24,#2a2230)" : "linear-gradient(#fbeedd,#fdf6ec)"),
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#6b3fc0"), away = teamColor(st.away_color, "#d97a12");
        const ball = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(-18)"><circle r="${r}" fill="#e07b2c"/><path d="M${-r * .7} ${-r * .6}Q0 ${-r * 1.1} ${r * .6} ${-r * .7}" stroke="#ffc48a" stroke-width="${r * .16}" fill="none" stroke-linecap="round"/><path d="M0 ${-r}V${r}M${-r} 0H${r}M${-r * .72} ${-r * .7}Q${-r * .1} 0 ${-r * .72} ${r * .7}M${r * .72} ${-r * .7}Q${r * .1} 0 ${r * .72} ${r * .7}" stroke="#3a1d0b" stroke-width="${r * .1}" fill="none"/><circle r="${r}" fill="none" stroke="#7c3a10" stroke-width=".6"/></g>`;
        const pennant = (x, col) => `<path d="M${x} 6h20v24l-10 7 -10 -7z" fill="${col}"/><path d="M${x} 6h20v4h-20z" fill="#fff" opacity=".35"/><path d="M${x + 10} 15l1.8 3.8 4.2 .5 -3.1 2.9 .8 4.1 -3.7 -2 -3.7 2 .8 -4.1 -3.1 -2.9 4.2 -.5z" fill="#ffd36b"/>`;
        return `<g stroke="${n ? "#3a3044" : "#f0dcc2"}" stroke-width="1">${Array.from({ length: 28 }, (_, i) => `<path d="M${760 + i * 30} 0V72"/>`).join("")}</g>` +
          `<path d="M760 6H1600" stroke="${c.line}" stroke-width="1.4"/>` + [812, 838, 864].map((x, i) => pennant(x, [home, "#1f4fa8", away][i])).join("") +
          // high windows, clock, wall pads, spotlights
          [900, 1090, 1150, 1210].map((x) => `<path d="M${x} 8h44v13h-44z" fill="${n ? "#25344f" : "#cfe6f7"}" stroke="${n ? "#54627f" : "#b9a27e"}" stroke-width="1.4"/><path d="M${x + 14.6} 8v13m14.8 -13v13M${x + 4} 18l8 -8" stroke="${n ? "#54627f" : "#fff"}" stroke-width="1"/>`).join("") +
          `<path d="M1124 52h212v22h-212z" fill="${home}" opacity=".22"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${1124 + i * 22} 52v22" stroke="${home}" opacity=".45"/>`).join("") + `<path d="M1124 52h212" stroke="${home}" stroke-width="2"/>` +
          [790, 1076, 1200].map((x) => `<path d="M${x - 8} 5h16l-3 5h-10z" fill="#39424f"/><rect x="${x - 5}" y="9.6" width="10" height="1.8" fill="#fffbe6"/>${glow("#fff3c4", x, 14, 34, 20, n ? .4 : .5)}`).join("") +
          // bleachers
          [0, 1, 2].map((r) => `<rect x="${900 - r * 6}" y="${44 + r * 10}" width="${226 + r * 12}" height="10" fill="${n ? ["#4b3f36", "#574a3f", "#63554a"][r] : ["#d9b98c", "#e2c69c", "#ead2ae"][r]}"/><path d="M${900 - r * 6} ${44.6 + r * 10}h${226 + r * 12}" stroke="#fff" opacity=".4"/>`).join("") + crowd(c, 898, 40, 222, 3, [home, away, "#f4f5f7", home], { rise: 10, step: 7 }) +
          scoreboard(c, 958, 6, st, { home, away, posts: false, w: 116 }) +
          // parquet
          `<rect x="0" y="74" width="1600" height="16" fill="${n ? "#6b4526" : "#d99c5b"}"/><path d="M0 78.6H1600M0 84H1600" stroke="#000" opacity=".16" stroke-width=".7"/>` + Array.from({ length: 40 }, (_, i) => `<path d="M${i * 42 + 10} 74v4.6M${i * 42 + 30} 78.6V84M${i * 42 + 6} 84v6" stroke="#000" opacity=".16" stroke-width=".7"/>`).join("") + `<path d="M1150 90l12 -16H1400l12 16z" fill="${home}" opacity=".8"/><path d="M1150 90l12 -16H1400M0 74.6H1600" stroke="#fff" stroke-width="1.4" fill="none"/>` +
          // hoop on its stand
          `<path d="M1316 82H1366V74Q1366 70 1360 70H1326Q1316 72 1316 82Z" fill="${home}"/><path d="M1320 80h42" stroke="#fff" opacity=".35" stroke-width="2"/><path d="M1348 72L1330 30L1296 24M1356 72L1340 24L1296 14" stroke="#4a5568" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M1346 60l6 -4m-12 -10l6 -4m-14 -8l8 -4" stroke="#8c97a6" stroke-width="1.6"/>` +
          `<path d="M1288 4L1298 1V44L1288 47Z" fill="${n ? "#c9d6e6" : "#ffffff"}" stroke="#5c687a" stroke-width="1"/><path d="M1290.4 21L1295.6 19.6V34L1290.4 35.4Z" fill="none" stroke="#d8362d" stroke-width="1.3"/><rect x="1284" y="35" width="6" height="4" fill="#d8362d"/><g stroke="${n ? "#e8edf3" : "#8c97a6"}" stroke-width="1" fill="none">${[0, 1, 2, 3, 4].map((i) => `<path d="M${1253 + i * 7.4} 39L${1262 + i * 4.4} 58M${1283 - i * 7.4} 39L${1274 - i * 4.4} 58"/>`).join("")}</g><ellipse cx="1268" cy="37" rx="16.6" ry="3.6" fill="none" stroke="#e8462f" stroke-width="2.6"/>` +
          `<rect x="1300" y="-1" width="26" height="13" rx="2" fill="#141a24"/>${ledText(1313, 9, given(st.shot_clock) ? st.shot_clock : "--", "#ff5a4d", 10)}` +
          `<path d="M1214 13Q1232 2 1250 14" stroke="${away}" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round" fill="none"/>` + moving(c, "hop", ball(1262, 21, 10.5)) +
          shadow(1155, 86, 22) + `<path d="M1138 84V52M1172 84V52M1136 66h38M1136 80h38" stroke="#39424f" stroke-width="2"/><circle cx="1138" cy="85" r="1.8" fill="#111"/><circle cx="1172" cy="85" r="1.8" fill="#111"/>` + [1145, 1155, 1165].map((x) => ball(x, 60.4, 4.9) + ball(x, 74.4, 4.9)).join("") +
          // bench, referee, players
          `<path d="M786 82v-8m92 8v-8" stroke="#5c687a" stroke-width="2.4"/><rect x="780" y="71" width="104" height="4" rx="1" fill="${home}"/>` + [794, 814, 834, 854, 872].map((x, i) => figure(c, x, 82, .4, "sit", { shirt: i === 4 ? "#1b2433" : home, shorts: i === 4 ? "#1b2433" : home, socks: "#f4f5f7", skin: ["#8a5a3c", "#e6b48c", "#c98d62", "#8a5a3c", "#f0c8a0"][i], hair: ["#1b1b20", "#c79a4a", "#1b1b20", "#1b1b20", "#8a8f98"][i], })).join("") +
          figure(c, 1112, 85, .52, "signal", { shirt: "#8c97a6", shorts: "#1b2433", trousers: true, trim: "#1b2433", hair: H1, style: "bun", flip: -1 }) +
          shadow(1206, 88, 13) + figure(c, 1204, 80, .62, "shoot", { shirt: away, shorts: away, socks: "#f4f5f7", trim: "#fff", skin: S4, hair: H1, number: "23" }) +
          shadow(1240, 87, 11) + figure(c, 1240, 83, .54, "block", { shirt: home, shorts: home, socks: "#f4f5f7", trim: "#ffd36b", skin: S1, hair: H4, number: "7", flip: -1 });
      },
    },
    cycling: {
      icon: "mdi:bike", accent: "amber", bg: "sky", keys: ["live", "distance", "jersey", "model", "paint"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", col = teamColor(st.jersey, "#f6c915"), black = n ? "#c3ccd8" : "#1b2433", rubber = n ? "#8793a5" : "#15171b";
        const cyclist = (shirt, skin, num, hair = H2, beard = "") => drawing(c, `cyclist-${num}`, { shirt }, () => plainCyclist(shirt, skin));
        const bike = (x, y, k, paint, rider) => {
          const w = (q) => `<g transform="translate(${q} -17)"><circle r="16" fill="none" stroke="${rubber}" stroke-width="2.6"/><circle r="13.6" fill="none" stroke="${n ? "#5c687a" : "#39424f"}" stroke-width="2.4"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 0V-13" stroke="${n ? "#a9b6c8" : "#7b8797"}" stroke-width=".5" transform="rotate(${i * 30})"/>`).join("")}<circle r="2" fill="#c9d0db"/></g>`;
          return `<g transform="translate(${x} ${y}) scale(${k})">${shadow(30, 1, 42, 2)}${w(0)}${w(60)}<path d="M60 -17L38 -17L48 -45L8 -43L38 -17M60 -17L48 -45" fill="none" stroke="${paint}" stroke-width="3.6" stroke-linejoin="round"/><path d="M48 -45L8 -43" stroke="#fff" stroke-width="1" opacity=".6"/><path d="M0 -17L8 -43L6 -50" fill="none" stroke="${black}" stroke-width="3"/><path d="M6 -50H-1Q-7 -48 -5 -43Q-3 -39 2 -41" fill="none" stroke="${black}" stroke-width="2.8" stroke-linecap="round"/><path d="M48 -45L50 -53" stroke="${black}" stroke-width="2.6"/><path d="M41 -54.6Q50 -56 60 -55" stroke="${black}" stroke-width="3.6" stroke-linecap="round"/><path d="M38 -21H60M38 -12.6H60" stroke="#5c687a" stroke-width=".9"/><path d="M20 -41l8 -1.4 -4 8z" fill="#fff" opacity=".8"/><path d="M38 -17L45 -26M41.6 -26h7" stroke="${n ? "#8793a5" : "#39424f"}" stroke-width="2" stroke-linecap="round"/><circle cx="38" cy="-17" r="5.6" fill="none" stroke="${n ? "#5c687a" : "#39424f"}" stroke-width="1.8"/><path d="M38 -17L31 -8M27 -8h7" stroke="${black}" stroke-width="2.2" stroke-linecap="round"/><path d="M24 -39l-6 -7" stroke="#e8edf3" stroke-width="4.4" stroke-linecap="round" transform="rotate(36 21 -34) translate(0 5)"/>${rider || ""}</g>`;
        };
        // Drawn in the coordinates of the catalogue's drawing (500 wide, turned to the left), on its glass, doors and arches.
        const teamCar = (colr) => {
          const glass = "M166.8 118.5Q159 123 162.5 125.6L163.5 126.4Q167 129 176 128.5L395 117.5Q404 117 412.4 115.7L414.6 115.3Q423 114 425.2 112.7L425.8 112.3Q428 111 428 109.2V108.8Q428 107 420.8 101.6L415.2 97.4Q408 92 401 90.2L399 89.8Q392 88 383 87.4L327 83.6Q318 83 309 83.1L256 83.9Q247 84 238.2 86.1L221.8 89.9Q213 92 205.2 96.5Z";
          // someone seated, in profile, looking ahead: headrest, shoulders, neck, face, ear, cap
          const seated = (x, y, skin, cap, shirt) =>
            `<g transform="translate(${x} ${y})"><path d="M16 -9q9 -1 9 6v13q0 5 -6 5h-3z" fill="#39424f"/><path d="M13 40Q26 38 26 22Q25 14 14 12L-2 13Q-12 17 -14 40z" fill="${shirt}"/><path d="M14 13Q6 20 -4 14" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>` +
            `<path d="M-4 6L-3 15Q5 19 11 13L9 2z" fill="${tint(skin, -.16)}"/><path d="M-8.4 -6Q-9 -2 -11.4 1.4Q-11.4 3 -9 3.2L-9.2 6Q-8.8 9.6 -4 9.4Q6 9 10 0L11 -8H-7z" fill="${skin}"/><path d="M-9 5.6l3 -.2" stroke="#8a3a30" stroke-width="1"/><path d="M4.4 -1.4q3 -2 3.6 1t-2.6 4z" fill="${tint(skin, -.16)}"/><path d="M11 -8L10.6 0Q9 4.6 7 5.4L6.8 -4H2V-8z" fill="#2a1c14"/>` +
            `<path d="M-9 -4.4h9l-1 3.4q-4 1.6 -7 -.4z" fill="#141a26"/><path d="M0 -4L6 -3" stroke="#141a26" stroke-width="1"/><path d="M-9 -6Q-9 -14.6 1 -15Q11.6 -14.6 11.6 -5.6Q2 -8 -9 -6z" fill="${cap}"/><path d="M-8 -7.4Q-14 -7.6 -18 -4.4Q-12 -3.6 -7 -5z" fill="${tint(cap, -.2)}"/></g>`;
          const word = (x, y, s, size, fill, rot = 0, gap = 0) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" font-style="italic" fill="${fill}" text-anchor="middle" font-family="inherit" letter-spacing="${gap}" transform="rotate(${rot} ${x} ${y})">${s}</text>`;
          const handle = (x, y) => `<ellipse cx="${x}" cy="${y - 3}" rx="10" ry="4.3" fill="#3c4148" opacity=".6"/><path d="M${x - 12} ${y - 3}h23" stroke="#5a5e60" stroke-width="4.6" stroke-linecap="round"/><path d="M${x - 12} ${y - 4.5}h23" stroke="#e9edef" stroke-width="3.4" stroke-linecap="round"/>`;
          return `<g transform="translate(842.99 30.57) scale(.24803)" opacity="${n ? 0.86 : 1}"><clipPath id="team-glass"><path d="${glass}"/></clipPath><clipPath id="team-body"><path d="M0 60H500V206H440V193a45 45 0 0 0 -90 0v13H139V193a45 45 0 0 0 -90 0v13H0z"/></clipPath>` +
            // the crew, behind the glass
            '<g clip-path="url(#team-glass)">' + seated(338, 104, "#c4875a", "#f4f5f7", colr) + seated(245, 105, "#e0ae84", colr, "#f4f5f7") +
            '<path d="M224 121Q212 128 205 122" stroke="#f4f5f7" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="204" cy="121.4" r="3.6" fill="#e0ae84"/><path d="M198 131L208 108" stroke="#0b0d11" stroke-width="3.4" stroke-linecap="round"/>' +
            `<path d="${glass}" fill="#12263c" opacity=".3"/><path d="M191 131l-34 -95h14l34 95zM398 131l-35 -95h-14l35 95z" fill="#d4eaff" opacity=".12"/><path d="M276 80V131" stroke="#0e1925" stroke-width="12"/><path d="M367 68L372 118" stroke="#0e1925" stroke-width="5.5"/></g>` +
            // the livery, on the panels only
            '<g clip-path="url(#team-body)">' +
            `<path d="M58 139C100 127 150 127 200 135C260 144 330 141 380 131C406 126 432 123 460 126C450 136 440 139 430 139.4C412 140 394 143 360 150C310 160 250 164 200 157C150 149 104 141 58 143.4z" fill="${colr}"/>` +
            '<path d="M58 143.4C104 141 150 149 200 157C250 164 310 160 360 150C394 143 412 140 430 139.4C440 139 450 136 460 126C454 138 444 143.4 430 143.8C412 144.4 394 147 360 154.4C310 165 250 169 200 162C150 153.6 104 144.4 58 146z" fill="#d8362d"/>' +
            '<path d="M157 176C200 170 290 177 356 169L349 192H163Q158 186 157 176z" fill="#1b2433"/></g>' +
            // door gaps and handles stay on top of the vinyl
            '<path d="M276 128Q272 173 275 194M156 132Q155 185 163 194" stroke="#5a5e60" stroke-width="1.2" fill="none" opacity=".9"/>' + handle(249, 142) + handle(356, 137) +
            '<path d="M192 121h-11l-11 11h9l8 -4h13q4 0 3 -5Z" fill="#132131"/><path d="M205 123q-1 -11 -14 -10q-8 1 -11 8l3 3h19Z" fill="#e9edef"/><path d="M202 120l-17 1" stroke="#afc6d6" stroke-width="1.45" stroke-linecap="round"/>' +
            word(198, 153.4, "TEAM", 19, "#1b2433", 5, 1) + word(309, 156, "CYCLING", 12.6, "#1b2433", -3) + word(216, 188.6, "SPORT", 12.6, "#fff") + word(308, 188.4, "ENERGY", 12.6, colr) + word(104, 139.6, "LIVE", 9, "#1b2433", 1) +
            `<rect x="419" y="119.6" width="25" height="24" rx="2.4" fill="#fff" stroke="#1b2433" stroke-width="1.4"/><path d="M419.8 124h23.4" stroke="#d8362d" stroke-width="6"/>${word(431, 141.4, "1", 15, "#1b2433")}` +
            `<path d="M408 78L432 14M420 80L440 34" stroke="${n ? "#c3ccd8" : "#1b2433"}" stroke-width="2"/><circle cx="432" cy="14" r="3" fill="#d8362d"/></g>`;
        };
        // A road bike on the roof, at the scale of the car: thin tyres on deep rims, compact frame, drop bar, drivetrain.
        const roofBike = (x, y, paint, o) => {
          const ink = n ? "#aeb9c9" : "#15181e", steel = n ? "#dfe6ef" : "#8c97a6";
          const w = (q) => `<circle cx="${q}" cy="-6.9" r="6.5" fill="none" stroke="${ink}" stroke-width=".75"/><circle cx="${q}" cy="-6.9" r="5.4" fill="none" stroke="${n ? "#5c687a" : "#2f3540"}" stroke-width="1.5"/><path d="M${q - 3.6} -11a5.4 5.4 0 0 1 3 -1.3" stroke="#fff" stroke-width=".5" opacity=".7" fill="none"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${q} -6.9v-4.7" stroke="${steel}" stroke-width=".2" transform="rotate(${i * 36} ${q} -6.9)"/>`).join("")}<circle cx="${q}" cy="-6.9" r=".9" fill="${steel}"/>`;
          return `<g transform="translate(${x} ${y})" opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round">${w(0)}${w(27.6)}` +
            `<path d="M27.6 -6.9L17.6 -6.6L21.6 -18.4z" stroke="${paint}" stroke-width="1"/><path d="M17.6 -6.6L22.2 -19.8M21.8 -18.8L5 -20.2M5.6 -17.6L17.6 -6.6" stroke="${paint}" stroke-width="1.75"/><path d="M4.4 -21.6L5.8 -16.8" stroke="${paint}" stroke-width="2.1"/><path d="M7.6 -15.8L15.4 -8.7" stroke="#fff" stroke-width=".55" opacity=".85"/>` +
            `<path d="M5.7 -16.8Q3.4 -11.6 0 -6.9" stroke="${ink}" stroke-width="1.25"/><path d="M22.2 -19.8L23 -23.4" stroke="${ink}" stroke-width="1"/><path d="M19.2 -24Q22 -24.6 26.4 -24.2" stroke="${ink}" stroke-width="1.5"/>` +
            `<path d="M4.4 -21.8L4 -23.2L.4 -23.6C-1.8 -23.4 -2.6 -20.6 -1.4 -19.2C-.6 -18.4 .8 -18.6 1.6 -18.8" stroke="${ink}" stroke-width="1.05"/><path d="M.2 -23.8l-.9 -1.5" stroke="${ink}" stroke-width="1"/>` +
            `<path d="M17.8 -8.6L27.6 -8M17.8 -4.7L26.6 -5" stroke="${ink}" stroke-width=".35"/><circle cx="17.6" cy="-6.6" r="2.1" stroke="${steel}" stroke-width=".8"/><path d="M17.6 -6.6L20.4 -3.4M19.4 -3.3h2.2" stroke="${ink}" stroke-width=".85"/><path d="M27.6 -5.6l-.6 2.4" stroke="${ink}" stroke-width=".8"/>` +
            // held by the down tube, straps on the wheels
            `<path d="M12.6 -.2L11.8 -12" stroke="${steel}" stroke-width="1"/><path d="M10.4 -12.6l2.6 -.6" stroke="#d8362d" stroke-width="1.6"/><path d="M-1.4 -.4v-1.6h2.8v1.6M26.2 -.4v-1.6h2.8v1.6" stroke="#d8362d" stroke-width=".7"/></g>`;
        };
        const snow = (d) => `<path d="${d}" fill="#fff" opacity="${n ? .55 : .95}"/>`;
        return stars(c, [[720, 14, 1.1], [850, 10, 1], [1250, 8, 1.2]]) + sun(c, narrow, 772, 22, 11) + cloudBank(1096, 14, .8) +
          `<path d="M700 78L800 40L842 56L914 14L972 50L1016 32L1080 66L1150 26L1216 58L1280 10L1348 52L1400 34L1600 70V78Z" fill="${n ? "#2a3a5a" : "#a9bdd6"}"/><path d="M914 14L972 50L1016 32L1080 66L1150 26L1216 58L1280 10L1348 52L1400 34L1600 70V78H930Z" fill="${n ? "#22304c" : "#8fa6c4"}" opacity=".6"/>` +
          snow("M914 14L894 26L905 25L911 31L918 24L928 30L935 27Z") + snow("M1280 10L1259 25L1270 23L1277 31L1285 23L1296 29L1303 26Z") + snow("M1150 26L1136 34L1146 34L1152 38L1163 34Z") +
          hills(c, "M0 78 Q175 66 350 72 T700 66 T1050 64 T1400 60 V90 H0z") +
          // the climb, its hairpins, the bunch
          `<path d="M1376 74Q1290 72 1300 64T1380 56T1330 47" fill="none" stroke="${n ? "#59657a" : "#e9edf2"}" stroke-width="3.6" stroke-linecap="round"/>` +
          Array.from({ length: 10 }, (_, i) => `<path d="M${884 + i * 9} 76v-12" stroke="#5a3c22" stroke-width="1.6"/><path d="M${884 + i * 9} ${40 + (i % 3) * 4}l6 ${28 - (i % 3) * 4}h-12z" fill="url(#dh-leaf)"/>`).join("") +
          `<rect x="0" y="76" width="1600" height="14" fill="${n ? "#2b3038" : "#7a828e"}"/><path d="M0 76.6H1600" stroke="#fff" stroke-width="1.2" opacity=".9"/><path d="M0 83H1600" stroke="#fff" stroke-width="1.4" stroke-dasharray="20 14" opacity=".75"/>` +
          // a village and its steeple, cows, a helicopter, the kilometre marker, names on the road
          `<g transform="translate(700 76)">${[[0, 16, "#e9e2d6"], [18, 13, "#f4ead8"], [48, 15, "#e4d3b8"], [66, 12, "#f4ead8"]].map(([x, h, k2]) => `<path d="M${x} 0v-${h - 5}h16v${h - 5}z" fill="${n ? "#3a4256" : k2}"/><path d="M${x - 2} -${h - 5}l10 -8l10 8z" fill="${n ? "#5b2f22" : "#b4552f"}"/><path d="M${x + 3} -${h - 8}h3v-3h-3zm7 0h3v-3h-3z" fill="${n ? "#f2c15a" : "#7fa9cc"}"/>`).join("")}<path d="M34 0v-24h12v24z" fill="${n ? "#4a5368" : "#d9cbb4"}"/><path d="M33 -24l7 -16l7 16z" fill="${n ? "#2c3242" : "#59667a"}"/><circle cx="40" cy="-18" r="2.4" fill="#fff"/></g>` +
          heli(1168, 14, .6, "#d8362d") + [[808, 74], [820, 71], [834, 75]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0v-4M8 0v-4" stroke="#39424f" stroke-width="1.2"/><rect x="-1" y="-8" width="11" height="5" rx="2" fill="#f4f5f7"/><path d="M2 -8h3v3h-3zm5 2h2v3h-2z" fill="#39424f"/><rect x="-4" y="-9" width="4" height="4" rx="1" fill="#39424f"/></g>`).join("") +
          `<g transform="translate(-166 0)"><path d="M946 80V66q0 -5 6 -5h6q6 0 6 5v14z" fill="#f4f5f7"/><path d="M946 69v-3q0 -5 6 -5h6q6 0 6 5v3z" fill="${col}"/>${svgText(955, 77.4, "12", "#1b2433", 7)}</g><g fill="#fff" opacity=".75" font-family="inherit" font-weight="800" font-size="7"></g>` +
          // barriers and crowd
          crowd(c, 996, 54, 210, 1, [col, "#d8362d", "#2459bd", "#f4f5f7"], { step: 7.4 }) + crowd(c, 1000, 60, 206, 1, ["#f4f5f7", col, "#22a45d", "#d8362d"], { step: 7.4 }) +
          [0, 1, 2, 3, 4].map((i) => `<rect x="${994 + i * 43}" y="65" width="42" height="13" rx="1.4" fill="${["#d8362d", "#f7f8fa", col, "#2459bd", "#f7f8fa"][i]}"/><path d="M${994 + i * 43} 65h42v1.4h-42z" fill="#fff" opacity=".5"/><path d="M${999 + i * 43} 71.4h32" stroke="${i === 1 || i === 4 ? "#1b2433" : "#fff"}" opacity=".7" stroke-width="2.4" stroke-dasharray="12 3"/><path d="M${996 + i * 43} 80v-15M${1034 + i * 43} 80v-15" stroke="#8c97a6" stroke-width="1.2"/>`).join("") +
          // finish arch
          `<g transform="translate(-22 0)">` + `<path d="M1212 84V26Q1212 6 1232 6H1340Q1360 6 1360 26V84H1346V30Q1346 22 1338 22H1234Q1226 22 1226 30V84Z" fill="${col}"/><path d="M1212 84V26Q1212 6 1232 6H1340Q1360 6 1360 26" fill="none" stroke="#fff" opacity=".6" stroke-width="1.4"/><rect x="1240" y="8" width="92" height="12" rx="2" fill="#1b2433"/>${ledText(1286, 17.2, given(st.distance) ? st.distance : "FINISH", "#fff", 8.4)}${chequers(1213, 40, 3, 7, 4)}${chequers(1347, 40, 3, 7, 4)}${chequers(1262, 78, 3, 3, 4)}` +
          "</g>" +
          // the riders, fans, the car of the team
          bike(1226, 87, .7, "#d8362d", cyclist("#d8362d", "#c4875a", "51", "#1a1410", "#1a1410")) + bike(1148, 87, .7, "#2f6fe0", cyclist("#2f6fe0", "#6e4226", "22", "#1a1410")) + bike(1092, 88, .7, "#22a45d", cyclist("#22a45d", "#f3d0ae", "34", "#d8b060")) + bike(1026, 88, .72, col, cyclist(col, "#e0ae84", "1")) +
          figure(c, 1002, 78, .42, "keep", { shirt: "#d8362d", shorts: "#2d4a7a", hair: H4, style: "long" }) + figure(c, 984, 79, .44, "signal", { shirt: "#f4f5f7", shorts: "#1b2433", extra: `<path d="M18 -99v-24" stroke="#7a4a2c" stroke-width="2"/><path d="M18 -124h24v15h-24z" fill="${col}"/>` }) +
          shadow(905, 87.6, 62, 2.2) + sportsCar(st, { model: "skoda-superb-combi", paint: "e9edef" }, n, 905, 88, 126,
          teamCar(col) +
          // the rack: feet, bars, a tray by bike, the clamp of the down tube
          `<g stroke-linecap="round"><path d="M899 49.6l1 -3.4M938 50l-1 -3.8" stroke="#1b2433" stroke-width="2.2"/><path d="M896.6 46.2h44.6" stroke="${n ? "#7a879d" : "#39424f"}" stroke-width="1.7"/><path d="M891 44.8h45M903 43.6h45" stroke="${n ? "#c3ccd8" : "#8c97a6"}" stroke-width="1"/></g>` +
          roofBike(909.6, 43.4, "#d8362d", .82) + roofBike(897.6, 44.6, col, 1));
      },
    },
    sports: {
      icon: "mdi:trophy", accent: "amber", bg: "wall", keys: ["home_color", "away_color"],
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#2459bd"), away = teamColor(st.away_color, "#d8362d");
        const jersey = (x, col, num, trim) => `<path d="M${x} 8h32" stroke="${c.line}" stroke-width="1.4"/><path d="M${x + 16} 8v-3" stroke="${c.line}" stroke-width="1.4"/><path d="M${x + 8} 8L${x - 5} 15L${x} 27L${x + 6} 24V50H${x + 26}V24L${x + 32} 27L${x + 37} 15L${x + 24} 8Q${x + 16} 15 ${x + 8} 8Z" fill="${col}"/><path d="M${x + 8} 8Q${x + 16} 15 ${x + 24} 8" fill="none" stroke="${trim}" stroke-width="2"/><path d="M${x - 1.6} 24.6L${x + 5.4} 21.6M${x + 33.6} 24.6L${x + 26.6} 21.6" stroke="${trim}" stroke-width="2.4"/><path d="M${x + 24} 12V50h2V24z" fill="#000" opacity=".14"/>${svgText(x + 16, 38, num, trim, 15)}`;
        const cup = (x, y, k, name = "small") => `<g transform="translate(${x} ${y}) scale(${k})">${ownGlow(name, "#ffd36b", 0, -26, 38, 34, n ? .5 : .55)}<path d="M-12 -42Q-24 -42 -22 -33Q-20 -24 -8 -23M12 -42Q24 -42 22 -33Q20 -24 8 -23" fill="none" stroke="#d99a1c" stroke-width="3"/><path d="M-13 -46H13Q13 -20 3 -16V-9H-3V-16Q-13 -20 -13 -46Z" fill="#f4bf35"/><path d="M-13 -46H-6Q-6 -22 -2 -16Q-13 -20 -13 -46Z" fill="#ffe08a"/><path d="M8 -46H13Q13 -20 3 -16Q9 -26 8 -46Z" fill="#c98d12"/><ellipse cy="-46" rx="13" ry="2.6" fill="#a87408"/><path d="M-9 -9H9L11 0H-11Z" fill="#3a2a1c"/><rect x="-6" y="-7" width="12" height="4" fill="#ffd36b"/><path d="M0 -38l1.9 3.9 4.3 .5 -3.2 3 .8 4.2 -3.8 -2 -3.8 2 .8 -4.2 -3.2 -3 4.3 -.5z" fill="#fff4c9"/></g>`;
        const football = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 10.4})"><circle r="10.4" fill="#f7f8fa"/><path d="M0 -4.4L4.2 -1.3 2.6 3.6H-2.6L-4.2 -1.3Z" fill="#1b2433"/><path d="M0 -4.4V-8M4.2 -1.3L8 -2.8M2.6 3.6L5 7M-2.6 3.6L-5 7M-4.2 -1.3L-8 -2.8" stroke="#1b2433"/><path d="M-3.4 -9.7H3.4L0 -7.4ZM9.2 -4.8L10.2 1.4 7.2 -2.4ZM7.4 7.2L2.6 9.9 4.6 6.4ZM-7.4 7.2L-2.6 9.9 -4.6 6.4ZM-9.2 -4.8L-10.2 1.4 -7.2 -2.4Z" fill="#1b2433"/><circle r="10.4" fill="none" stroke="#5c687a" stroke-width=".7"/></g>`;
        const wood = n ? ["#4a3728", "#5a4532", "#36281d"] : ["#b98a5a", "#cda274", "#8f6640"];
        const locker = (x, col, num, trim, name, gear) => `<rect x="${x}" y="2" width="50" height="78" fill="${wood[0]}"/><rect x="${x + 3}" y="11" width="44" height="66" fill="${wood[2]}"/><path d="M${x + 3} 11h44v5h-44z" fill="#000" opacity=".25"/><rect x="${x + 5}" y="3.4" width="40" height="6.6" rx="1" fill="#1b2433"/>${svgText(x + 25, 8.8, name, "#ffd36b", 5.6)}<g transform="translate(${x + 11} 13) scale(.88)">${jersey(0, col, num, trim)}</g><path d="M${x + 3} 62h44v3h-44z" fill="${wood[1]}"/>${gear}<path d="M${x} 2v78M${x + 50} 2v78" stroke="${wood[1]}" stroke-width="1.4"/>`;
        const shoe = (x, y, col) => `<path d="M${x} ${y}v-5q4 1.6 6 0l6 3.4q3 .4 3 1.6z" fill="${col}"/><path d="M${x} ${y + .4}h15" stroke="#fff" stroke-width="1.2"/><path d="M${x + 5} ${y - 4}l2 2m1 -.8l2 2" stroke="#fff" stroke-width=".7"/>`;
        return floorStrip() + `<rect x="0" y="0" width="1600" height="3" fill="${wood[1]}"/>` + Array.from({ length: 28 }, (_, i) => `<path d="M${750 + i * 32} 3V76" stroke="${n ? "#2c323d" : "#ded6c8"}" stroke-width="1"/>`).join("") + `<path d="M700 56H1600" stroke="${n ? "#343b48" : "#d3c9b8"}" stroke-width="1.6"/>` +
          // framed photo, clock, pennants, tactics board
          `<rect x="722" y="14" width="40" height="28" rx="1" fill="${wood[0]}"/><rect x="725" y="17" width="34" height="22" fill="#8fc4e8"/><path d="M725 32h34v7h-34z" fill="#58a843"/>${[729, 735, 741, 747, 753].map((x, i) => `<circle cx="${x}" cy="26" r="1.7" fill="#c98d62"/><path d="M${x - 2} 34v-5q2 -2 4 0v5z" fill="${i === 2 ? "#f4c430" : home}"/>`).join("")}` +
          `<rect x="776" y="10" width="62" height="44" rx="2" fill="#1f5c43" stroke="${wood[1]}" stroke-width="2.4"/><path d="M780 14h54v36h-54zM807 14v36M780 24h7v16h-7M834 24h-7v16h7" stroke="#fff" fill="none" stroke-width=".8" opacity=".85"/><circle cx="807" cy="32" r="6" fill="none" stroke="#fff" stroke-width=".8" opacity=".85"/><g fill="#ffd36b"><circle cx="792" cy="20" r="1.7"/><circle cx="796" cy="32" r="1.7"/><circle cx="792" cy="44" r="1.7"/></g><g stroke="#ff8a7a" stroke-width="1.1"><path d="M818 19l3 3m0 -3l-3 3M822 38l3 3m0 -3l-3 3M812 44l3 3m0 -3l-3 3"/></g><path d="M798 31q8 -8 16 -7l-3 -2m3 2l-3 2" stroke="#fff" fill="none"/><path d="M790 56h30" stroke="${wood[1]}" stroke-width="2"/>` +
          // rack of skis, bat, rackets, clubs
          `<path d="M852 20h42M852 62h42" stroke="${wood[0]}" stroke-width="3"/><path d="M857 80V16q0 -5 3 -7M863 80V16q0 -5 3 -7" stroke="#2459bd" stroke-width="3" fill="none"/><path d="M857 44v12m6 -12v12" stroke="#fff" stroke-width="3"/><path d="M873 80V36" stroke="#1b2433" stroke-width="3"/><ellipse cx="873" cy="25" rx="7" ry="10" fill="none" stroke="#d8362d" stroke-width="2.4"/><path d="M868 20h10m-11 5h12m-11 5h10M870 16v18m3 -19v20m3 -19v18" stroke="${n ? "#c9d0db" : "#8c97a6"}" stroke-width=".5"/><path d="M887 12V74q0 5 8 5" stroke="#c99a5b" stroke-width="3" fill="none"/><path d="M887 12v9" stroke="${n ? "#dfe6ef" : "#1b2433"}" stroke-width="3.4"/><path d="M889 79h9" stroke="#1b2433" stroke-width="4"/>` +
          locker(908, home, "10", "#fff", "FOOTBALL", shoe(913, 76, "#1b2433") + shoe(930, 76, "#22a45d")) +
          locker(960, away, "7", "#fff", "RACING", `<g transform="translate(985 73) scale(.42)"><path d="M-19 8Q-22 -17 3 -18Q23 -17 22 4L20 9Z" fill="#f4c430"/><path d="M-19 -2Q-6 -8 9 -5L8 5H-20Z" fill="#141a26"/></g>`) +
          locker(1012, "#f6c915", "1", "#1b2433", "CYCLING", `<path d="M1024 76q0 -9 10 -9t12 7l-8 -1.4z" fill="#f4f5f7"/><path d="M1028 71l12 2" stroke="#1b2433"/><rect x="1050" y="67" width="4" height="9" rx="1" fill="#2459bd"/>`) +
          locker(1064, "#6b3fc0", "23", "#fff", "BASKET", shoe(1069, 76, "#d8362d") + shoe(1086, 76, "#d8362d")) +
          // bench with a towel and a bottle
          `<path d="M930 85v-8m160 8v-8" stroke="#39424f" stroke-width="3"/><rect x="920" y="75.6" width="184" height="4.4" rx="1.4" fill="${wood[1]}"/><path d="M920 76.4h184" stroke="#fff" opacity=".4"/><path d="M988 75h22v9q-11 3 -22 0z" fill="#f4f5f7"/><path d="M988 80h22" stroke="${home}" stroke-width="1.8"/><rect x="1024" y="66" width="6" height="10" rx="1.6" fill="#3cc3d9"/><rect x="1025.4" y="63.6" width="3.2" height="3" fill="#1b2433"/>` +
          // the trophy cabinet and its lights
          `<rect x="1130" y="4" width="200" height="50" fill="${n ? "#1b2130" : "#fbf6ec"}" stroke="${wood[0]}" stroke-width="3"/>` + [1156, 1200, 1244, 1300].map((x) => `<path d="M${x - 5} 5h10l-2 3h-6z" fill="#39424f"/>${glow("#ffe9a8", x, 14, 28, 26, n ? .5 : .75)}`).join("") +
          `<g transform="translate(1144 49) scale(.5)">${cup(0, 0, 1, "gold")}</g><g transform="translate(1201 49) scale(.4)">${cup(0, 0, 1)}</g><path d="M1258 49v-6h12v6zM1261 43l-4 -17h14l-4 17z" fill="#c9d0db"/><path d="M1259 30h10" stroke="#fff"/><ellipse cx="1264" cy="26" rx="7" ry="1.6" fill="#8c97a6"/><path d="M1314 49l3 -12 7 0 3 12z" fill="#b9753a"/><circle cx="1320.4" cy="31" r="7" fill="#d98f4e"/>${svgText(1320.4, 33.6, "3", "#fff", 7)}` +
          `<path d="M1136 8l18 42M1290 8l16 42" stroke="#fff" stroke-width="5" opacity=".14"/>` +
          `<rect x="1136" y="50" width="186" height="5" rx="1" fill="url(#dh-wood)"/><path d="M1148 55v6l8 -6M1310 55v6l-8 -6" fill="${c.wood}"/>` + cup(1170, 50, .86, "large") +
          // racing helmet
          `<g transform="translate(1230 34)"><path d="M-19 13Q-22 -17 3 -18Q23 -17 22 4L20 14Q4 18 -19 13Z" fill="${away}"/><path d="M-19 -2Q-6 -8 9 -5L8 5Q-6 4 -20 6Z" fill="#141a26"/><path d="M-17 -1Q-6 -6 5 -4" stroke="#8fc7ff" stroke-width="1.8" fill="none"/><path d="M-8 -16Q8 -22 21 -4L17 -3Q8 -15 -8 -16Z" fill="#fff"/><path d="M-18 9Q0 12 21 8" stroke="#fff" stroke-width="2" fill="none"/><circle cx="11" cy="0" r="2" fill="#c9d0db"/></g>` +
          `<g transform="translate(1290 40) rotate(-12)"><ellipse rx="16" ry="9.6" fill="#8a4a22"/><path d="M-13 -3Q0 -11 11 -6" stroke="#c98250" stroke-width="2" fill="none"/><path d="M-10 -7.4Q-7 0 -10 7.4M10 -7.4Q7 0 10 7.4" stroke="#fff" stroke-width="1.8" fill="none"/><path d="M-5 -2H5M-3 -4v4M0 -4v4M3 -4v4" stroke="#fff" stroke-width="1.1"/></g>` +
          // on the floor
          shadow(1220, 82, 84, 2.4) + football(1146, 73, 10) +
          `<g transform="translate(1172 72.6) rotate(-18) scale(.92)"><circle r="11.4" fill="#e07b2c"/><path d="M0 -11.4V11.4M-11.4 0H11.4M-8 -8Q-1 0 -8 8M8 -8Q1 0 8 8" stroke="#3a1d0b" stroke-width="1.1" fill="none"/></g>` +
          `<rect x="1216" y="62" width="62" height="19" rx="7" fill="${home}"/><path d="M1232 62Q1234 52 1247 52T1262 62" fill="none" stroke="${n ? "#8793a5" : "#1b2433"}" stroke-width="2.6"/><path d="M1216 70h62" stroke="#fff" stroke-width="2.4"/><path d="M1222 65h48" stroke="#fff" opacity=".35" stroke-width="1.6"/>` +
          `<circle cx="1290" cy="76.6" r="4.6" fill="#d8ee3f"/><path d="M1286.6 74q3.4 2.6 1 6.4M1293.6 74q-3 2.6 -1 6.4" stroke="#fff" fill="none"/><circle cx="1302" cy="77" r="4.2" fill="#d8ee3f"/>` +
          `<g transform="translate(1322 78)"><rect x="-11" y="-3" width="22" height="3" fill="#5c687a"/><path d="M-8 -3v-5h-4v10h4M8 -3v-5h4v10h-4" fill="#1b2433"/></g>`;
      },
    },
    motorcycle: {
      icon: "mdi:motorbike", accent: "red", bg: "sky", keys: ["live", "lap", "flag", "standings"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark";
        const ride = (x, k, paint, trim, num, helmet) => `<g transform="translate(${x} 84) scale(${k})">${drawing(c, `moto-${num}`, {}, () => plainMoto(paint, trim, helmet))}</g>`;
        const flag = { green: "#22a45d", yellow: "#f6c915", red: "#e23b32" }[String(st.flag || "green")] || "#22a45d";
        return stars(c, [[700, 14, 1.1], [820, 22, 1]]) + sun(c, narrow, 756, 24, 11) + cloudBank(842, 18, .85) + cloudBank(1130, 12, .8) +
          hills(c, "M0 74 Q175 60 350 68 T700 58 T1050 52 T1400 46 V90 H0z") + tree(c, 852, 50, 13) + tree(c, 1330, 40, 15) +
          grandstand(c, 1066, 230, ["#d8362d", "#f4c430", "#2459bd", "#f4f5f7", "#22a45d"], { top: 18, rows: 4 }) + catchFence(c, 40, 62) +
          hoardings(700, 53, 9, 54, 14, ["#1b2433", "#f4c430", "#d8362d", "#f4f5f7", "#1f4fc4"], 1) + guardRail(c, 61) +
          `<rect x="0" y="68" width="1600" height="6" fill="${n ? "#5a4c38" : "#e3cb9a"}"/>` + times(70, (i) => `<circle cx="${650 + i * 13.4}" cy="${69.4 + pick(i, 4)}" r=".7" fill="${n ? "#2f271c" : "#b39763"}"/>`) +
          `<g transform="translate(0 4)">${track(c)}</g><g opacity="${n ? .75 : 1}">${kerbs(73, 3)}</g>` +
          times(9, (i) => [0, 1].map((j) => `<ellipse cx="${744 + i * 8}" cy="${70 - j * 5}" rx="4.4" ry="2.9" fill="${(i + j) % 3 ? "#1a1c21" : "#f4f5f7"}" stroke="#5c687a" stroke-width=".5"/>`).join("")) +
          timingTower(st, 868, 6) +
          figure(c, 958, 80, .44, "signal", { shirt: "#e8622a", shorts: "#e8622a", trousers: true, sleeves: true, head: "cap", trim: "#f4f5f7", extra: `<path d="M18 -99V-62" stroke="#c9d0db" stroke-width="2"/><path d="M18 -100q10 -5 20 0t18 0v20q-9 5 -18 0t-20 0z" fill="${flag}"/>` }) +
          moving(c, "rumble", ride(1258, .4, "#22a45d", "#f4f5f7", "93", "#f4f5f7") + ride(1140, .43, "#e8622a", "#1b2433", "27", "#d8362d") + ride(1016, .46, "#1f4fc4", "#f4c430", "46", "#f4c430")) +
          `<g stroke="#ffb23c" stroke-width="1" stroke-linecap="round">${times(9, (i) => `<path d="M${1068 + i * 4} ${84 - pick(i, 5)}l4 -${1 + pick(i, 2)}"/>`)}</g>`;
      },
    },
    rally: {
      icon: "mdi:car-sports", accent: "amber", bg: "sky", keys: ["live", "clock", "lap", "car_color", "model", "number", "paint"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", dirt = n ? ["#4a3826", "#5b4630", "#33261a"] : ["#c08d56", "#d4a56c", "#97683a"];
        const dust = (x, y, r, o) => `<radialGradient id="dust-${x}"><stop stop-color="${n ? "#8c7355" : "#ecd2a6"}" stop-opacity="${o}"/><stop offset="1" stop-color="${n ? "#8c7355" : "#ecd2a6"}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${r * 1.7}" ry="${r}" fill="url(#dust-${x})"/>`;
        return stars(c, [[700, 14, 1.1], [820, 10, 1], [1100, 8, 1.2]]) + sun(c, narrow, 742, 22, 11) + cloudBank(852, 14, .8) +
          `<path d="M680 74L760 44L820 58L900 26L980 54L1060 30L1150 56L1240 22L1330 52L1420 34L1600 60V80H680z" fill="${n ? "#1f3040" : "#a9c4b2"}"/>` + times(38, (i) => pine(760 + i * 22 + pick(i, 9), 72, 24 + pick(i + 4, 16), false, true && n)) + times(9, (i) => pine([720, 794, 838, 900, 972, 1196, 1262, 1322, 1372][i], 76, 40 + pick(i, 16), false, n)) +
          `<path d="M0 78Q700 74 900 74T1600 72V90H0z" fill="${dirt[0]}"/><path d="M0 84Q800 78 1100 80T1600 77" stroke="${dirt[1]}" stroke-width="3.4" fill="none"/><path d="M0 88Q800 84 1100 86T1600 83" stroke="${dirt[2]}" stroke-width="1.6" fill="none"/>` + times(60, (i) => `<ellipse cx="${640 + i * 15.6}" cy="${77 + pick(i, 12)}" rx="${1 + pick(i + 2, 3) * .6}" ry=".9" fill="${dirt[i % 2 ? 2 : 1]}"/>`) + times(26, (i) => grass(700 + i * 36).replace("86)", "76)")) +
          // stage board, log pile, rocks
          `<path d="M876 78V34M930 78V34" stroke="#7a4a2c" stroke-width="3"/>` + led(866, 14, 74, 34, ledText(903, 26, given(st.lap) ? st.lap : "STAGE", "#ffd36b", 8.4) + ledText(903, 42, given(st.clock) ? st.clock : "-:--", "#fff", 11.5)) +
          `<g stroke="#5a3a20" stroke-width=".8">${[[956, 76], [965, 76], [974, 76], [960.5, 68.6], [969.5, 68.6], [965, 61.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="#d9a566"/><circle cx="${x}" cy="${y}" r="2.2" fill="none"/>`).join("")}</g><path d="M1338 78q2 -9 10 -8t10 8z" fill="#8c97a6"/><path d="M1341 74q4 -4 9 -2" stroke="#fff" opacity=".5" fill="none"/>` +
          // spectators behind the tape
          `<path d="M1172 76V56M1238 76V56M1304 76V56" stroke="#7a4a2c" stroke-width="1.8"/>` +
          [[1190, "signal", "#d8362d", S1, H2], [1208, "stand", "#2459bd", S4, H1], [1224, "signal", "#f4c430", S2, H4], [1252, "keep", "#22a45d", S3, H1], [1274, "stand", "#e8622a", S1, H3], [1290, "signal", "#6b3fc0", S2, H4], [1318, "stand", "#f4f5f7", S3, H1]].map(([x, pose, col, skin, hair], i) => figure(c, x, 77, .46, pose, { shirt: col, shorts: "#2d4a7a", trousers: true, sleeves: true, skin, hair, style: i === 2 || i === 5 ? "long" : undefined, trim: "#fff", flip: -1 })).join("") +
          `<path d="M1160 62Q1205 65 1238 61T1330 62" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M1160 62Q1205 65 1238 61T1330 62" stroke="#d8362d" stroke-width="2.6" stroke-dasharray="6 6" fill="none"/>` +
          cameraman(c, 836, 80, .44) +
          // the car sliding, its dust and its stones
          dust(1172, 70, 26, .95) + dust(1210, 62, 22, .8) + dust(1246, 66, 20, .55) + dust(1128, 78, 18, .8) +
          `<g transform="rotate(-3.4 1080 84)">${shadow(1080, 86, 62, 2.6)}${moving(c, "rumble", rallyCar(c, st, 1078, 86, 132, n))}</g>` + dust(1138, 82, 15, .95) + dust(1046, 84, 11, .8) +
          `<g fill="${dirt[2]}">${times(16, (i) => `<circle cx="${1140 + i * 5}" cy="${78 - pick(i, 26)}" r="${.8 + pick(i, 3) * .4}"/>`)}</g>`;
      },
    },
    skiing: {
      icon: "mdi:ski", accent: "blue", bg: "sky", keys: ["score"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", sn = n ? ["#8fa6c4", "#b4c6de", "#6d85a6"] : ["#f4f9ff", "#ffffff", "#cfe0f0"];
        const gate = (x, y, col) => `<path d="M${x} ${y}L${x + 1} ${y - 27}M${x + 14} ${y - 1}L${x + 15} ${y - 28}" stroke="${col}" stroke-width="1.6"/><path d="M${x + 1} ${y - 26}l14 -1v13l-14 1z" fill="${col}"/><path d="M${x + 4} ${y - 20}l8 -.6" stroke="#fff" stroke-width="1.4"/>`;
        const chair = (x, y) => `<path d="M${x} ${y}v11q-1 3 -5 3" stroke="#39424f" stroke-width="1.3" fill="none"/><path d="M${x - 9} ${y + 12}v7h11" stroke="#d8362d" stroke-width="2" fill="none"/><path d="M${x - 7} ${y + 17}q0 -6 2.4 -6t2.4 6zM${x - 2} ${y + 17}q0 -6 2.4 -6t2.4 6z" fill="#2459bd"/><circle cx="${x - 4.6}" cy="${y + 9}" r="1.7" fill="${S1}"/><circle cx="${x + .4}" cy="${y + 9}" r="1.7" fill="${S3}"/><path d="M${x - 8} ${y + 23}h7m-1 0h7" stroke="#f4c430" stroke-width=".9"/>`;
        const cy = (x) => 24 - (x - 700) * .028;
        const hits = Number.parseInt(st.score, 10);
        return stars(c, [[700, 14, 1.1], [800, 8, 1], [1010, 8, 1.2], [1210, 18, 1]]) + sun(c, narrow, 742, 20, 10) + cloudBank(840, 34, .6) +
          `<path d="M660 80L760 36L812 54L896 8L964 50L1024 24L1090 56L1176 4L1262 48L1330 20L1420 54L1600 30V84H660z" fill="${n ? "#2c3f63" : "#9db8d8"}"/><path d="M896 8L964 50L930 64L910 40zM1176 4L1262 48L1214 66L1190 36zM1330 20L1420 54L1370 62z" fill="#000" opacity=".12"/>` +
          ["M896 8L862 27L874 26L884 34L896 25L908 33L926 27z", "M1176 4L1140 25L1154 23L1166 33L1178 23L1194 32L1213 23z", "M1330 20L1306 31L1318 31L1328 37L1342 30L1354 29z", "M1024 24L1004 36L1016 35L1026 40L1044 37z", "M760 36L744 43L756 43L764 47L776 41z"].map((d) => `<path d="${d}" fill="#fff" opacity="${n ? .7 : 1}"/>`).join("") +
          // chairlift
          `<path d="M690 24.3L1600 -1" stroke="#39424f" stroke-width=".9"/>` + [[792, 74], [1010, 70], [1232, 58]].map(([x, y]) => `<path d="M${x} ${y}V${cy(x)}" stroke="#5c687a" stroke-width="2.6"/><path d="M${x - 8} ${cy(x) + .6}h16" stroke="#39424f" stroke-width="2.4"/>`).join("") + [724, 838, 984, 1084, 1296].map((x) => chair(x, cy(x))).join("") +
          times(16, (i) => pine(704 + i * 43 + pick(i, 12), 77 - i * .9, 24 + pick(i + 1, 14), true, n)) +
          `<path d="M0 82Q520 82 760 80Q900 76 1020 66T1290 52Q1420 48 1600 48V90H0z" fill="${sn[0]}"/><path d="M700 82Q900 77 1020 67T1290 53Q1420 49 1600 49" stroke="${sn[1]}" stroke-width="1.6" fill="none"/><path d="M760 88Q940 84 1080 76T1360 60M860 90Q1020 86 1160 78T1420 66M980 90Q1160 84 1420 72" stroke="${sn[2]}" stroke-width="1.6" fill="none"/>` +
          // chalet
          `<g transform="translate(876 80)"><path d="M0 0V-20H50V0z" fill="${n ? "#5a3d28" : "#a56a3c"}"/><path d="M0 -4h50m-50 -5h50m-50 -5h50" stroke="#000" opacity=".2"/><path d="M-8 -17L25 -38L58 -17l-3 3L25 -33L-5 -14z" fill="#fff"/><path d="M2 -20L25 -34L48 -20z" fill="${n ? "#4a3020" : "#8a5530"}"/><path d="M37 -29v-13h6v17z" fill="#7a5a48"/><path d="M36 -43h8v2.4h-8z" fill="#fff"/><path d="M40 -46q-3 -4 1 -7t0 -7" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/><g fill="${n ? "#ffc32c" : "#8fc4e8"}" stroke="#4a2c18" stroke-width="1"><path d="M5 -15h9v8h-9zM36 -15h9v8h-9zM21 -28h8v6h-8z"/></g><path d="M21 0v-13h9v13z" fill="#4a2c18"/><path d="M-2 -5h20m14 0h20" stroke="#d9a566" stroke-width="1.6"/></g>` +
          // biathlon range: five targets, the marksman
          `<rect x="952" y="58" width="56" height="15" rx="1.4" fill="#f4f5f7" stroke="#39424f"/><path d="M958 73v7m44 -7v6" stroke="#39424f" stroke-width="2"/>` + times(5, (i) => `<circle cx="${960 + i * 10}" cy="65.6" r="3.7" fill="${i < (Number.isFinite(hits) ? hits : 0) ? "#fff" : "#15181e"}" stroke="#15181e" stroke-width="1"/>`) +
          `<g transform="translate(1048 78)">${figure(c, 0, 0, .5, "aim", { shirt: "#22a45d", shorts: "#1b2433", trousers: true, sleeves: true, head: "cap", trim: "#f4f5f7", gloves: "#1b2433", skin: S2, flip: -1, extra: '<path d="M2 -80L48 -80" stroke="#1b2433" stroke-width="2.6"/><path d="M-3 -76l12 -5 10 1 -1 5 -10 0z" fill="#8f5a37"/><path d="M20 -84h9" stroke="#1b2433" stroke-width="2"/><path d="M-16 1H34M-14 5H30" stroke="#d8362d" stroke-width="2.4" stroke-linecap="round"/>' })}</g>` +
          // slalom
          gate(1112, 80, "#d8362d") + gate(1222, 70, "#2459bd") + gate(1312, 66, "#d8362d") +
          `<g transform="translate(1172 74) rotate(-9)">${figure(c, 0, 0, .74, "ski", { shirt: "#d8362d", shorts: "#1b2433", trousers: true, sleeves: true, head: "ski", trim: "#f4f5f7", number: "7", gloves: "#1b2433", shoes: "#f4c430", flip: -1, under: '<path d="M-44 7H52Q60 6 64 -1" stroke="#2459bd" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M35 -49L-27 -17" stroke="#8c97a6" stroke-width="1.7" stroke-linecap="round"/><path d="M-20.6 -23L-22.4 -17.4" stroke="#1b2433" stroke-width="2.2" stroke-linecap="round"/><path d="M38 -50.6L30 -46.4" stroke="#1b2433" stroke-width="3.4" stroke-linecap="round"/>', extra: '<path d="M-38 3H56Q64 2 68 -5" stroke="#f4c430" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M17 -35.4L-45 -4" stroke="#e8ecf2" stroke-width="1.9" stroke-linecap="round"/><path d="M17 -35L-45 -3.4" stroke="#5c687a" stroke-width=".5"/><path d="M-37.6 -10.6L-39.8 -4" stroke="#1b2433" stroke-width="2.4" stroke-linecap="round"/><path d="M21 -37.6L12 -33" stroke="#1b2433" stroke-width="3.6" stroke-linecap="round"/><path d="M11.4 -36.4C12.6 -38.6 16.6 -38.8 17.8 -36.4C18.8 -34 17.4 -31.4 15 -31C12.4 -30.8 10.6 -33.6 11.4 -36.4z" fill="#1b2433" stroke="#77849a" stroke-width=".5"/>' })}</g>` +
          `<g fill="#fff">${times(26, (i) => `<circle cx="${1186 + i * 3.4}" cy="${78 - i * .5 - pick(i, 14)}" r="${.9 + pick(i, 3) * .7}" opacity="${.95 - i * .02}"/>`)}</g>` +
          `<g fill="#fff" opacity="${n ? .75 : .95}">${times(60, (i) => `<circle cx="${680 + i * 13.3}" cy="${pick(i, 74) + 3}" r="${.7 + pick(i + 1, 3) * .3}"/>`)}</g>`;
      },
    },
    sailing: {
      icon: "mdi:sail-boat", accent: "blue", bg: "sky", keys: ["live", "home_color", "away_color"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", sea = n ? ["#16395c", "#1f4d78", "#0f2944"] : ["#3f9fd0", "#66bbe2", "#2a7fb4"];
        return stars(c, [[700, 14, 1.1], [800, 8, 1], [1080, 10, 1.2]]) + sun(c, narrow, 744, 24, 11) + cloudBank(850, 18, .95) + cloudBank(1070, 12, .8) + cloudBank(1230, 20, .9) +
          `<path d="M820 64Q880 46 940 56T1040 64z" fill="${n ? "#22384f" : "#9cc3b4"}"/><path d="M700 64h900v3h-900z" fill="${sea[1]}" opacity=".6"/>` +
          `<rect x="0" y="64" width="1600" height="26" fill="${sea[0]}"/><path d="M0 64.4H1600" stroke="#fff" opacity=".6"/><rect x="0" y="80" width="1600" height="10" fill="${sea[2]}" opacity=".55"/>` + waves(68, "#fff", .5) + waves(74, "#fff", .4, 652, 41) + waves(85, "#fff", .35, 660, 47) +
          // lighthouse on its rock
          `<path d="M1286 72Q1292 58 1306 59T1330 57Q1344 60 1350 72z" fill="${n ? "#3a4256" : "#8a8272"}"/><path d="M1296 66l8 -5m12 2l9 -4" stroke="#fff" opacity=".3"/><path d="M1309 59L1313 19H1325L1329 59z" fill="#f4f5f7"/><path d="M1312.2 27h13.6l.8 9h-15.2zM1310.6 45h16.8l.9 9h-18.6z" fill="#d8362d"/><path d="M1325 19L1329 59H1322L1320 19z" fill="#000" opacity=".12"/><rect x="1311" y="16" width="16" height="3" fill="#39424f"/><rect x="1314" y="8" width="10" height="8" fill="${n ? "#ffe08a" : "#cfe6f7"}"/><path d="M1311 8L1319 1L1327 8z" fill="#d8362d"/>` + (n ? '<linearGradient id="lighthouse" x1="1" x2="0"><stop stop-color="#ffe9a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient><path d="M1314 11L1110 -2V30z" fill="url(#lighthouse)"/>' : "") +
          gull(818, 40, .8) + gull(966, 14, .9) + gull(1174, 14, .7) + gull(1264, 40, .8) +
          // committee boat with its flags
          `<g transform="translate(862 78)"><path d="M-34 -8H36L30 4H-28z" fill="#f4f5f7" stroke="#5c687a" stroke-width=".7"/><path d="M-32 -4H34" stroke="#2459bd" stroke-width="2"/><path d="M-14 -8V-19H12L18 -8z" fill="#e6ebf1"/><path d="M-10 -17h7v6h-7zM0 -17h10l4 6H0z" fill="#39536f"/><path d="M-20 -8V-42M4 -19V-36" stroke="#39424f" stroke-width="1.3"/><path d="M-20 -42h13v8h-13z" fill="#f4c430"/><path d="M-20 -32h13v8h-13z" fill="#2459bd"/><path d="M-16.5 -31v6m-3.5 -3h13" stroke="#fff" stroke-width="1.6"/><path d="M4 -36h10l-3 3 3 3H4z" fill="#d8362d"/></g>` +
          figure(c, 880, 70, .34, "signal", { shirt: "#f4f5f7", shorts: "#2459bd", trousers: true, head: "cap", trim: "#2459bd" }) +
          // buoy
          `<path d="M1140 82L1145 66h6L1156 82Q1148 86 1140 82z" fill="#e8622a"/><path d="M1143 73h10" stroke="#fff" stroke-width="2.6"/><path d="M1148 66v-7" stroke="#39424f"/><circle cx="1148" cy="58" r="1.8" fill="#ffd36b"/>` +
          moving(c, "bob", yacht(1226, 76, .56, 9, "#22a45d", "#f4f5f7", "31", "#8fd3a8")) + moving(c, "bob", yacht(1092, 78, .6, 11, teamColor(st.away_color, "#d8362d"), "#ffffff", "12", "#f2a39c")) + moving(c, "bob", yacht(986, 82, .68, 12, teamColor(st.home_color, "#2459bd"), "#ffffff", "7", "#ffd23c")) +
          `<g fill="#fff" opacity=".9">${[[948, 83], [1058, 79], [1194, 77]].map(([x, y]) => times(9, (i) => `<circle cx="${x + pick(i + x, 18) - 9}" cy="${y - pick(i, 7) + 1}" r="${.9 + pick(i, 3) * .5}"/>`)).join("")}</g>` + [[986, 88, 44], [1092, 83, 38], [1226, 80, 34]].map(([x, y, w]) => `<path d="M${x - w} ${y}q${w / 2} -4 ${w} -1t${w} 1" stroke="#fff" stroke-width="2" fill="none" opacity=".75"/>`).join("") +
          `<path d="M930 88Q1000 85 1060 88M1180 88Q1240 85 1310 88" stroke="${sea[1]}" stroke-width="2" fill="none"/>`;
      },
    },
    swimming: {
      icon: "mdi:swim", accent: "cyan", keys: ["live", "standings"],
      band: (mode) => (mode === "dark" ? "linear-gradient(#14263a,#1b3550)" : "linear-gradient(#e3f2f8,#f2fafc)"),
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", w = n ? ["#17607f", "#1f7a9e", "#0f4a66"] : ["#4fc3e0", "#86dcee", "#2ba3c6"];
        const crawl = (x, y, k, cap, skin) => `<g transform="translate(${x} ${y}) scale(${k})">${drawing(c, `crawl-${x}`, { water: w[0] }, () => plainCrawl(cap, skin))}</g>`;
        const rope = (y, a, b) => `<path d="M700 ${y}H1600" stroke="${a}" stroke-width="2.2" stroke-dasharray="5 1.6"/><path d="M700 ${y}H1600" stroke="${b}" stroke-width="2.2" stroke-dasharray="5 8.2" stroke-dashoffset="-6.6"/><path d="M700 ${y - .7}H1600" stroke="#fff" stroke-width=".5" opacity=".6"/>`;
        const block = (x, num) => `<path d="M${x - 9} 65V50L${x + 10} 47V65z" fill="#f4f5f7" stroke="#8c97a6" stroke-width=".7"/><path d="M${x - 11} 50L${x + 12} 46.4v3L${x - 11} 53z" fill="#2459bd"/>${svgText(x, 62, num, "#2459bd", 8.6)}`;
        const swim = (cap, skin, hair) => bareSkin(skin, { shorts: cap, head: "swim", hair });
        return times(30, (i) => `<path d="M${700 + i * 30} 0V44" stroke="${n ? "#24425e" : "#cfe4ec"}" stroke-width=".7"/>`) + times(5, (i) => `<path d="M700 ${8 + i * 9}H1600" stroke="${n ? "#24425e" : "#cfe4ec"}" stroke-width=".7"/>`) +
          // windows, bunting, stand
          [760, 1118, 1202, 1286].map((x) => `<rect x="${x}" y="5" width="66" height="19" fill="${n ? "#25486b" : "#a9dcf2"}" stroke="${n ? "#4f7396" : "#fff"}" stroke-width="2"/><path d="M${x + 22} 5v19m22 -19v19M${x + 5} 20l10 -12m18 12l10 -12" stroke="${n ? "#4f7396" : "#fff"}" stroke-width="1"/>`).join("") +
          `<path d="M900 44V22L1110 16V44z" fill="${n ? "#22344c" : "#dfe8ee"}"/>` + crowd(c, 902, 24, 204, 3, ["#2459bd", "#d8362d", "#f4c430", "#f4f5f7", "#22a45d"], { rise: 6 }) + hoardings(740, 43, 8, 56, 16, ["#2459bd", "#f4f5f7", "#0aa3c2", "#1b2433"], 2) +
          `<path d="M700 28Q800 36 900 28T1100 28T1340 28T1600 28" stroke="#8c97a6" stroke-width=".7" fill="none"/>` + times(48, (i) => `<path d="M${706 + i * 14} ${31 + Math.sin(i / 2.2) * 2}h7l-3.5 6z" fill="${["#d8362d", "#f4c430", "#2459bd", "#f4f5f7"][i % 4]}"/>`) +
          `<rect x="0" y="51" width="1600" height="14" fill="${n ? "#3b5168" : "#e9dfca"}"/><path d="M0 58H1600" stroke="#000" opacity=".12"/>${times(54, (i) => `<path d="M${i * 30} 51v14" stroke="#000" opacity=".1"/>`)}` +
          `<rect x="0" y="64" width="1600" height="26" fill="${w[0]}"/><rect x="0" y="64" width="1600" height="2.4" fill="#fff" opacity=".85"/>` + times(40, (i) => `<path d="M${640 + i * 25} ${69 + pick(i, 19)}q5 -2.4 10 0t10 0" stroke="${w[1]}" stroke-width="1.2" fill="none"/>`) +
          rope(71, "#d8362d", "#f4f5f7") + rope(79.6, "#2459bd", "#f4f5f7") +
          // times by lane
          `<path d="M822 34v18m62 -18v18" stroke="#39424f" stroke-width="2.4"/>` + led(806, 6, 92, 36, [0, 1, 2].map((i) => ranking(st)[i] || {}).map((r, i) => `<rect x="810" y="${9.6 + i * 10.4}" width="84" height="8.8" rx="1" fill="#222b3a"/>${ledText(816, 16.6 + i * 10.4, String(i + 1), "#8fe3b0", 7)}${ledText(822, 16.6 + i * 10.4, given(r.name) ? String(r.name).slice(0, 8) : "", "#fff", 6.6, "start")}${ledText(891, 16.6 + i * 10.4, given(r.gap) ? r.gap : "--.--", "#ffd36b", 7.4, "end")}`).join("")) +
          // diving tower
          `<path d="M1262 65V8h8v57zM1290 65V8h6v57" fill="${n ? "#54708c" : "#b9c7d2"}"/><path d="M1214 8H1300v4H1214zM1236 32H1300v3.4H1236z" fill="#f4f5f7" stroke="#8c97a6" stroke-width=".6"/><path d="M1300 8v-6h-26v6M1300 32v-7h-22v7" stroke="#8c97a6" stroke-width="1.2" fill="none"/>${times(9, (i) => `<path d="M1271 ${14 + i * 6}h18" stroke="#8c97a6" stroke-width="1.2"/>`)}` +
          `<g transform="translate(1192 34) rotate(-142)">${figure(c, 0, 18, .5, "dive", swim("#d8362d", S1, H2))}</g><path d="M1216 12Q1202 12 1196 24" stroke="${n ? "#8fc7ff" : "#2ba3c6"}" stroke-width="1" stroke-dasharray="1 3" fill="none"/>` +
          // starters
          block(1030, "4") + block(1080, "5") + figure(c, 1034, 49, .5, "grab", { ...swim("#2459bd", S2, H4), flip: -1 }) + figure(c, 1084, 49, .5, "grab", { ...swim("#22a45d", S4, H1), flip: -1 }) +
          figure(c, 1136, 64, .46, "stand", { shirt: "#f4f5f7", shorts: "#f4f5f7", trousers: true, trim: "#2459bd", hair: H3, style: "bun", extra: '<rect x="4" y="-60" width="13" height="16" rx="1" fill="#8f5a37"/><path d="M6 -56h9m-9 4h9m-9 4h6" stroke="#fff"/>' }) +
          moving(c, "bob", crawl(930, 76, .6, "#f4c430", S1)) + moving(c, "bob", crawl(1108, 76, .6, "#d8362d", S3)) + moving(c, "bob", crawl(1010, 85.4, .68, "#2459bd", S2)) + moving(c, "bob", crawl(1222, 85.4, .68, "#22a45d", S4));
      },
    },
    athletics: {
      icon: "mdi:run-fast", accent: "red", bg: "sky", keys: ["live", "clock", "lap"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", on = c.live, red = n ? ["#7a3226", "#8a3c2e"] : ["#c9523c", "#d8634b"];
        const hurdle = (x, y) => `<path d="M${x} ${y}h9M${x + 24} ${y}h9M${x + 2} ${y}V${y - 21}M${x + 27} ${y}V${y - 21}" stroke="#39424f" stroke-width="1.6"/><path d="M${x - 1} ${y - 24}h32v6h-32z" fill="#fff" stroke="#39424f" stroke-width=".5"/><path d="M${x + 5} ${y - 24}h7v6h-7zM${x + 19} ${y - 24}h7v6h-7z" fill="#1b2433"/>`;
        const vest = (col, skin, hair, number, extra = {}) => ({ shirt: col, shorts: "#1b2433", socks: skin, trim: "#ffffff", shoes: "#f4c430", skin, hair, number, vest: true, ...extra });
        return stars(c, [[700, 14, 1.1], [830, 10, 1]]) + sun(c, narrow, 744, 24, 11) + cloudBank(836, 16, .8) + mast(c, 896, on, { top: 8, foot: 74 }) +
          grandstand(c, 926, 330, ["#d8362d", "#f4f5f7", "#2459bd", "#f4c430", "#22a45d"], { top: 16, rows: 5 }) +
          // the cauldron
          `<path d="M1292 72L1298 34H1314L1320 72z" fill="${n ? "#5c687a" : "#d5dce5"}"/><path d="M1286 28Q1306 42 1326 28L1320 36Q1306 42 1292 36z" fill="#c98d12"/><path d="M1286 28Q1306 24 1326 28Q1306 33 1286 28z" fill="#8a5a0a"/>${glow("#ffb23c", 1306, 18, 34, 26, n ? .7 : .4)}<path d="M1294 28Q1290 16 1300 10Q1300 16 1304 14Q1303 4 1311 0Q1310 9 1316 12Q1322 20 1317 28z" fill="#ff8a1f"/><path d="M1300 28Q1298 20 1305 15Q1306 20 1309 18Q1314 23 1311 28z" fill="#ffe08a"/>` +
          hoardings(700, 62, 9, 56, 14, ["#2459bd", "#f4f5f7", "#d8362d", "#1b2433", "#f4c430"], 5) +
          `<rect x="0" y="71" width="1600" height="3" fill="${n ? "#1f5a35" : "#58a843"}"/><rect x="0" y="74" width="1600" height="16" fill="${red[0]}"/><path d="M0 78.4H1600" stroke="${red[1]}" stroke-width="3"/><path d="M0 74.4H1600M0 79.4H1600M0 85H1600" stroke="#fff" stroke-width="1" opacity=".9"/>` + [[980, "1"], [1010, "2"]].map(([x, t]) => `<text x="${x}" y="84.4" font-size="6" font-weight="800" fill="#fff" font-family="inherit">${t}</text>`).join("") +
          // clock, pole vault
          `<path d="M822 74V44m44 30V44" stroke="#39424f" stroke-width="2.6"/>` + led(808, 22, 72, 26, ledText(844, 40, given(st.clock) ? st.clock : "--.--", "#ffd36b", 15) + ledText(844, 46.4, given(st.lap) ? st.lap : "TIME", "#8fe3b0", 5)) +
          `<rect x="1196" y="62" width="62" height="12" rx="3" fill="#2459bd"/><path d="M1196 66h62" stroke="#fff" stroke-width="2"/><path d="M1204 74V6M1250 74V6" stroke="#f4c430" stroke-width="2.4"/><path d="M1202 12H1252" stroke="#d8362d" stroke-width="1.8"/><path d="M1212 12h8m8 0h8" stroke="#fff" stroke-width="1.8"/>` +
          `<path d="M1168 78Q1180 34 1208 4" stroke="#e8edf3" stroke-width="2" fill="none"/><g transform="translate(1224 8) rotate(96)">${figure(c, 0, 26, .5, "dive", vest("#6b3fc0", S2, H4, "", { style: "ponytail" }))}</g>` +
          // hurdles, runners
          hurdle(958, 86) + hurdle(1070, 86) + hurdle(1150, 86) +
          figure(c, 1092, 84, .62, "hurdle", vest("#22a45d", S4, H1, "5")) + figure(c, 1024, 85, .62, "sprint", vest("#d8362d", S3, H1, "3")) + shadow(1024, 86, 15) + shadow(1096, 88, 16) + figure(c, 916, 87, .64, "sprint", vest("#2459bd", S1, H2, "8", { style: "ponytail" })) + shadow(918, 88, 15) +
          figure(c, 1282, 86, .5, "signal", { shirt: "#e8622a", shorts: "#1b2433", trousers: true, trim: "#fff", hair: "#8a8a8a", flip: -1, extra: '<path d="M16 -100h9v4h-5v5h-4z" fill="#1b2433"/><circle cx="29" cy="-103" r="4" fill="#fff" opacity=".8"/>' });
      },
    },
    handball: {
      icon: "mdi:handball", accent: "blue", bg: "wall", keys: ["live", "score", "clock", "home_color", "away_color"],
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#1f4fa8"), away = teamColor(st.away_color, "#e8622a"), fl = n ? ["#1d4d5c", "#256073", "#8a5a24"] : ["#3f9fb4", "#57b3c7", "#e8a94a"];
        const ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4c430"/><path d="M${x - r} ${y}q${r} -${r * .8} ${2 * r} 0M${x} ${y - r}q${r * .7} ${r} 0 ${2 * r}" stroke="#2459bd" stroke-width="${r * .28}" fill="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#7a5a10" stroke-width=".5"/>`;
        const kit = (col, skin, hair, number, extra = {}) => ({ shirt: col, shorts: "#1b2433", socks: "#f4f5f7", trim: "#fff", skin, hair, number, ...extra });
        return gymWall(n, ["#d9e4ec", "#232d3c"], ["#ece7df", "#262a33"]) + times(26, (i) => `<path d="M${790 + i * 32} 0V44" stroke="#000" opacity=".06" stroke-width="2"/>`) + `<path d="M720 4H1600M720 9H1600" stroke="${n ? "#4a5a72" : "#a9b6c4"}" stroke-width="1.6"/><path d="${times(74, (i) => `M${720 + i * 12} 9l6 -5l6 5`)}" stroke="${n ? "#4a5a72" : "#a9b6c4"}" stroke-width=".8" fill="none"/>` +
          [800, 1000, 1160, 1300].map((x) => `${glow("#fff3c4", x, 13, 32, 18, n ? .45 : .5)}<rect x="${x - 13}" y="9" width="26" height="4" rx="1" fill="#fffbe6" stroke="#8c97a6" stroke-width=".6"/>`).join("") +
          `<path d="M900 62V24H1340V62z" fill="${n ? "#1c2535" : "#c3d0dc"}"/>` + crowd(c, 904, 26, 432, 5, [home, home, away, "#f4f5f7", "#f4c430"], { rise: 6.4 }) + [980, 1090, 1200, 1310].map((x) => `<rect x="${x - 3}" y="24" width="6" height="38" fill="${n ? "#2b3850" : "#e6ebf1"}"/>`).join("") +
          `<path d="M905 20h60v5h-60z" fill="${home}"/><path d="M1240 20h60v5h-60z" fill="${away}"/>` + scoreboard(c, 792, 16, st, { home, away, posts: false, w: 104 }) + `<path d="M808 16V9M880 16V9" stroke="#5c687a" stroke-width="1.6"/>` +
          hoardings(740, 60, 11, 62, 14, [home, "#f4f5f7", away, "#1b2433"], 1) +
          `<rect x="0" y="71" width="1600" height="19" fill="${fl[0]}"/><path d="M1080 90Q1120 74 1200 73.4H1600V90z" fill="${fl[2]}"/><path d="M1080 90Q1120 74 1200 73.4H1600" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M1010 90Q1060 74 1150 72.6" stroke="#fff" stroke-width="1.4" stroke-dasharray="7 5" fill="none"/><path d="M0 71.6H1600" stroke="#fff" opacity=".7"/>` + times(16, (i) => `<path d="M${660 + i * 60} 72l-14 18" stroke="${fl[1]}" stroke-width="1"/>`) +
          // bench
          `<rect x="776" y="70" width="88" height="4" rx="1" fill="${home}"/><path d="M782 82v-8m76 8v-8" stroke="#39424f" stroke-width="2"/>` + [[790, S1, H2], [810, S4, H1], [830, S2, H4], [850, S3, H1]].map(([x, s, h], i) => figure(c, x, 82, .4, "sit", { shirt: i === 3 ? "#1b2433" : home, shorts: "#1b2433", socks: "#f4f5f7", skin: s, hair: h })).join("") +
          // goal in red and white
          `<g stroke="${n ? "#aeb9ca" : "#fff"}" stroke-width=".7" opacity=".85">${times(14, (i) => `<path d="M${1240 + i * 6.4} 36L${1248 + i * 5.6} 76"/>`)}${times(8, (i) => `<path d="M${1240 + i} ${36 + i * 5.6}H${1324}"/>`)}</g><path d="M1236 84V33H1328V84" fill="none" stroke="#fff" stroke-width="4.6"/><path d="M1236 84V33H1328V84" fill="none" stroke="#d8362d" stroke-width="4.6" stroke-dasharray="7 7"/>` +
          shadow(1284, 85, 14) + figure(c, 1284, 85, .54, "keep", kit("#22a45d", S1, H3, "1", { shorts: "#39424f", trousers: true, sleeves: true, flip: -1, beard: H3 })) +
          shadow(1182, 87, 13) + figure(c, 1182, 86, .58, "block", kit(away, S2, H4, "4", { flip: -1 })) + figure(c, 1212, 86, .56, "keep", kit(away, S4, H1, "6", { flip: -1 })) +
          shadow(1112, 88, 14) + figure(c, 1112, 80, .64, "throw", kit(home, S3, H1, "10")) + moving(c, "hop", ball(1097, 14.6, 5)) +
          shadow(1016, 87, 14) + figure(c, 1016, 87, .6, "run", kit(home, S2, H4, "7", { style: "ponytail" })) + figure(c, 958, 85, .54, "signal", { shirt: "#1b2433", shorts: "#1b2433", trim: "#f4c430", socks: "#1b2433", hair: "#8a8a8a" });
      },
    },
    volleyball: {
      icon: "mdi:volleyball", accent: "amber", bg: "wall", keys: ["live", "score", "clock", "home_color", "away_color"],
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#2459bd"), away = teamColor(st.away_color, "#d8362d"), fl = n ? ["#1d5a55", "#a8602c", "#bd7238"] : ["#36a093", "#ee9a55", "#f6ad6c"];
        const kit = (col, skin, hair, number, extra = {}) => ({ shirt: col, shorts: "#1b2433", socks: "#f4f5f7", trim: "#fff", shoes: "#f4f5f7", skin, hair, number, ...extra });
        const truss = n ? "#4a5a72" : "#a9b6c4";
        return gymWall(n, ["#dfe6ee", "#222b3a"], ["#ece7df", "#262a33"]) +
          `<path d="M720 4H1600M720 10H1600" stroke="${truss}" stroke-width="1.6"/><path d="${times(74, (i) => `M${720 + i * 12} 10l6 -6l6 6`)}" stroke="${truss}" stroke-width=".8" fill="none"/>` +
          [930, 1040, 1190, 1310].map((x) => `${glow("#fff3c4", x, 14, 32, 18, n ? .45 : .5)}<rect x="${x - 13}" y="10" width="26" height="4" rx="1" fill="#fffbe6" stroke="#8c97a6" stroke-width=".6"/>`).join("") +
          `<path d="M896 62V24H1340V62z" fill="${n ? "#1c2535" : "#c3d0dc"}"/>` + crowd(c, 900, 26, 436, 5, [home, away, "#f4f5f7", home, "#f4c430", away], { rise: 6.4 }) + [984, 1072, 1160, 1248].map((x) => `<rect x="${x - 3}" y="24" width="6" height="38" fill="${n ? "#2b3850" : "#e6ebf1"}"/>`).join("") +
          [[912, home], [944, "#f4c430"], [1268, away], [1300, "#f4c430"]].map(([x, col]) => `<path d="M${x} 12h22v15l-11 5l-11 -5z" fill="${col}"/><path d="M${x + 4} 17h14" stroke="#fff" stroke-width="1.6"/>`).join("") +
          scoreboard(c, 784, 16, st, { home, away, posts: false, w: 104 }) + `<path d="M800 16V10M872 16V10" stroke="#5c687a" stroke-width="1.6"/>` +
          hoardings(740, 60, 11, 62, 14, [home, "#f4f5f7", away, "#1b2433", "#f4c430"], 1) +
          // floor: free zone, court, attack lines
          `<rect x="0" y="71" width="1600" height="19" fill="${fl[0]}"/><path d="M930 74H1306L1340 90H896z" fill="${fl[1]}"/><path d="M1062 74H1176L1190 90H1048z" fill="${fl[2]}"/><path d="M896 90L930 74H1306L1340 90M1048 90L1062 74M1190 90L1176 74M1119 74V90" stroke="#fff" stroke-width="1.5" fill="none"/><path d="M0 71.6H1600" stroke="#fff" opacity=".6"/>` +
          // bench and ball cart
          `<rect x="776" y="70" width="84" height="4" rx="1" fill="${home}"/><path d="M782 82v-8m72 8v-8" stroke="#39424f" stroke-width="2"/>` + [[790, S1, H2], [812, S4, H1], [834, S2, H4]].map(([x, s, h]) => figure(c, x, 82, .4, "sit", kit(home, s, h, ""))).join("") +
          [[866, 65.6], [874, 65.4], [882, 65.6], [870, 59.4], [878, 59.4]].map(([x, y]) => volleyball(x, y, 4)).join("") + `<path d="M860 62L863 78H885L888 62M861 69H887M868 69v9M874 69v9M880 69v9" stroke="${n ? "#aeb9ca" : "#5c687a"}" stroke-width="1.2" fill="none"/><circle cx="865" cy="80.6" r="2" fill="#1b2433"/><circle cx="883" cy="80.6" r="2" fill="#1b2433"/>` +
          // umpire on the stand, behind the net
          `<path d="M1207 76V44M1221 76V44M1207 54h14m-14 8h14m-14 7h14" stroke="${n ? "#c9d0db" : "#5c687a"}" stroke-width="1.8"/><path d="M1204 44h20" stroke="#1b2433" stroke-width="2.6"/>` + figure(c, 1214, 50, .34, "sit", { shirt: "#f4f5f7", shorts: "#1b2433", trousers: true, trim: "#1b2433", hair: "#8a8a8a", flip: -1 }) +
          // far players
          shadow(966, 80, 11) + figure(c, 966, 80, .5, "dig", kit("#f4c430", S1, H3, "5", { trim: "#1b2433" })) + shadow(1262, 80, 11) + figure(c, 1262, 80, .5, "dig", kit("#22a45d", S3, H1, "8", { flip: -1 })) +
          // net with its padded post and antenna
          `<path d="M1127 75V22" stroke="#8c97a6" stroke-width="2.4"/><path d="M1112 25L1127 23V44L1112 48z" fill="#fff" opacity=".22"/><path d="${times(5, (i) => `M${1114 + i * 2.7} ${25 - i * .35}V${47.4 - i * .7}`)}${times(4, (i) => `M1112 ${30 + i * 4.4}L1127 ${27.6 + i * 4}`)}" stroke="${n ? "#dfe6ef" : "#1b2433"}" stroke-width=".5"/><path d="M1112 25.4L1127 23.4M1112 47.6L1127 43.8" stroke="#fff" stroke-width="2.6"/><path d="M1114.4 48V12" stroke="#fff" stroke-width="1.6"/><path d="M1114.4 48V12" stroke="#d8362d" stroke-width="1.6" stroke-dasharray="3.4 3.4"/><path d="M1110 89V24" stroke="#c9d0db" stroke-width="3"/><rect x="1106" y="50" width="8" height="38" rx="3" fill="${home}"/><path d="M1108.4 53v32" stroke="#fff" stroke-width="1.2" opacity=".5"/>` +
          // setter, spiker, double block
          shadow(1018, 88, 13) + figure(c, 1018, 88, .58, "lift", kit(home, S2, H4, "3")) +
          shadow(1072, 88, 14) + figure(c, 1070, 78, .62, "spike", kit(home, S4, H1, "11")) + moving(c, "hop", volleyball(1086, 7.6, 5.4)) +
          shadow(1146, 87, 12) + figure(c, 1146, 80, .58, "wall", kit(away, S3, H1, "9", { flip: -1 })) + shadow(1171, 88, 12) + figure(c, 1171, 81, .6, "wall", kit(away, S1, H2, "2", { flip: -1 })) +
          figure(c, 1318, 84, .5, "signal", { shirt: "#f4f5f7", shorts: "#1b2433", trousers: true, trim: "#1b2433", hair: "#8a8a8a", flip: -1, extra: '<path d="M18 -99V-116" stroke="#8c97a6" stroke-width="1.4"/><path d="M18 -116h15v11h-15z" fill="#d8362d"/>' });
      },
    },
    judo: {
      icon: "mdi:karate", accent: "blue", bg: "wall", keys: ["live", "clock", "home", "away", "away_color", "home_sets", "away_sets"],
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", white = "#f4f5f7", blue = teamColor(st.away_color, "#2459bd"), mat = n ? ["#a98a2c", "#8d2f2b", "#1f4a7d"] : ["#f3cf52", "#d8473f", "#3f7fc4"];
        const gi = (col, belt, skin, hair, extra = {}) => ({ shirt: col, shorts: col, trousers: true, sleeves: true, trim: col, shoes: skin, socks: skin, skin, hair, number: `@gi${belt}`, smile: false, ...extra });
        const flag = (x, a, b, d) => `<path d="M${x} 12h26v16h-26z" fill="${a}"/><path d="M${x + 8.7} 12h8.6v16h-8.6z" fill="${b}"/><path d="M${x + 17.3} 12h8.7v16h-8.7z" fill="${d}"/><path d="M${x} 12V7M${x + 26} 12V7" stroke="#8c97a6" stroke-width=".8"/>`;
        return gymWall(n, ["#e4e0d6", "#252a36"], ["#ece7df", "#262a33"]) +
          `<path d="M720 6.6H1600" stroke="${n ? "#4a5a72" : "#a9b6c4"}" stroke-width="2"/>` + [860, 1010, 1160, 1310].map((x) => `${glow("#fff3c4", x, 12, 34, 20, n ? .45 : .5)}<rect x="${x - 14}" y="7" width="28" height="4" rx="1" fill="#fffbe6" stroke="#8c97a6" stroke-width=".6"/>`).join("") +
          `<path d="M900 60V32H1344V60z" fill="${n ? "#1c2535" : "#cfc8ba"}"/>` + crowd(c, 904, 34, 436, 4, [white, blue, "#d8362d", "#f4c430", "#8c97a6"], { rise: 6.4 }) + [1010, 1120, 1230].map((x) => `<rect x="${x - 3}" y="32" width="6" height="28" fill="${n ? "#2b3850" : "#eee9de"}"/>`).join("") +
          flag(914, "#2459bd", "#fff", "#d8362d") + flag(956, "#22a45d", "#fff", "#e8622a") + flag(1262, "#1b2433", "#d8362d", "#f4c430") + flag(1304, "#22a45d", "#f4c430", "#d8362d") +
          // contest board: white over blue, ippon and waza-ari, clock
          `<path d="M790 78V40M872 78V40" stroke="${c.line}" stroke-width="2.6"/>` + led(782, 14, 100, 40, `<rect x="786" y="18" width="62" height="15" rx="1.4" fill="#f4f5f7"/><rect x="786" y="35" width="62" height="15" rx="1.4" fill="${blue}"/>` + ledText(791, 28.6, given(st.home) ? st.home : "WHITE", "#1b2433", 7.4, "start") + ledText(791, 45.6, given(st.away) ? st.away : "BLUE", "#fff", 7.4, "start") + ledText(841, 29.6, given(st.home_sets) ? st.home_sets : "–", "#1b2433", 10) + ledText(841, 46.6, given(st.away_sets) ? st.away_sets : "–", "#fff", 10) + ledText(865, 36.6, given(st.clock) ? st.clock : "-:--", "#ffd36b", 9.6)) +
          hoardings(890, 58, 8, 58, 12, [blue, "#f4f5f7", "#d8362d", "#1b2433"], 1) +
          // tatami: safety area, contest area, seams
          `<rect x="0" y="69" width="1600" height="21" fill="${n ? "#3a3f4a" : "#b9aa8c"}"/><path d="M800 71H1346L1384 90H744z" fill="${mat[1]}"/><path d="M890 74H1290L1318 90H858z" fill="${mat[0]}"/><g stroke="#000" opacity=".16" stroke-width=".7">${times(10, (i) => `<path d="M${800 + i * 60} 71L${744 + i * 71} 90"/>`)}<path d="M790 74.4H1354M776 79.4H1364M760 85H1376"/></g><path d="M890 74H1290L1318 90H858z" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>` +
          // officials' table
          figure(c, 1352, 82, .46, "sit", { shirt: "#1b2433", shorts: "#1b2433", trousers: true, sleeves: true, trim: "#1b2433", hair: "#8a8a8a", flip: -1 }) + `<path d="M1310 64h34v3h-34zM1313 67v14m28 -14v14" fill="#8f5a37" stroke="#8f5a37" stroke-width="2"/><path d="M1318 64v-9h14v9z" fill="#1b2433"/><path d="M1320 57h10v5h-10z" fill="#8fc7ff"/>` +
          // referee
          `<ellipse cx="924" cy="83" rx="13" ry="2" fill="#05080d" opacity=".25"/>` + figure(c, 924, 87, .5, "signal", { shirt: "#1b2433", shorts: "#39424f", trousers: true, sleeves: true, trim: "#1b2433", collar: "#f4f5f7", hair: H3, skin: S2 }) +
          // grips
          shadow(996, 87, 22, 2.2) + figure(c, 983, 87, .6, "grip", gi(white, "#1b2433", S1, H2)) + figure(c, 1014, 87, .6, "grip", gi(blue, "#1b2433", S4, H1, { flip: -1 })) +
          // shoulder throw: the opponent goes over the back, feet to the ceiling
          shadow(1172, 87, 34, 2.4) + `<path d="M1128 48A50 46 0 0 1 1206 26" stroke="${n ? "#fff" : "#1b2433"}" opacity=".22" stroke-width="2" stroke-dasharray="7 5" fill="none"/>` +
          `<g transform="translate(1180 50) rotate(104) translate(0 28)">${figure(c, 0, 0, .6, "hurdle", gi(blue, "#1b2433", S3, H1))}</g>` + figure(c, 1158, 87, .6, "seoi", gi(white, "#1b2433", S2, H4)) +
          // young judoka on the edge
          figure(c, 1262, 87, .44, "stand", gi(white, "#e8622a", S1, H3, { smile: true })) + figure(c, 1284, 87, .42, "stand", gi(white, "#22a45d", S4, H1, { smile: true, style: "ponytail" }));
      },
    },
    beach_volleyball: {
      icon: "mdi:volleyball", accent: "amber", bg: "sky", keys: ["live", "home_color", "away_color"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#e8437a"), away = teamColor(st.away_color, "#0aa3c2"), sand = n ? ["#7a6848", "#8c7953", "#5c4d34"] : ["#f3dca6", "#fbe9bf", "#d9bb7c"];
        const kit = (col, skin, hair, extra = {}) => bareSkin(skin, { shorts: col, hair, ...extra });
        const suit = (col, skin, hair, extra = {}) => ({ skin, shirt: col, shorts: col, socks: skin, trim: "#fff", shoes: skin, vest: true, hair, style: "ponytail", ...extra });
        return stars(c, [[700, 14, 1.1], [830, 10, 1], [1140, 9, 1.2]]) + sun(c, narrow, 744, 22, 11) + cloudBank(980, 14, .8) + cloudBank(1230, 16, .7) +
          `<path d="M700 58Q760 44 830 52T930 58z" fill="${n ? "#22384f" : "#9cc3b4"}"/><rect x="0" y="57" width="1600" height="14" fill="${n ? "#174a6b" : "#4fb4d8"}"/><path d="M0 57.4H1600" stroke="#fff" opacity=".5"/>` + waves(61, "#fff", .6) + waves(66, "#fff", .7, 652, 40) +
          `<g transform="translate(790 60) scale(.8)"><path d="M0 -26L-12 -2H0zM2 -30Q12 -16 13 -2H2z" fill="#fff"/><path d="M-14 0H16L12 5H-9z" fill="#d8362d"/></g>` +
          `<path d="M0 70Q700 66 1000 69T1600 68V90H0z" fill="${sand[0]}"/><path d="M0 70Q700 66 1000 69T1600 68" stroke="#fff" stroke-width="2" opacity=".8" fill="none"/>` + times(80, (i) => `<circle cx="${640 + i * 12}" cy="${73 + pick(i, 16)}" r=".7" fill="${sand[2]}"/>`) + times(14, (i) => `<path d="M${680 + i * 64} ${78 + pick(i, 8)}q6 -3 12 0" stroke="${sand[1]}" stroke-width="1.6" fill="none"/>`) +
          palm(868, 74, 58, -16, n) + palm(892, 76, 44, 14, n) + palm(1334, 74, 60, -14, n) + parasol(822, 78, "#d8362d", "#fff") + parasol(936, 76, "#2459bd", "#f4c430") +
          `<path d="M832 80h24l5 -8" stroke="#8f5a37" stroke-width="2.4" fill="none"/><path d="M834 78h20" stroke="#0aa3c2" stroke-width="3"/><path d="M908 80h12v-9h-12z" fill="#d8362d"/><path d="M908 74h12" stroke="#fff" stroke-width="2"/>` +
          // tribune, umpire, court lines
          `<path d="M1196 68V44H1316V68z" fill="${n ? "#2a3446" : "#e9e2d6"}"/>` + crowd(c, 1198, 46, 118, 3, ["#f4c430", home, away, "#f4f5f7"], { rise: 6.4 }) + `<path d="M1188 44L1204 32H1310L1324 44z" fill="${away}"/>${times(6, (i) => `<path d="M${1210 + i * 18} 32h9l2 12h-10z" fill="#fff" opacity=".9"/>`)}` + hoardings(1196, 64, 7, 40, 3, [home, "#f4f5f7", "#1b2433"], 0) +
          `<path d="M968 78L948 90M968 78H1290L1312 90" stroke="${away}" stroke-width="1.8" fill="none"/>` +
          // net
          `<path d="M1126 88V26" stroke="#f4c430" stroke-width="3.4"/><path d="M1138 76V24" stroke="#c98d12" stroke-width="2.6"/><path d="M1126 28L1138 26V50L1126 53z" fill="#fff" opacity=".28"/><path d="M1126 28L1138 26M1126 53L1138 50" stroke="${home}" stroke-width="2.4"/><path d="M1128 28v24m2.4 -24.6v24.2m2.4 -24.6v24.2m2.4 -24.6v24" stroke="#1b2433" stroke-width=".5"/><path d="M1126 35l12 -2m-12 7l12 -2m-12 7l12 -2" stroke="#1b2433" stroke-width=".5"/>` +
          `<path d="M1192 78V40M1206 78V40M1192 50h14m-14 9h14m-14 9h14" stroke="#f4f5f7" stroke-width="2"/><path d="M1188 40h22" stroke="#8f5a37" stroke-width="3"/>` + figure(c, 1199, 47, .34, "sit", { shirt: "#f4f5f7", shorts: "#2459bd", head: "cap", trim: "#2459bd", flip: -1 }) +
          // players
          shadow(1092, 88, 15) + figure(c, 1090, 78, .62, "spike", suit(home, S3, H1)) + shadow(1008, 88, 14) + figure(c, 1008, 87, .6, "dig", suit(home, S2, H4)) +
          shadow(1164, 88, 13) + figure(c, 1162, 82, .6, "wall", suit(away, S1, H3, { flip: -1 })) + shadow(1262, 88, 15) + figure(c, 1262, 87, .6, "dig", suit(away, S4, H1, { flip: -1 })) +
          moving(c, "hop", volleyball(1104, 7.6, 5.4));
      },
    },
    boxing: {
      icon: "mdi:boxing-glove", accent: "red", bg: "wall", keys: ["live", "clock", "lap", "home_color", "away_color"],
      draw: (c, st, p, mode) => {
        const n = mode === "dark", red = teamColor(st.home_color, "#d8362d"), blue = teamColor(st.away_color, "#2459bd");
        const glove = (x, y, col, r = 7.4) => `<g transform="translate(${x} ${y})"><path d="M-${r} 2Q-${r} -${r} 0 -${r}Q${r * 1.1} -${r} ${r * 1.1} 1Q${r} ${r * .8} 0 ${r * .8}Q-${r * .9} ${r * .8} -${r} 2z" fill="${col}" stroke="${tint(col, -.4)}" stroke-width=".9"/><path d="M-${r * .5} -${r * .5}Q0 -${r * .9} ${r * .6} -${r * .5}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".65"/><path d="M-${r * .2} ${r * .6}Q${r * .5} ${r * .1} ${r * .2} -${r * .3}" stroke="${tint(col, -.4)}" stroke-width="1" fill="none"/></g>`;
        const boxer = (col, skin, hair, extra) => bareSkin(skin, { shorts: col, socks: "#f4f5f7", shoes: col, hair, smile: false, ...extra });
        const post = (x, y0, y1, col) => `<rect x="${x - 4}" y="${y0}" width="8" height="${y1 - y0}" rx="2" fill="${col}"/><path d="M${x - 2} ${y0 + 2}V${y1 - 2}" stroke="#fff" opacity=".4" stroke-width="1.4"/><rect x="${x - 5}" y="${y0 - 2}" width="10" height="4" rx="1" fill="#c9d0db"/>`;
        return darkHall(c, ["#1a1020", "#33182c"], "ring-hall", "#8a1f2c") +
          `<g opacity=".75">${crowd({ stars: 1, live: c.live, part: c.part }, 790, 24, 700, 5, [red, blue, "#8c97a6", "#f4c430", "#5c687a"], { rise: 7.4 })}</g>` +
          `<path d="M800 3H1500" stroke="#5c687a" stroke-width="2"/><path d="${times(58, (i) => `M${800 + i * 12} 8l6 -5l6 5`)}" stroke="#5c687a" stroke-width=".8" fill="none"/>` + [[930, "#ffffff"], [1034, "#fff3c4"], [1136, "#fff3c4"], [1238, "#ffffff"]].map(([x, col]) => beam(x, 7, 40, col, .36, 72)).join("") +
          // round display
          `<path d="M914 8v5m74 -5v5" stroke="#5c687a" stroke-width="2"/>` + `<g transform="translate(-134 0)">` + led(1034, 12, 102, 22, `<rect x="1038" y="16" width="13" height="14" rx="1.4" fill="${red}"/><rect x="1119" y="16" width="13" height="14" rx="1.4" fill="${blue}"/>` + ledText(1085, 22.4, given(st.lap) ? st.lap : "ROUND", "#8fe3b0", 6.6) + ledText(1085, 31.4, given(st.clock) ? st.clock : "-:--", "#ffd36b", 9.4)) + "</g>" +
          // ring: apron, floor, back ropes
          `<path d="M900 62H1270L1310 78H860z" fill="${n ? "#a9b6c8" : "#e9edf2"}"/><path d="M860 78H1310V90H860z" fill="#1b2433"/><path d="M860 78.6H1310" stroke="#f4c430" stroke-width="1.6"/>` + hoardings(866, 81, 8, 73, 6, [red, "#1b2433", "#f4c430", "#1b2433", blue, "#1b2433"], 0) + `<ellipse cx="1085" cy="70" rx="52" ry="5" fill="${red}" opacity=".24"/>` +
          post(902, 34, 64, red) + post(1268, 34, 64, blue) + [["#fff", 40], [red, 48], ["#fff", 56]].map(([col, y]) => `<path d="M902 ${y}Q1085 ${y + 1.6} 1268 ${y}" stroke="${col}" stroke-width="1.7" fill="none"/>`).join("") +
          // corner stools and seconds
          figure(c, 884, 78, .46, "push", { shirt: red, shorts: "#1b2433", trousers: true, sleeves: true, trim: "#fff", hair: "#8a8a8a", extra: '<path d="M22 -56q10 4 16 0l2 14q-10 4 -18 0z" fill="#fff"/>' }) + figure(c, 1290, 78, .46, "stand", { shirt: blue, shorts: "#1b2433", trousers: true, sleeves: true, trim: "#fff", head: "cap", flip: -1 }) +
          // referee, boxers
          figure(c, 1086, 72, .52, "stand", { shirt: "#f4f5f7", shorts: "#1b2433", trousers: true, trim: "#1b2433", skin: S2, hair: "#8a8a8a", collar: "#1b2433", style: "short" }) +
          shadow(1034, 76, 20) + figure(c, 1034, 77, .62, "punch", boxer(red, S4, H1, { extra: glove(12, -73, red) + glove(44, -81, red) })) +
          shadow(1132, 76, 20) + figure(c, 1132, 77, .62, "guard", boxer(blue, S1, H2, { flip: -1, beard: H2, extra: glove(7, -75, blue) + glove(20, -77, blue) })) +
          // front ropes and posts
          [["#fff", 50], [red, 60], ["#fff", 70]].map(([col, y]) => `<path d="M862 ${y}Q1085 ${y + 3} 1308 ${y}" stroke="${col}" stroke-width="2.2" fill="none"/>`).join("") + post(862, 42, 80, red) + post(1308, 42, 80, blue);
      },
    },
    baseball: {
      icon: "mdi:baseball-bat", accent: "red", bg: "sky", keys: ["live", "home_color", "away_color", "home_sets", "away_sets"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#c8302a"), away = teamColor(st.away_color, "#1f3f7a"), on = c.live, dirt = n ? "#6b4a30" : "#c98a56";
        const kit = (col, skin, hair, number, extra = {}) => ({ shirt: "#f4f5f7", shorts: "#f4f5f7", trousers: true, trim: col, skin, hair, number, head: "cap", ...extra });
        const inn = words(st.home_sets), inn2 = words(st.away_sets);
        return stars(c, [[700, 14, 1.1], [820, 10, 1]]) + sun(c, narrow, 744, 22, 11) + cloudBank(836, 14, .75) +
          mast(c, 1004, on, { top: 8, foot: 70 }) + mast(c, 1350, on, { top: 8, foot: 70, flip: -1 }) +
          `<path d="M1010 66L1028 24Q1180 12 1340 26V66z" fill="${n ? "#1b2230" : "#cfd6df"}"/><path d="M1028 24Q1180 12 1340 26v3.4Q1180 16 1027 28z" fill="${n ? "#4a587a" : "#fff"}"/>` + crowd(c, 1030, 28, 306, 5, [home, home, away, "#f4f5f7"], { rise: 6.6, lean: -2 }) + [1090, 1170, 1250].map((x) => `<path d="M${x + 6} 22L${x} 62" stroke="${n ? "#2b3850" : "#e6ebf1"}" stroke-width="5"/>`).join("") + times(8, (i) => `<path d="M${1050 + i * 38} ${20 - Math.sin((i + .5) / 8 * 3.14) * 3}v-11" stroke="#8c98a8"/><path d="M${1050 + i * 38} ${9 - Math.sin((i + .5) / 8 * 3.14) * 3}h10l-3 2.6 3 2.6h-10z" fill="${i % 2 ? away : home}"/>`) +
          // line score
          `<g transform="translate(-122 6)"><path d="M924 74V44m66 30V44" stroke="#39424f" stroke-width="3"/>` + led(908, 8, 100, 40, `<path d="M912 18.6h92" stroke="#46536a" stroke-width=".7"/>` + times(7, (i) => ledText(932 + i * 9, 16.4, String(i + 1), "#8c97a6", 6)) + ledText(1000, 16.4, "R", "#8fe3b0", 6.4) + [["H", home, inn, 0], ["A", away, inn2, 1]].map(([l, col, s, j]) => `<rect x="912" y="${22.4 + j * 12}" width="12" height="9" rx="1" fill="${col}"/>${ledText(918, 29.6 + j * 12, l, "#fff", 7)}${s.map((v, i) => ledText(932 + i * 9, 29.6 + j * 12, v, "#dfe6ef", 7)).join("")}${ledText(1000, 29.8 + j * 12, String(s.reduce((a, v) => a + (Number(v) || 0), 0)), "#ffd36b", 8.4)}`).join("")) + "</g>" +
          // wall and field
          `<rect x="700" y="62" width="900" height="17" fill="${n ? "#173a2c" : "#1f6b41"}"/><path d="M700 62.6H1600" stroke="#f4c430" stroke-width="1.8"/>` + ["ENERGY", "SPORT", "CUP", "LIVE", "FAIR PLAY", "TEAM"].map((w, i) => `<text x="${760 + i * 112}" y="71.6" font-size="8" font-weight="800" fill="#fff" opacity=".8" text-anchor="middle" font-family="inherit">${w}</text>`).join("") +
          turf(n ? "#1f5a35" : "#58a843", n ? "#1a4d2d" : "#4b993a", "#3f7a2c", 50) + `<path d="M930 90Q980 77 1090 77T1330 78Q1420 80 1470 90z" fill="${dirt}"/><ellipse cx="960" cy="83.4" rx="30" ry="4" fill="${dirt}"/><path d="M946 82.6h26" stroke="#fff" stroke-width="2"/><path d="M1190 88L980 79M1220 88L1420 78" stroke="#fff" stroke-width="1.4"/><path d="M1198 85.4h14l3 2.4 -10 1.8 -10 -1.8z" fill="#fff"/><path d="M1176 83h14v6h-15zM1222 83h13l2 6h-14z" fill="none" stroke="#fff" stroke-width="1"/><path d="M1084 78.4l6 -1.4 6 1.4 -6 1.4z" fill="#fff"/>` +
          // pitcher, batter, catcher, umpire, runner
          figure(c, 960, 83, .6, "pass", kit(away, S3, H1, "22", { shirt: away, trim: "#f4f5f7", extra: '<path d="M24 -84q10 -3 10 7t-10 8q-5 -7 0 -15z" fill="#8a4a22"/>' })) +
          figure(c, 1066, 80, .46, "stand", kit(away, S2, H4, "5", { shirt: away, trim: "#f4f5f7" })) +
          shadow(1184, 87, 17) + figure(c, 1184, 87, .66, "bat", kit(home, S1, H2, "9", { flip: -1, extra: '<path d="M-12 -80L-32 -122" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/><path d="M-12 -80L-32 -122" stroke="#d9a566" stroke-width="5" stroke-linecap="round"/><path d="M-11 -78L-16 -88" stroke="#1b2433" stroke-width="4"/>' })) +
          figure(c, 1240, 87, .72, "crouch", kit(home, S4, H1, "", { shirt: home, trim: "#1b2433", head: "grid", flip: -1, extra: '<path d="M26 -38q13 -3 12 8t-12 9q-7 -8 0 -17z" fill="#8a4a22"/><path d="M8 -20l8 0 1 16 -7 0z" fill="#1b2433"/>' })) +
          figure(c, 1276, 86, .6, "push", { shirt: "#1b2433", shorts: "#8c97a6", trousers: true, trim: "#1b2433", head: "grid", hair: "#8a8a8a", flip: -1 }) +
          `<path d="M978 34Q1060 38 1144 54" stroke="${n ? "#fff" : "#39424f"}" stroke-width="1.1" stroke-dasharray="1 4" stroke-linecap="round" fill="none" opacity=".8"/><circle cx="1150" cy="55.4" r="3.6" fill="#fff" stroke="#8c97a6" stroke-width=".5"/><path d="M1148 53q2 2.4 0 5m4 -5q-2 2.4 0 5" stroke="#d8362d" stroke-width=".7" fill="none"/>`;
      },
    },
    equestrian: {
      icon: "mdi:horse-human", accent: "green", bg: "sky", keys: ["live", "score", "clock", "jersey"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", col = teamColor(st.jersey, "#c8302a"), sand = n ? ["#75624a", "#8a7558"] : ["#e6cfa0", "#f1dfb8"];
        const wing = (x, y, h) => `<path d="M${x} ${y}V${y - h}" stroke="#f4f5f7" stroke-width="4"/><path d="M${x} ${y - h - 2}l4 3h-8z" fill="${col}"/><path d="M${x - 4} ${y}h8" stroke="#c9d0db" stroke-width="2.4"/>`;
        const bar = (x, y, w, a) => `<path d="M${x} ${y}h${w}" stroke="#fff" stroke-width="3.6"/><path d="M${x} ${y}h${w}" stroke="${a}" stroke-width="3.6" stroke-dasharray="9 9"/><path d="M${x} ${y - 1.2}h${w}" stroke="#fff" stroke-width=".8" opacity=".6"/>`;
        const flowers = (x, y, k) => times(k, (i) => `<circle cx="${x + i * 4.4}" cy="${y - pick(i, 4)}" r="2.6" fill="#3f8a34"/><circle cx="${x + i * 4.4}" cy="${y - 1.6 - pick(i, 4)}" r="1.7" fill="${["#e8437a", "#fff", "#f4c430", "#d8362d"][i % 4]}"/>`);
        return stars(c, [[700, 14, 1.1], [820, 10, 1], [1080, 9, 1.2]]) + sun(c, narrow, 742, 22, 11) + cloudBank(846, 15, .8) + cloudBank(1108, 12, .8) +
          hills(c, "M0 74 Q175 62 350 66 T700 58 T1050 56 T1400 50 V90 H0z") + tree(c, 806, 48, 16) + tree(c, 1044, 48, 14) + tree(c, 1330, 42, 18) +
          // manor and stables behind, tribune with its tent roof
          `<g transform="translate(1120 24)"><path d="M0 44V14H120V44z" fill="${n ? "#3a4256" : "#f1e7d3"}"/><path d="M-6 14L10 0H110L126 14z" fill="${n ? "#2c3242" : "#5a6b84"}"/><path d="M48 14V-6L60 -16L72 -6V14z" fill="${n ? "#444d64" : "#e6d8bd"}"/><path d="M45 -5L60 -18L75 -5z" fill="${n ? "#2c3242" : "#5a6b84"}"/><circle cx="60" cy="0" r="4.4" fill="#fff" stroke="#39424f"/><path d="M60 0v-3m0 3h2" stroke="#39424f"/><g fill="${n ? "#f2c15a" : "#7fa9cc"}" stroke="#fff" stroke-width=".8">${[8, 24, 84, 100].map((x) => `<path d="M${x} 20h9v11h-9z"/>`).join("")}</g><path d="M53 44V26q7 -7 14 0v18z" fill="#4a2c18"/></g>` +
          `<path d="M900 66V40H1030V66z" fill="${n ? "#1f2838" : "#dfe5ec"}"/>` + crowd(c, 902, 42, 126, 4, ["#f4f5f7", "#2459bd", col, "#f4c430", "#8fc4e8"], { rise: 6 }) + `<path d="M892 41L914 26L936 40L966 22L996 40L1016 26L1038 41z" fill="#fff"/><path d="M892 41L914 26L914 41zM936 40L966 22V40zM996 40L1016 26V41z" fill="#1f5c43"/><path d="M914 26v-8M966 22v-9M1016 26v-8" stroke="#8c98a8"/><path d="M914 18h8l-2 2 2 2h-8zM966 13h8l-2 2 2 2h-8zM1016 18h8l-2 2 2 2h-8z" fill="${col}"/>` +
          // hedge, white fence, arena
          times(34, (i) => `<ellipse cx="${700 + i * 27}" cy="69" rx="17" ry="7" fill="url(#dh-hedge)"/>`) + `<rect x="0" y="73" width="1600" height="17" fill="${sand[0]}"/><path d="M0 82H1600" stroke="${sand[1]}" stroke-width="3"/>` + times(50, (i) => `<circle cx="${650 + i * 19}" cy="${77 + pick(i, 12)}" r=".8" fill="#000" opacity=".18"/>`) + `<path d="M700 68H1600M700 73H1600" stroke="#fff" stroke-width="1.8"/>` + times(30, (i) => `<path d="M${706 + i * 30} 77V65" stroke="#fff" stroke-width="2.4"/>`) +
          // clock, judge box
          `<path d="M808 78V52m52 26V52" stroke="#39424f" stroke-width="2.6"/>` + led(796, 28, 76, 28, ledText(834, 40.6, given(st.clock) ? st.clock : "--.--", "#ffd36b", 11.5) + ledText(834, 51.4, given(st.score) ? st.score : "FAULTS", "#8fe3b0", 6.8)) +
          // first obstacle, wall, the oxer under the horse
          wing(906, 86, 26) + wing(952, 86, 26) + bar(908, 66, 42, "#2459bd") + bar(908, 74, 42, "#2459bd") + bar(908, 82, 42, "#2459bd") + flowers(898, 87, 14) +
          `<g transform="translate(1250 86)"><path d="M0 0V-24H58V0z" fill="#b4552f"/><path d="M0 -6h58m-58 -6h58m-58 -6h58M10 0v-6m16 6v-6m16 6v-6M4 -6v-6m16 6v-6m16 6v-6m16 6v-6M10 -12v-6m16 6v-6m16 6v-6M4 -18v-6m16 6v-6m16 6v-6m16 6v-6" stroke="#7a3318" stroke-width=".8"/>${times(6, (i) => `<path d="M${i * 9.7} -24q4.8 -7 9.7 0z" fill="#f4f5f7" stroke="#8c97a6" stroke-width=".5"/>`)}</g>` + flowers(1246, 88, 15) +
          `<path d="M1080 86V56M1144 86V56" stroke="#c9d0db" stroke-width="3"/>` + bar(1082, 64, 60, col) + shadow(1112, 88, 40, 2) +
          `<g transform="rotate(-10 1110 60)">${horse(c, 1062, 88, .37, "#8a4f2a", "#5a2f18", col)}</g>` +
          wing(1072, 89, 30) + wing(1152, 89, 30) + bar(1074, 68, 76, col) + bar(1074, 76, 76, "#22a45d") + bar(1074, 84, 76, col) + flowers(1058, 90, 5) + flowers(1150, 90, 5) +
          figure(c, 1204, 86, .5, "stand", { shirt: "#1b2433", shorts: "#f4f5f7", trousers: true, sleeves: true, trim: "#fff", collar: "#ffffff", hair: H4, style: "bun", flip: -1 });
      },
    },
    surfing: {
      icon: "mdi:surfing", accent: "cyan", bg: "sky", keys: ["score"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", sea = n ? ["#123c58", "#1a567a", "#2a7da0", "#0d2b42"] : ["#1f8fb8", "#36b3d2", "#8fe3ea", "#14708f"], sand = n ? "#7a6848" : "#f3dca6";
        const board = (x, y, r, a, b, h = 44) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q-7 ${-h * .3} -5.4 ${-h * .7}Q-3 ${-h} 0 ${-h}Q3 ${-h} 5.4 ${-h * .7}Q7 ${-h * .3} 0 0z" fill="${a}" stroke="#fff" stroke-width=".8"/><path d="M0 -2V${-h + 1}" stroke="${b}" stroke-width="1.6"/><path d="M-5.6 ${-h * .56}Q0 ${-h * .5} 5.6 ${-h * .56}" stroke="${b}" stroke-width="3" fill="none"/></g>`;
        return stars(c, [[700, 14, 1.1], [820, 10, 1], [1210, 8, 1.2]]) + sun(c, narrow, 744, 26, 12) + cloudBank(848, 14, .8) + cloudBank(1240, 12, .8) + gull(912, 20, .8) + gull(1180, 22, .7) +
          `<path d="M700 62Q770 40 850 52T960 60L980 64H700z" fill="${n ? "#22384f" : "#8dbda6"}"/><path d="M760 52Q800 44 840 52" stroke="#fff" opacity=".25" fill="none"/>` +
          `<rect x="0" y="62" width="1600" height="28" fill="${sea[0]}"/><path d="M0 62.4H1600" stroke="#fff" opacity=".55"/>` + waves(66, "#fff", .5, 640, 38) +
          // small sets behind, the big wave and its barrel
          `<path d="M800 72Q850 58 900 66T960 72z" fill="${sea[1]}"/><path d="M806 70Q850 58 900 66" stroke="#fff" stroke-width="2.4" fill="none"/>` +
          `<path d="M900 90C940 86 966 74 988 52C1006 32 1034 10 1078 6C1110 4 1132 14 1136 28C1124 20 1104 20 1092 28C1072 42 1080 64 1112 74C1150 84 1230 86 1330 90z" fill="${sea[1]}"/>` +
          `<path d="M1092 28C1072 42 1080 64 1112 74C1140 81 1190 84 1240 86L1180 90H1000C1040 80 1050 40 1092 28z" fill="${sea[3]}"/><path d="M1000 56C1020 36 1044 18 1078 14M982 70C1006 50 1030 34 1064 26M962 82C1000 66 1030 50 1060 42M1000 86C1030 74 1046 62 1062 54" stroke="${sea[2]}" stroke-width="2.4" fill="none" opacity=".8"/>` +
          `<path d="M988 52C1006 32 1034 10 1078 6C1110 4 1132 14 1136 28C1130 24 1124 24 1120 28C1116 22 1108 22 1104 28C1098 22 1090 26 1088 32C1082 26 1072 28 1070 34C1068 22 1050 22 1040 26C1022 32 1004 44 988 52z" fill="#fff"/><g fill="#fff">${times(34, (i) => `<circle cx="${1062 + pick(i, 84)}" cy="${3 + pick(i + 5, 34)}" r="${.8 + pick(i, 3) * .7}" opacity=".9"/>`)}</g>` +
          `<path d="M1100 80Q1150 70 1210 79T1330 80V90H1080z" fill="#fff" opacity=".92"/><path d="M1110 84Q1160 78 1220 84T1330 85" stroke="${sea[2]}" stroke-width="2" fill="none"/>` +
          // the surfer coming down the face
          `<g transform="translate(1012 66) rotate(24)"><path d="M-40 3Q0 10 40 1Q46 -2 38 -2.6Q0 0 -40 3z" fill="#ffd23c" stroke="#fff" stroke-width=".8"/><path d="M-30 3.4Q0 7 32 .6" stroke="#d8362d" stroke-width="1.6" fill="none"/>${figure(c, 0, 1, .62, "surf", { ...bareSkin(S3), shirt: "#1b2433", shorts: "#e8437a", trim: "#e8437a", sleeves: true, hair: H1 })}</g>` +
          `<path d="M984 58Q966 74 930 82" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/><g fill="#fff">${times(16, (i) => `<circle cx="${956 + pick(i, 34)}" cy="${56 + pick(i + 2, 22)}" r="${.8 + pick(i, 3) * .6}"/>`)}</g>` +
          // a paddler
          `<g transform="translate(872 82)"><path d="M-26 2Q0 7 28 0Q0 -2 -26 2z" fill="#22a45d" stroke="#fff" stroke-width=".7"/><path d="M-14 0Q0 -6 14 -4" stroke="#1b2433" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="-7" r="4" fill="${S2}"/><path d="M14 -8Q16 -13 22 -10Q20 -8 15 -5z" fill="${H4}"/><path d="M10 -4Q16 2 22 4" stroke="${S2}" stroke-width="3" stroke-linecap="round" fill="none"/></g>` +
          // beach: tower, boards, palms, sign
          `<path d="M1190 90Q1230 76 1290 74T1600 72V90z" fill="${sand}"/><path d="M1190 90Q1230 76 1290 74T1600 72" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>` + palm(1334, 76, 62, -12, n) +
          `<path d="M1262 80L1268 44M1300 78L1294 44M1264 66h33" stroke="#8f5a37" stroke-width="2.4"/><path d="M1260 44h42v-3h-42z" fill="#8f5a37"/><path d="M1264 41V24H1298V41z" fill="${n ? "#4a5368" : "#f4f5f7"}"/><path d="M1268 28h26v8h-26z" fill="${n ? "#ffc32c" : "#8fc4e8"}"/><path d="M1258 25L1281 13L1304 25z" fill="#d8362d"/><path d="M1281 13V3" stroke="#8c98a8"/><path d="M1281 3h12v7h-12z" fill="#f4c430"/><path d="M1281 6.5h12v3.5h-12z" fill="#d8362d"/>` +
          board(1226, 86, -7, "#e8437a", "#fff", 40) + board(1238, 86, 4, "#2459bd", "#f4c430", 44) + board(1250, 86, 9, "#f4c430", "#d8362d", 38) +
          figure(c, 1316, 84, .5, "signal", { ...bareSkin(S1), shirt: "#d8362d", shorts: "#d8362d", trim: "#f4c430", hair: H4, flip: -1 }) +
          `<path d="M1206 90V62" stroke="#8f5a37" stroke-width="2.4"/>${banner(1188, 52, 36, 13, "#2459bd", given(st.score) ? esc(st.score) : "SURF")}`;
      },
    },
    petanque: {
      icon: "mdi:billiards-rack", accent: "amber", bg: "sky", keys: ["score"],
      draw: (c, st, _p, mode, _h, _v, narrow) => {
        const n = mode === "dark", dirt = n ? ["#6b5a44", "#7d6a50"] : ["#e2c79a", "#efdab4"];
        const steel = (x, y, r = 4.2) => `<radialGradient id="steel-${Math.round(x)}" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".4" stop-color="#b9c3cf"/><stop offset="1" stop-color="#4a5568"/></radialGradient>${shadow(x + 1, y + r - .4, r * 1.2, 1.1)}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#steel-${Math.round(x)})"/><path d="M${x - r * .9} ${y + .4}q${r * .9} ${r * .5} ${r * 1.8} 0" stroke="#39424f" stroke-width=".5" fill="none"/>`;
        const house2 = (x, w, h, wall, roof, shut, cafe) => `<path d="M${x} 72V${72 - h}h${w}V72z" fill="${n ? tint(wall, -.62) : wall}"/><path d="M${x - 3} ${72 - h}L${x + 4} ${64 - h}H${x + w - 4}L${x + w + 3} ${72 - h}z" fill="${n ? "#4a2c22" : roof}"/><path d="${times(Math.floor(w / 5), (i) => `M${x + i * 5} ${72 - h}q2.5 2.6 5 0`)}" fill="${n ? "#38211a" : tint(roof, -.2)}"/>` +
          times(Math.floor(w / 24), (i) => `<g transform="translate(${x + 8 + i * 24} ${78 - h})"><rect width="9" height="12" fill="${n ? "#ffc863" : "#9cc6e0"}" stroke="#fff" stroke-width="1"/><path d="M4.5 0v12M0 6h9" stroke="#fff" stroke-width=".8"/><path d="M-4.6 -.6h4v13h-4zM9.6 -.6h4v13h-4z" fill="${shut}"/><path d="M-4.6 3h4m-4 3h4m-4 3h4m10.2 -6h4m-4 3h4m-4 3h4" stroke="#000" opacity=".25" stroke-width=".7"/><path d="M-2 14h13" stroke="#3f8a34" stroke-width="2.4"/><circle cx="1" cy="12.8" r="1.2" fill="#e8437a"/><circle cx="5" cy="12.6" r="1.2" fill="#fff"/><circle cx="9" cy="12.8" r="1.2" fill="#e8437a"/></g>`) +
          (cafe ? `<path d="M${x + 4} 72V50h${w - 8}V72z" fill="${n ? "#e8b45a" : "#5b7f94"}" stroke="#5a3a20" stroke-width="2"/><path d="M${x + w / 2} 50V72" stroke="#5a3a20" stroke-width="2"/><path d="M${x} 46h${w}l5 9h-${w + 10}z" fill="#d8362d"/>${times(Math.floor(w / 12), (i) => `<path d="M${x + 6 + i * 12} 46h6l2 9h-7z" fill="#fff"/>`)}${banner(x + w / 2 - 20, 38, 40, 8, "#1f5c43", "CAFE")}` : `<path d="M${x + w / 2 - 6} 72V56q6 -6 12 0v16z" fill="#4a6a8a"/><circle cx="${x + w / 2 + 3}" cy="65" r=".9" fill="#ffd36b"/>`);
        const plane = (x, y, r) => `<path d="M${x} 78Q${x - 1} ${y + 18} ${x} ${y}" stroke="${n ? "#5c5648" : "#b9ab8e"}" stroke-width="7"/><path d="M${x - 2} 74q3 -4 1 -8m2 -8q-3 -4 -1 -8m-1 22q3 0 4 -4" stroke="${n ? "#3a362c" : "#8a7d62"}" stroke-width="1.6" fill="none"/>${[[-r * .7, 2, .72], [r * .7, 0, .72], [0, -r * .3, .9], [-r * .3, r * .3, .6], [r * .35, r * .3, .6]].map(([dx, dy, k]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${r * k}" ry="${r * k * .66}" fill="url(#dh-leaf)"/>`).join("")}${times(12, (i) => `<path d="M${x - r + pick(i, Math.round(r * 2))} ${y - 6 + pick(i + 3, 14)}q3 -2 5 0" stroke="#e5f974" stroke-width=".9" fill="none" opacity=".55"/>`)}`;
        return stars(c, [[700, 14, 1.1], [820, 8, 1]]) + sun(c, narrow, 734, 20, 10) + cloudBank(822, 12, .7) +
          house2(770, 66, 42, "#f1d9b0", "#c0603a", "#4a7a9c", false) + house2(836, 84, 50, "#f6e6c4", "#b4552f", "#1f5c43", true) +
          `<g><path d="M930 72V26h26V72z" fill="${n ? "#3a3a48" : "#e4d3b0"}"/><path d="M927 26L943 2L959 26z" fill="${n ? "#2a2f3e" : "#6a7688"}"/><path d="M943 2v-6" stroke="#39424f"/><circle cx="943" cy="38" r="6" fill="#fff" stroke="#8a6a3a" stroke-width="1.4"/><path d="M943 38v-4m0 4h3" stroke="#1b2433"/><path d="M938 52q5 -6 10 0v9h-10z" fill="${n ? "#ffc863" : "#6a5a4a"}"/><path d="M956 72V44h50V72z" fill="${n ? "#33343f" : "#ecdcbc"}"/><path d="M953 45L980 32L1009 45z" fill="${n ? "#4a2c22" : "#b4552f"}"/><path d="M966 72V58q6 -6 12 0v14z" fill="#5a3a20"/><circle cx="992" cy="56" r="4" fill="${n ? "#ffc863" : "#8fc4e8"}" stroke="#8a6a3a"/></g>` +
          house2(1012, 70, 46, "#f3cfae", "#c0603a", "#7a5aa0", false) + house2(1086, 92, 40, "#f7ebcf", "#b4552f", "#c98d12", false) + house2(1182, 74, 50, "#efcdb0", "#c0603a", "#2f7d6a", false) + house2(1260, 84, 44, "#f6e2bd", "#b4552f", "#4a7a9c", false) +
          `<rect x="0" y="71" width="1600" height="19" fill="${dirt[0]}"/><path d="M0 71.6H1600" stroke="#000" opacity=".2"/><path d="M0 80H1600" stroke="${dirt[1]}" stroke-width="3"/>` + times(80, (i) => `<circle cx="${640 + i * 12}" cy="${74 + pick(i, 15)}" r=".8" fill="#000" opacity=".16"/>`) +
          plane(906, 20, 26) + plane(1148, 16, 28) + plane(1326, 20, 26) +
          // festoon
          `<path d="M930 22Q1030 44 1124 20M1172 20Q1250 42 1302 22" stroke="#39424f" stroke-width=".9" fill="none"/>` + times(9, (i) => { const x = 940 + i * 21, y = 24 + Math.sin((i + .7) / 9.6 * 3.14) * 9.4; return (n ? glow("#ffd36b", x, y + 2, 10, 8, .7) : "") + `<circle cx="${x}" cy="${y + 2}" r="2.2" fill="${["#ffd36b", "#d8362d", "#22a45d", "#2459bd"][i % 4]}"/>`; }) + times(5, (i) => `<circle cx="${1186 + i * 25}" cy="${27 + Math.sin((i + .6) / 5.4 * 3.14) * 6}" r="2.2" fill="${["#ffd36b", "#d8362d", "#22a45d", "#2459bd"][i % 4]}"/>`) +
          // terrace of the café
          `<path d="M846 82v-9m-6 9h12M834 73h24" stroke="#39424f" stroke-width="2"/><path d="M838 72v-5h4v5m6 0v-6h3v6" fill="#cfe6f7" stroke="#8fc4e8" stroke-width=".6"/>` + figure(c, 824, 83, .42, "sit", { shirt: "#4a7a9c", shorts: "#5a4632", trousers: true, hair: "#8a8a8a", trim: "#fff" }) + figure(c, 872, 83, .42, "sit", { shirt: "#c8302a", shorts: "#39424f", trousers: true, hair: H3, style: "bun", trim: "#fff", flip: -1 }) +
          // score, circle, players, balls
          `<path d="M908 82V56" stroke="#8f5a37" stroke-width="2.4"/><rect x="890" y="40" width="38" height="22" rx="1.4" fill="#1f3a30" stroke="#8f5a37" stroke-width="2"/>${svgText(909, 55.4, given(st.score) ? st.score : "–", "#fff", 10.5)}` +
          `<ellipse cx="988" cy="85.4" rx="17" ry="3" fill="none" stroke="#fff" stroke-width="1.4"/>` + figure(c, 986, 85, .62, "toss", { shirt: "#f4f5f7", shorts: "#4a5a72", trousers: true, trim: "#2459bd", hair: "#8a8a8a", head: "cap", beard: "#8a8a8a", collar: "#2459bd" }) +
          `<path d="M1008 42Q1070 2 1156 66" stroke="${n ? "#fff" : "#5c687a"}" stroke-width="1.1" stroke-dasharray="1 4" stroke-linecap="round" fill="none"/>` + steel(1080, 28, 4.2) + steel(1184, 82) + steel(1212, 85) + steel(1230, 80.6) + steel(1160, 86) + `${shadow(1200, 84.6, 3, 1)}<circle cx="1199" cy="82.4" r="2.2" fill="#f4c430" stroke="#8a6a1a" stroke-width=".4"/>` +
          figure(c, 1042, 82, .56, "stand", { shirt: "#e8a94a", shorts: "#2d4a7a", trousers: true, trim: "#fff", hair: H2, head: "cap" }) + figure(c, 1262, 84, .58, "stand", { shirt: "#22a45d", shorts: "#e6d8bd", trousers: true, trim: "#fff", hair: H4, style: "ponytail", flip: -1, extra: '<path d="M8 -52l10 0M8 -40l10 12" stroke="#f4c430" stroke-width="2"/>' }) + figure(c, 1294, 82, .56, "stand", { shirt: "#6b3fc0", shorts: "#39424f", trousers: true, trim: "#fff", skin: S4, hair: H1, flip: -1 }) +
          `<g transform="translate(1108 84)"><path d="M0 0l3 -9h14l3 9z" fill="#8a4a22"/><path d="M5 -9q5 -6 10 0" stroke="#5a2f14" stroke-width="1.4" fill="none"/></g>`;
      },
    },
    darts: {
      icon: "mdi:bullseye-arrow", accent: "green", bg: "wall", keys: ["home_color", "home_sets", "away_sets"],
      draw: (c, st, _p, mode) => {
        const n = mode === "dark", wd = n ? ["#4a2f1e", "#5a3a26", "#352015"] : ["#9a6238", "#b0743f", "#7a4a28"], wall = n ? "#1f3a33" : "#2f6652";
        const wedge = (r0, r1, i, col) => { const a = (i * 18 - 9) * Math.PI / 180, b = (i * 18 + 9) * Math.PI / 180, q = (r, t) => `${(r * Math.sin(t)).toFixed(2)} ${(-r * Math.cos(t)).toFixed(2)}`; return `<path d="M${q(r0, a)}L${q(r1, a)}A${r1} ${r1} 0 0 1 ${q(r1, b)}L${q(r0, b)}A${r0} ${r0} 0 0 0 ${q(r0, a)}z" fill="${col}"/>`; };
        const dartboard = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="37" fill="#1a1c21"/><circle r="36.4" fill="none" stroke="#5c687a" stroke-width=".8"/>${times(20, (i) => wedge(3.4, 29, i, i % 2 ? "#f3e6c4" : "#15181e") + wedge(15.6, 18, i, i % 2 ? "#22a45d" : "#d8362d") + wedge(26.6, 29, i, i % 2 ? "#22a45d" : "#d8362d"))}<circle r="3.6" fill="#22a45d"/><circle r="1.7" fill="#d8362d"/>${[20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5].map((v, i) => `<text x="${(32.6 * Math.sin(i * Math.PI / 10)).toFixed(1)}" y="${(-32.6 * Math.cos(i * Math.PI / 10) + 1.9).toFixed(1)}" font-size="5.2" font-weight="700" fill="#fff" text-anchor="middle" font-family="inherit">${v}</text>`).join("")}</g>`;
        const dart = (x, y, r, col, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0 0L7 0" stroke="#c9d0db" stroke-width=".9"/><path d="M6 0L14 0" stroke="#39424f" stroke-width="2.6"/><path d="M14 0L20 0" stroke="${col}" stroke-width="1.2"/><path d="M18 0L22 -3.6H28L26 0L28 3.6H22z" fill="${col}"/></g>`;
        const lamp = (x, len) => `<path d="M${x} 0V${len}" stroke="#1b1512" stroke-width="1.2"/>${lightCone(c, x, len + 7, 9, 72, 40, false)}<path d="M${x - 11} ${len + 9}Q${x - 9} ${len} ${x} ${len - 2}Q${x + 9} ${len} ${x + 11} ${len + 9}z" fill="#1f5c43"/><path d="M${x - 11} ${len + 9}h22" stroke="#f4c430" stroke-width="1.2"/>`;
        const framed = (x, y, w, h, inner) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wd[2]}"/><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="#f3e6c4"/>${inner}`;
        return `<rect x="744" y="0" width="856" height="46" fill="${wall}"/>` + times(40, (i) => `<path d="M${770 + i * 21} 0V44" stroke="#000" opacity=".12" stroke-width="5"/>`) +
          `<rect x="744" y="43" width="856" height="34" fill="${wd[0]}"/><path d="M744 44H1600" stroke="${wd[1]}" stroke-width="3"/>` + times(25, (i) => `<rect x="${760 + i * 34}" y="50" width="26" height="22" fill="none" stroke="${wd[2]}" stroke-width="1.4"/><path d="M${761 + i * 34} 71h24" stroke="${wd[1]}" stroke-width="1"/>`) +
          `<rect x="0" y="76" width="1600" height="14" fill="${wd[2]}"/><path d="M0 76.6H1600M0 83H1600" stroke="${wd[1]}" stroke-width=".9"/>${times(36, (i) => `<path d="M${i * 46 + 12} 77v6m22 0v7" stroke="#000" opacity=".3"/>`)}` +
          `<path d="M736 0h16v78h-16z" fill="${wd[0]}"/><path d="M738 0v78" stroke="${wd[1]}" stroke-width="2"/><path d="M750 0v78" stroke="${wd[2]}" stroke-width="2.4"/><path d="M732 0h24v5h-24zM732 72h24v6h-24z" fill="${wd[1]}"/>` +
          // bar: shelves, glasses, taps, keeper
          `<rect x="768" y="6" width="110" height="36" fill="${wd[2]}"/><path d="M768 18h110m-110 12h110" stroke="${wd[1]}" stroke-width="2"/>` + times(13, (i) => `<path d="M${773 + i * 8} 17V${10 + pick(i, 3)}h1.4v-2.6h2v2.6h1.4V17z" fill="${["#2f7d3c", "#c98d12", "#8a2b3a", "#4a7a9c", "#e6d8bd"][i % 5]}"/><path d="M${773 + i * 8} 29v-6h4.6v6z" fill="${["#c9e4f2", "#f4c430", "#c9e4f2"][i % 3]}" opacity=".85"/><path d="M${773 + i * 8} 41V${34 + pick(i + 4, 2)}h1.4v-2h2v2h1.4V41z" fill="${["#8a2b3a", "#2f7d3c", "#e8a94a", "#4a5568"][i % 4]}"/>`) + `${glow("#ffd36b", 822, 8, 66, 20, .4)}` +
          figure(c, 808, 76, .56, "stand", { shirt: "#f4f5f7", shorts: "#1b2433", trousers: true, trim: "#1b2433", hair: H3, beard: H3, collar: "#1b2433" }) + `<path d="M766 58h122v4h-122z" fill="${wd[1]}"/><path d="M768 62h116v22h-116z" fill="${wd[0]}"/>${times(4, (i) => `<rect x="${772 + i * 28}" y="66" width="24" height="14" fill="none" stroke="${wd[2]}" stroke-width="1.4"/>`)}<path d="M842 58V46h16v12M845 46v-6m5 6v-6m5 6v-6" stroke="#c98d12" stroke-width="2.4" fill="none"/><path d="M778 58v-8h6v8z" fill="#f4c430"/><path d="M777.4 50q3.6 -3 7 0" stroke="#fff" stroke-width="2.4"/>` + [896, 912].map((x) => `<path d="M${x - 5} 64h11M${x - 4} 85l2 -21m7 21l-2 -21m-5 12h5" stroke="${wd[1]}" stroke-width="2.2"/><ellipse cx="${x + .5}" cy="63" rx="7" ry="2.2" fill="#8a2b3a"/>`).join("") +
          // pictures, pennant, chalk board
          framed(908, 8, 34, 26, '<path d="M912 30l7 -9 6 6 5 -9 8 12z" fill="#58a843"/><circle cx="934" cy="14" r="2.4" fill="#f4c430"/>') + framed(950, 12, 22, 20, svgText(961, 26, "180", "#8a2b3a", 9)) +
          `<rect x="1176" y="6" width="72" height="50" rx="1.4" fill="#1b2a24" stroke="${wd[1]}" stroke-width="3"/>${svgText(1194, 17, "HOME", "#f4f5f7", 7)}${svgText(1230, 17, "AWAY", "#f4f5f7", 7)}<path d="M1212 11V52M1181 20h62" stroke="#f4f5f7" stroke-width=".8" opacity=".7"/>` + [[1194, st.home_sets], [1230, st.away_sets]].map(([x, l]) => words(l).slice(-4).map((v, i, all) => svgText(x, 28.4 + i * 7.6, v, i === all.length - 1 ? "#ffd36b" : "#dfe6ef", 7) + (i < all.length - 1 ? `<path d="M${x - 8} ${26 + i * 7.6}h16" stroke="#dfe6ef" stroke-width=".7" opacity=".8"/>` : "")).join("")).join("") +
          // the board in its cabinet, lit
          `<path d="M1262 2h78v74h-78z" fill="${wd[2]}"/><path d="M1262 2h78v74h-78z" fill="none" stroke="${wd[1]}" stroke-width="2"/>${glow("#fff3c4", 1301, 34, 58, 50, .55)}${dartboard(1301, 39, .92)}` + dart(1300, 37.6, 188, "#d8362d", .8) + dart(1304, 23, 176, "#d8362d", .8) + dart(1294, 24, 184, "#d8362d", .8) +
          lamp(1010, 8) + lamp(1120, 8) +
          // the oche, the thrower, friends
          `<path d="M1092 84h26" stroke="#f4c430" stroke-width="2.4"/>` + shadow(1080, 85, 16) + figure(c, 1080, 85, .66, "dart", { shirt: teamColor(st.home_color, "#2459bd"), shorts: "#2a313c", trousers: true, trim: "#f4c430", skin: S1, hair: H2, beard: H2, collar: "#f4c430", number: "" }) + dart(1152, 28, 178, "#2459bd", 1) + `<path d="M1098 28Q1124 25 1150 28" stroke="#fff" stroke-width="1" stroke-dasharray="1 3.4" opacity=".7" fill="none"/>` +
          figure(c, 1022, 84, .62, "stand", { shirt: "#8a2b3a", shorts: "#2d4a7a", trousers: true, sleeves: true, trim: "#fff", skin: S2, hair: H4, style: "long" }) + figure(c, 984, 84, .62, "signal", { shirt: "#22a45d", shorts: "#39424f", trousers: true, trim: "#fff", skin: S4, hair: H1 }) +
          `<path d="M946 85V64m-9 21h18M934 63h24" stroke="${wd[1]}" stroke-width="2.6"/><path d="M940 62v-8h5v8zM949 62v-7h5v7z" fill="#f4c430"/><path d="M939.6 54q3 -2.6 6 0M948.6 55q3 -2.6 6 0" stroke="#fff" stroke-width="2"/>`;
      },
    },
    esports: {
      icon: "mdi:controller", accent: "violet", bg: "wall", keys: ["score", "home", "away", "home_color", "away_color"],
      draw: (c, st, p, mode) => {
        const n = mode === "dark", home = teamColor(st.home_color, "#2f8cff"), away = teamColor(st.away_color, "#ff4d6a");
        const desk = (x, col, flip) => `<g transform="translate(${x} 0) scale(${flip} 1)">` + [[18, S1, H2, "short"], [50, S4, H1, "curly"], [82, S2, H4, "ponytail"]].map(([q, skin, hair, style], i) => `<path d="M${q - 13} 76V42q0 -7 8 -7h8q6 0 6 7v34z" fill="#20283a"/><path d="M${q - 13} 48q4 -4 0 -9M${q - 8} 37v36" stroke="${col}" stroke-width="2" fill="none"/>` +
          figure(c, q, 78, .56, "type", { shirt: col, shorts: "#1b2433", trousers: true, trim: "#fff", skin, hair, style, flip: 1, extra: `<path d="M-4 -61Q-4 -74 6 -74Q14 -72 13 -61" stroke="#e8edf3" stroke-width="2.6" fill="none"/><path d="M-7 -64h6v9h-6zM11 -64h5v9h-5z" fill="${col}"/><path d="M13 -56q2 6 -5 6" stroke="#1b2433" stroke-width="1.4" fill="none"/>` }) +
          `<g><path d="M${q + 14} 55L${q + 17} 34L${q + 19} 34L${q + 18} 57z" fill="#0d1119" stroke="${col}" stroke-width=".7"/><path d="M${q + 13.6} 54L${q + 16.4} 36" stroke="#cfe9ff" stroke-width="1.6"/>${ownGlow(x, col, q + 12, 45, 14, 14, .5)}<path d="M${q + 14} 58h8" stroke="#39424f" stroke-width="2"/></g>`).join("") +
          `<path d="M4 58H112V62H4z" fill="#e8edf3"/><path d="M6 62H110V84H6z" fill="#141a28"/><path d="M6 64H110" stroke="${col}" stroke-width="2.4"/>${ownGlow(x, col, 58, 64, 70, 12, .55)}<path d="M20 82L34 68H40L26 82zM36 82L50 68H56L42 82z" fill="${col}" opacity=".8"/></g>` + svgText(x + flip * 80, 78, flip > 0 ? "HOME" : "AWAY", "#fff", 9);
        return darkHall(c, ["#120c28", "#261748"], "stage-hall", "#4a2f8a") + [[846, home], [930, "#a98bf0"], [1262, "#a98bf0"], [1334, away]].map(([x, col]) => beam(x, 5, 34, col, .5, 84)).join("") +
          `<path d="M790 3H1600" stroke="#4a4a72" stroke-width="2"/><path d="${times(68, (i) => `M${790 + i * 12} 8l6 -5l6 5`)}" stroke="#4a4a72" stroke-width=".8" fill="none"/>` +
          // giant screen: the arena of the game, seen from above
          `${glow("#7a5cff", 1090, 30, 150, 44, .5)}<rect x="1004" y="4" width="172" height="52" rx="2" fill="#0a0e18" stroke="#6b5cff" stroke-width="1.6"/><clipPath id="game"><rect x="1007" y="7" width="166" height="46"/></clipPath><g clip-path="url(#game)"><rect x="1007" y="7" width="166" height="46" fill="#17324a"/><path d="M1007 53L1060 7H1080L1027 53zM1100 53L1153 7H1173L1120 53z" fill="#2a5670"/><path d="M1007 30Q1090 18 1173 32V38Q1090 24 1007 36z" fill="#3cc3d9" opacity=".8"/>` + [[1024, 18], [1050, 44], [1132, 16], [1158, 44], [1090, 46]].map(([x, y]) => `<path d="M${x - 7} ${y}l7 -5 7 5v4l-7 5 -7 -5z" fill="#4a7a5a"/><path d="M${x - 7} ${y}l7 5 7 -5" stroke="#8fe3b0" stroke-width=".8" fill="none"/>`).join("") + [[1040, 26, home], [1056, 22, home], [1066, 34, home], [1112, 26, away], [1126, 32, away], [1142, 26, away]].map(([x, y, col]) => `<circle cx="${x}" cy="${y}" r="3" fill="${col}" stroke="#fff" stroke-width=".8"/><path d="M${x - 4} ${y - 5.4}h8" stroke="#22a45d" stroke-width="1.4"/>`).join("") + `<path d="M1070 33L1108 27" stroke="#ffd36b" stroke-width="1.4"/><path d="M1084 30l5 -7 2 6 7 -3 -5 7 6 3 -8 1 -1 7 -4 -6 -6 3 3 -6z" fill="#ffb23c"/></g>` +
          `<rect x="1046" y="6" width="88" height="11" rx="1" fill="#0a0e18" opacity=".88"/><rect x="1047" y="7" width="6" height="9" fill="${home}"/><rect x="1127" y="7" width="6" height="9" fill="${away}"/>${ledText(1090, 14.6, given(st.score) ? st.score : "– : –", "#ffd36b", 8.4)}` + `<path d="M1010 56l-4 8m164 -8l4 8" stroke="#39424f" stroke-width="3"/>` +
          // side screens
          [[930, home, given(st.home) ? String(st.home).slice(0, 7) : "HOME"], [1250, away, given(st.away) ? String(st.away).slice(0, 7) : "AWAY"]].map(([x, col, t]) => `<rect x="${x - 42}" y="10" width="84" height="20" rx="1.6" fill="#0a0e18" stroke="${col}" stroke-width="1.2"/><path d="M${x - 40} 28L${x - 24} 12h9L${x - 31} 28z" fill="${col}"/>${svgText(x + 8, 24, t, "#fff", 10)}`).join("") +
          // stage
          `<path d="M780 78H1600V90H740z" fill="#0c0a18"/><path d="M780 78.4H1600" stroke="#a98bf0" stroke-width="1.6"/>` + times(30, (i) => `<path d="M${790 + i * 28} 80l-6 9" stroke="#6b5cff" stroke-width="1" opacity=".6"/>`) +
          desk(872, home, 1) + desk(1318, away, -1) +
          // trophy between the teams
          `<path d="M1072 84l4 -16h28l4 16z" fill="#20283a" stroke="#6b5cff" stroke-width="1"/>${glow("#ffd36b", 1090, 56, 34, 24, .7)}<g transform="translate(1090 68)"><path d="M-7 -19Q-14 -19 -13 -13Q-11 -8 -5 -8M7 -19Q14 -19 13 -13Q11 -8 5 -8" stroke="#d99a1c" stroke-width="1.8" fill="none"/><path d="M-8 -22H8Q8 -6 2 -4V0H-2V-4Q-8 -6 -8 -22z" fill="#f4bf35"/><path d="M-8 -22H-3Q-3 -8 -1 -4Q-8 -6 -8 -22z" fill="#ffe08a"/><path d="M-5 0h10l1 3h-12z" fill="#8a5a0a"/></g>` +
          figure(c, 1034, 84, .56, "signal", { shirt: "#f4f5f7", shorts: "#1b2433", trousers: true, sleeves: true, trim: "#6b3fc0", hair: H3, style: "long", collar: "#6b3fc0", extra: '<path d="M6 -78l4 4" stroke="#1b2433" stroke-width="3"/>' }) +
          // the public in front, arms up
          `<g fill="#07060f">${times(26, (i) => { const x = 796 + i * 24 + pick(i, 8), up = i % 3 === 0; return `<path d="M${x - 8} 91q0 -7 8 -7t8 7z"/><circle cx="${x}" cy="82.4" r="3.6"/>${up ? `<path d="M${x - 6} 88L${x - 8} 76M${x + 6} 88L${x + 9} 75" stroke="#07060f" stroke-width="2.6" stroke-linecap="round"/>` : ""}`; })}</g>` + times(9, (i) => `<path d="M${812 + i * 66} 78v-6" stroke="${i % 2 ? away : home}" stroke-width="2" stroke-linecap="round"/>`);
      },
    },
  };
  // On phones the band shows the right end of the scene only, under the title and the buttons: each scene is slid so that
  // its main subject comes there, and fades out before the title. `PHONE_LEFT`: where that part starts.
  const PHONE_LEFT = {
    american_football: 1045, athletics: 1000, baseball: 1130, basketball: 1170, beach_volleyball: 1040, boxing: 1000,
    cycling: 1010, darts: 1165, equestrian: 1045, esports: 1000, golf: 1085, handball: 1120,
    ice_hockey: 1065, judo: 950, motorcycle: 1010, motorsport: 1010, petanque: 965, rally: 1015,
    rugby: 1060, sailing: 975, skiing: 1100, soccer: 1090, sports: 1125, surfing: 960,
    swimming: 1010, tennis: 1070, volleyball: 1045,
  };
  const onPhone = (svg, left) =>
    '<linearGradient id="phone-fade" x2="1"><stop offset=".08" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff"/></linearGradient>' +
    `<mask id="phone-mask" maskUnits="userSpaceOnUse" x="1000" y="-40" width="600" height="140"><rect x="1000" y="-40" width="600" height="140" fill="url(#phone-fade)"/></mask><g mask="url(#phone-mask)"><g transform="translate(${1040 - left} 0)">${svg}</g></g>`;
  // The states of the usual sports integrations for a match being played.
  const LIVE = /^(in|live|in[ _-]?(play|progress|game)|started|ongoing)$/i;
  for (const [name, scene] of Object.entries(scenes)) {
    const draw = scene.draw;
    scene.draw = (c, st, p, mode, hass, val, narrow) => {
      const read = (v) => (/^(unknown|unavailable|none)$/i.test(String(val ? val(v) : v)) ? undefined : val ? val(v) : v);
      const seen = Object.fromEntries(Object.entries(st).map(([k, v]) => [k, typeof v === "string" ? read(v) : v]));
      if (Array.isArray(st.standings)) seen.standings = st.standings.map((r) => (r && typeof r === "object" ? { name: read(r.name), gap: read(r.gap), color: read(r.color) } : read(r)));
      const live = truthy(st.live) || LIVE.test(String(st.live ?? "").trim());
      const svg = draw({ ...c, live, part: st.part, cast: dhCast(name, st.redraw, mode === "dark") }, seen, p, mode, hass, val, false);
      return narrow ? onPhone(svg, PHONE_LEFT[name]) : svg;
    };
  }
  return scenes;
};

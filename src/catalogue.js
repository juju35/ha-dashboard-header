// ── Catalogue: the drawings of juju35/vehicle-images, served by jsDelivr ─────
// Nothing is asked to jsDelivr before a car is chosen. The one drawing shown is loaded; the browser keeps it.
export const DH_CATALOGUE = "https://cdn.jsdelivr.net/gh/juju35/vehicle-images@1/";
// The lights and shades of a drawing, as tones of its paint: a * channel + b (README of vehicle-images).
const DH_TONES = [[1, 0], [0.98, 5.1], [0.93, 17.85], [0.89, 0], [0.75, 63.75], [0.7, 76.5], [0.64, 0], [0.53, 119.85], [0.51, 0]];
const dhTone = (paint, [a, b]) =>
  `#${[0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(a * Number.parseInt(paint.slice(i, i + 2), 16) + b))).toString(16).padStart(2, "0")).join("")}`;

// The drawing in another paint (6 hex digits): each tone of its own paint becomes the same tone of the new one.
export const dhInPaint = (svg, paint) => {
  const from = /data-paint="([0-9a-f]{6})"/.exec(svg)?.[1];
  if (!from || from === paint) return svg;
  const own = /data-tones="([\d., ]+)"/.exec(svg)?.[1];
  const tones = own ? own.trim().split(/ +/).map((pair) => pair.split(",").map(Number)) : DH_TONES;
  const map = new Map(tones.map((tone) => [dhTone(from, tone), dhTone(paint, tone)]));
  return svg.replace(/#[0-9a-f]{6}\b/g, (c) => map.get(c) || c);
};

// `paint` as written in the YAML: "#1e3f6d", 1e3f6d, or a number when it only has digits (003000 loses its zeros).
export const dhPaint = (paint) => {
  const text = String(paint ?? "").trim().replace(/^#/, "").toLowerCase();
  const hex = typeof paint === "number" ? text.padStart(6, "0") : text;
  return /^[0-9a-f]{6}$/.test(hex) ? hex : null;
};

// The file of a car, null for anything but a plain id.
export const dhCarFile = (car) => (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(car ?? "")) ? `${DH_CATALOGUE}cars/${car}.svg` : null);

// A drawing as an address that holds it whole. (A `blob:` one is forgotten when Safari restarts its network process: its
// broken-picture sign, a question mark, took the place of the drawing the next time it was shown.)
export const dhDataUrl = (svg) => `data:image/svg+xml,${encodeURIComponent(svg).replace(/%(20|2C|2F|3A|3B|3D)/g, decodeURIComponent)}`;
// The entry of a map, made its most recent one; and the oldest ones left out, over `max` (`kept`: never those).
const dhRecent = (map, key) => {
  const hit = map.get(key);
  if (hit !== undefined) {
    map.delete(key);
    map.set(key, hit);
  }
  return hit;
};
const dhTrim = (map, max, kept = () => false) => {
  for (const [key, hit] of map) {
    if (map.size <= max) return;
    if (!kept(hit)) map.delete(key);
  }
};
const DH_MOST_CARS = 24;
const DH_MOST_PEOPLE = 60;

// By car and paint: { url } once the drawing is there, else { fails, waiters }.
export const dhDrawings = new Map();
export const DH_RETRY = [2, 5, 15, 30, 60, 300];
// Asked again after 2 s, then less and less often.
const dhRetry = (key, file, hex) => {
  const hit = dhDrawings.get(key);
  setTimeout(() => dhDrawings.has(key) && dhAsk(key, file, hex), DH_RETRY[Math.min(hit.fails, DH_RETRY.length - 1)] * 1000);
  hit.fails += 1;
};
const dhAsk = (key, file, hex) => {
  const { waiters } = dhDrawings.get(key);
  const load = hex
    ? fetch(file)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((svg) => dhDataUrl(dhInPaint(svg, hex)))
    : new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(file);
        img.onerror = reject;
        img.src = file;
      });
  load.then(
    (url) => {
      dhDrawings.set(key, { url });
      dhTrim(dhDrawings, DH_MOST_CARS, (hit) => hit.waiters);
      for (const redraw of waiters) redraw();
    },
    () => {
      if (!dhDrawings.has(key)) return;
      dhRetry(key, file, hex);
      if (dhDrawings.get(key).fails === 1) for (const redraw of waiters) redraw();
    },
  );
};

// The address of a car's drawing: null while it loads for the first time, undefined when there is none (no car chosen,
// unknown, no internet access), so that the car drawn here is shown, and stays until the drawing is really there.
// `redraw` is called once it is there: the same function at every call, kept once.
export const dhDrawing = (car, paint, redraw) => {
  const file = car ? dhCarFile(car) : null;
  const hex = dhPaint(paint);
  if (!file) return undefined;
  const key = `${car}/${hex || ""}`;
  let hit = dhRecent(dhDrawings, key);
  if (hit?.url) return hit.url;
  if (!hit) {
    // In its own paint, the browser loads the file itself (dhCarFailed is told when it cannot).
    if (!hex) return file;
    if (typeof fetch !== "function") return undefined;
    hit = { fails: 0, waiters: new Set() };
    dhDrawings.set(key, hit);
    dhAsk(key, file, hex);
  }
  if (redraw) hit.waiters.add(redraw);
  return hit.fails ? undefined : null;
};

// A picture that did not load: true for a drawing in its own paint, asked again here while the car drawn here is shown.
export const dhCarFailed = (url, redraw) => {
  if (!url?.startsWith(`${DH_CATALOGUE}cars/`)) return false;
  const key = `${url.slice(DH_CATALOGUE.length + 5, -4)}/`;
  if (!dhDrawings.get(key)?.waiters) {
    dhDrawings.set(key, { fails: 0, waiters: new Set() });
    dhRetry(key, url, null);
  }
  const { waiters } = dhDrawings.get(key);
  if (!waiters.has(redraw)) {
    waiters.add(redraw);
    redraw();
  }
  return true;
};
// The pictures of a shadow root: their errors do not bubble, caught on the way down.
export const dhWatchCars = (root, redraw) => {
  root.addEventListener?.("error", (ev) => dhCarFailed(ev.target?.getAttribute?.("href"), redraw), true);
};

// A car of the catalogue in a scene: `w` wide, centred on `cx`, its wheels on `y`. "" while it loads, undefined when
// the car drawn here has to be shown. `part`: writes a piece of a scene once (a painted car is a long address).
export const dhCarImage = ({ car, paint, redraw, night, part }, cx, y, w) => {
  const url = dhDrawing(car, paint, redraw);
  if (url === undefined) return undefined;
  if (!url) return "";
  const h = w * 0.46;
  const image = `<image href="${url}" x="${(cx - w / 2).toFixed(1)}" y="${(y - h + w * 0.005).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMax meet"${night ? ' style="filter:brightness(.8)"' : ""}/>`;
  return part && url.startsWith("data:") ? part(image) : image;
};

// ── The people of the sports scenes: sports/<scene>.svg of this repository, at the tag of this version ─────
// One file per scene, asked once the scene is shown. Each person in it is an <svg id> of its own, whose `data-<garment>`
// gives the color it is drawn in, then the tones of that color found in it: `hex:a` or `hex:a,b` (a * channel + b).
export const DH_SPORTS = "https://cdn.jsdelivr.net/gh/juju35/ha-dashboard-header@__VERSION__/sports/";
// After that long without an answer, plain people are drawn; the real ones take their place once they are there.
const DH_PATIENCE = 2000;
const dhSheets = new Map(); // scene → { people } once loaded, else { fails, late, waiters }
const DH_PERSON = /<svg [^>]*\bid="([\w-]+)"[^>]*>[\s\S]*?<\/svg>/g;
const dhAskSheet = (scene) => {
  const hit = dhSheets.get(scene);
  const tell = () => { for (const redraw of hit.waiters) redraw(); };
  // An answer without anybody in it (a sign-in page, an empty file) is no answer.
  // Asked again after 2 s, then less and less often.
  const later = () => {
    setTimeout(() => dhAskSheet(scene), DH_RETRY[Math.min(hit.fails, DH_RETRY.length - 1)] * 1000);
    hit.fails += 1;
    if (hit.fails === 1 && !hit.late) tell();
  };
  fetch(`${DH_SPORTS}${scene}.svg`)
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((text) => new Map(Array.from(text.replace(/^\s*<svg [^>]*>/, "").matchAll(DH_PERSON), (m) => [m[1], m[0]])))
    .then((people) => (people.size ? people : Promise.reject(new Error("no people"))))
    .then((people) => {
      hit.people = people;
      tell();
      hit.waiters.clear();
    }, later);
};
// The people of a scene: null while they load for the first time, undefined when they cannot be reached.
const dhSheet = (scene, redraw) => {
  if (typeof fetch !== "function") return undefined;
  let hit = dhSheets.get(scene);
  if (!hit) {
    hit = { fails: 0, late: false, waiters: new Set() };
    dhSheets.set(scene, hit);
    dhAskSheet(scene);
    setTimeout(() => {
      hit.late = true;
      if (!hit.people && !hit.fails) for (const waiter of hit.waiters) waiter();
    }, DH_PATIENCE);
  }
  if (hit.people) return hit.people;
  if (redraw) hit.waiters.add(redraw);
  return hit.fails || hit.late ? undefined : null;
};
const dhChannels = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const dhHex = (channels) => `#${channels.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
// A person in other colors (six hex digits each, by garment). At night every color is pulled toward the blue of the
// sky, but the water's, which is given as it is.
export const dhDressed = (svg, colors, night) => {
  const map = new Map();
  const asIs = new Set();
  for (const [garment, color] of Object.entries(colors)) {
    const [own, ...tones] = new RegExp(`data-${garment}="([^"]+)"`).exec(svg)?.[1].split(" ") || [];
    if (!own || !/^#[0-9a-f]{6}$/.test(color)) continue;
    const channels = dhChannels(color);
    for (const tone of tones) {
      const [hex, values] = tone.split(":");
      const [a, ...b] = values.split(",").map(Number);
      map.set(`#${hex}`, dhHex(channels.map((v, i) => a * v + (b[i] ?? b[0] ?? 0))));
      if (garment === "water") asIs.add(`#${hex}`);
    }
  }
  const sky = [20, 26, 64];
  return svg.replace(/#[0-9a-f]{6}\b/g, (hex) => {
    const c = map.get(hex) || hex;
    return night && !asIs.has(hex) ? dhHex(dhChannels(c).map((v, i) => v * 0.82 + sky[i] * 0.18)) : c;
  });
};
const dhPeople = new Map(); // scene, person, colors, night → <image>
// The people of a scene, one by one: `cast(id, colors)` is the picture of a person, "" while it loads, undefined when
// there is none, so that a plain one is drawn. Pictures, as for the cars: what comes from the network never enters the page.
export const dhCast = (scene, redraw, night) => (id, colors) => {
  const people = dhSheet(scene, redraw);
  if (!people) return people === null ? "" : undefined;
  const svg = people.get(id);
  if (!svg) return undefined;
  const key = JSON.stringify([scene, id, night, colors]);
  let person = dhRecent(dhPeople, key);
  if (!person) {
    const [x, y, w, h] = /viewBox="([^"]+)"/.exec(svg)[1].split(" ");
    person = `<image class="person" href="${dhDataUrl(dhDressed(svg, colors, night))}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    dhPeople.set(key, person);
    dhTrim(dhPeople, DH_MOST_PEOPLE);
  }
  return person;
};

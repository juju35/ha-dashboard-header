import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { load } from "./load.mjs";
import { sports } from "./source.mjs";

const SHEETS = new URL("../sports/", import.meta.url);
const sheet = (scene) => readFileSync(new URL(`${scene}.svg`, SHEETS), "utf8");
const drawn = readdirSync(SHEETS).map((f) => f.replace(".svg", ""));
const SPORTS = ["sports", ...drawn];
const COLORS = { home_color: "#0a7d3c", away_color: "violet", car_color: "#abc", rival_color: "rgb(1, 2, 3)", jersey: "f6c915" };
const sky = { stars: 0, line: "#5c687a", text: "#111", sub: "#333", glass: "#fff" };
const night = { ...sky, stars: 0.9 };
const settle = () => new Promise((resolve) => { setImmediate(resolve); });

// A copy whose sheets come from sports/ (or from nowhere), its timers fired by hand, the pictures' sources kept.
const online = (answer = async (scene) => sheet(scene)) => {
  const asked = [];
  const later = [];
  const dh = load({
    extra: {
      setTimeout: (fn, ms) => later.push({ fn, ms }),
      fetch: async (url) => {
        asked.push(url);
        const text = await answer(/sports\/(\w+)\.svg$/.exec(url)?.[1]);
        return { ok: text != null, status: 404, text: async () => text };
      },
    },
  });
  later.length = 0;
  const draw = (scene, st = {}, mode = "light", narrow = false) => dh.SCENES[scene].draw(mode === "dark" ? night : sky, st, dh.PALETTE[mode], mode, undefined, (v) => v, narrow);
  return { dh, asked, later, draw };
};
const people = (svg) => (svg.match(/<image class="person"/g) || []).length;

test("sports: every person a scene draws is in its sheet, in any state, whatever the colors", async () => {
  const { draw } = online();
  for (const scene of drawn) {
    draw(scene);
    await settle();
    for (const st of [{}, COLORS, { ...COLORS, live: "on" }, { variant: "pit" }, { variant: "race" }]) {
      for (const mode of ["light", "dark"]) {
        const svg = draw(scene, st, mode);
        assert.ok(people(svg) > 0, `${scene}: people`);
        // The plain people are the only ones drawn with a round joint.
        assert.doesNotMatch(svg, /r="8\.4"/, `${scene}: a person missing from sports/${scene}.svg`);
        assert.doesNotMatch(svg, /undefined|NaN|null/, scene);
      }
    }
  }
});

test("sports: a sheet is asked only by its own scene, once, at the tag of this version", async () => {
  const { asked, draw, dh } = online();
  for (const [name, scene] of Object.entries(dh.SCENES)) if (!SPORTS.includes(name)) scene.draw(sky, {}, dh.PALETTE.light, "light");
  draw("sports");
  assert.deepEqual(asked, []);
  draw("soccer");
  draw("soccer", { live: "on" }, "dark");
  await settle();
  draw("soccer");
  assert.deepEqual(asked, ["https://cdn.jsdelivr.net/gh/juju35/ha-dashboard-header@__VERSION__/sports/soccer.svg"]);
});

test("sports: nobody while the people load, plain ones after 2 s or a failure, the real ones once there", async () => {
  let reachable = false;
  let redrawn = 0;
  const redraw = () => { redrawn += 1; };
  const { later, draw } = online(async (scene) => (reachable ? sheet(scene) : null));
  const plain = /r="8\.4"/;
  const first = draw("judo", { redraw });
  assert.equal(people(first), 0);
  assert.doesNotMatch(first, plain);
  await settle();
  assert.equal(redrawn, 1);
  assert.match(draw("judo", { redraw }), plain);
  reachable = true;
  later.find((t) => t.ms === 2000 && /dhAskSheet/.test(t.fn)).fn();
  await settle();
  assert.equal(redrawn, 2);
  const real = draw("judo", { redraw });
  assert.doesNotMatch(real, plain);
  assert.ok(people(real) > 0);

  // An answer with nobody in it is asked again too.
  let empty = true;
  const portal = online(async (scene) => (empty ? "<html>Sign in</html>" : sheet(scene)));
  portal.draw("golf");
  await settle();
  assert.match(portal.draw("golf"), plain);
  empty = false;
  portal.later.find((t) => /dhAskSheet/.test(t.fn)).fn();
  await settle();
  assert.doesNotMatch(portal.draw("golf"), plain);

  // No answer at all: plain people once the patience is over.
  const slow = online(() => new Promise(() => {}));
  slow.draw("golf");
  assert.doesNotMatch(slow.draw("golf"), plain);
  slow.later.find((t) => t.ms === 2000).fn();
  assert.match(slow.draw("golf"), plain);
});

test("sports: the players wear the colors given, pulled toward the blue of the sky at night", async () => {
  // (a copy of its own each time: a person already drawn in these colors is not drawn again)
  const wearing = async (st, mode) => {
    const { draw } = online();
    draw("soccer", st, mode);
    await settle();
    const pictures = Array.from(draw("soccer", st, mode).matchAll(/<image class="person" href="data:image\/svg\+xml,([^"]*)"/g), (m) => decodeURIComponent(m[1]));
    return pictures.join("").replace(/ data-\w+="[^"]*"/g, "");
  };
  const usual = await wearing({});
  assert.match(usual, /="#2459bd"/);
  assert.match(usual, /="#d8362d"/);
  const green = await wearing({ home_color: "#0a7d3c", away_color: "nope" });
  assert.match(green, /="#0a7d3c"/);
  assert.doesNotMatch(green, /="#2459bd"/);
  assert.match(green, /="#d8362d"/, "not a color: the scene's own");
  assert.match(await wearing({ home_color: "#0a7d3c" }, "dark"), /="#0c6b3d"/);
});

test("sports: a board shows what is given, and nothing made up", () => {
  const { draw } = online();
  const texts = (svg) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  assert.ok(texts(draw("soccer", { score: "2 - 1", clock: "67:12" })).includes("2 - 1"));
  assert.ok(texts(draw("soccer", { score: "unavailable" })).includes("– : –"));
  assert.ok(!texts(draw("soccer", { score: "unknown" })).includes("unknown"));
  for (const scene of ["swimming", "athletics", "judo", "boxing", "equestrian", "surfing", "petanque", "darts", "esports", "rally"])
    assert.deepEqual(texts(draw(scene)).filter((s) => /\d[:.]\d|\d \d/.test(s)), [], scene);
  const standings = [{ name: "AAA", gap: "" }, { name: "B<b>", gap: "+1.2", color: "#22a45d" }, "CCC"];
  const race = texts(draw("motorsport", { standings }));
  for (const name of ["AAA", "B&lt;b&gt;", "+1.2", "CCC"]) assert.ok(race.includes(name), name);
});

test("motorsport: the grid before the race, the race while it is on, or the variant asked for", () => {
  const { draw } = online();
  const view = (st) => (/BOX 11/.test(draw("motorsport", st)) ? "pit" : /id="car-ra"/.test(draw("motorsport", st)) ? "race" : "grid");
  assert.equal(view({}), "grid");
  assert.equal(view({ live: "off" }), "grid");
  for (const live of ["on", "IN", "in progress"]) assert.equal(view({ live }), "race");
  assert.equal(view({ standings: [{ name: "AAA" }] }), "race");
  assert.equal(view({ live: "on", variant: "grid" }), "grid");
  assert.equal(view({ variant: "pit" }), "pit");
});

test("motorsport: the marshal waves the flag away from his face", () => {
  const { draw } = online();
  assert.match(draw("motorsport"), /translate\(955 32\)"><path d="M0 0V44"/);
});

test("motorsport: the panel is yellow behind a safety car, virtual or not", () => {
  const { draw } = online();
  const panel = (flag) => /<rect x="855" y="21"[^>]* fill="([^"]+)"/.exec(draw("motorsport", { variant: "race", flag }))[1];
  assert.equal(panel("CLEAR"), "#22a45d");
  for (const flag of ["YELLOW", "DOUBLE YELLOW", "SC", "VSC", "VSC_ENDING"]) assert.equal(panel(flag), "#f6c915", flag);
});

test("motorcycle: the flag in the color of the track, in capitals or not", () => {
  const { draw } = online();
  const flags = (flag) => draw("motorcycle", { flag });
  assert.notEqual(flags("yellow"), flags("green"));
  for (const flag of ["YELLOW", "SC", "VSC"]) assert.equal(flags(flag), flags("yellow"), flag);
  assert.equal(flags("RED"), flags("red"));
  for (const flag of ["CLEAR", "constructor", undefined]) assert.equal(flags(flag), flags("green"), flag);
});

test("sports: something moves only while it is live", () => {
  const { draw } = online();
  const moves = /class="(cheer|hop|rumble|bob)/;
  for (const scene of SPORTS) assert.doesNotMatch(draw(scene), moves, scene);
  for (const scene of ["soccer", "motorsport", "sailing", "swimming", "volleyball", "rally"]) assert.match(draw(scene, { live: "on" }), moves, scene);
});

test("sports: on a phone each scene slides its subject under the buttons and fades before the title", () => {
  const { draw } = online();
  for (const scene of SPORTS) {
    assert.match(draw(scene, {}, "light", true), /mask="url\(#phone-mask\)"><g transform="translate\(-?\d+ 0\)">/, scene);
    assert.doesNotMatch(draw(scene), /phone-mask/);
  }
});

test("sports: names in French, short ones and the leagues'", () => {
  const { dh } = online();
  for (const [name, scene] of [["F1", "motorsport"], ["Formule 1", "motorsport"], ["football", "soccer"], ["Football américain", "american_football"], ["Vélo", "cycling"], ["natation", "swimming"], ["Pétanque", "petanque"], ["beach-volley", "beach_volleyball"], ["NBA", "basketball"]])
    assert.equal(dh.sceneName(name), scene, name);
});

test("sports: their pictures are asked only for a sport, next to the header, and again after a failure", async () => {
  const asked = [];
  const later = [];
  let there = false;
  const chunk = await import(`data:text/javascript,${encodeURIComponent(`export default ${sports}`)}`);
  const dh = load({
    filename: "https://ha.local/local/community/ha-dashboard-header/dashboard-header.js?hacstag=1",
    sportsFile: async (url) => {
      asked.push(url);
      if (!there) throw new Error("404");
      return chunk;
    },
    extra: { setTimeout: (fn, ms) => later.push({ fn, ms }) },
  });
  later.length = 0;
  let redrawn = 0;
  const redraw = () => { redrawn += 1; };
  const draw = (scene) => dh.SCENES[scene].draw(sky, { redraw }, dh.PALETTE.light, "light", undefined, (v) => v);
  for (const name of Object.keys(dh.SCENES)) if (!SPORTS.includes(name)) draw(name);
  assert.deepEqual(asked, []);
  assert.doesNotMatch(draw("golf"), /<path/);
  draw("soccer");
  await settle();
  const url = "https://ha.local/local/community/ha-dashboard-header/dashboard-header.sports.js?v=__VERSION__";
  assert.deepEqual(asked, [url]);
  assert.equal(redrawn, 0);
  there = true;
  later.find((t) => t.ms === 2000).fn();
  await settle();
  assert.deepEqual(asked, [url, `${url}&retry=1`]);
  assert.equal(redrawn, 1);
  assert.match(draw("golf"), /<path/);
});

test("sports: each scene has its picture, and its icon, accent and keys", () => {
  const { dh } = online();
  const drawings = dh.sandbox.__DH_SPORTS__(() => "", () => () => "", new Proxy({}, { get: () => () => "" }));
  assert.deepEqual(Object.keys(drawings).sort(), [...SPORTS].sort());
  for (const name of SPORTS) {
    const { icon, accent, keys, bg, band } = dh.SCENES[name];
    assert.ok(icon && accent && Array.isArray(keys) && (bg || band), name);
  }
});

test("sports: a banner that fails to draw stops neither the others nor asks for the file again", async () => {
  const asked = [];
  const later = [];
  const errors = [];
  const chunk = await import(`data:text/javascript,${encodeURIComponent(`export default ${sports}`)}`);
  const dh = load({
    filename: "https://ha.local/local/dashboard-header.js?v=1",
    sportsFile: async (url) => { asked.push(url); return chunk; },
    extra: { setTimeout: (fn, ms) => later.push({ fn, ms }), console: { info() {}, warn: (m) => errors.push(m), error: (m) => errors.push(m) } },
  });
  later.length = 0;
  let redrawn = 0;
  const draw = (redraw) => dh.SCENES.golf.draw(sky, { redraw }, dh.PALETTE.light, "light", undefined, (v) => v);
  draw(() => { throw new Error("boom"); });
  draw(() => { redrawn += 1; });
  await settle();
  assert.equal(redrawn, 1);
  assert.equal(asked.length, 1);
  assert.equal(later.length, 0);
  assert.deepEqual(errors, ["dashboard-header: a sport could not be drawn"]);
});

test("sports: standings of sensors that are unavailable or missing show nobody, a blank row keeps its place", () => {
  const { draw } = online();
  const texts = (svg) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  const grid = draw("motorsport");
  for (const name of ["unavailable", "unknown", "", "sensor.f1_top_three_p1"]) {
    const row = { name, color: "#1f4fc4" };
    assert.equal(draw("motorsport", { standings: [row, row, row] }), grid, name);
  }
  const race = texts(draw("motorsport", { standings: [{ name: "AAA" }, { name: "unavailable" }, { name: "CCC" }, { name: "unknown" }] }));
  const from = race.indexOf("AAA");
  assert.deepEqual(race.slice(from - 1).filter((x) => /^([1-5]|[A-C]{3})$/.test(x)), ["1", "AAA", "2", "3", "CCC"]);
  for (const st of [{ score: "sensor.gone", clock: "sensor.gone" }, { home: "sensor.gone" }])
    for (const scene of ["soccer", "judo", "esports", "tennis"]) assert.ok(!texts(draw(scene, st)).some((x) => /sensor/.test(x)), scene);
});

test("sports: a person is a picture that holds itself whole, written once as the rest of the scenery", async () => {
  const { draw } = online();
  draw("soccer");
  await settle();
  const written = [];
  const part = (svg) => `<g data-part="${written.push(svg)}"></g>`;
  assert.equal(people(draw("soccer", { part })), 0);
  assert.ok(written.filter((svg) => svg.startsWith('<image class="person" href="data:image/svg+xml,%3Csvg')).length > 3);
});

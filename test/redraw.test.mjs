import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { load } from "./load.mjs";

const colors = (dark) => ({ stars: dark ? 0.9 : 0, line: "#5c687a", text: "#111111", sub: "#333333", glass: "#ffffff", winOn: "#ffd27a", winOff: "#8aa0b8", house: "#345678", wood: "#a87850", lamp: "#c9b27a", wall: "#eeeeee", wall2: "#dddddd" });

test("one drawing a frame, however many templates, states and pictures come in", () => {
  const frames = [];
  const dh = load({ extra: { requestAnimationFrame: (fn) => frames.push(fn) } });
  frames.length = 0;
  const banner = new dh.Banner();
  let drawn = 0;
  banner.render = () => { drawn += 1; };
  banner.isConnected = true;
  for (let i = 0; i < 8; i += 1) banner._redraw();
  assert.equal(drawn, 0);
  assert.equal(frames.length, 1);
  frames.pop()();
  assert.equal(drawn, 1);
  // Later ones are drawn too, but not once the banner has left the page.
  banner._redraw();
  banner.isConnected = false;
  frames.pop()();
  assert.equal(drawn, 1);
});

test("the public of a stadium is named once and written once, whatever the clock says", () => {
  const dh = load();
  const parts = new Map();
  const part = (svg) => {
    if (!parts.has(svg)) parts.set(svg, parts.size);
    return `<g data-part="${parts.get(svg)}"></g>`;
  };
  const draw = (st) => dh.SCENES.soccer.draw(colors(false), { live: "on", part, ...st }, dh.PALETTE.light, "light");
  const first = draw({ clock: "67:12" });
  const count = parts.size;
  assert.ok(count > 0);
  const next = draw({ clock: "67:13" });
  assert.equal(parts.size, count);
  assert.equal(next, first.replace("67:12", "67:13"));
  assert.ok(first.length < dh.SCENES.soccer.draw(colors(false), { live: "on" }, dh.PALETTE.light, "light").length / 2);
});

// Every scene, given anything: a sensor can hold any text, a template can give an empty list.
test("no value breaks a scene, nor gets out of its text", async () => {
  const text = '"><img src=x onerror=alert(1)>';
  const values = [text, [text, text], [{ name: text, gap: text, color: text, state: text, picture: text, model: "toyota-gr-yaris", paint: text, home: text }], [], [[1]], {}, true, null, -1e9, "NaN", "9".repeat(200), "unknown"];
  const dh = load({
    extra: {
      setTimeout: () => 0,
      fetch: async (url) => ({ ok: true, text: async () => (/sports\/(\w+)\.svg$/.test(url) ? readFileSync(new URL(`../sports/${/(\w+)\.svg$/.exec(url)[1]}.svg`, import.meta.url), "utf8") : '<svg data-paint="a1a5ab"/>') }),
      Blob: class {},
      URL: { createObjectURL: () => "blob:x" },
    },
  });
  // The cars and the people first: their decoration is drawn only once they are there.
  for (const scene of Object.values(dh.SCENES)) scene.draw(colors(false), {}, dh.PALETTE.light, "light");
  await new Promise((resolve) => { setImmediate(resolve); });
  for (const [name, scene] of Object.entries(dh.SCENES)) {
    const kinds = name === "energie" ? ["overview", "electricity", "now", undefined] : name === "voitures" ? ["driveway", "station", undefined] : name === "motorsport" ? ["grid", "race", "pit"] : [undefined];
    for (const kind of kinds)
      for (const value of values)
        for (const key of [...scene.keys, null]) {
          const st = { units: {}, ...(key ? { [key]: value } : Object.fromEntries(scene.keys.map((k) => [k, value]))) };
          if (kind) st[name === "motorsport" ? "variant" : "layout"] = kind;
          for (const narrow of [false, true]) {
            const where = `${name}.${key ?? "*"} = ${JSON.stringify(value)}`;
            let svg = "";
            assert.doesNotThrow(() => { svg = scene.draw(colors(narrow), st, dh.PALETTE.light, "light", undefined, (v) => v, narrow); }, where);
            assert.ok(!svg.includes("<img"), where);
          }
        }
  }
});

import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { load } from "./load.mjs";

const dh = load();
const LANGS = ["en", "fr", "de", "es", "it", "nl", "pt", "pl", "sr", "sr-Latn", "ro", "da", "sv", "bg", "ru", "uk", "hu", "sk", "cs", "sl", "lv", "el"];

test("no dashboard_header block: the native header stays", () => {
  assert.equal(dh.resolveConfig({ views: [] }, {}), null);
  assert.equal(dh.resolveConfig(undefined, undefined), null);
});

test("defaults: illustrated maison scene, folding on scroll, scene icon and accent", () => {
  const c = dh.resolveConfig({ dashboard_header: {} }, {});
  assert.equal(c.scene, "maison");
  assert.equal(c.mode, "illustrated");
  assert.equal(c.collapse, true);
  assert.equal(c.icon, "mdi:home-assistant");
  assert.equal(c.accent, "blue");
  assert.equal(c.status, null);
});

test("compact mode never folds; collapse_on_scroll: false keeps the band", () => {
  assert.equal(dh.resolveConfig({ dashboard_header: { mode: "compact" } }).collapse, false);
  assert.equal(dh.resolveConfig({ dashboard_header: { collapse_on_scroll: false } }).collapse, false);
});

test("a view overlays the dashboard block, scene_state and status merged, enabled: false turns it off", () => {
  const lovelace = { dashboard_header: { scene: "maison", subtitle: "a", status: { text: "OK", color: "green" }, scene_state: { lights: "light.all" } } };
  const c = dh.resolveConfig(lovelace, { dashboard_header: { scene: "energy", status: { color: "red" }, scene_state: { tempo: "sensor.tempo" } } });
  assert.equal(c.scene, "energie");
  assert.equal(c.subtitle, "a");
  assert.deepEqual({ ...c.status }, { text: "OK", color: "red" });
  assert.deepEqual({ ...c.sceneState }, { lights: "light.all", tempo: "sensor.tempo" });
  assert.equal(dh.resolveConfig(lovelace, { dashboard_header: { enabled: false } }), null);
});

test("scene names: French, English aliases and accents; unknown falls back to maison", () => {
  for (const [given, want] of [
    ["voitures", "voitures"],
    ["cars", "voitures"],
    ["Sécurité", "securite"],
    ["system", "systeme"],
    ["outdoor", "exterieur"],
    ["devices", "equipements"],
    ["Salle de bain", "bathroom"],
    ["chambre-bébé", "nursery"],
    ["wc", "toilet"],
    ["entrance", "entrance"],
    ["foyer", "entryway"],
    ["hallway", "hallway"],
    ["garden", "garden"],
    ["Piscine", "pool"],
    ["salle de jeux", "game_room"],
    ["salon", "living_room"],
    ["Séjour", "living_dining_room"],
    ["sejour", "living_dining_room"],
    ["Living dining room", "living_dining_room"],
    ["cuisine", "kitchen"],
    ["Salle à manger", "dining_room"],
    ["cave", "cellar"],
    ["grenier", "attic"],
    ["Chambre d'amis", "guest_room"],
    ["cinéma", "home_cinema"],
    ["salle de sport", "gym"],
    ["atelier", "workshop"],
    ["Lodgia", "loggia"],
    ["balcony", "loggia"],
    ["Balcon", "loggia"],
    ["terrace", "exterieur"],
    ["Terrasse", "exterieur"],
    ["entry", "entryway"],
    ["games", "game_room"],
    ["véranda", "veranda"],
    ["chauffage", "heating"],
    ["Éclairage", "lighting"],
    ["lumières", "lighting"],
    ["Météo", "weather"],
    ["weather", "weather"],
    ["À faire", "todo"],
    ["Suivi à faire", "todo"],
    ["to-do", "todo"],
    ["Mises à jour", "updates"],
    ["updates", "updates"],
    ["Personnes", "people"],
    ["présence", "people"],
    ["nope", "maison"],
  ])
    assert.equal(dh.sceneName(given), want, given);
});

test("tabs: no subviews, no views hidden from the current user", () => {
  const views = [{ title: "A" }, { title: "B", subview: true }, { title: "C", visible: false }, { title: "D", visible: [{ user: "u1" }] }, { title: "E", visible: [{ user: "u2" }] }];
  assert.deepEqual(
    dh.visibleViews(views, { user: { id: "u1" } }).map((v) => v.view.title),
    ["A", "D"],
  );
});

test("truthy states", () => {
  for (const v of [true, 1, "on", "ON", "open", "home", "cleaning", "armed_away", "2"]) assert.equal(dh.truthy(v), true, String(v));
  for (const v of [false, 0, null, undefined, "", "off", "closed", "docked", "disarmed", "unavailable", "0"]) assert.equal(dh.truthy(v), false, String(v));
});

test("colors: palette names and aliases per theme, CSS colors as given", () => {
  assert.equal(dh.colorOf("green", "light"), dh.PALETTE.light.green);
  assert.equal(dh.colorOf("purple", "dark"), dh.PALETTE.dark.violet);
  assert.equal(dh.colorOf("#123456", "light"), "#123456");
  assert.equal(dh.colorOf("", "light", "x"), "x");
});

test("Tempo and bin colors understand French and English", () => {
  const sky = { white: "#eee" };
  assert.equal(dh.tempoColor("Bleu", "light", sky), dh.PALETTE.light.blue);
  assert.equal(dh.tempoColor("WHITE", "light", sky), "#eee");
  assert.equal(dh.tempoColor("rouge", "dark", sky), dh.PALETTE.dark.red);
  assert.equal(dh.binColor("jaune"), dh.binColor("yellow"));
  assert.equal(dh.binColor("off"), null);
  assert.equal(dh.binColor(""), null);
  assert.equal(dh.binColor("#abcdef"), "#abcdef");
});

test("cars scene: picture entities, URLs and objects, or a number of plain cars (three at most)", () => {
  const hass = { states: { "image.suv": { attributes: { entity_picture: "/api/image_proxy/image.suv?token=x" } }, "image.none": { attributes: {} } } };
  assert.deepEqual(
    dh.vehicleList(["image.suv", "/local/car.png", { picture: "image.suv" }, "image.x"], hass).map((v) => v.img),
    ["/api/image_proxy/image.suv?token=x", "/local/car.png", "/api/image_proxy/image.suv?token=x"],
  );
  assert.deepEqual(dh.vehicleList(["image.none", "not a url"], hass).map((v) => v.img), [null, null]);
  assert.equal(dh.vehicleList(undefined).length, 2);
  assert.equal(dh.vehicleList(1).length, 1);
  assert.equal(dh.vehicleList("9").length, 3);
  const svg = dh.SCENES.voitures.draw(sky("light"), { vehicles: ["image.suv", "x"] }, dh.PALETTE.light, "light", hass);
  assert.match(svg, /<image href="\/api\/image_proxy\/image\.suv\?token=x"/);
  assert.equal((svg.match(/<image /g) || []).length, 1);
});

test("a car of the catalogue in the cars scene and in the garage, the drawn car without one or without internet access", async () => {
  const later = [];
  const asked = [];
  let online = false;
  const cat = load({
    extra: {
      setTimeout: (fn, ms) => later.push({ fn, ms }),
      fetch: async (url) => {
        asked.push(url);
        if (!online) throw new Error("offline");
        return { ok: true, text: async () => '<svg data-paint="a1a5ab"/>' };
      },
      Blob: class {},
    },
  });
  later.length = 0;
  let redrawn = 0;
  const redraw = () => { redrawn += 1; };
  const settle = () => new Promise((resolve) => { setImmediate(resolve); });
  const garage = (st) => cat.SCENES.garage.draw(sky("light"), { door: "open", redraw, ...st }, cat.PALETTE.light, "light");
  const drawn = garage({});
  assert.doesNotMatch(drawn, /<image /);
  assert.equal(garage({ model: "../evil" }), drawn, "only a plain id");
  assert.match(garage({ model: "renault-espace" }), /<image href="https:\/\/cdn\.jsdelivr\.net\/gh\/juju35\/vehicle-images@1\/cars\/renault-espace\.svg"/);
  assert.doesNotMatch(garage({ model: "renault-espace", car: "off" }), /<image /, "away: its empty spot");
  // `car`: the name of `model` in 2.6.0.
  const road = cat.SCENES.voitures.draw(sky("light"), { redraw, vehicles: [{ model: "renault-espace" }, { car: "tesla-model-3", home: "home" }] }, cat.PALETTE.light, "light");
  assert.equal((road.match(/<image /g) || []).length, 2);
  assert.deepEqual(asked, [], "in their own paint, the browser loads them");
  const painted = { model: "renault-espace", paint: "#1e3f6d" };
  assert.notEqual(garage(painted), drawn, "its place is empty while it loads");
  garage(painted);
  await settle();
  assert.equal(redrawn, 1);
  assert.equal(garage(painted), drawn, "unreachable: the drawn car");
  assert.equal(later.at(-1).ms, 2000);
  online = true;
  later.pop().fn();
  assert.equal(garage(painted), drawn, "it stays while the drawing is asked again");
  await settle();
  assert.equal(redrawn, 2);
  assert.match(garage(painted), /<image href="data:image\/svg\+xml,%3Csvg[^"<> ]*/);
});

test("cars scene layouts: driveway leaves an away car's spot empty, station puts the low car at the pump", () => {
  const hass = { states: { "device_tracker.b": { state: "not_home" } }, locale: { language: "en" } };
  const vehicles = [{ picture: "/a.png", home: "home" }, { picture: "/b.png", home: "device_tracker.b", low: true }];
  assert.deepEqual(dh.vehicleList(vehicles, hass).map((v) => [v.away, v.low]), [[false, false], [true, true]]);
  // home and low can be templates, rendered by Home Assistant
  const tpl = [{ picture: "/a.png", home: "{{ is_state('x', 'home') }}", low: "{{ 1 < 2 }}" }];
  assert.deepEqual(dh.vehicleList(tpl, hass, () => "True").map((v) => [v.away, v.low]), [[false, true]]);
  const drive = dh.SCENES.voitures.draw(sky("light"), { vehicles, layout: "driveway" }, dh.PALETTE.light, "light", hass);
  assert.equal((drive.match(/<image /g) || []).length, 1);
  assert.match(drive, /stroke-dasharray="5 4"/);
  const station = dh.SCENES.voitures.draw(sky("light"), { vehicles, layout: "station", prices: { Diesel: "1.629" } }, dh.PALETTE.light, "light", hass, (x) => x);
  assert.match(station, />Diesel</);
  assert.match(station, />1\.629</);
  assert.ok(station.indexOf("/b.png") < station.indexOf("/a.png"), "the low car comes first, at the pump");
});

test("a scene key given a list follows the first one active (#43): two robots, counts added up", () => {
  assert.equal(dh.combine("vacuum", ["docked", "cleaning"]), "cleaning");
  assert.equal(dh.combine("vacuum", ["returning", "docked"]), "returning");
  assert.equal(dh.combine("vacuum", ["docked", "docked"]), "docked");
  assert.equal(dh.combine("vacuum", ["unavailable", "docked"]), "docked");
  assert.equal(dh.combine("lights", ["off", "on", "off"]), "on");
  assert.equal(dh.combine("updates", ["2", 3, "unknown"]), 5);
  assert.equal(dh.combine("vacuum", ["unavailable"]), "unavailable");
  // The equipment scene's robot leaves its dock when one of the two cleans.
  const draw = (vacuum) => dh.SCENES.equipements.draw(sky("light"), { vacuum }, dh.PALETTE.light, "light");
  assert.match(draw(dh.combine("vacuum", ["docked", "cleaning"])), /robot-away/);
  assert.doesNotMatch(draw(dh.combine("vacuum", ["docked", "docked"])), /robot-away/);
});

test("templates are recognised", () => {
  assert.equal(dh.isTemplate("{{ states('sensor.x') }}"), true);
  assert.equal(dh.isTemplate("{% if x %}a{% endif %}"), true);
  assert.equal(dh.isTemplate("sensor.x"), false);
});

const SPORTS = new Set(["sports", ...readdirSync(new URL("../sports/", import.meta.url)).map((f) => f.replace(".svg", ""))]);

test("every scene draws a complete SVG in both themes, whatever its state", () => {
  const states = [{}, { lights: "on", vacuum: "cleaning", appliance: "on", printer: "on", vehicles: 1, tempo: "rouge", power: "on", alert: "error", alarm: "triggered", lock: "open", camera_privacy: "on", school: "off", bin: "vert", rain: "on", lamp: "on", light: "on", humidity: "85", fan: "on", occupied: "on", shutter: "40", sleep: "on", night_light: "on", music: "on", pc: "on", led: "cyan", door: "opening", car: "off", motion: "on", busy: "on", washer: "on", dryer: "on", doorbell: "on", mailbox: "on", parcel: "on", watering: "on", mower: "mowing", pump: "on", heater: "on", cleaner: "on", cover: "50", tv: "on", arcade: "on", neon: "cyan", cooking: "on", oven: "on", hood: "on", dishwasher: "on", water_heater: "on", leak: "on", skylight: "closed", projector: "on", sound: "on", treadmill: "on", saw: "on", blinds: "50", heating: "heating", temperature: "19.5", mode: "eco", boiler: "on", plugs: "2", condition: "lightning-rainy", wind: "40", tasks: "4", overdue: "on", updates: "150", installing: "on", people: [{ name: "Ana", state: "home" }, { name: "Bo", state: "Work" }, { name: "Cy", state: "School" }, { name: "Di", state: "Gym" }, { name: "Ed", state: "not_home" }, "person.missing"] }];
  for (const [name, scene] of Object.entries(dh.SCENES)) {
    assert.match(scene.icon, /^mdi:/);
    for (const mode of ["light", "dark"]) {
      for (const st of states) {
        const svg = scene.draw(sky(mode), st, dh.PALETTE[mode], mode);
        assert.doesNotMatch(svg, /undefined|NaN|null/, `${name} ${mode}`);
        // (the sports are played on their own ground: turf, ice, water, tatami…)
        assert.ok(SPORTS.has(name) || (svg.includes('y="86"') && svg.includes('height="4"')) || (svg.includes('y="80"') && svg.includes('height="10"')), `${name}: ground bar or road`);
        const paints = Array.from(svg.matchAll(/Gradient id="(dh-[a-zA-Z0-9]+)"/g), (match) => match[1]);
        assert.equal(new Set(paints).size, paints.length, `${name} duplicate gradients`);
        for (const [, id] of svg.matchAll(/url\(#(dh-[a-zA-Z0-9]+)\)/g)) assert.ok(paints.includes(id), `${name} missing ${id}`);
        const open = (svg.match(/<g[ >]/g) || []).length;
        assert.equal(open, (svg.match(/<\/g>/g) || []).length, `${name}: balanced groups`);
      }
    }
  }
});

test("updates: a row per update (three at most), a badge with the count, a tick when none is left", () => {
  const p = dh.PALETTE.light;
  const draw = (st, narrow) => dh.SCENES.updates.draw(sky("light"), st, p, "light", undefined, undefined, narrow);
  const pills = (svg) => (svg.match(/width="22" height="8" rx="4"/g) || []).length;
  const tick = (svg) => svg.includes("M1123 40 l7 7");
  assert.equal(pills(draw({ updates: "2" })), 2);
  assert.equal(pills(draw({ updates: "12" })), 3);
  assert.match(draw({ updates: "12" }), />12</);
  assert.match(draw({ updates: "250" }), />99\+</);
  assert.equal(pills(draw({ updates: "on" })), 1);
  assert.ok(tick(draw({ updates: "0" })));
  for (const v of [undefined, "", "unknown", "unavailable", "sensor.missing_updates"]) {
    const svg = draw({ updates: v });
    assert.ok(tick(svg) && pills(svg) === 0, `updates ${v}`);
  }
  // Installing: the refresh arrow turns and a progress bar runs, only while updates wait.
  assert.match(draw({ updates: "3", installing: "on" }), /class="spin"/);
  assert.match(draw({ updates: "3", installing: "on" }), /class="progress"/);
  assert.doesNotMatch(draw({ updates: "0", installing: "on" }), /class="(spin|progress)"/);
  // On phones the desk moves left, clear of the band's right edge (1250).
  assert.match(draw({ updates: "3" }, true), /translate\(-40 0\)/);
});

test("people: home, zones and away from person states, entities or templates; pictures and overflow", () => {
  const p = dh.PALETTE.light;
  const hass = {
    states: {
      "person.ana": { state: "home", attributes: { friendly_name: "Ana", entity_picture: "/api/image/serve/ana/512x512" } },
      "person.bo": { state: "Work", attributes: { friendly_name: "Bo" } },
      "device_tracker.cy_phone": { state: "home", attributes: {} },
    },
  };
  const list = dh.peopleList(["person.ana", "person.bo", { name: "Cy", state: "device_tracker.cy_phone" }, { name: "Di", state: "{{ x }}" }, "person.missing"], hass, () => "School");
  assert.deepEqual(
    list.map((w) => [w.name, w.where, w.zone]),
    [
      ["Ana", "home", ""],
      ["Bo", "zone", "Work"],
      ["Cy", "home", ""],
      ["Di", "zone", "School"],
      ["person.missing", "away", ""],
    ],
  );
  assert.equal(list[0].picture, "/api/image/serve/ana/512x512");
  // Only http(s) or site-relative pictures; the initial keeps an emoji whole.
  assert.equal(dh.peopleList([{ name: "X", picture: "javascript:alert(1)" }])[0].picture, null);
  assert.equal(dh.peopleList([{ name: "😀 Joy" }])[0].initial, "😀");
  assert.equal(dh.peopleList(Array.from({ length: 9 }, (_, i) => ({ name: `P${i}` }))).length, 6);
  const draw = (people, narrow) => dh.SCENES.people.draw(sky("light"), { people }, p, "light", hass, () => "School", narrow);
  // The house lit and the count beside it when someone is home.
  const svg = draw(["person.ana", "person.bo"]);
  assert.match(svg, /<image href="\/api\/image\/serve\/ana\/512x512"/);
  assert.match(svg, />Work</);
  assert.match(svg, /fill="light-winOn"/);
  assert.doesNotMatch(draw([{ name: "Bo", state: "not_home" }]), /fill="light-winOn"/);
  // Two pins at most: a third zone joins the second one's label; four at home show two avatars and "+2".
  const zones = draw([{ name: "A", state: "Work" }, { name: "B", state: "School" }, { name: "C", state: "Gym" }]);
  assert.match(zones, />Work</);
  assert.match(zones, />School \+1</);
  const crowd = draw(["home", "home", "home", "home"].map((state, i) => ({ name: `H${i}`, state })));
  assert.match(crowd, />\+2</);
  assert.equal((crowd.match(/class="drift"/g) || []).length, 2);
  // A long zone name is cut.
  assert.match(draw([{ name: "A", state: "Lycée Chateaubriand" }]), />Lycée Chate…</);
  // Clip ids are unique within one drawing.
  const ids = (draw(["person.ana", { name: "Z", state: "home", picture: "/a.png" }]).match(/clipPath id="([^"]+)"/g) || []);
  assert.equal(new Set(ids).size, ids.length);
  assert.match(draw(["person.ana"], true), /translate\(-50 0\)/);
});

test("pages by kind: heating, lighting, weather and to-do follow their state", () => {
  const p = dh.PALETTE.light;
  const draw = (name, st) => dh.SCENES[name].draw(sky("light"), st, p, "light");
  // Heating: heat waves and the thermostat's temperature only when given.
  assert.match(draw("heating", { heating: "heating", temperature: "19.5" }), /class="steam"[\s\S]*>19\.5°</);
  assert.doesNotMatch(draw("heating", { heating: "idle" }), /class="steam"|°</);
  assert.match(draw("heating", { mode: "eco" }), new RegExp(`stroke="${p.blue}" stroke-width="2.4"`));
  assert.match(draw("heating", { mode: "sleep" }), new RegExp(`stroke="${p.blue}" stroke-width="2.4"`));
  assert.match(draw("heating", { mode: "comfort" }), new RegExp(`stroke="${p.red}" stroke-width="2.4"`));
  // Heating: unknown, unavailable, none or a missing entity (its id given back) neither heats nor colors the ring.
  const ring = (svg) => svg.match(/r="11" fill="none" stroke="([^"]+)"/)[1];
  for (const v of ["", "unknown", "unavailable", "none", "select.radiators_preset"]) assert.equal(ring(draw("heating", { mode: v })), "light-line", `mode ${v}`);
  for (const v of ["unknown", "unavailable", "binary_sensor.heating_active"]) assert.doesNotMatch(draw("heating", { heating: v }), /class="steam"/, `heating ${v}`);
  // Lighting: a count lights that many lamps, an on state all four; one plug per count.
  const lit = (svg) => (svg.match(/fill="light-lampOn"\/>/g) || []).length;
  assert.equal(lit(draw("lighting", { lights: "0" })), 0);
  assert.equal(lit(draw("lighting", { lights: "2" })), 2);
  assert.equal(lit(draw("lighting", { lights: "on" })), 4);
  for (const v of ["unknown", "unavailable", "light.missing_group"]) assert.equal(lit(draw("lighting", { lights: v })), 0, `lights ${v}`);
  // A missing LED strip entity draws no strip (not a black one).
  assert.doesNotMatch(draw("lighting", { led: "light.missing_strip" }), /light\.missing_strip|shelf-wash/);
  assert.equal((draw("lighting", { plugs: "2" }).match(new RegExp(`fill="${p.green}"`, "g")) || []).length, 2);
  // Weather: rain, snow, a flash, wind.
  assert.match(draw("weather", { condition: "rainy" }), /class="rain" stroke="#/);
  assert.match(draw("weather", { condition: "snowy" }), /h0\.01/);
  assert.match(draw("weather", { condition: "lightning" }), /class="blink"/);
  assert.match(draw("weather", { wind: "45" }), /class="spin"/);
  assert.doesNotMatch(draw("weather", { condition: "sunny", wind: "5" }), /class="(rain|blink|spin)"/);
  // Weather: unknown, unavailable or a missing entity is a plain sky (no sun, no weather), not the default sun and cloud.
  const sunny = draw("weather", {});
  for (const v of ["unknown", "unavailable", "weather.missing_home"]) {
    const svg = draw("weather", { condition: v, wind: "sensor.missing_wind" });
    assert.ok(svg.length < sunny.length, `condition ${v}`);
    assert.doesNotMatch(svg, /class="(rain|blink|spin|flap)"/, `condition ${v}`);
  }
  // Wind and temperature in the entity's own unit: 10 m/s is 36 km/h and 25 mph 40 km/h (windy), 30 °F is below zero (blue).
  assert.match(draw("weather", { wind: "10", units: { wind: "m/s" } }), /class="spin"/);
  assert.match(draw("weather", { wind: "25", units: { wind: "mph" } }), /class="spin"/);
  assert.doesNotMatch(draw("weather", { wind: "25", units: { wind: "km/h" } }), /class="spin"/);
  // Configurable wind_threshold (default 30 km/h; accepts numbers, entities with units, 0, and falls back to 30 when invalid).
  assert.match(draw("weather", { wind: "10", wind_threshold: 10 }), /class="spin"/);
  assert.match(draw("weather", { wind: "10", wind_threshold: 10 }), /class="flap"/);
  assert.doesNotMatch(draw("weather", { wind: "9", wind_threshold: 10 }), /class="(spin|flap)"/);
  assert.match(draw("weather", { wind: "3", units: { wind: "m/s" }, wind_threshold: 10 }), /class="spin"/);
  assert.match(draw("weather", { wind: "12", wind_threshold: "3", units: { wind: "km/h", wind_threshold: "m/s" } }), /class="spin"/);
  assert.doesNotMatch(draw("weather", { wind: "10", wind_threshold: "3", units: { wind: "km/h", wind_threshold: "m/s" } }), /class="spin"/);
  assert.match(draw("weather", { wind: "0", wind_threshold: 0 }), /class="spin"/);
  for (const bad of ["", "unknown", "unavailable", -5, "input_number.missing_threshold"]) {
    assert.doesNotMatch(draw("weather", { wind: "25", wind_threshold: bad }), /class="spin"/, `wind_threshold ${bad}`);
    assert.match(draw("weather", { wind: "30", wind_threshold: bad }), /class="spin"/, `wind_threshold ${bad}`);
  }
  assert.match(draw("weather", { temperature: "30", units: { temperature: "°F" } }), new RegExp(`r="6" fill="${p.blue}"`));
  assert.match(draw("weather", { temperature: "40", units: { temperature: "°F" } }), new RegExp(`r="6" fill="${p.red}"`));
  // To do: a note per task (six at most), a tick when none is left, the first note red when overdue.
  const notes = (svg) => (svg.match(/<g class="[a-z]*" transform="rotate\(/g) || []).length;
  assert.equal(notes(draw("todo", { tasks: "3" })), 3);
  assert.equal(notes(draw("todo", { tasks: "12" })), 6);
  assert.equal(notes(draw("todo", { tasks: "0" })), 0);
  // The tick only for a real 0 (or off); unknown, unavailable or a missing list leaves the board empty.
  const tick = (svg) => svg.includes("M1022 38 l12 12 l24 -26");
  assert.ok(tick(draw("todo", { tasks: "0" })));
  assert.ok(tick(draw("todo", { tasks: 0 })));
  assert.ok(tick(draw("todo", { tasks: "off" })));
  for (const v of [undefined, "", "unknown", "unavailable", "todo.missing_list"]) {
    const svg = draw("todo", { tasks: v });
    assert.ok(!tick(svg), `tasks ${v}`);
    assert.equal(notes(svg), 0, `tasks ${v}`);
  }
  assert.match(draw("todo", { tasks: "2", overdue: "on" }), /class="pulse"/);
});

test("every language has every string", () => {
  assert.deepEqual(Object.keys(dh.STRINGS).sort(), [...LANGS].sort());
  for (const l of LANGS) assert.deepEqual(Object.keys(dh.STRINGS[l]), Object.keys(dh.STRINGS.en), l);
});

// The scene colors, read back from the source (they are not exported on purpose: one palette per theme).
function sky(mode) {
  const c = {};
  for (const k of ["sky", "text", "sub", "glass", "stars", "sun", "cloud", "hill", "tree", "house", "roof", "winOn", "winOff", "door", "grass", "wall", "wall2", "floor", "floor2", "floorBar", "wood", "deck", "appl", "line", "paper", "asphalt", "road", "glassWin", "tyre", "rack", "unit", "lamp", "lampOn", "clay", "white"])
    c[k] = `${mode}-${k}`;
  c.stars = mode === "dark" ? 1 : 0;
  return c;
}

test("a CSS color stays one value: no other declaration can ride along", () => {
  assert.equal(dh.colorOf("rgb(10, 20, 30)", "light", "x"), "rgb(10, 20, 30)");
  assert.equal(dh.colorOf("var(--state-icon-color)", "light", "x"), "var(--state-icon-color)");
  assert.equal(dh.colorOf("color-mix(in srgb, red 40%, blue)", "light", "x"), "color-mix(in srgb, red 40%, blue)");
  assert.equal(dh.colorOf("red;background:url(//example.com/x.png)", "light", "x"), "x");
  assert.equal(dh.colorOf("url(//example.com/x.png)", "light", "x"), "x");
  assert.equal(dh.binColor('red" onload="x'), dh.binColor("gris"));
});

test("states: only the entities the banner reads are subscribed, again when they change, none without any", () => {
  const sent = [];
  const conn = { subscribeMessage: (cb, msg) => (sent.push(msg), Promise.resolve(() => sent.push("unsub"))) };
  let ids = ["sensor.b", "sensor.a", "sensor.a"];
  const banner = { hass: { connection: conn }, entities: () => ids, isConnected: true };
  dh.watchStates(banner);
  dh.watchStates(banner);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].type, "subscribe_entities");
  assert.deepEqual([...sent[0].entity_ids], ["sensor.a", "sensor.b"]);
  ids = [];
  dh.watchStates(banner);
  assert.equal(sent.length, 1);
});

test("states: the first message (the current states) does not redraw the banner, the next ones do", () => {
  let cb;
  const conn = { subscribeMessage: (f) => ((cb = f), Promise.resolve(() => {})) };
  let renders = 0;
  const banner = { hass: { connection: conn }, entities: () => ["sensor.first_message"], isConnected: true, _redraw: () => renders++ };
  dh.state.banner = banner;
  dh.watchStates(banner);
  cb({ a: {} });
  assert.equal(renders, 0);
  cb({ c: {} });
  assert.equal(renders, 1);
});

test("relayout: the root's style sheet put back and a resize sent, only for the current root", () => {
  const appended = [];
  const style = { id: "x" };
  const root = { isConnected: true, offsetWidth: 0, shadowRoot: { getElementById: () => style, appendChild: (e) => appended.push(e) } };
  const prev = dh.state.root;
  dh.state.root = root;
  dh.relayout(root);
  dh.relayout({ ...root });
  dh.state.root = prev;
  assert.deepEqual(appended, [style]);
  assert.deepEqual([...dh.dispatched], ["resize"]);
});

test("app panels: blocks listed under dashboard_header.panels, the first dashboard listing a panel wins", () => {
  const map = dh.collectPanels([
    null,
    { views: [] },
    { dashboard_header: { scene: "maison", panels: { core_ssh: { scene: "system", mode: "compact" }, bad: "x" } } },
    { dashboard_header: { enabled: false, panels: { core_ssh: { scene: "home" }, a0d7b954_vscode: { scene: "devices" } } } },
  ]);
  assert.deepEqual(Object.keys(map).sort(), ["a0d7b954_vscode", "core_ssh"]);
  assert.equal(map.core_ssh.scene, "system");
});

test("app panels: read like a dashboard block, never folding; unlisted or disabled panels keep the native page", () => {
  const panels = { core_ssh: { scene: "system", mode: "compact", title: "Terminal" }, off: { enabled: false } };
  const c = dh.resolvePanelConfig(panels, "core_ssh");
  assert.equal(c.scene, "systeme");
  assert.equal(c.mode, "compact");
  assert.equal(c.title, "Terminal");
  assert.equal(c.collapse, false);
  assert.equal(dh.resolvePanelConfig({ core_ssh: { scene: "system" } }, "core_ssh").collapse, false);
  assert.equal(dh.resolvePanelConfig(panels, "off"), null);
  assert.equal(dh.resolvePanelConfig(panels, "other"), null);
  assert.equal(dh.resolvePanelConfig(null, "core_ssh"), null);
  assert.equal(dh.resolvePanelConfig(panels, ""), null);
});

test("a page built after the module has run is looked for until it is complete", () => {
  const timers = [];
  const frames = [];
  const observed = [];
  let host = null;
  const late = load({
    extra: {
      setTimeout: (fn, ms) => timers.push({ fn, ms }),
      requestAnimationFrame: (fn) => frames.push(fn),
      MutationObserver: class {
        observe(target) {
          observed.push(target);
        }
        disconnect() {}
      },
      document: { querySelector: (q) => (q === "home-assistant" ? host : null), visibilityState: "visible" },
    },
  });
  const frame = () => {
    for (const fn of frames.splice(0)) fn();
  };
  frame();
  assert.equal(timers.length, 1);
  assert.equal(timers[0].ms, 100);
  late.sync();
  assert.equal(timers.length, 1, "one timer at a time");
  // The page arrives, on a panel that is no dashboard: watched, and nothing runs any more.
  const main = { shadowRoot: { querySelector: () => null, querySelectorAll: () => [] } };
  host = { shadowRoot: { querySelector: () => main } };
  timers.shift().fn();
  frame();
  assert.deepEqual(observed, [host.shadowRoot, main.shadowRoot]);
  assert.equal(timers.length, 0);
  // A dashboard's panel comes in, its content still to be made.
  main.shadowRoot.querySelector = (q) => (q.includes("ha-panel-lovelace") ? {} : null);
  late.sync();
  assert.equal(timers.length, 1);
});

test("app panels: every dashboard of the sidebar is read once per connection, the default one as url_path null", async () => {
  const sent = [];
  const conn = {
    sendMessagePromise: async (msg) => {
      sent.push(msg.url_path);
      return msg.url_path === "dashboard-system" ? { dashboard_header: { panels: { core_ssh: { scene: "system" } } } } : {};
    },
  };
  const hass = {
    connection: conn,
    panels: { lovelace: { component_name: "lovelace", url_path: "lovelace" }, "dashboard-system": { component_name: "lovelace", url_path: "dashboard-system" }, core_ssh: { component_name: "app", url_path: "core_ssh" } },
  };
  assert.equal(dh.panelConfigs(hass), null);
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(sent, [null, "dashboard-system"]);
  assert.equal(dh.panelConfigs(hass).core_ssh.scene, "system");
  assert.equal(sent.length, 2);
});

test("energy panel: a block per view path laid over the panel's block, folding kept", () => {
  const panels = { energy: { scene: "energie", title: "Energy", views: { now: { subtitle: "Live", scene_state: { layout: "now" } }, gas: { enabled: false } } } };
  const now = dh.resolvePanelConfig(panels, "energy", "now", true);
  assert.equal(now.title, "Energy");
  assert.equal(now.subtitle, "Live");
  assert.equal(now.sceneState.layout, "now");
  assert.equal(now.collapse, true);
  assert.equal(dh.resolvePanelConfig(panels, "energy", "overview", true).subtitle, undefined);
  assert.equal(dh.resolvePanelConfig(panels, "energy", "gas", true), null);
});

test("energy layouts: names in English and French; values with their unit, text as is", () => {
  for (const [given, want] of [
    ["overview", "overview"],
    ["Vue d'ensemble", "overview"],
    ["electricity", "electricity"],
    ["électricité", "electricity"],
    ["now", "now"],
    ["maintenant", "now"],
    ["", null],
    [undefined, null],
  ])
    assert.equal(dh.energyLayout(given), want, String(given));
  const hass = { locale: { language: "en" } };
  assert.equal(dh.amount("8.4321", "kWh", hass), "8.43 kWh");
  assert.equal(dh.amount("12.345", "L", hass), "12.3 L");
  assert.equal(dh.amount("214.6", "L", hass), "215 L");
  assert.equal(dh.amount("1,5", "kW", { locale: { language: "fr" } }), "1,5 kW");
  assert.equal(dh.amount("Blue day", "kW", hass), "Blue day");
  assert.equal(dh.amount("", "kW", hass), "");
});

test("mode auto: compact on a phone layout or under compact_below, illustrated otherwise; it folds", () => {
  const c = dh.resolveConfig({ dashboard_header: { mode: "auto" } });
  assert.equal(c.mode, "auto");
  assert.equal(c.collapse, true);
  assert.equal(dh.effectiveMode(c, 1280, false), "illustrated");
  assert.equal(dh.effectiveMode(c, 390, true), "compact");
  const t = dh.resolveConfig({ dashboard_header: { mode: "auto", compact_below: 600 } });
  assert.equal(dh.effectiveMode(t, 768, true), "illustrated");
  assert.equal(dh.effectiveMode(t, 390, true), "compact");
  assert.equal(dh.effectiveMode(dh.resolveConfig({ dashboard_header: { mode: "compact" } }), 1280, false), "compact");
});

test("subviews: the dashboard block with the subview's title and icon, the dashboard title as subtitle", () => {
  const lovelace = { title: "Home", dashboard_header: { scene: "maison", subtitle: "8 °C" } };
  const c = dh.resolveSubviewConfig(lovelace, { title: "Lights", icon: "mdi:sofa", subview: true });
  assert.equal(c.subview, true);
  assert.equal(c.title, "Lights");
  assert.equal(c.subtitle, "Home");
  assert.equal(c.icon, "mdi:sofa");
  assert.equal(dh.resolveSubviewConfig(lovelace, { subview: true, dashboard_header: { subtitle: "3 on" } }).subtitle, "3 on");
  assert.equal(dh.resolveSubviewConfig(lovelace, { subview: true, dashboard_header: { enabled: false } }), null);
});

test("subviews: the back button calls Home Assistant's own back, else the link inside the native arrow", () => {
  const b = new dh.Banner();
  let calls = 0;
  b._root = { _goBack: () => calls++ };
  b._goBack();
  assert.equal(calls, 1);
  // No root back: the link in the arrow is clicked (a click sent to the arrow itself is let through by Home Assistant).
  let link = 0;
  let host = 0;
  const anchor = { click: () => link++ };
  const iconButton = { shadowRoot: { querySelector: (s) => (s === "a[href]" ? anchor : null) } };
  const arrow = { href: "/lovelace/kitchen", click: () => host++, shadowRoot: { querySelector: () => iconButton } };
  b._root = { shadowRoot: { querySelector: () => arrow } };
  b._goBack();
  assert.deepEqual([link, host], [1, 0]);
  // Embedded roots keep the arrow's own way.
  b._root = { embedded: true, _goBack: () => calls++, shadowRoot: { querySelector: () => arrow } };
  b._goBack();
  assert.deepEqual([calls, link], [1, 2]);
});

test("subviews: false keeps the native header, unless the subview has its own block", () => {
  const lovelace = { dashboard_header: { subviews: false } };
  assert.equal(dh.resolveSubviewConfig(lovelace, { subview: true }), null);
  assert.equal(dh.resolveSubviewConfig(lovelace, { subview: true, dashboard_header: { mode: "compact" } }).mode, "compact");
});

test("no polling: dashboard, panel and theme changes come from the bus, subscribed once per connection", () => {
  const d = load();
  const types = [];
  const conn = { subscribeEvents: (_cb, type) => (types.push(type), Promise.resolve(() => {})) };
  d.watchBus({ connection: conn });
  d.watchBus({ connection: conn });
  assert.deepEqual(types, ["lovelace_updated", "panels_updated", "themes_updated"]);
  d.watchBus({ connection: { ...conn } });
  assert.equal(types.length, 6);
  d.watchBus(undefined);
  assert.equal(types.length, 6);
});

test("the current view follows the address, even when Home Assistant's _curView is behind", () => {
  const d = load();
  const views = [{ path: "home" }, { path: "lights" }, {}, { path: "garden" }];
  d.sandbox.location.pathname = "/dashboard-home/garden";
  assert.equal(d.currentViewIndex({ _curView: 1 }, views), 3);
  d.sandbox.location.pathname = "/dashboard-home/2";
  assert.equal(d.currentViewIndex({ _curView: 0 }, views), 2);
  // No view in the address (the dashboard's first view) or an unknown one: Home Assistant's own index.
  d.sandbox.location.pathname = "/dashboard-home";
  assert.equal(d.currentViewIndex({ _curView: 1 }, views), 1);
  assert.equal(d.currentViewIndex({}, views), 0);
});

test("a copy from a bare URL runs at once and revalidates the file in the background; a keyed copy does not fetch", async () => {
  const url = "https://ha.example/local/community/ha-dashboard-header/dashboard-header.js";
  const calls = [];
  const fetch = (href, opts) => {
    calls.push([href, opts.cache]);
    return Promise.resolve({ ok: true, text: () => Promise.resolve('const VERSION = "9.9.9";') });
  };
  const bare = load({ filename: url, extra: { fetch } });
  assert.equal(typeof bare.VERSION, "string");
  assert.deepEqual(calls, [[url, "no-cache"]]);
  const keyed = load({ filename: `${url}?hacstag=123`, extra: { fetch } });
  assert.equal(typeof keyed.VERSION, "string");
  assert.equal(calls.length, 1);
});

test("the sidebar button follows the dashboard setting and per-view overrides", () => {
  const hidden = { dashboard_header: { menu_button: false } };
  assert.equal(dh.resolveConfig({ dashboard_header: {} }).menuButton, true);
  assert.equal(dh.resolveConfig(hidden).menuButton, false);
  assert.equal(dh.resolveConfig(hidden, { dashboard_header: { menu_button: true } }).menuButton, true);
  assert.equal(dh.resolveSubviewConfig(hidden, { subview: true }).subview, true);
});

test("status tap_action: navigate, url, more-info, toggle, perform-action and none", () => {
  const pushed = [];
  const opened = [];
  const calls = [];
  const events = [];
  const d = load({
    extra: {
      history: { pushState: (_s, _t, u) => pushed.push(["push", u]), replaceState: (_s, _t, u) => pushed.push(["replace", u]) },
      open: (u, target) => opened.push([u, target]),
      CustomEvent: class {
        constructor(type, init) {
          this.type = type;
          this.detail = init?.detail;
        }
      },
    },
  });
  const el = { dispatchEvent: (ev) => events.push(ev) };
  const hass = { callService: (...a) => calls.push(a) };
  assert.equal(d.runAction(el, hass, { action: "navigate", navigation_path: "/dashboard-home/7" }), true);
  assert.deepEqual(pushed, [["push", "/dashboard-home/7"]]);
  assert.ok(d.dispatched.includes("location-changed"));
  d.runAction(el, hass, { action: "navigate", navigation_path: "/x", navigation_replace: true });
  assert.deepEqual(pushed.at(-1), ["replace", "/x"]);
  assert.equal(d.runAction(el, hass, { action: "url", url_path: "https://example.org" }), true);
  assert.deepEqual(opened, [["https://example.org", "_blank"]]);
  assert.equal(d.runAction(el, hass, { action: "more-info" }, "sensor.alerts"), true);
  assert.equal(events[0].type, "hass-more-info");
  assert.equal(events[0].detail.entityId, "sensor.alerts");
  assert.equal(d.runAction(el, hass, { action: "toggle", entity: "switch.pump" }), true);
  assert.equal(d.runAction(el, hass, { action: "perform-action", perform_action: "script.turn_on", target: { entity_id: "script.x" } }), true);
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ["homeassistant", "toggle", { entity_id: "switch.pump" }],
    ["script", "turn_on", {}, { entity_id: "script.x" }],
  ]);
  assert.equal(d.runAction(el, hass, { action: "none" }), false);
  assert.equal(d.runAction(el, hass, { action: "navigate" }), false);
  assert.equal(d.runAction(el, hass, undefined), false);
});

test("status tap_action: the pill becomes a button (once per key press), else stays a status", () => {
  const pushed = [];
  const d = load({ extra: { history: { pushState: (_s, _t, u) => pushed.push(u) } } });
  const draw = (status) => {
    const b = new d.Banner();
    const handlers = {};
    const pill = { addEventListener: (type, fn) => (handlers[type] = fn) };
    b.shadowRoot = { innerHTML: "", querySelector: (s) => (s === ".pill.action" ? pill : null), querySelectorAll: () => [] };
    b._root = { hass: { states: {} }, lovelace: { config: { views: [] } }, style: { setProperty() {} }, shadowRoot: { querySelector: () => null } };
    b._cfg = d.resolveConfig({ dashboard_header: { status } }, {});
    b.render();
    return { html: b.shadowRoot.innerHTML, handlers };
  };
  const plain = draw({ text: "OK" });
  assert.match(plain.html, /class="pill" role="status"/);
  assert.doesNotMatch(plain.html, /tabindex|aria-live/);
  const { html, handlers } = draw({ text: "3", tap_action: { action: "navigate", navigation_path: "/dashboard-home/7" } });
  assert.match(html, /class="pill action" role="button" tabindex="0"/);
  assert.match(html, /<span class="label" aria-live="polite">3<\/span>/);
  const key = (key, repeat = false) => ({ key, repeat, preventDefault() {} });
  handlers.click();
  handlers.keydown(key("Enter"));
  handlers.keydown(key("Enter", true));
  handlers.keydown(key(" "));
  handlers.keyup(key(" "));
  assert.equal(pushed.length, 3);
  assert.equal(draw({ text: "3", tap_action: { action: "none" } }).html.includes('role="status"'), true);
});

test("the house glow follows lights and the storm cloud keeps its precipitation", () => {
  for (const mode of ["light", "dark"]) {
    const draw = (name, state) => dh.SCENES[name].draw(sky(mode), state, dh.PALETTE[mode], mode);
    assert.match(draw("maison", { lights: "on" }), /id="dh-halo"/);
    assert.doesNotMatch(draw("maison", { lights: "off" }), /dh-halo/);
    assert.match(draw("weather", { condition: "pouring" }), /id="dh-storm"[\s\S]*class="rain"/);
    assert.match(draw("weather", { condition: "partlycloudy" }), /id="dh-mist"/);
  }
});

test("garden, family, security and equipment details follow their sensors", () => {
  const draw = (key, state) => dh.SCENES[key].draw(sky("dark"), state, dh.PALETTE.dark, "dark");
  assert.match(draw("garden", { watering: "on", mower: "mowing", lights: "on" }), /dh-halo[\s\S]*robot-away[\s\S]*class="spray"/);
  assert.doesNotMatch(draw("garden", {}), /dh-halo|robot-away|class="spray"/);
  assert.match(draw("famille", { school: "off", bin: "yellow" }), /x="1151" y="20"/);
  assert.match(draw("famille", { school: "on" }), /x="1151" y="8"/);
  assert.match(draw("securite", { alarm: "triggered", camera_privacy: "on" }), /M6 -5l10 12[\s\S]*class="blink"/);
  assert.doesNotMatch(draw("securite", { alarm: "disarmed", camera_privacy: "off" }), /M6 -5l10 12|class="blink"/);
  assert.match(draw("equipements", { printer: "on", vacuum: "cleaning", appliance: "on" }), /class="blink"[\s\S]*robot-away[\s\S]*dh-water/);
  assert.doesNotMatch(draw("equipements", {}), /class="blink"|robot-away|dh-water/);
});

test("the combined living and dining room keeps the TV, lighting and shutter controls", () => {
  for (const mode of ["light", "dark"]) {
    const draw = (state) => dh.SCENES.living_dining_room.draw(sky(mode), state, dh.PALETTE[mode], mode);
    assert.notEqual(draw({}), dh.SCENES.living_room.draw(sky(mode), {}, dh.PALETTE[mode], mode));
    assert.match(draw({ tv: "on" }), /class="pulse"/);
    assert.doesNotMatch(draw({ tv: "off" }), /class="pulse"/);
    assert.notEqual(draw({ lights: "on" }), draw({ lights: "off" }));
    assert.notEqual(draw({ shutter: "100" }), draw({ shutter: "0" }));
  }
});

test("the TV shows whether it plays, is paused, idle, on or off", () => {
  for (const [value, state] of [["playing", "playing"], ["buffering", "playing"], ["paused", "paused"], ["idle", "idle"], ["on", "on"], ["True", "on"], ["off", null], ["standby", null], ["unavailable", null], [undefined, null]])
    assert.equal(dh.tvState(value), state, String(value));
  assert.equal(dh.combine("tv", ["on", "paused"]), "paused");
  assert.equal(dh.combine("tv", ["off", "idle"]), "idle");
  assert.equal(dh.combine("tv", ["off", "standby"]), "off");
  for (const scene of ["living_room", "living_dining_room", "game_room"]) {
    const draw = (tv) => dh.SCENES[scene].draw(sky("dark"), { tv }, dh.PALETTE.dark, "dark");
    assert.match(draw("playing"), /class="pulse"[\s\S]*class="progress"/);
    assert.doesNotMatch(draw("paused"), /class="(pulse|progress)"/);
    assert.equal(new Set(["playing", "paused", "idle", "on", "off"].map(draw)).size, 5);
    assert.equal(draw("standby"), draw("off"));
  }
});

test("windows open with their sensor and show the weather, by day or by night", () => {
  for (const scene of ["living_room", "living_dining_room", "bedroom", "nursery", "kids_room", "guest_room", "dining_room"]) {
    const draw = (state, mode = "light") => dh.SCENES[scene].draw(sky(mode), { window: "closed", ...state }, dh.PALETTE[mode], mode);
    assert.notEqual(draw({ window: "open" }), draw({}), scene);
    assert.match(draw({ weather: "pouring" }), /class="rain"/);
    assert.match(draw({ weather: "snowy" }), /class="snowfall"/);
    assert.match(draw({ weather: "lightning-rainy" }), /class="rain"[\s\S]*class="blink"/);
    for (const w of ["sunny", "unknown", "unavailable", undefined]) assert.equal(draw({ weather: w }), draw({}), String(w));
    assert.match(draw({ sun: "below_horizon" }), /#16223a/);
    assert.match(draw({ sun: "above_horizon" }, "dark"), /#bcdcf5/);
  }
  // The nursery has its window like the other rooms, with a roller shutter.
  const nursery = (state) => dh.SCENES.nursery.draw(sky("light"), state, dh.PALETTE.light, "light");
  assert.match(nursery({ weather: "rainy" }), /class="rain"/);
  assert.notEqual(nursery({ shutter: "0" }), nursery({ shutter: "100" }));
});

test("a French window replaces the window, with the same sensor, shutter and weather", () => {
  for (const scene of ["living_room", "living_dining_room", "bedroom", "nursery", "kids_room", "guest_room", "dining_room"]) {
    const draw = (state) => dh.SCENES[scene].draw(sky("light"), state, dh.PALETTE.light, "light");
    const door = (state) => draw({ window_type: "french_window", ...state });
    assert.notEqual(door({}), draw({}), scene);
    for (const name of ["patio_door", "porte-fenêtre", "French window"]) assert.equal(draw({ window_type: name }), door({}), name);
    for (const name of ["window", "", undefined]) assert.equal(draw({ window_type: name }), draw({}), String(name));
    for (const v of [false, "false", "off", "no"]) assert.notEqual(door({ railing: v }), door({}), String(v));
    for (const v of [true, "on", undefined]) assert.equal(door({ railing: v }), door({}), String(v));
    assert.equal(draw({ railing: false }), draw({}));
    assert.notEqual(door({ railing: false, weather: "snowy" }), door({ weather: "snowy" }));
    const single = (state) => draw({ window_type: "french_window_single", ...state });
    assert.equal(draw({ window_type: "porte-fenêtre simple" }), single({}));
    assert.notEqual(single({}), door({}));
    assert.notEqual(single({ window: "open" }), single({}));
    const sash = (state) => draw({ window_type: "window_single", ...state });
    assert.equal(draw({ window_type: "fenêtre simple" }), sash({}));
    assert.notEqual(sash({}), draw({}));
    assert.notEqual(sash({}), single({}));
    assert.notEqual(sash({ window: "open" }), sash({}));
    assert.notEqual(door({ window: "open" }), door({}));
    assert.notEqual(door({ shutter: "30" }), door({ shutter: "100" }));
    assert.match(door({ weather: "rainy" }), /class="rain"/);
  }
});

test("the fan, purifier, air conditioner and tree only show when given, and move when on", () => {
  const draw = (scene, state, narrow) => dh.SCENES[scene].draw(sky("light"), state, dh.PALETTE.light, "light", undefined, undefined, narrow);
  for (const scene of ["living_room", "living_dining_room", "bedroom", "nursery", "kids_room", "teen_room", "guest_room", "dining_room", "office"]) {
    for (const [key, cls] of [["fan", "spin"], ["purifier", "steam"], ["aircon", "ac-air"]]) {
      assert.equal(draw(scene, { [key]: "" }), draw(scene, {}));
      assert.notEqual(draw(scene, { [key]: "off" }), draw(scene, {}), `${scene} ${key}`);
      assert.doesNotMatch(draw(scene, { [key]: "unavailable" }), new RegExp(`class="${cls}"`));
      assert.match(draw(scene, { [key]: "on" }), new RegExp(`class="${cls}"`));
    }
    assert.notEqual(draw(scene, { aircon: "heat" }), draw(scene, { aircon: "cool" }));
    assert.match(draw(scene, { fan: "on", purifier: "on" }, true), /scale\(0\.\d+\)/);
  }
  for (const scene of ["living_room", "living_dining_room"]) {
    assert.match(draw(scene, { christmas_tree: "on" }), /class="fairy"/);
    assert.doesNotMatch(draw(scene, { christmas_tree: "off" }), /class="fairy"/);
  }
});

test("the living rooms take several windows, each with its own sensor", () => {
  const hass = { states: { "binary_sensor.a": { state: "off" }, "binary_sensor.b": { state: "on" } } };
  const panes = (svg) => (svg.match(/id="win-panes/g) || []).length;
  for (const scene of ["living_room", "living_dining_room"]) {
    const draw = (windows, more = {}) => dh.SCENES[scene].draw(sky("light"), { windows, ...more }, dh.PALETTE.light, "light", hass);
    const door = (entity, more) => ({ entity, type: "french_window", ...more });
    assert.equal(panes(draw(undefined)), 1);
    assert.equal(panes(draw([door("binary_sensor.a"), door("binary_sensor.a"), "binary_sensor.a"])), 3);
    assert.equal(panes(draw(Array(6).fill(door("binary_sensor.a")))), 4);
    const closed = draw([door("binary_sensor.a"), door("binary_sensor.a")]);
    assert.notEqual(draw([door("binary_sensor.b"), door("binary_sensor.a")]), closed);
    assert.notEqual(draw([door("binary_sensor.b"), door("binary_sensor.a")]), draw([door("binary_sensor.a"), door("binary_sensor.b")]));
    assert.notEqual(draw([door("binary_sensor.a", { railing: false }), door("binary_sensor.a")]), closed);
    assert.equal(draw(["binary_sensor.a", "binary_sensor.a"], { window_type: "french_window" }), closed);
    assert.notEqual(draw([door("binary_sensor.a", { zone: "lounge", side: "right" })]), draw([door("binary_sensor.a", { zone: "lounge" })]));
    assert.notEqual(draw([{ entity: "binary_sensor.a", side: "right" }]), draw(["binary_sensor.a"]));
    assert.equal(draw([{ entity: "binary_sensor.a", side: "droite" }]), draw([{ entity: "binary_sensor.a", side: "right" }]));
    const ids = [...draw([door("binary_sensor.a"), door("binary_sensor.b"), "binary_sensor.a"], { zones: ["kitchen", "dining", "lounge"], lights: "on", dishwasher: "run" }).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, "duplicate id");
  }
});

test("the parts of the living and dining room follow the order of zones", () => {
  const draw = (zones, more = {}) => dh.SCENES.living_dining_room.draw(sky("light"), { zones, ...more }, dh.PALETTE.light, "light");
  assert.equal(draw(["dining", "lounge"]), draw(undefined));
  assert.equal(draw(["garage"]), draw(undefined));
  assert.equal(draw(["cuisine", "salle à manger", "salon"]), draw(["kitchen", "dining", "lounge"]));
  assert.equal(draw("kitchen, dining, lounge"), draw(["kitchen", "dining", "lounge"]));
  assert.equal(draw(["kitchen", "dining"]), draw(["kitchen", "dining", "lounge"]));
  const orders = [["kitchen", "dining", "lounge"], ["kitchen", "lounge", "dining"], ["dining", "kitchen", "lounge"], ["dining", "lounge", "kitchen"], ["lounge", "kitchen", "dining"], ["lounge", "dining", "kitchen"]].map((z) => draw(z));
  assert.equal(new Set(orders).size, 6);
  for (const state of [{ cooking: "on" }, { oven: "on" }, { hood: "on" }, { dishwasher: "run" }]) assert.notEqual(draw(["kitchen", "lounge"], state), draw(["kitchen", "lounge"]));
  assert.equal(draw(undefined, { oven: "on" }), draw(undefined));
  const all = ["kitchen", "dining", "lounge"];
  const keys = ["kitchen_lights", "dining_lights", "lounge_lights"];
  assert.equal(new Set(keys.map((k) => draw(all, { [k]: "on" }))).size, 3);
  assert.equal(draw(all, Object.fromEntries(keys.map((k) => [k, "on"]))), draw(all, { lights: "on" }));
  assert.notEqual(draw(all, { lights: "on", lounge_lights: "off" }), draw(all, { lights: "on" }));
  assert.equal(draw(all, { floor_lamp: "" }), draw(all));
  assert.notEqual(draw(all, { floor_lamp: "off" }), draw(all));
  assert.notEqual(draw(all, { floor_lamp: "on" }), draw(all, { floor_lamp: "off" }));
  const room = (state) => dh.SCENES.living_room.draw(sky("light"), state, dh.PALETTE.light, "light");
  assert.equal(room({ floor_lamp: "on" }), room({ lights: "on" }));
});

test("phones: a room keeps its main pieces and shows what is going on in it, five parts at most", () => {
  const paint = (scene, state, tall = false) => dh.SCENES[scene].draw(sky("light"), { ...state, tall }, dh.PALETTE.light, "light", undefined, undefined, true);
  const parts = (svg) => (svg.match(/<g transform="translate\([^)]*\) scale\(0\.\d+\)">/g) || []).length;
  const calm = { bathroom: 2, bedroom: 2, nursery: 3, kids_room: 2, guest_room: 3, teen_room: 2, dining_room: 2, office: 2, living_room: 4, living_dining_room: 3 };
  const busy = { window: "open", fan: "on", purifier: "on", aircon: "cool", tv: "on", washer: "run", dryer: "run", dishwasher: "run", light: "on", lights: "on", pc: "on", floor_lamp: "on" };
  for (const [scene, count] of Object.entries(calm)) {
    assert.equal(parts(paint(scene, { window: "closed", fan: "off", purifier: "off", aircon: "off" })), count, scene);
    assert.ok(parts(paint(scene, busy)) <= 5, scene);
    assert.ok(parts(paint(scene, busy)) > count || count === 4, scene);
    assert.notEqual(paint(scene, {}, true), paint(scene, {}), scene);
  }
  const lamps = { zones: ["kitchen", "dining", "lounge"] };
  assert.equal(parts(paint("living_dining_room", { ...lamps, oven: "on", dishwasher: "run" })), 5);
  assert.equal(parts(paint("living_dining_room", { windows: [{ entity: "open" }, { entity: "off" }] })), 4);
  // The sofa and the TV stay, however much is going on.
  assert.match(paint("living_dining_room", { ...busy, tv: "playing" }), /class="progress"/);
});

test("phones: the scene ends before the strip reserved at the right of the screen", () => {
  const inset = (value) => {
    const { Banner } = load({ extra: { getComputedStyle: () => ({ getPropertyValue: (name) => (name === "--safe-area-inset-right" ? value : "") }) } });
    return Object.create(Banner.prototype).insetRight();
  };
  assert.equal(inset("84px"), 84);
  assert.equal(inset(" 58.6px"), 59);
  for (const v of ["", "0px", "auto", "-4px"]) assert.equal(inset(v), 0, v);
  assert.equal(Object.create(dh.Banner.prototype).insetRight(), 0);
});

test("phone_height: a taller band on phones only", () => {
  const cfg = (phone_height, view = {}) => dh.resolveConfig({ dashboard_header: { phone_height } }, { dashboard_header: view });
  assert.equal(cfg("tall").tall, true);
  for (const v of ["normal", undefined, "", 118]) assert.equal(cfg(v).tall, false, String(v));
  assert.equal(cfg("tall", { phone_height: "normal" }).tall, false);
  const height = (narrow, mode, phone_height = "tall") => {
    const banner = Object.assign(Object.create(dh.Banner.prototype), { _root: { narrow }, _cfg: { ...cfg(phone_height), mode, subview: true } });
    return [banner.expandedHeight(), banner.barHeight()];
  };
  assert.deepEqual(height(true, "illustrated"), [118, 70]);
  assert.deepEqual(height(true, "illustrated", "normal"), [90, 86]);
  assert.deepEqual(height(false, "illustrated"), [90, 86]);
  assert.deepEqual(height(true, "compact"), [64, 64]);
});

test("the PortaSplit replaces the wall unit, its outdoor unit behind the window", () => {
  for (const scene of ["living_room", "living_dining_room", "bedroom", "nursery", "kids_room", "teen_room", "guest_room", "dining_room", "office"]) {
    const draw = (state, narrow) => dh.SCENES[scene].draw(sky("light"), state, dh.PALETTE.light, "light", undefined, undefined, narrow);
    for (const name of ["portasplit", "PortaSplit", "porta split"]) assert.notEqual(draw({ aircon: "off", aircon_model: name }), draw({ aircon: "off" }), `${scene} ${name}`);
    assert.equal(draw({ aircon_model: "portasplit" }), draw({}));
    assert.doesNotMatch(draw({ aircon: "cool", aircon_model: "portasplit" }), /class="ac-air"/);
    assert.match(draw({ aircon: "cool", aircon_model: "portasplit" }), /class="steam"/);
    assert.doesNotMatch(draw({ aircon: "off", aircon_model: "portasplit" }), /class="(steam|spin)"/);
    assert.match(draw({ aircon: "off", aircon_model: "portasplit" }, true), /scale\(0\.\d+\)/);
  }
});

test("lights fade out: no paint is referenced without being defined, none defined twice", () => {
  const on = { lights: "on", light: "on", lamp: "on", night_light: "on", tv: "on", pc: "on", led: "cyan", neon: "cyan", arcade: "on", projector: "on", aircon: "cool", aircon_model: "portasplit", window: "open", fan: "on", purifier: "on", dishwasher: "run", washer: "run", dryer: "run", christmas_tree: "on", plugs: "3" };
  for (const [name, scene] of Object.entries(dh.SCENES)) {
    for (const mode of ["light", "dark"]) {
      const svg = scene.draw(sky(mode), on, dh.PALETTE[mode], mode);
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length, `${name}: duplicate id`);
      for (const [, id] of svg.matchAll(/url\(#((?:glow|cone|under|led|shelf|beam|win|ap)[^)]*)\)/g)) assert.ok(ids.includes(id), `${name} missing ${id}`);
    }
  }
});

test("the bedrooms have a TV only when it is given", () => {
  for (const scene of ["bedroom", "teen_room"]) {
    for (const narrow of [false, true]) {
      const draw = (state) => dh.SCENES[scene].draw(sky("light"), state, dh.PALETTE.light, "light", undefined, undefined, narrow);
      assert.equal(draw({ tv: "" }), draw({}));
      // (on a phone, only while it is on)
      assert.equal(draw({ tv: "off" }) === draw({}), narrow);
      assert.equal(draw({ tv: "unavailable" }), draw({ tv: "off" }));
      assert.match(draw({ tv: "playing" }), /class="progress"/);
      assert.equal(/scale\(0\.\d+\)/.test(draw({ tv: "off" })), narrow);
    }
  }
});

test("the dishwasher, washing machine and dryer follow their state and their door", () => {
  for (const [value, state] of [
    ["run", "run"], ["on", "run"], ["Running", "run"], ["pause", "pause"], ["delayedstart", "delayed"], ["delayed_start", "delayed"],
    ["finished", "finished"], ["actionrequired", "alert"], ["error", "error"], ["ready", "ready"],
    ["off", null], ["inactive", null], ["unavailable", null], ["unknown", null], [undefined, null],
  ]) assert.equal(dh.applianceState(value), state, String(value));
  assert.equal(dh.combine("dishwasher", ["inactive", "pause"]), "pause");
  for (const mode of ["light", "dark"]) {
    for (const narrow of [false, true]) {
      const draw = (scene, state) => dh.SCENES[scene].draw(sky(mode), state, dh.PALETTE[mode], mode, undefined, undefined, narrow);
      for (const [scene, key] of [["living_dining_room", "dishwasher"], ["bathroom", "washer"], ["bathroom", "dryer"]]) {
        assert.equal(draw(scene, { [key]: "off", [`${key}_door`]: "closed" }), draw(scene, {}));
        assert.match(draw(scene, { [key]: "run" }), /class="ap ap-run"/);
        assert.match(draw(scene, { [key]: "finished" }), /ap-sparkles[\s\S]*ap-check/);
        assert.match(draw(scene, { [key]: "off", [`${key}_door`]: "open" }), /class="ap ap-off ap-open"/);
      }
      // In the laundry and the kitchen the machines belong to the scene: there even when off.
      for (const [scene, key] of [["laundry", "washer"], ["laundry", "dryer"], ["kitchen", "dishwasher"]]) {
        assert.match(draw(scene, {}), /class="ap ap-off"/);
        assert.match(draw(scene, { [key]: "run" }), /class="ap ap-run"/);
        assert.match(draw(scene, { [key]: "finished", [`${key}_door`]: "open" }), /class="ap ap-finished ap-open"/);
      }
      assert.doesNotMatch(draw("living_room", { dishwasher: "run" }), /class="ap /);
    }
  }
});

test("loggia lights and cover position work in both layouts", () => {
  for (const mode of ["light", "dark"]) {
    for (const narrow of [false, true]) {
      const draw = (blinds, lights) => dh.SCENES.loggia.draw(sky(mode), { blinds, lights }, dh.PALETTE[mode], mode, undefined, undefined, narrow);
      assert.equal(draw("open"), draw(100));
      assert.equal(draw("closed"), draw(0));
      assert.match(draw(50, "on"), /width="294" height="32"/);
      assert.match(draw(50, "on"), /dh-halo/);
      assert.doesNotMatch(draw(100, "off"), /dh-halo|width="294"/);
    }
  }
});

test("system alerts and live energy retain their state indicators", () => {
  for (const mode of ["light", "dark"]) {
    const draw = (scene, state) => dh.SCENES[scene].draw(sky(mode), state, dh.PALETTE[mode], mode);
    assert.doesNotMatch(draw("systeme", { alert: "ok" }), /class="blink"/);
    for (const [alert, color] of [["warning", "amber"], ["critical", "red"]]) {
      const svg = draw("systeme", { alert });
      assert.ok(svg.includes(`class="blink"`));
      assert.ok(svg.includes(`fill="${dh.PALETTE[mode][color]}"`));
    }
    assert.match(draw("energie", { power: "on" }), /class="pulse"/);
    assert.match(draw("energie", { layout: "now", grid: -1 }), /class="flow rev"/);
    assert.doesNotMatch(draw("energie", { layout: "now", grid: 0 }), /class="flow/);
    assert.match(draw("energie", { layout: "electricity", battery: 82 }), /82 %/);
    assert.match(draw("energie", { layout: "overview", water: 214 }), /214 L/);
  }
});

test("mobile presence keeps both zone labels and groups people without drifting", () => {
  const people = ["Work", "School", "School", "Gym", "home", "not_home"].map((state, i) => ({ name: `P${i}`, state }));
  const svg = dh.SCENES.people.draw(sky("dark"), { people }, dh.PALETTE.dark, "dark", undefined, undefined, true);
  assert.match(svg, />Work</);
  assert.match(svg, />School \+1</);
  assert.match(svg, />\+2</);
  assert.match(svg, /dh-halo/);
  assert.doesNotMatch(svg, /class="drift"/);
});

test("sun rays are only visible during daylight and follow the weather", () => {
  for (const narrow of [false, true]) {
    const draw = (mode, condition) =>
      dh.SCENES.weather.draw({ ...sky(mode), stars: mode === "dark" ? 1 : 0 }, { condition }, dh.PALETTE[mode], mode, undefined, undefined, narrow);
    assert.match(draw("light", "sunny"), /dh-sun/);
    assert.match(draw("light", "partlycloudy"), /dh-sunlight/);
    assert.doesNotMatch(draw("light", "rainy"), /dh-sun/);
    assert.doesNotMatch(draw("dark", "clear-night"), /#ffb512/);
  }
});

test("leaving the dashboards: the entities are no longer followed, the banner is let go", async () => {
  let stopped = 0;
  const conn = { subscribeMessage: () => Promise.resolve(() => { stopped += 1; }) };
  const d = load({ extra: { setTimeout: () => 0 } });
  const banner = { hass: { connection: conn }, entities: () => ["sensor.a"], isConnected: true };
  d.state.banner = banner;
  d.state.root = { style: { removeProperty() {} } };
  d.watchStates(banner);
  d.sync(); // no dashboard on the page any more
  await new Promise((resolve) => { setImmediate(resolve); });
  assert.equal(stopped, 1);
  assert.equal(d.state.banner, null);
  assert.equal(d.state.unsubEvents, null);
  // Back on it, they are followed again.
  d.watchStates(banner);
  assert.ok(d.state.unsubEvents);
});

test("tab row: the active tab in sight, but a row scrolled by hand stays there until the tab changes", () => {
  const d = load();
  const b = new d.Banner();
  // The row starts 300 px in the bar, after the title; tabs of 100 px in a row of 250 px.
  const nav = { scrollLeft: 0, clientLeft: 0, clientWidth: 250, getBoundingClientRect: () => ({ left: 300 }), querySelector: () => tab };
  let n = 1;
  const tab = { dataset: {}, getBoundingClientRect: () => ({ left: 300 + n * 100 - nav.scrollLeft, right: 400 + n * 100 - nav.scrollLeft }) };
  const show = (i) => { n = i; tab.dataset.path = String(i); b._showActiveTab(); return nav.scrollLeft; };
  b.shadowRoot.querySelector = () => nav;
  assert.equal(show(1), 0);
  assert.equal(show(4), 384);
  nav.scrollLeft = 40;
  assert.equal(show(4), 40);
});

test("tab row: scrolled by hand, it is found again once folded and unfolded, unless the tab has changed", () => {
  const d = load();
  const b = new d.Banner();
  const row = (path) => {
    const nav = { className: "tabs", scrollLeft: 0, clientLeft: 0, clientWidth: 250, getBoundingClientRect: () => ({ left: 0 }), querySelector: () => tab };
    const tab = { dataset: { path }, getBoundingClientRect: () => ({ left: -nav.scrollLeft, right: 100 - nav.scrollLeft }) };
    return nav;
  };
  const show = (nav) => { b._keepTabRow(); b.shadowRoot.querySelector = () => nav; b._showActiveTab(); return nav.scrollLeft; };
  const first = row("a");
  b.shadowRoot.querySelector = () => first;
  show(first);
  first.scrollLeft = 120;
  assert.equal(show(row("a")), 120);
  assert.equal(show(row("a")), 120);
  assert.equal(show(row("b")), 0);
});

test("states: a title, a subtitle or a status given as an entity id is followed", () => {
  const b = new (load().Banner)();
  b._cfg = { title: "sensor.t", subtitle: "sensor.s", status: { text: "sensor.x", color: "sensor.c" }, sceneState: { a: "sensor.a" } };
  assert.deepEqual([...b.entities()].sort(), ["sensor.a", "sensor.c", "sensor.s", "sensor.t", "sensor.x"]);
  b._cfg = { title: "Home", subtitle: "{{ now() }}", status: { text: "Fine", color: "green" } };
  assert.deepEqual([...b.entities()], []);
});

test("released files: the version is read from the first line and the sports are found, shortened names or not", async () => {
  const { transformSync } = await import("esbuild");
  const { source, sports: factory } = await import("./source.mjs");
  const build = readFileSync(new URL("../scripts/build.mjs", import.meta.url), "utf8");
  const first = /`(\/\*! ha-dashboard-header v)\$\{pkg\.version\}( — [^`\\]*)\\n\$\{bundle/.exec(build);
  const small = (code) => transformSync(code, { minify: true, charset: "utf8", legalComments: "inline" }).code;
  const asked = /const served = \/(.+)\/\.exec/.exec(source)[1];
  assert.equal(new RegExp(asked).exec(small(`${first[1]}9.8.7${first[2]}\n${source}`))[1], "9.8.7");
  const shots = readFileSync(new URL("../scripts/screenshots.mjs", import.meta.url), "utf8");
  const given = new RegExp(/\.replace\(\/(export default.+?)\/, "window\.__DH_SPORTS__/.exec(shots)[1]);
  assert.doesNotMatch(small(`export default ${factory};`).replace(given, "x = "), /export default/);
});

test("animations: false stills the header, for a dashboard or a single view; they run by default", async () => {
  const { source } = await import("./source.mjs");
  assert.equal(dh.resolveConfig({ dashboard_header: {} }).animations, true);
  assert.equal(dh.resolveConfig({ dashboard_header: { animations: false } }).animations, false);
  assert.equal(dh.resolveConfig({ dashboard_header: { animations: false } }, { dashboard_header: { animations: true } }).animations, true);
  assert.match(source, /\.still \*, \.still \*::before, \.still \*::after \{ animation: none !important; transition: none !important; \}/);
});

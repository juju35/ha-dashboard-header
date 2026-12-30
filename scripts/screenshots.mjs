// Renders the dashboard header on a stand-in of Home Assistant's dashboard root and saves the README screenshots
// and animations. Usage: npm run build && npm run screenshots  (the GIFs need ffmpeg on PATH)
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as mdi from "@mdi/js";
import { chromium } from "playwright";
import { unchanged } from "./pixels.mjs";
import { DASHBOARDS, gifs, shots, viewsOf } from "./screenshot-list.mjs";
import { mine } from "./shard.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
mkdirSync(`${root}screenshots`, { recursive: true });

// Every capture is rendered to a temporary file and copied over screenshots/<file> only when its decoded pixels
// differ (scripts/pixels.mjs): a run that draws the same pictures changes no file, so the workflow commits nothing.
const work = mkdtempSync(join(tmpdir(), "dh-shots-"));
const keep = (fresh, name) => {
  const target = `${root}screenshots/${name}`;
  if (unchanged(fresh, target)) return console.log(`screenshots/${name} (unchanged)`);
  copyFileSync(fresh, target);
  console.log(`screenshots/${name}`);
};
// The pictures of the sports are given beforehand: injected as content, the header has no address to load them from.
const bundle = `${readFileSync(`${root}dist/dashboard-header.sports.js`, "utf8").replace(/export default\b\s*/, "window.__DH_SPORTS__ = ")}${readFileSync(`${root}dist/dashboard-header.js`, "utf8")}`;
const pageErrors = [];

// The ha-neutral theme's colors.
const THEMES = {
  light: {
    "--primary-background-color": "#e9ecef",
    "--card-background-color": "#ffffff",
    "--secondary-background-color": "#f4f5f7",
    "--primary-text-color": "#1c1e21",
    "--secondary-text-color": "#6b7078",
    "--divider-color": "#e1e4e8",
    "--app-header-background-color": "#f7f8f9",
    "--app-header-text-color": "#1c1e21",
  },
  dark: {
    "--primary-background-color": "#111315",
    "--card-background-color": "#1c1f23",
    "--secondary-background-color": "#25292e",
    "--primary-text-color": "#e8eaed",
    "--secondary-text-color": "#9aa0a6",
    "--divider-color": "#2c3035",
    "--app-header-background-color": "#1a1d20",
    "--app-header-text-color": "#e8eaed",
  },
};

// The MDI icons the page uses, from @mdi/js (mdi:foo-bar → mdiFooBar).
const ICONS = Object.fromEntries(
  [
    "home-assistant",
    "devices",
    "car",
    "lightning-bolt",
    "server",
    "shield-home",
    "calendar-heart",
    "tree",
    "shower",
    "toilet",
    "bed-king",
    "teddy-bear",
    "toy-brick",
    "gamepad-variant",
    "garage",
    "coat-rack",
    "desk",
    "washing-machine",
    "door-closed",
    "flower",
    "door-open",
    "pool",
    "billiards",
    "stove",
    "table-chair",
    "bottle-wine",
    "home-roof",
    "bed-queen",
    "projector-screen",
    "dumbbell",
    "hammer-wrench",
    "greenhouse",
    "balcony",
    "radiator",
    "lightbulb-group",
    "weather-partly-cloudy",
    "clipboard-check-outline",
    "package-up",
    "account-group",
    "racing-helmet",
    "soccer",
    "tennis",
    "golf",
    "hockey-sticks",
    "rugby",
    "football",
    "basketball",
    "bike",
    "motorbike",
    "car-sports",
    "ski",
    "sail-boat",
    "swim",
    "run-fast",
    "handball",
    "volleyball",
    "karate",
    "boxing-glove",
    "baseball-bat",
    "horse-human",
    "surfing",
    "billiards-rack",
    "bullseye-arrow",
    "controller",
    "trophy",
    "menu",
    "magnify",
    "comment-processing-outline",
    "dots-vertical",
    "sofa",
    "arrow-left",
  ].map((n) => [`mdi:${n}`, mdi[`mdi${n.replace(/(^|-)([a-z])/g, (_, __, ch) => ch.toUpperCase())}`]]),
);

// Stand-ins for Home Assistant's elements: ha-icon, ha-icon-button, ha-menu-button, and hui-root with the same
// header structure and styles as the real one (src/panels/lovelace/hui-root.ts), its toolbar holding the subview's
// back arrow, the sidebar button, the view tabs (hidden by the header) and the action buttons.
const STAND_INS = `
const ICONS = ${JSON.stringify(ICONS)};
const svg = (d, size) => '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" style="display:block;fill:currentColor"><path d="' + (d || "") + '"/></svg>';
customElements.define("ha-icon", class extends HTMLElement {
  static get observedAttributes() { return ["icon"]; }
  attributeChangedCallback() { if (this.isConnected) this.connectedCallback(); }
  connectedCallback() {
    const size = parseInt(getComputedStyle(this).getPropertyValue("--mdc-icon-size")) || 24;
    this.innerHTML = "<style>ha-icon{display:inline-flex}</style>" + svg(ICONS[this.getAttribute("icon")], size);
  }
});
class IconButton extends HTMLElement {
  connectedCallback() {
    this.innerHTML = svg(ICONS[this.getAttribute("icon")], 22);
  }
}
customElements.define("ha-icon-button", class extends IconButton {});
customElements.define("ha-menu-button", class extends IconButton {});
customElements.define("ha-icon-button-arrow-prev", class extends IconButton {});
customElements.define("hui-root", class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = \`<style>
      .header { background-color: var(--app-header-background-color); color: var(--app-header-text-color); position: fixed; top: 0;
        width: 100%; z-index: 4; }
      .toolbar { border-bottom: 1px solid var(--divider-color); height: var(--header-height); display: flex; align-items: center;
        font-size: 20px; padding: 0 12px; box-sizing: border-box; }
      .narrow .toolbar { padding: 0 4px; }
      ha-icon-button, ha-menu-button { display: inline-flex; align-items: center; justify-content: center; color: inherit; }
      .wrap:not(.narrow) ha-menu-button { display: none; } /* docked sidebar: no sidebar button */
      .action-items { white-space: nowrap; display: flex; align-items: center; }
      ha-tab-group { flex-grow: 1; }
      #view { display: block; padding: calc(var(--header-height) + 16px) 16px 16px; }
      .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
      .card { height: 140px; border-radius: 14px; background: var(--card-background-color); border: 1px solid var(--divider-color); }
    </style>
    <div class="wrap"><div class="header"><slot name="toolbar"><div class="toolbar">
      <ha-icon-button-arrow-prev icon="mdi:arrow-left"></ha-icon-button-arrow-prev>
      <ha-menu-button icon="mdi:menu"></ha-menu-button>
      <ha-tab-group>native tabs</ha-tab-group>
      <div class="action-items">
        <ha-icon-button icon="mdi:magnify"></ha-icon-button>
        <ha-icon-button icon="mdi:comment-processing-outline"></ha-icon-button>
        <ha-icon-button icon="mdi:dots-vertical"></ha-icon-button>
      </div>
    </div></slot></div>
    <div id="view"><div class="cards"><div class="card"></div><div class="card"></div><div class="card"></div><div class="card"></div><div class="card"></div><div class="card"></div></div></div></div>\`;
  }
  // Like Home Assistant's, the sidebar button only shows on phones (its _show), the notification dot with it.
  set narrow(v) {
    this._narrow = v;
    this.shadowRoot.querySelector(".wrap").classList.toggle("narrow", v);
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    menu._show = v;
    menu._hasNotifications = v;
  }
  get narrow() { return this._narrow; }
  _navigateToView(path) { this._curView = this.lovelace.config.views.findIndex((v) => v.path === path); }
});`;

const pageHtml = (theme, width) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<style>
  :root { ${Object.entries(THEMES[theme])
    .map(([k, v]) => `${k}:${v};`)
    .join("")} --header-height: 56px; }
  body { margin: 0; background: var(--primary-background-color); color: var(--primary-text-color);
         font-family: Roboto, "Segoe UI", Helvetica, Arial, sans-serif; width: ${width}px; min-height: 2400px; }
</style></head><body></body></html>`;

// The cars of the catalogue (juju35/vehicle-images), from a fixed release: a later one must not change the captures.
const CATALOGUE = "https://cdn.jsdelivr.net/gh/juju35/vehicle-images@1/";
const drawings = new Map();
const catalogueFile = (path) => {
  if (!drawings.has(path))
    drawings.set(
      path,
      fetch(CATALOGUE.replace("@1/", "@1.0.1/") + path).then(async (r) => {
        if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
        return Buffer.from(await r.arrayBuffer());
      }),
    );
  return drawings.get(path);
};

// Waits for the cars of the catalogue a configuration asks for (`car`, `model`): in the scene, then loaded. They come from
// the network, no fixed delay is enough. A car that never comes stops the script: never a capture without it.
const carsDrawn = async (expected) => {
  const cars = () => {
    const found = [];
    const walk = (root) => {
      for (const el of root.querySelectorAll("*")) {
        if (el.localName === "image" && !el.classList.contains("person") && /vehicle-images@|^data:/.test(el.getAttribute("href"))) found.push(el);
        if (el.shadowRoot) walk(el.shadowRoot);
      }
    };
    walk(document);
    return found;
  };
  // Counted in frames, about 20 s: the scripts can freeze the page's clock.
  for (let frame = 0; cars().length < expected; frame += 1) {
    if (frame > 1200) throw new Error(`${cars().length} of ${expected} cars of the catalogue drawn`);
    await new Promise((r) => requestAnimationFrame(r));
  }
  await Promise.all(cars().map((el) => el.decode()));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
};
// The cycling and rally scenes have a car of the catalogue without being asked for one.
const OWN_CAR = new Set(["cycling", "rally"]);
const waitForCars = async (page, header) => {
  if (header.mode === "compact") return;
  const asked = (JSON.stringify(header.scene_state).match(/"(car|model)":"[a-z0-9]+(-[a-z0-9]+)+"/g) || []).length;
  const expected = asked || Number(OWN_CAR.has(header.scene));
  if (expected) await page.evaluate(carsDrawn, expected);
};

// The people of the sports scenes come from sports/ here, as they will from jsDelivr once this version is tagged. They
// arrive all at once: a scene with one has them all, once decoded.
const SPORTS = /^https:\/\/cdn\.jsdelivr\.net\/gh\/juju35\/ha-dashboard-header@[^/]+\/sports\/([a-z_]+\.svg)$/;
const peopleDrawn = async () => {
  const people = () => Array.from(document.querySelector("hui-root").shadowRoot.querySelectorAll("*"), (el) => [...(el.shadowRoot?.querySelectorAll("image.person") || [])]).flat();
  for (let frame = 0; !people().length; frame += 1) {
    if (frame > 1200) throw new Error("the people of the scene were not drawn");
    await new Promise((r) => requestAnimationFrame(r));
  }
  await Promise.all(people().map((el) => el.decode()));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
};

async function openPage(browser, s) {
  const page = await browser.newPage({
    deviceScaleFactor: 2,
    viewport: { width: s.width, height: 600 },
    locale: "en-US",
    timezoneId: "UTC",
  });
  page.on("pageerror", (err) => {
    console.error(`pageerror (${s.file}): ${err.message}`);
    pageErrors.push(`${s.file}: ${err.message}`);
  });
  // The car pictures of the cars scene (scripts/pictures, from ha-vehicle-card).
  await page.route("https://pictures.test/**", (route) =>
    route.fulfill({ contentType: "image/webp", body: readFileSync(`${root}scripts/pictures/${new URL(route.request().url()).pathname.slice(1)}`) }),
  );
  await page.route(`${CATALOGUE}**`, async (route) => {
    try {
      const body = await catalogueFile(route.request().url().slice(CATALOGUE.length));
      await route.fulfill({ body, contentType: "image/svg+xml", headers: { "Access-Control-Allow-Origin": "*" } });
    } catch (err) {
      pageErrors.push(`${s.file}: ${err.message}`);
      await route.abort();
    }
  });
  await page.route(SPORTS, (route) =>
    route.fulfill({ body: readFileSync(`${root}sports/${SPORTS.exec(route.request().url())[1]}`), contentType: "image/svg+xml", headers: { "Access-Control-Allow-Origin": "*" } }),
  );
  // The animations' clock is held at 0 from the start: nothing moves before it is paused and stepped, so no frame is
  // drawn at a time that depends on how fast the page loaded (the edge of a drifting cloud, drawn a few milliseconds
  // in, otherwise shifted the anti-aliasing of the still captures by a level from run to run).
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
  await page.setContent(pageHtml(s.theme, s.width));
  await page.addScriptTag({ content: STAND_INS });
  const dash = DASHBOARDS[s.scene];
  const header = { ...dash.header, ...s.header, scene_state: { ...dash.header.scene_state, ...s.header.scene_state } };
  await page.evaluate(
    ({ title, views, header, theme, narrow, view }) => {
      const el = document.createElement("hui-root");
      el.hass = { themes: { darkMode: theme === "dark" }, states: {}, language: "en", locale: { language: "en" }, user: { id: "u1" }, panels: {} };
      el.lovelace = { editMode: false, config: { title, views, dashboard_header: header } };
      el.route = { prefix: "/dashboard" };
      el._curView = view;
      document.body.appendChild(el);
      el.narrow = narrow;
    },
    { title: dash.title, views: s.views || viewsOf(s.scene), header, theme: s.theme, narrow: s.narrow, view: s.view || 0 },
  );
  await page.addScriptTag({ content: bundle });
  if (s.scroll) await page.evaluate((y) => window.scrollTo(0, y), s.scroll);
  await waitForCars(page, header);
  if (header.mode !== "compact" && existsSync(`${root}sports/${header.scene}.svg`)) await page.evaluate(peopleDrawn);
  await page.evaluate(settled);
  return page;
}

// Waits until the banner is fully drawn instead of a fixed delay: its pictures (<img>, SVG <image>) fetched and
// decoded, the fonts loaded, then two frames so the decoded pictures are painted.
async function settled() {
  const sources = new Set();
  const walk = (node) => {
    for (const el of node.querySelectorAll("*")) {
      if (el.localName === "img" && el.src) sources.add(el.currentSrc || el.src);
      if (el.localName === "image") {
        const href = el.href?.baseVal || el.getAttribute("href");
        if (href) sources.add(href);
      }
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  };
  walk(document);
  await Promise.all(
    [...sources].map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode().catch(() => {});
    }),
  );
  await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}

// Every animation of the page: the document's and those of every shadow root, walked by hand (document.getAnimations()
// leaves out the shadow trees). A root's getAnimations() includes the animations of ::before / ::after, which
// Element.getAnimations() leaves out.
const animations = () => {
  const out = new Set();
  const walk = (root) => {
    for (const a of root.getAnimations()) out.add(a);
    for (const el of root.querySelectorAll("*")) if (el.shadowRoot) walk(el.shadowRoot);
  };
  walk(document);
  return [...out];
};
// The capture: the header and the top of the view under it.
const clipOf = async (page, s) => {
  const h = await page.evaluate(() => {
    const banner = document.querySelector("hui-root").shadowRoot.querySelector("dashboard-header-banner");
    return banner.getBoundingClientRect().height;
  });
  return { x: 0, y: 0, width: s.width, height: Math.ceil(h) + 24 };
};

// --disable-partial-raster: the stroke-dash dots of the flows (the power flows, the treadmill belt) are the only
// animation repainted rather than composited, and with partial raster their anti-aliasing depended on which tiles were
// invalidated by the previous frame, so their GIFs differed from run to run. Rastering whole tiles makes every frame
// the same however it was reached; the still captures are unchanged.
const browser = await chromium.launch({
  args: ["--disable-partial-raster"],
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
});
for (const s of shots.filter(mine)) {
  const page = await openPage(browser, s);
  await page.evaluate(`(${animations})().forEach((a) => { a.pause(); a.currentTime = 0; })`);
  await page.screenshot({ path: join(work, `${s.file}.png`), clip: await clipOf(page, s) });
  keep(join(work, `${s.file}.png`), `${s.file}.png`);
  await page.close();
}

// Records one animated state as a looping GIF: every animation is paused and stepped frame by frame, so the GIF is
// identical whatever the machine's speed. Only the band is recorded, at the page width.
async function makeGif(s, { fps = 15, seconds = 2.4 } = {}) {
  const page = await openPage(browser, s);
  const clip = { x: 0, y: 0, width: s.width, height: 90 };
  const dir = mkdtempSync(join(tmpdir(), "dh-frames-"));
  const frames = Math.round(fps * seconds);
  for (let i = 0; i < frames; i++) {
    const n = await page.evaluate(
      `(() => { const all = (${animations})(); for (const a of all) { a.pause(); a.currentTime = ${(i * 1000) / fps}; } return all.length; })()`,
    );
    if (!n) throw new Error(`${s.file}: no animation found to step`);
    await page.screenshot({ path: join(dir, `f${String(i).padStart(3, "0")}.png`), clip });
  }
  await page.close();
  const out = join(work, `${s.file}.gif`);
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-framerate",
    String(fps),
    "-i",
    join(dir, "f%03d.png"),
    "-vf",
    `scale=${clip.width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
    "-loop",
    "0",
    out,
  ]);
  rmSync(dir, { recursive: true });
  keep(out, `${s.file}.gif`);
}

for (const g of gifs.filter(mine)) await makeGif(g);
await browser.close();
rmSync(work, { recursive: true });

if (pageErrors.length) {
  console.error(`\n${pageErrors.length} page error(s) while rendering:`);
  for (const e of pageErrors) console.error(`  ${e}`);
  process.exitCode = 1;
}

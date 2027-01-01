// Dashboard Header — illustrated dashboard headers for Home Assistant, matching the ha-* cards.
//
// A dashboard resource (no card): on every dashboard whose YAML carries a top-level `dashboard_header:` block, it
// replaces the look of the top bar (title and view tabs) with a 90 px illustrated band and a row of text tabs, or a
// compact bar with pill tabs. Home Assistant's own toolbar stays in place, restyled: the sidebar button, search,
// Assist and the dashboard menu keep working exactly as before. Subviews get the banner with a back button (Home
// Assistant's own, so back_path is kept). In edit mode and on dashboards without the block, the native header is left
// untouched. App panels (add-on ingress, e.g. /core_ssh) get a banner too when a
// dashboard lists them under `dashboard_header.panels:`.
(() => {
  // Loaded twice (dashboard resource and frontend extra_module_url): the first copy does the work.
  if (window.dashboardHeader) return;
  const VERSION = "__VERSION__";
  // A copy loaded from a bare URL (the Marketplace resource, `extra_module_url`, a manual resource) has no cache key: a
  // browser that keeps it (Safari above all) may run an old release. The copy always runs at once — handing over to a
  // re-imported copy left some browsers with no banner at all (#34) — and asks the server in the background whether the
  // file changed (a cheap 304 when it did not): a newer file replaces the one in the browser's cache, so the next page
  // load runs it.
  const ownUrl = () => {
    try {
      const m = String(new Error().stack).match(/(https?:\/\/[^\s()@]+?\.js(?:\?[^\s():]*)?)(?=:\d)/);
      return m ? new URL(m[1]) : null;
    } catch {
      return null;
    }
  };
  const here = ownUrl();
  const own = typeof fetch === "function" ? here : null;
  if (own && !own.search) {
    fetch(own.href, { cache: "no-cache", credentials: "same-origin" })
      .then((r) => (r.ok ? r.text() : ""))
      .then((text) => {
        // (the first line of the file, written by scripts/build.mjs: the names in the code are shortened)
        const served = /ha-dashboard-header v(\d[\w.-]*)/.exec(text)?.[1];
        if (served && served !== VERSION) console.info(`dashboard-header: ${served} is installed, reload the page to run it`);
      })
      .catch(() => {});
  }
  const TAG = "dashboard-header-banner";
  const STYLE_ID = "dashboard-header-style";
  const BAND = 90; // illustrated band, ground bar included
  const TALL = 118; // the same on phones with `phone_height: tall`, the scene under the title and the buttons
  const TABS = 48; // tab row under the band
  const COMPACT = 64; // compact bar
  const COLLAPSE_AT = 24; // scroll offset (px) where an illustrated header folds to its compact bar
  const EXPAND_AT = 8; // and where it unfolds again (hysteresis: no flicker around one value)

  // The status palette of the ha-* cards (light / dark), shared with the ha-neutral theme.
  const PALETTE = {
    light: { green: "#1d7f46", amber: "#9a5a00", blue: "#2459bd", cyan: "#08707f", violet: "#6b3fc0", red: "#bf2b2b", gray: "#5f6670" },
    dark: { green: "#4cc57f", amber: "#f0a43a", blue: "#79a6f6", cyan: "#3cc3d9", violet: "#a98bf0", red: "#f06a6a", gray: "#9aa1ab" },
  };
  const COLOR_ALIASES = { purple: "violet", grey: "gray", orange: "amber", yellow: "amber", teal: "cyan", success: "green", warning: "amber", error: "red", info: "blue" };

  // Scene colors, day (light theme) and night (dark theme).
  const SKY = {
    light: {
      sky: "#dce8f6", text: "#1d2127", sub: "#46505e", glass: "rgba(255,255,255,0.85)", stars: 0, sun: "#f4b73e", cloud: "#ffffff",
      hill: "#b9d3b0", tree: "#7fa877", house: "#f7f3ec", roof: "#8b95a5", winOn: "#f2c15a", winOff: "#c9d6e6", door: "#a7b1bf",
      grass: "#86a97b", wall: "#ece7df", wall2: "#e4e8ee", floor: "#d9c3a3", floor2: "#c6ccd4", floorBar: "#9aa2ad", wood: "#a9875e",
      deck: "#c9a77c", appl: "#f7f5f1", line: "#8b95a5", paper: "#ffffff", asphalt: "#8e939b", road: "#6f757e", glassWin: "#c9d6e6",
      tyre: "#3a3f47", rack: "#3a4152", unit: "#566079", lamp: "#c9d0db", lampOn: "#f2c15a", clay: "#c27c55", white: "#e6e8eb",
    },
    dark: {
      sky: "#1b2333", text: "#eceef1", sub: "#b4bccb", glass: "rgba(30,33,39,0.8)", stars: 1, sun: "#e8e3cf", cloud: "#2a3447",
      hill: "#243049", tree: "#1f3a33", house: "#3a4256", roof: "#2c3242", winOn: "#f2c15a", winOff: "#4a5368", door: "#232838",
      grass: "#3d4a3f", wall: "#262a33", wall2: "#1f232b", floor: "#3a3229", floor2: "#2a2e36", floorBar: "#3b414c", wood: "#5a4632",
      deck: "#4a3a2a", appl: "#3a4256", line: "#7a849a", paper: "#c9d0db", asphalt: "#2c3038", road: "#3b414c", glassWin: "#4a5368",
      tyre: "#0f1115", rack: "#11141a", unit: "#2a2f3a", lamp: "#59627a", lampOn: "#f2c15a", clay: "#8a5a3c", white: "#d9dce1",
    },
  };

  const STRINGS = {
    en: { views: "Views" },
    fr: { views: "Vues" },
    de: { views: "Ansichten" },
    es: { views: "Vistas" },
    it: { views: "Viste" },
    nl: { views: "Weergaven" },
    pt: { views: "Vistas" },
    pl: { views: "Widoki" },
    sr: { views: "Прикази" },
    "sr-Latn": { views: "Prikazi" },
    ro: { views: "Vizualizări" },
    da: { views: "Visninger" },
    sv: { views: "Vyer" },
    bg: { views: "Изгледи" },
    ru: { views: "Представления" },
    uk: { views: "Подання" },
    hu: { views: "Nézetek" },
    sk: { views: "Zobrazenia" },
    cs: { views: "Zobrazení" },
    sl: { views: "Pogledi" },
    lv: { views: "Skati" },
    el: { views: "Προβολές" },
  };
  const langOf = (hass) => {
    const l = hass?.locale?.language || hass?.language || "en";
    if (STRINGS[l]) return l;
    const base = String(l).split("-")[0];
    return STRINGS[base] ? base : "en";
  };
  const t = (hass, key) => (STRINGS[langOf(hass)] || STRINGS.en)[key] ?? STRINGS.en[key];

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

  // ---- Values: a literal, an entity id (its state) or a template ({{ … }}, rendered by Home Assistant) ----
  const ENTITY_ID = /^[a-z_]+\.[a-z0-9_]+$/;
  const isTemplate = (v) => typeof v === "string" && /\{\{|\{%/.test(v);
  const TRUE_STATES = new Set(["on", "true", "yes", "open", "opening", "home", "cleaning", "run", "running", "active", "playing", "heat", "detected", "problem", "1"]);
  const truthy = (v) => {
    if (v === true) return true;
    if (v === false || v == null) return false;
    if (typeof v === "number") return v > 0;
    const s = String(v).trim().toLowerCase();
    if (TRUE_STATES.has(s)) return true;
    if (s.startsWith("armed_")) return true;
    const n = Number(s);
    return s !== "" && !Number.isNaN(n) && n > 0;
  };

  // A scene key given a list (two robot vacuums, several lights, #43), the scenes that take a list of their own
  // (vehicles, people, windows, zones, standings) left aside: the counts (updates, tasks, overdue) add up; any other key takes the first value
  // that is active (on, cleaning, returning…), else the first one — the scene moves when one of them does.
  const LIST_KEYS = new Set(["vehicles", "people", "windows", "zones", "standings"]);
  const APPLIANCE_KEYS = new Set(["dishwasher", "washer", "dryer"]);
  const SUM_KEYS = new Set(["updates", "tasks", "overdue"]);
  const ACTIVE = /clean|return|moving|mowing|print|heat|cool|dry|wash/;
  const combine = (key, values) => {
    const seen = values.filter((v) => v != null && v !== "" && !/^(unknown|unavailable)$/i.test(String(v)));
    if (!seen.length) return values[0];
    if (SUM_KEYS.has(key)) {
      const nums = seen.map(Number);
      if (nums.every(Number.isFinite)) return nums.reduce((a, b) => a + b, 0);
    }
    if (key === "tv") return ["playing", "paused", "on", "idle"].map((state) => seen.find((v) => tvState(v) === state)).find((v) => v != null) ?? seen[0];
    return seen.find((v) => truthy(v) || (APPLIANCE_KEYS.has(key) && applianceState(v)) || ACTIVE.test(String(v).toLowerCase())) ?? seen[0];
  };

  // A palette name (green, amber, blue, cyan, violet, red, gray and their aliases) or any CSS color.
  // A CSS color as written goes into style attributes: one value only (no ";", braces, url() or quotes), so that a
  // template or a sensor's state cannot add other declarations (a background image fetched from elsewhere…).
  const cssColor = (s) => (/^[#\w\s(),.%+-]+$/.test(s) && !/url\s*\(|expression/i.test(s) ? s : null);
  const colorOf = (v, mode, fallback) => {
    if (v == null || v === "") return fallback;
    const s = String(v).trim();
    const key = COLOR_ALIASES[s.toLowerCase()] || s.toLowerCase();
    return PALETTE[mode][key] || cssColor(s) || fallback;
  };

  // Tempo day color, in French or English (state of the RTE Tempo / Linky sensors).
  const tempoColor = (v, mode, sky) => {
    const s = String(v ?? "").toLowerCase();
    if (/bleu|blue/.test(s)) return PALETTE[mode].blue;
    if (/blanc|white/.test(s)) return sky.white;
    if (/rouge|red/.test(s)) return PALETTE[mode].red;
    return PALETTE[mode].gray;
  };

  // Waste bin color (named in French or English, or a CSS color); no bin when empty / off.
  const BIN_COLORS = { jaune: "#f2c94c", yellow: "#f2c94c", vert: "#3f9a5a", green: "#3f9a5a", bleu: "#3a74c9", blue: "#3a74c9", marron: "#8a5a3c", brown: "#8a5a3c", gris: "#7d848e", gray: "#7d848e", grey: "#7d848e", noir: "#30343b", black: "#30343b" };
  const binColor = (v) => {
    if (v == null || v === false) return null;
    const s = String(v).trim().toLowerCase();
    if (!s || s === "off" || s === "false" || s === "none" || s === "unknown" || s === "unavailable") return null;
    if (s === "on" || s === "true") return BIN_COLORS.jaune;
    for (const [name, c] of Object.entries(BIN_COLORS)) if (s.includes(name)) return c;
    return cssColor(String(v).trim()) || BIN_COLORS.gris;
  };

  // ---- Scenes ----
  // Each scene draws an SVG (viewBox 1250 × 90 on phones, 1600 × 90 on wider screens, anchored right) from its state keys and the colors. The decor sits
  // in the right half so that the title on the left stays on a calm background; the ground bar is always 4 px.
  const ground = (fill) => `<rect x="0" y="86" width="1600" height="4" fill="${fill}"/>`;
  const stars = (c, pts) => `<g fill="#ffffff" opacity="${c.stars}">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
  // Hills drawn to x 1400, carried on flat to 1600 (the extra sky wide screens show under the buttons).
  const hills = (_c, d) => `<path d="${d.replace(/ (\d+) V90 H0z$/, " $1 L1600 $1 V90 H0z")}" fill="url(#dh-hill)"/>`;
  // Paint servers live inside the banner's shadow root. Only emit the ones used by this scene.
  const scenePaint = (svg, mode) => {
    const night = mode === "dark";
    const colors = {
      ...SKY[mode], ...ROOM[mode],
      facade: night ? ["#102b4b", "#203c60"] : ["#234364", "#456784"],
      tiles: ["#ff741c", "#e63807"], teal: ["#01898d", "#04d8b0"], lit: ["#ffc32c", "#fff290"],
      leaf: night ? ["#abcd24", "#398924", "#09592f"] : ["#c3db3a", "#83b224", "#417b1d"],
      hedge: night ? ["#92bf19", "#38881b", "#064828"] : ["#b9d92a", "#84b516", "#47891c"],
      lawn: night ? ["#739e32", "#35682c", "#153e30"] : ["#acd74c", "#76ae32", "#4b8729"],
      mist: night ? ["#596f93", "#344968", "#263654"] : ["#ffffff", "#f7fbff", "#c3dbf3"],
      storm: night ? ["#76839a", "#3b4b66"] : ["#b2c2d5", "#697b92"],
      sun: night ? ["#fffbe6", "#d9d3bb"] : ["#fff184", "#ffcb16", "#ff9900"],
      hill: night ? ["#263d5a", "#15283e"] : ["#bfdcae", "#8abb86"],
      sofa: night ? ["#8953aa", "#47245e"] : ["#c56ae0", "#772d9b"],
      clay: night ? ["#df8835", "#8b390e"] : ["#ffad4b", "#d9530b"],
      water: night ? ["#3c9daf", "#124269"] : ["#85ecf3", "#299acf"],
    };
    let defs = "";
    for (const key of new Set(Array.from(svg.matchAll(/url\(#dh-([a-zA-Z0-9]+)\)/g), (m) => m[1]))) {
      if (key === "sunlight") {
        defs += '<radialGradient id="dh-sunlight"><stop stop-color="#fff5a1"/><stop offset="1" stop-color="#ffce40" stop-opacity="0"/></radialGradient>';
        continue;
      }
      if (key === "halo") {
        defs += '<radialGradient id="dh-halo"><stop stop-color="#ffdf8a" stop-opacity=".7"/><stop offset=".3" stop-color="#ffcf66" stop-opacity=".32"/><stop offset=".65" stop-color="#ffc04a" stop-opacity=".09"/><stop offset="1" stop-color="#ffb63a" stop-opacity="0"/></radialGradient>';
        continue;
      }
      const color = colors[key];
      if (!Object.hasOwn(colors, key) || !color) continue;
      const stops = Array.isArray(color) ? color : [tint(color, night ? 0.18 : 0.24), color, tint(color, -0.21)];
      defs += `<linearGradient id="dh-${key}" x2="0" y2="100%">${stops.map((s, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${s}"/>`).join("")}</linearGradient>`;
    }
    return `<defs>${defs}</defs>${svg}`;
  };
  const tint = (hex, amount) => {
    const channels = hex.slice(1).match(/../g).map((part) => {
      const value = Number.parseInt(part, 16);
      return Math.round(value + ((amount > 0 ? 255 : 0) - value) * Math.abs(amount));
    });
    return `rgb(${channels.join(",")})`;
  };
  const cloudShape = "M-34 5Q-28 4 -23 2Q-19 -2 -13 -1Q-9 -6 -4 -5C1 -14 14 -13 18 -5Q24 -6 28 0L41 5Q7 8 -34 5Z";
  const cloudBank = (x, y, scale = 1, storm = false) =>
    `<path transform="translate(${x} ${y}) scale(${scale})" d="${cloudShape}" fill="url(#dh-${storm ? "storm" : "mist"})"/>`;
  const bush = (x, scale) =>
    `<path transform="translate(${x} 86) scale(${scale})" d="M-1 0Q-6 -6 0 -7Q3 -16 11 -10Q18 -23 28 -12Q35 -14 37 -7Q45 -8 42 0Z" fill="url(#dh-hedge)" stroke="#d7e963" stroke-width=".6"/>`;
  const grass = (x) =>
    `<path transform="translate(${x} 86)" fill="url(#dh-lawn)" d="M-7 0l-3 -4 5 2 -1 -5 4 5 3 -6 1 6 6 -4 -3 6Z M12 0l-2 -3 4 2 2 -4 1 4 4 -2 -2 3Z"/>`;
  const lawn = (panels = false) => grass(932) + grass(panels ? 987 : 1033) + grass(1343) + grass(1380) +
    ground("url(#dh-lawn)") + '<path d="M0 86.3H1600" stroke="#d7ec75" opacity=".5"/>';
  const tree = (c, x, y, r) =>
    `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#dh-leaf)"/><path d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0" fill="none" stroke="#e5f974" stroke-width=".85" opacity=".8"/>` +
    `<path d="M0 ${86 - y}V-3 M0 6L-7 -1 M0 10L6 4" stroke="${c.stars ? "#352318" : "#704326"}" stroke-linecap="round" stroke-width="2.8"/><path d="M-.7 16V-3 M-1 4L-7 -1 M1 8L6 4" stroke="#dc9850" opacity=".57" stroke-width=".75"/></g>` +
    bush(x - r, r / 22);
  const house = (c, { x = 1094, lit = false, led, solar = true } = {}) =>
    `<g transform="translate(${x + 1} 7) scale(1.02)">` +
    `<path fill="url(#dh-facade)" d="M1 77V37L24 17L46 36H98V77Z"/><path fill="#091e3c" opacity=".27" d="M44 37H98V77H44Z"/><path d="M1 38L24 19 46 38H98" fill="none" stroke="#041938" stroke-width="4" opacity=".45"/>` +
    `<path d="M-2 37L24 15H75L102 37V39H46L24 19 -2 39Z" fill="#aa2d0b"/><path d="M-2 37L24 15H75L102 37H46L24 18Z" fill="url(#dh-tiles)" stroke="#ff9d39" stroke-width=".6"/>` +
    `<path fill="#a0a5ae" d="M28 4H39V19H34L28 14Z"/><path fill="#727982" d="M28 5H34V19L28 14Z"/><rect x="26" y="2" width="15" height="4" rx="1" fill="#c1c3c6"/>` +
    (solar ? `<g transform="translate(39 19) skewX(48)">${[0, 23].map((j) => `<g transform="translate(${j} 0)"><rect y="1" width="19" height="12" fill="#692c23"/><path d="M0 0H19V12H0Z M9.5 0V12 M0 6H19" stroke="#acdafa" stroke-width=".7" fill="#10479d"/></g>`).join('')}</g>` : "") +
    '<circle cx="23" cy="30" r="3.3" fill="#0c223d" stroke="#54718a" stroke-width=".6"/>' +
    [11, 72].map((left) =>
      `<g transform="translate(${left} 45)" fill="${lit ? c.winOn : c.winOff}">` +
      (lit ? '<ellipse cx="11" cy="7" rx="23" ry="21" fill="url(#dh-halo)"/>' : "") +
      `<path d="M0 0H22V15H0Z M11 0V15 M0 7.5H22" fill="${lit ? "url(#dh-lit)" : "url(#dh-winOff)"}" stroke="${lit ? "#875119" : "#182d49"}" stroke-width="1.3"/><path d="M2 12L9 4M13 11L20 3" stroke="#fff" opacity=".65"/></g>`
    ).join("") +
    `<rect x="51" y="45" width="14" height="30" stroke="#0e3046" stroke-width="1.5" fill="url(#dh-teal)"/><path fill="${lit ? "#ffe957" : c.winOff}" d="M55 50H61V56H55Z"/><circle cx="54" cy="63" r="1" fill="#eac370"/><rect x="48" y="75" width="20" height="2" rx="1" fill="#c6ced1"/>` +
    (led ? `<circle class="${led.blink ? "blink" : ""}" cx="61" cy="64" r="2.4" stroke="#19314e" fill="${led.color}"/>` : "") + "</g>";
  // The sun (or moon). On phones the band shows only the right end of the 1250-wide viewBox, as wide as the screen,
  // so a sun at a fixed x of the wide layout lands under the title and the icon: it is anchored to the right instead,
  // just left of the house, above the subtitle and clear of Home Assistant's buttons, whatever the phone's width.
  // The rays span 3.2 radii, leaving the original disc clear of the surroundings.
  const daylight = (x, y, r) =>
    `<g transform="translate(${x} ${y}) scale(${r / 10})">` +
    '<circle r="23" fill="url(#dh-sunlight)" opacity=".46"/>' +
    '<path d="M0 -12v-4M0 12v4M-12 0h-4M12 0h4M-8.5 -8.5l-2.8 -2.8M8.5 -8.5l2.8 -2.8M-8.5 8.5l-2.8 2.8M8.5 8.5l2.8 2.8" stroke="#ffb512" stroke-width="2.35" stroke-linecap="round"/>' +
    '<circle r="9" fill="url(#dh-sun)" stroke="#ffbf13" stroke-width=".6"/><path d="M-6 -3Q-4 -7 1 -7" stroke="#fff4af" stroke-width="1.15" stroke-linecap="round" fill="none"/></g>';
  const sun = (c, narrow, x, y, r) => {
    if (c.stars) return `<circle cx="${narrow ? 1046 : x}" cy="${narrow ? 18 : y}" r="${narrow ? 11 : r}" fill="url(#dh-sun)"/>`;
    return narrow ? daylight(1046, 18, 9.5) : daylight(x, y, r);
  };
  const pylon = (c, x) =>
    `<g transform="translate(${x} 0)" fill="none" stroke="${c.line}" stroke-linejoin="round">` +
    '<path d="M-10 85L0 19L10 85M-15 30L0 24L15 30ZM-19 44L0 36L19 44Z" stroke-width="2"/>' +
    '<path d="M-9 82L6 60H-6L9 82M-6 60L4 44H-4L6 60M-4 44L2 30H-2L4 44" stroke-width="1.3"/>' +
    '<path d="M-14 30v5m28 -5v5M-18 44v5m36 -5v5" stroke="#4995ad" stroke-width="3" stroke-dasharray="1.2 1"/>' +
    '<path d="M-14 84h9m10 0h9" stroke-width="4"/></g>';
  // The roadside of ha-vehicle-card (rnSceneSvg / RN_SCENE_STYLE), at its own scale: its sky gradient, sun or moon,
  // drifting clouds, two hills, street lamp (lit at night), bush and 10 px road; the cars park on the road.
  const VC = {
    light: { far: "#a7d39f", hill: "#86c27f", bush: "#4f9a3a", pole: "#5f6b7a", bulb: "#e8e0d0", glass: "#cfe6f7", tyre: "#22262b",
      road: "#858c94", roadLine: "#6f767d", dash: 0.85, cloud: 0.92, drive: "#c4c9cf", canopy: "#f4f6f8", pump: "#f7f5f1", board: "#2e3440", boardText: "#e6e8eb" },
    dark: { far: "#1d3a4a", hill: "#17303d", bush: "#1e3d2a", pole: "#7d8793", bulb: "#ffd27a", glass: "#3b4b5e", tyre: "#22262b",
      road: "#2c323b", roadLine: "#3a414c", dash: 0.5, cloud: 0.1, drive: "#272c34", canopy: "#3a4256", pump: "#3a4256", board: "#11141a", boardText: "#c9d0db" },
  };
  const VC_SKY = {
    light: "linear-gradient(90deg, #f1f8ff 0%, #e2f1fd 34%, #b9def8 70%, #9fd0f3 100%)",
    dark: "linear-gradient(90deg, #1b2f52 0%, #15284a 36%, #0f1f3d 72%, #0a1830 100%)",
  };
  // The city car, seen from the side, its nose to the right: a paint and a path each, from back to front, in a frame of its
  // own (x 53 to 490, wheels on y = 288). No gradient, no clip and no id: several pictures share a page safely.
  const DH_CITY_CAR = [
    ["#0c1726", "M138 84L139 84 156 114Q217 111 269 113C304 114 313 126 369 158L374 159 376 161Q413 165 447 173Q468 177 476 190L485 202 488 213 487 218Q491 228 485 244L487 251 490 256 490 258 467 263 454 261C449 277 434 288 415 288Q392 288 382 273L369 269 366 265 338 265 333 266 185 265 162 265 159 270 146 274Q134 288 115 288C95 288 81 276 76 255L69 254Q56 246 54 239L52.5 213 62 206 63 187 61 186 63 181 72 170 82 156 94 147 99 147 114 132 127 123 108 125Q102 121 132 117L154 114Z"],
    ["#34ab4b", "M295 117 288.6 115.2 282.6 114.1 276.1 113.4 261.5 112.7 246.3 112.4 222.8 112.2 198.4 112.5 181.7 112.9 156 114 153.7 110 151.9 110 154 114 132 117Z"],
    ["#2aa349", "M305.4 121.1 299.9 118.7 294.3 116.8 291.5 116 139.3 116 124.2 118.1 115.2 119.9 109.5 121.6 108.3 122.1 107.3 123 309.4 123Z"],
    ["#209a47", "M320.3 129 307.3 122 108.6 122 107.5 122.7 107.1 123.3 107 123.9 107.3 124.4 108 125 127 123 118.3 129Z"],
    ["#169245", "M330.4 135 318.6 128 119.8 128 114 132 111 135Z"],
    ["#159444", "M340.3 141 328.7 134 112 134 105 141Z"],
    ["#199a43", "M350.2 147 338.6 140 106 140 99 147Z"],
    ["#1c9f43", "M360.4 153 348.5 146 100 146 99 147 94 147 86 153Z"],
    ["#1fa542", "M369 158 358.6 152 87.3 152 82 156 79.9 159 374 159Z"],
    ["#2baf45", "M406.1 165 386.5 162.2 376 161 374 159 369 158 80.6 158 75.6 165Z"],
    ["#41be4b", "M438.1 171 417.3 166.9 399.5 164 76.3 164 71.2 171Z"],
    ["#55cd51", "M457.9 176 452.7 174.3 449.9 173.6 433.5 170 72 170 66.3 177 460.3 177Z"],
    ["#3fc24b", "M470 183 466.8 180.5 462.6 178.1 457.9 176 67.1 176 63 181 62.2 183Z"],
    ["#28b745", "M475.3 189 472 184.8 468.8 182 62.6 182 61 186 63 187 62.9 189Z"],
    ["#18ad41", "M479.8 195 474.6 188 62.9 188 62.6 195Z"],
    ["#16a841", "M479 194 62.6 194 62.3 201 484.2 201Z"],
    ["#14a340", "M485 202 483.5 200 62.3 200 62 206 60.6 207 486.4 207Z"],
    ["#139e40", "M486.1 206 62 206 52.9 212.7 52.9 213 488 213Z"],
    ["#119940", "M487 218 488 213 487.7 212 53.9 212 52.9 212.7 53.1 219 487.4 219Z"],
    ["#0f9440", "M53.2 225 488.5 225 487.9 221 487 218 53 218Z"],
    ["#0e8f3f", "M53.5 231 488.3 231 488.6 225.9 488.4 224 53.2 224Z"],
    ["#0c8a3f", "M53.9 237 487.2 237 488 233.3 488.4 230 53.5 230Z"],
    ["#0a853f", "M54 239 54.8 241 56 243 485.4 243 487.5 236 53.8 236Z"],
    ["#09803f", "M55.4 242 57.7 245.2 61.8 249 486.4 249 485 244 485.7 242Z"],
    ["#077b3e", "M60.6 248 65.5 251.7 69 254 76 255 162.1 255 193 253 304.3 255 489.4 255 487 251 486.1 248Z"],
    ["#05763e", "M76 255 77.6 260.5 177.6 254 69 254ZM360 256 485.9 258.9 490 258 490 256 488.8 254 248.7 254Z"],
    ["None", "M77.6 260.5 84.9 260 77.4 260Z"],
    ["#112334", "M155 117 159 117 157.2 113.9 156 114 139 84 138 84 154 114 153.4 114.1Z"],
    ["#112134", "M117.5 124 127 123 125.6 124 126 124 102 144 99 147 98.4 147 90 154 116 156 151 126 292 130 297 131.2 303.3 133.5 315.5 139.2 330.8 147.7 342.7 154.7 356 163 369 162 318 130 314.9 128.2 308.5 125 302.2 122.4 299 121.2 292.5 119.4 286.1 118.1 282.8 117.6 276.3 117.1 241.6 116.2 212.6 115.9 185.9 116.3 161.7 117.3 139.7 118.9 120.2 121.2 107.1 123.3 107 123.9 107.1 124Z"],
    ["#a2e779", "M124.7 119.4 135 118.3 145.7 117.3 168.1 115.8 191.9 114.8 204.3 114.5 230.3 114.3 257.7 114.6 275.9 115.1 279.7 115.3 287.1 116.1 290.7 116.8 297.5 118.5 300.7 119.5 303.9 120.7 307 122.1 310 123.5 312.9 125.1 315.7 126.9 318.5 128.9 370.5 160.9 371.5 159.1 370 158.2 369 158 357.7 151.4 323.7 131 317.2 127.2 311.1 123.9 305.4 121.1 299.9 118.7 294.3 116.8 288.6 115.2 282.6 114.1 276.1 113.4 269 113 257.8 112.6 243.9 112.4 217.1 112.3 204.3 112.5 179.7 113.3 156.5 114.5 141.4 115.7 127.9 117.6 120.8 118.7 115.2 119.9 110.3 121.3Z"],
    ["#24434c", "M98 148L124 126 146 124 117 149Z"],
    ["#1c3149", "M124 159L126 153 148 128Q152 123 161 123L266 122Q289 122 306 132L355 164 331 166Z"],
    ["#0c1828", "M331 167 355.1 165 355.5 164.8 355.9 164.5 356 164 355.9 163.5 355.5 163.2 306.5 131.2 301.5 128.5 296.1 126.2 290.6 124.3 287.7 123.5 281.9 122.3 278.8 121.8 275.7 121.5 269.3 121.1 266 121 161 122 157.3 122.2 154.9 122.7 152.9 123.3 151 124.2 149.4 125.3 147.9 126.6 125.2 152.3 123.1 158.7 123 159.1 123.2 159.6 123.5 159.9 124 160ZM126.9 153.5 149.3 128 151.2 126.4 152.8 125.5 154.5 124.9 156.5 124.4 158.6 124.1 161 124 269.2 123.1 275.5 123.5 278.5 123.8 284.4 124.8 287.3 125.5 292.8 127.1 295.4 128 300.6 130.2 305.5 132.9 352 163.2 331 165 125.4 158Z"],
    ["#172238", "M126 157L148 130 150 158ZM212 123H240L247 162H218Z"],
    ["#668291", "M159 157L178 134H193L177 158ZM264 160L284 132 296 135 276 161Z", 0.43],
    ["#91d587", "M333 165.5 120 158.5 120 159.5 333 166.5Z"],
    ["#a3e672", "M79 171Q147 168 160 178L182 194Q186 186 203 188L365 195Q421 174 468 203Q452 183 422 181L327 176 115 170Z", 0.5],
    ["#cdf5ac", "M93.9 171.8 105.1 172.1 119.8 172.8 124.2 173.2 132 174.1 138.8 175.3 141.8 176 142.2 174 135.9 172.7 132.3 172.1 124.4 171.2 115.3 170.5 99.7 169.9 87.9 169.8 75 170 75 172ZM397.3 180.3 414.1 181.7 421.4 182.5 428.1 183.5 434.1 184.5 439.4 185.7 444 186.9 447.8 188.2 451 189.7 453.5 191.1 455.3 192.8 456.7 191.2 454.6 189.5 452 187.9 448.5 186.4 444.5 185 439.8 183.7 434.4 182.6 428.4 181.5 421.7 180.6 414.3 179.7 406.2 179 388 177.8 367 177 367 179 377.8 179.3Z"],
    ["#108643", "M160 253 161 221 148 202 140.8 198.5 133.8 195.7 127 193.6 120.3 192.2 113.9 191.5 107.6 191.5 101.5 192.2 95.6 193.7 89.9 195.8 84.3 198.6 79 202.2 73.8 206.4 68.8 211.4 64 217 64 250.7 67.4 253ZM468 255 468 226 450 203 442.9 199.2 436 196.2 429.2 194 422.6 192.5 416.1 191.7 409.7 191.7 403.5 192.5 397.4 194 391.5 196.3 385.7 199.3 380.1 203.1 374.6 207.7 369.2 212.9 364 219 364 255Z"],
    ["#115335", "M120.7 159 119.6 162.2 118.7 165.2 118 168.3 117.4 171.4 117.1 174.4 117 177.5 117.1 180.5 117.4 183.5 117.8 186.4 118.5 189.4 119.4 192.3 120.4 195.2 121.6 194.8 120.5 191.9 119.7 189.1 119.1 186.2 118.6 183.3 118.3 180.4 118.3 177.5 118.4 174.5 118.7 171.6 119.2 168.6 119.9 165.6 120.8 162.5 121.8 159.5 123.1 156.4 124.6 153.3 123.4 152.7 122 155.9ZM235.9 179.7 237.1 190 237.5 195.5 238.1 207.3 238.2 213.6 238.2 227 238 234.1 237.4 249 238.6 249 239.3 234.1 239.5 227 239.5 213.6 239.1 201.2 238.3 189.9 237.8 184.5 236.4 174.7 235.6 170.1 224.6 120.9 223.4 121.1 234.3 170.4ZM362.2 177.4 363.4 182.3 364.2 187.8 364.6 194 364.6 200.9 364.3 208.4 363.5 216.6 362.3 225.4 360.7 234.9 358.8 245.1 356.4 255.9 357.6 256.1 360 245.3 362 235.1 363.5 225.6 364.7 216.7 365.5 208.5 365.9 200.9 365.9 194 365.5 187.7 364.6 182.1 363.4 177.1 361.8 172.7 359.7 168.9 357.3 165.9 354.4 163.5 353.6 164.5 356.4 166.8 358.7 169.7 360.6 173.2Z"],
    ["#1c2a39", "M164 255L197 245 335 248 360 254 367 264H161Z"],
    ["#455166", "M174 255L196 249 336 252 352 256Z"],
    ["#1d2735", "M469 245 467.6 233 463.7 221.6 457.2 211.3 448.7 202.8 438.4 196.3 427 192.4 415 191 403 192.4 391.6 196.3 381.3 202.8 372.8 211.3 366.3 221.6 362.4 233 361 245 361 264 452.9 264 454 261 467 263 469 262.6ZM160.8 267 162 265 169 265 169 245 168.2 232.9 164.7 221.3 158.8 210.8 150.6 201.8 140.7 194.9 129.5 190.4 117.5 188.5 105.4 189.3 93.8 192.8 83.3 198.7 74.3 206.9 67.4 216.8 62.9 228 61 240 61 248.3 63.9 250.6 69 254 76 255 77.2 259.4 78.7 263.4 80.3 267Z"],
    ["#0d1523", "M464 248 462.8 237.1 459.1 226.7 453.3 217.4 445.6 209.7 436.3 203.9 425.9 200.2 415 199 404.1 200.2 393.7 203.9 384.4 209.7 376.7 217.4 370.9 226.7 367.2 237.1 366 248 366 264 452.9 264 454 261 464 262.5ZM159 270 162 265 164 265 164 248 162.8 237.1 159.1 226.7 153.3 217.4 145.6 209.7 136.3 203.9 125.9 200.2 115 199 104.1 200.2 93.7 203.9 84.4 209.7 76.7 217.4 70.9 226.7 67.2 237.1 66 248 66 252.1 69 254 76 255 77.2 259.4 78.7 263.4 80.4 267.2 82 270Z"],
    ["#75ce6d", "M376.5 207.8 381 203.7 385.9 200.2 391.2 197.4 397 195.2 403.2 193.7 409.8 192.9 416.9 192.7 424.5 193.2 432.5 194.4 440.9 196.2 449.8 198.7 450.2 197.3 441.3 194.8 432.8 192.9 424.7 191.7 417 191.2 409.8 191.4 402.9 192.2 396.5 193.8 390.6 196 385.1 198.9 380 202.6 375.4 206.8 371.3 211.8 367.6 217.4 364.3 223.7 365.7 224.3 368.9 218.1 372.5 212.7ZM165.2 224.6 163.4 219.6 161.1 215 158.5 210.8 155.4 207 152 203.7 148.2 200.8 143.9 198.3 139.3 196.2 134.3 194.6 128.9 193.4 123.1 192.6 117 192.3 117 193.7 123 194.1 128.7 194.9 133.9 196 138.8 197.6 143.2 199.6 147.3 202 151 204.8 154.3 208 157.3 211.7 159.8 215.7 162 220.2 163.8 225.1 165.2 230.4 166.3 236.1 167.7 235.9 166.7 230.1Z"],
    ["#151d2b", "M73 187 86 165 104 147 94 147 90 150 77 163 72 170 63 181 61 186 63 187 63 187.8Z"],
    ["#152234", "M458 181Q476 187 482 201L467 198Z"],
    ["#122230", "M475 243 485.2 244.8 485 244 487.1 237.4 488 233.3 488.5 229.5 488.5 224.2 487.9 221 487 218 487.2 217 475 217Z"],
    ["#f3faff", "M483 225 483 233 485 233 485 224 484.9 223.5 484.5 223.1 484 223 478 223 477.5 223.1 477.1 223.5 477 224 477 241 479 241 479 225Z"],
    ["#364451", "M478.3 260.5 490 258 490 256 487 251 472 251 464 260Z"],
    ["#0b6335", "M241 182Q255 175 271 183L267 187H246Z"],
    ["#71cd6e", "M265.8 183.3 266.3 182.8 266.5 182 266.3 181.2 265.8 180.7 265 180.5 247 180.5 246.2 180.7 245.7 181.2 245.5 182 245.7 182.8 246.2 183.3 247 183.5 265 183.5Z"],
    ["#102130", "M316 167L326 158Q317 145 330 147Q344 149 345 160L361 164 359 169 334 166Z"],
    ["#bcc8ce", "M323 154Q326 143 341 155Z"],
    ["#ef3a32", "M63 183L69 175 76 175 71 183ZM75 169L93 150H99L81 169Z"],
    ["#fff5cf", "M462 184L476 191 481 198 470 195Z"],
    ["#121c2c", "M75 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0ZM375 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z"],
    ["#354153", "M84 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0ZM384 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z"],
    ["#bcc8ce", "M85 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0ZM385 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z"],
    ["#101825", "M87 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0ZM387 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z"],
    ["#bcc8ce", "M114 219 116 219 117 230 113 230ZM125.2 220.8 127 221.6 123.7 232.1 120 230.6ZM134.8 226.8 136.2 228.2 129.1 236.7 126.3 233.9ZM141.4 236 142.2 237.8 132.4 243 130.9 239.3ZM144 247 144 249 133 250 133 246ZM142.2 258.2 141.4 260 130.9 256.7 132.4 253ZM136.2 267.8 134.8 269.2 126.3 262.1 129.1 259.3ZM127 274.4 125.2 275.2 120 265.4 123.7 263.9ZM116 277 114 277 113 266 117 266ZM104.8 275.2 103 274.4 106.3 263.9 110 265.4ZM95.2 269.2 93.8 267.8 100.9 259.3 103.7 262.1ZM88.6 260 87.8 258.2 97.6 253 99.1 256.7ZM86 249 86 247 97 246 97 250ZM87.8 237.8 88.6 236 99.1 239.3 97.6 243ZM93.8 228.2 95.2 226.8 103.7 233.9 100.9 236.7ZM103 221.6 104.8 220.8 110 230.6 106.3 232.1ZM414 219 416 219 417 230 413 230ZM425.2 220.8 427 221.6 423.7 232.1 420 230.6ZM434.8 226.8 436.2 228.2 429.1 236.7 426.3 233.9ZM441.4 236 442.2 237.8 432.4 243 430.9 239.3ZM444 247 444 249 433 250 433 246ZM442.2 258.2 441.4 260 430.9 256.7 432.4 253ZM436.2 267.8 434.8 269.2 426.3 262.1 429.1 259.3ZM427 274.4 425.2 275.2 420 265.4 423.7 263.9ZM416 277 414 277 413 266 417 266ZM404.8 275.2 403 274.4 406.3 263.9 410 265.4ZM395.2 269.2 393.8 267.8 400.9 259.3 403.7 262.1ZM388.6 260 387.8 258.2 397.6 253 399.1 256.7ZM386 249 386 247 397 246 397 250ZM387.8 237.8 388.6 236 399.1 239.3 397.6 243ZM393.8 228.2 395.2 226.8 403.7 233.9 400.9 236.7ZM403 221.6 404.8 220.8 410 230.6 406.3 232.1Z"],
    ["#404e5b", "M95.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0ZM395.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0Z"],
    ["#bcc8ce", "M96.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0ZM396.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z"],
    ["#172333", "M104 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM404 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z"],
    ["#a2afb7", "M107 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM407 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z"],
    ["#132030", "M110 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM410 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"],
    ["#ffffff", "M115 244l2 4-2 4-2-4ZM115 245.8l-1.1 2.2 1.1 2.2 1.1-2.2ZM415 244l2 4-2 4-2-4ZM415 245.8l-1.1 2.2 1.1 2.2 1.1-2.2Z"],
  ];
  // The car drawn when a vehicle has no picture, its rear bumper at `x`, `w` wide, its wheels on `y`.
  const dhCityCar = (x, y, w) => {
    const k = w / 437;
    const parts = DH_CITY_CAR.map(([fill, d, opacity]) => `<path d="${d}" fill="${fill}"${opacity ? ` opacity="${opacity}"` : ""}/>`);
    return `<g transform="translate(${(x - 53 * k).toFixed(2)} ${(y - 288 * k).toFixed(2)}) scale(${k.toFixed(4)} ${k.toFixed(4)})">${parts.join("")}</g>`;
  };
  const streetLamp = (v, x, night) =>
    (night ? `<circle cx="${x + 7.6}" cy="40" r="16" fill="#ffd27a" opacity="0.3"/>` : "") +
    `<rect x="${x}" y="38" width="1.4" height="42" fill="${v.pole}"/>` +
    `<path d="M${x + 0.6} 39 Q${x + 0.6} 36 ${x + 4.6} 36 H${x + 8.6}" fill="none" stroke="${v.pole}" stroke-width="1.2"/>` +
    `<rect x="${x + 4.6}" y="36" width="7" height="2.4" rx="1" fill="${v.pole}"/>` +
    `<rect x="${x + 5.6}" y="38.2" width="5" height="1.2" rx="0.6" fill="${v.bulb}"/>`;
  // A value inside a list item (a car's `home`, a person's `state`): a template (rendered by the banner), an entity id
  // (its state) or a literal.
  const readValue = (v, hass, val) => {
    if (v == null) return undefined;
    if (isTemplate(v)) return val ? val(v) : undefined;
    if (typeof v === "string" && ENTITY_ID.test(v)) return hass?.states?.[v]?.state;
    return v;
  };
  // Where each picture parks on the road (x of its 124 × 66 box, as in ha-vehicle-card), for one to three vehicles.
  const PARKING = { 1: [1150], 2: [1066, 1196], 3: [1000, 1116, 1232] };
  // The vehicles of the cars scene: a list of picture entities (image.*, or any entity with an entity_picture, e.g.
  // the device tracker), picture URLs, { picture } objects, or { model, paint } ones (a car of the catalogue; `car` was its name in 2.6.0); or a
  // number of plain cars. At most three.
  const vehicleList = (raw, hass, val) => {
    const picture = (v) => {
      if (v && typeof v === "object") return picture(v.picture ?? v.entity ?? v.image);
      // (an entity id of a tracker or sensor without a picture gives no picture: the plain car is drawn)
      if (typeof v !== "string" || !v) return null;
      if (ENTITY_ID.test(v)) return hass?.states?.[v]?.attributes?.entity_picture || null;
      return /^(https?:\/\/|\/)/.test(v) ? v : null;
    };
    // An object can also tell whether the car is at home ({ home: device_tracker / binary sensor / template value })
    // and whether its tank is low ({ low: … }), for the driveway and station layouts.
    const flag = (v) => readValue(v, hass, val);
    const text = (v) => (val && isTemplate(v) ? val(v) : v);
    if (Array.isArray(raw))
      return raw.slice(0, 3).map((v) => {
        const o = v && typeof v === "object" ? v : {};
        const home = flag(o.home);
        return { car: text(o.model ?? o.car), paint: text(o.paint), img: picture(v), away: home !== undefined && !(home === "home" || truthy(home)), low: truthy(flag(o.low)) };
      });
    const n = Math.max(1, Math.min(3, Number.parseInt(raw ?? 2, 10) || 2));
    return Array.from({ length: n }, () => ({ img: null, away: false, low: false }));
  };

  // The Energy scene's meter between two pylons: today's Tempo color on its screen, a flash when power is drawn.
  const energyMeter = (c, st, p, mode, narrow) =>
    sun(c, narrow, 880, 30, 14) + cloudBank(1194, 17, .85) +
    hills(c, "M0 74 Q250 60 500 70 T1000 66 T1400 70 V90 H0z") +
    `<path d="M966 30 C1080 48 1190 48 1286 30 M994 30 C1100 52 1200 52 1314 30" fill="none" stroke="${c.line}" stroke-width="1"/>` +
    pylon(c, 980) +
    pylon(c, 1300) +
    tree(c, 1047, 62, 11) + bush(1208, .83) +
    '<path d="M1103 86V65H1118M1163 65H1176V86" fill="none" stroke="#536379" stroke-width="4"/>' +
    `<rect x="1112" y="47" width="56" height="39" rx="6" fill="url(#dh-appl)" stroke="${c.line}"/>` +
    '<rect x="1117" y="52" width="46" height="18" rx="3" fill="#192a41"/>' +
    `<rect x="1119" y="54" width="42" height="14" rx="2" fill="${tempoColor(st.tempo, mode, c)}"/>` +
    '<path d="M1122 64h36" stroke="#fff" opacity=".8" stroke-dasharray="1 3" stroke-width="3"/><path d="M1122 56h17l-5 5h-12Z" fill="#fff" opacity=".28"/>' +
    `<path d="M1119 76h11m-11 3h11m20 -3h11m-11 3h11" stroke="${c.line}" stroke-linecap="round"/>` +
    `<path class="${truthy(st.power) ? "pulse" : ""}" d="M1141 71h5l-5 5h4l-9 9 2 -7h-3Z" fill="${truthy(st.power) ? p.amber : c.line}"/>` +
    lawn();

  // ---- The Energy panel's layouts (scene_state.layout: overview, electricity, now) ----
  const energyLayout = (v) => {
    const s = String(v ?? "").toLowerCase();
    if (/overview|ensemble|vue/.test(s)) return "overview";
    if (/electric|élec|elec/.test(s)) return "electricity";
    if (/now|live|maintenant|direct|power/.test(s)) return "now";
    return null;
  };
  const numOf = (v) => {
    if (v == null || v === "" || typeof v === "boolean") return null;
    const n = Number(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : null;
  };
  // A value with its unit (the entity's own, else the given one); text (a template's result) as it is.
  const amount = (v, unit, hass) => {
    const n = numOf(v);
    if (n === null) return v == null || v === "" ? "" : String(v);
    const lang = hass?.locale?.language || hass?.language || "en";
    const a = Math.abs(n);
    const digits = a >= 100 ? 0 : a >= 10 ? 1 : 2;
    let text;
    try {
      text = n.toLocaleString(lang, { maximumFractionDigits: digits });
    } catch {
      text = String(Math.round(n * 10 ** digits) / 10 ** digits);
    }
    return unit ? `${text} ${unit}` : text;
  };
  const svgText = (x, y, text, fill, size = 10.5, anchor = "middle") =>
    text ? `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="${anchor}" font-family="inherit">${esc(text)}</text>` : "";
  const housePlain = (c, x, lit, solar = false) => house(c, { x, lit, solar });
  const solarPanels = (x, y, n, dark) => {
    const edge = dark ? "#4d6694" : "#9db4da";
    return Array.from({ length: n }, (_, i) =>
      `<g transform="translate(${x + i * 22} ${y})" stroke="${edge}"><path d="M2 -1H16M5 0L9 -8L13 0" fill="none" stroke-width="1.5"/><path d="M0 -8H18L14 -18H4Z M9 -8V-18 M5 -8L7 -18 M13 -8L11 -18 M2 -13H16" fill="#10479d" stroke-width=".8"/></g>`
    ).join("");
  };
  // Dots running along a wire (an animated dash pattern): reversed when the power goes the other way.
  const flowLine = (d, color, reverse) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.6" opacity="0.35"/>` +
    `<path class="flow${reverse ? " rev" : ""}" d="${d}" fill="none" stroke="${color}" stroke-width="5"/>`;
  // On phones only the right end of the band shows, under the title and the buttons: the layouts keep the house
  // where the other scenes have it (as on the Home scene) and leave out the wires and the values (the subtitle and
  // the status pill carry them).
  const has = (v) => v != null && v !== "";
  // A home battery filled to its charge, red under 20 %, amber under 50 %.
  const batteryBox = (c, p, x, pct) => {
    const h = Math.round((Math.max(0, Math.min(100, pct)) / 100) * 21);
    return (
      `<rect x="${x}" y="60" width="18" height="26" rx="3" fill="url(#dh-appl)" stroke="${c.line}"/><rect x="${x + 5}" y="57" width="8" height="3" fill="url(#dh-line)"/>` +
      `<rect x="${x + 4}" y="${83 - h}" width="10" height="${h}" rx="1" fill="${pct < 20 ? p.red : pct < 50 ? p.amber : p.green}"/>` +
      `<path transform="translate(${x} 0)" d="M4 67h10M4 72h10M4 77h10" stroke="${c.appl}" opacity=".8"/>`
    );
  };
  const linky = (x, tempo) =>
    `<g transform="translate(${x} 0)"><rect y="60" width="16" height="24" rx="3" fill="url(#dh-leaf)" stroke="#517b3c"/><rect x="2" y="64" width="12" height="7" rx="1" fill="${tempo}" stroke="#273d37"/><path d="M4 76h3m2 0h3m-7 4h6" stroke="#294338" stroke-width="2"/></g>`;

  const ENERGY_LAYOUTS = {
    // Overview: the grid line to the house, the gas meter and the water tap, each with today's use.
    overview: (c, st, p, _mode, hass, narrow) =>
      sun(c, narrow, 860, 28, 13) + cloudBank(1320, 17, .88) +
      hills(c, "M0 74 Q250 60 500 70 T1000 66 T1400 70 V90 H0z") +
      (narrow
        ? housePlain(c, 1094, st.lights === undefined || truthy(st.lights)) +
          (has(st.gas)
            ? `<path d="M1204 86 V74 H1214" fill="none" stroke="${p.amber}" stroke-width="3"/><rect x="1212" y="64" width="16" height="14" rx="2" fill="url(#dh-appl)" stroke="${c.line}"/><circle cx="1220" cy="71" r="3.5" fill="none" stroke="${p.amber}" stroke-width="1.5"/>`
            : "") +
          (has(st.water) ? `<path d="M1236 86 V64 H1246" fill="none" stroke="${p.cyan}" stroke-width="3"/><path d="M1246 70 q-4 6 0 8 q4 -2 0 -8z" fill="${p.cyan}"/>` : "")
        : pylon(c, 960) +
          `<path d="M960 30 C1010 40 1050 44 1102 56" fill="none" stroke="${c.line}" stroke-width="1"/>` +
          housePlain(c, 1100, st.lights === undefined || truthy(st.lights)) +
          svgText(1018, 22, amount(st.electricity, st.units?.electricity ?? "kWh", hass), c.text) +
          (has(st.gas)
            ? `<path d="M1216 86 V70 H1240 M1222 70v-6m-4 0h8" fill="none" stroke="${p.amber}" stroke-width="3"/><rect x="1238" y="60" width="18" height="16" rx="2" fill="url(#dh-appl)" stroke="${c.line}"/><circle cx="1247" cy="68" r="4" fill="none" stroke="${p.amber}" stroke-width="1.6"/>` +
              svgText(1247, 52, amount(st.gas, st.units?.gas ?? "m³", hass), c.text)
            : "") +
          (has(st.water)
            ? `<path d="M1280 86 V62 H1296 V66 M1286 62v-5m-5 0h10" fill="none" stroke="${p.cyan}" stroke-width="3"/><path d="M1296 70 q-4 6 0 8 q4 -2 0 -8z" fill="${p.cyan}"/>` +
              svgText(1300, 54, amount(st.water, st.units?.water ?? "L", hass), c.text)
            : "")) +
      lawn(),
    // Electricity: the grid to the house, the Linky on its wall in today's Tempo color, solar panels and battery.
    electricity: (c, st, p, mode, hass, narrow) => {
      const tempo = tempoColor(st.tempo, mode, c);
      const label = [st.tempo, st.period].filter(has).join(" · ");
      const solar = has(st.solar) && (numOf(st.solar) === null ? truthy(st.solar) : true);
      const battery = numOf(st.battery);
      return (
        sun(c, narrow, 900, 26, 13) + cloudBank(1296, 22, .82) +
        hills(c, "M0 74 Q250 60 500 70 T1000 66 T1400 70 V90 H0z") +
        (narrow
          ? housePlain(c, 1094, st.lights === undefined || truthy(st.lights), solar) +
            linky(1072, tempo) +
            (battery !== null ? batteryBox(c, p, 1214, battery) : "")
          : pylon(c, 980) +
            `<path d="M980 30 C1030 40 1060 46 1100 60" fill="none" stroke="${c.line}" stroke-width="1"/>` +
            housePlain(c, 1110, st.lights === undefined || truthy(st.lights), solar) +
            linky(1088, tempo) +
            svgText(1014, 20, label, has(st.tempo) ? tempo : c.text) +
            (battery !== null ? batteryBox(c, p, 1232, battery) + svgText(1241, 52, amount(battery, st.units?.battery ?? "%", hass), c.text, 10) : "")) +
        lawn()
      );
    },
    // Now: power running from the grid and the panels to the house (back to the grid when exporting), the total on the roof.
    now: (c, st, p, mode, hass, narrow) => {
      const grid = numOf(st.grid);
      const solar = numOf(st.solar);
      const unit = st.units?.grid || st.units?.solar || st.units?.total || "kW";
      const total = has(st.total) ? st.total : grid !== null && solar !== null ? grid + solar : grid ?? solar;
      const gridOn = grid === null ? truthy(st.grid) : Math.abs(grid) > 0;
      const solarOn = solar === null ? truthy(st.solar) : solar > 0;
      const showSolar = has(st.solar);
      return (
        sun(c, narrow, 870, 24, 12) + cloudBank(1300, 28, .98) +
        hills(c, "M0 74 Q250 60 500 70 T1000 66 T1400 70 V90 H0z") +
        (narrow
          ? housePlain(c, 1094, true) +
            (showSolar ? solarPanels(1206, 86, 2, mode === "dark") : "") +
            (showSolar && solarOn ? flowLine("M1206 74 C1200 74 1196 72 1192 72", p.green) : "")
          : pylon(c, 940) +
            (showSolar ? solarPanels(1010, 86, 3, mode === "dark") : "") +
            housePlain(c, 1150, true) +
            (gridOn ? flowLine("M940 30 C1000 40 1080 50 1152 62", grid !== null && grid < 0 ? p.green : p.amber, grid !== null && grid < 0) : `<path d="M940 30 C1000 40 1080 50 1152 62" fill="none" stroke="${c.line}" stroke-width="1"/>`) +
            (showSolar && solarOn ? flowLine("M1060 68 C1095 66 1120 66 1152 70", p.green) : "") +
            svgText(1030, 22, amount(grid ?? st.grid, st.units?.grid ?? unit, hass), grid !== null && grid < 0 ? p.green : p.amber) +
            (showSolar ? svgText(1032, 64, amount(st.solar, st.units?.solar ?? unit, hass), p.green) : "") +
            (has(total) ? `<rect x="1168" y="24" width="68" height="20" rx="10" fill="${c.glass}"/>${svgText(1202, 38, amount(total, st.units?.total ?? unit, hass), c.text, 11)}` : "")) +
        lawn(showSolar)
      );
    },
  };

  // ---- Rooms (interior scenes): a wall, a floor strip and the room's furniture, its lights and devices ----
  // A window's (or shutter's, garage door's) closed share, 0 (open) to 1 (closed), from a cover state or position (100 = open).
  const closedShare = (v) => {
    if (v == null || v === "") return 0;
    const n = numOf(v);
    if (n !== null) return 1 - Math.max(0, Math.min(100, n)) / 100;
    const s = String(v).toLowerCase();
    if (/closed|ferm|off|false|down/.test(s)) return 1;
    if (/opening|closing/.test(s)) return 0.5;
    return 0;
  };
  // Humid: a humidity of 70 % or more, or an on state (a shower running, a humidity binary sensor).
  const humid = (v) => {
    const n = numOf(v);
    return n === null ? truthy(v) : n >= 70;
  };
  const floorStrip = () =>
    '<rect x="0" y="72" width="1600" height="14" fill="url(#dh-floor)"/><path d="M0 72.5H1600" stroke="#fff" opacity=".35"/>' +
    `<path d="M0 80H1600 ${Array.from({ length: 24 }, (_, i) => `M${70 * i} 72v8m35 0v6`).join(" ")}" stroke="#3b241b" opacity=".14" stroke-width=".8"/>`;
  // The wall and the floor of each room, the same as in the ha-* cards (their `room_type`).
  const ROOM_SURFACES = {
    living_room: ["warm", "parquet"],
    living_dining_room: ["warm", "parquet"],
    bedroom: ["lilac", "parquet"],
    nursery: ["mint", "parquet"],
    kids_room: ["peach", "parquet"],
    teen_room: ["ice", "parquet"],
    guest_room: ["warm", "parquet"],
    kitchen: ["cool", "tiles"],
    dining_room: ["peach", "parquet"],
    bathroom: ["aqua", "tiles"],
    toilet: ["mint", "tiles"],
    hallway: ["hall", "parquet"],
    entryway: ["warm", "tiles"],
    office: ["ice", "parquet"],
    laundry: ["cool", "tiles"],
    garage: ["ice", "concrete"],
    game_room: ["peach", "parquet"],
    home_cinema: ["lilac", "parquet"],
    gym: ["aqua", "concrete"],
    workshop: ["hall", "concrete"],
    cellar: ["stone", "concrete"],
    attic: ["attic", "parquet"],
  };
  // By day and by night.
  const WALL_PAINTS = {
    warm: ["#f6ecdf", "#2a2521", "stripes"], peach: ["#fdebdc", "#30241f", "stripes"], lilac: ["#ece6fb", "#262040", "stripes"], hall: ["#e6efe8", "#232d2b", "stripes"],
    cool: ["#e2f0f3", "#1f2c33", "bricks"], aqua: ["#ddf1f4", "#1a2d35", "bricks"], stone: ["#e4e3df", "#26282d", "bricks"],
    mint: ["#e4f1e7", "#1f2b27"], ice: ["#e6ecfa", "#1e2538"], attic: ["#f4e4c9", "#2c2419", "boards"],
  };
  const FLOOR_PAINTS = { parquet: ["#c08a5b", "#59402c"], tiles: ["#b4bec8", "#46505c"], concrete: ["#98a1ab", "#4b535e"] };
  // The wall goes up to y -60, for a tall band. Its stripes and joints are dashed lines: no pattern, so no id.
  const wallPaint = (name, night) => {
    const [day, dark, cover] = WALL_PAINTS[name];
    let o = `<rect x="0" y="-60" width="1600" height="141" fill="${night ? dark : day}"/>`;
    if (cover === "stripes") o += `<path d="M4 7H1600" stroke="#fff" stroke-width="134" stroke-dasharray="8 8" opacity="${night ? 0.028 : 0.3}"/>`;
    if (cover === "bricks") {
      const rows = (from, x) => Array.from({ length: 8 }, (_, i) => `M${x} ${from + 18 * i}H1600`).join("");
      o += `<g fill="none" stroke="${night ? "#fff" : "#3f6c80"}" opacity="${night ? 0.06 : 0.15}"><path d="${rows(-54.5, 0)}${rows(-63.5, 0)}" stroke-width=".8"/>` +
        `<path d="${rows(-59, 3.6)}${rows(-50, 12.6)}" stroke-width="9" stroke-dasharray=".8 17.2"/></g>`;
    }
    if (cover === "boards") return o + `<path d="${Array.from({ length: 17 }, (_, i) => `M0 ${8 * i - 56}H1600`).join("")}" stroke="${night ? "#000" : "#a9773a"}" opacity="${night ? 0.3 : 0.26}"/>`;
    return o + `<rect x="0" y="73.5" width="1600" height="7" fill="${night ? "#59616f" : "#fff"}"/><path d="M0 74H1600M0 79.3H1600" stroke="#5b6778" opacity=".22"/>`;
  };
  const floorPaint = (name, night) => {
    const color = FLOOR_PAINTS[name][night ? 1 : 0];
    const dark = tint(color, -0.2);
    const line = (y, w, stroke, dash = "", x = 0) => `<path d="M${x} ${y}H1600" stroke="${stroke}" stroke-width="${w}"${dash && ` stroke-dasharray="${dash}"`}/>`;
    const edge = name === "concrete" ? 3 : 1.4;
    return `<rect x="0" y="80" width="1600" height="10" fill="${color}"/>` + line(80 + edge / 2, edge, tint(color, night ? 0.12 : 0.25)) + line(80.4 + edge, 0.8, dark) +
      (name === "parquet" ? line(83.2, 4.4, dark, ".9 45.1", 8) + line(87.7, 4.6, dark, ".9 45.1", 31) + line(85.6, 0.6, dark) : name === "tiles" ? line(86, 8, dark, ".9 23.1", 12) : line(81.5, 3, dark, ".8 33.2", 20));
  };
  // What is behind the panes: `weather` (a weather entity's state) and `sun` (sun.sun: day or night whatever the theme).
  // Without them, a clear sky, by day or by night as the theme.
  const outsideOf = (st, mode) => {
    const w = String(st.weather ?? "").toLowerCase();
    const sun = String(st.sun ?? "").toLowerCase();
    const night = /below/.test(sun) || (!/above/.test(sun) && (mode === "dark" || w === "clear-night"));
    const sky =
      /lightning|thunder|orage/.test(w) ? "storm"
      : /snow|hail|neige|gr[eê]le/.test(w) ? "snow"
      : /rain|pouring|pluie|averse/.test(w) ? "rain"
      : /fog|mist|brouillard|brume/.test(w) ? "fog"
      : /partly|windy|exceptional/.test(w) ? "partly"
      : /cloud|overcast|nuage|couvert/.test(w) ? "cloudy"
      : "clear";
    return { night, sky };
  };
  const windowSky = (x, y, w, h, { night, sky }) => {
    const grey = !/clear|partly/.test(sky);
    const back = night ? (grey ? "#222d40" : "#16223a") : grey ? "#a7b7c7" : "#bcdcf5";
    const cloud = (cx, cy, k) =>
      `<path transform="translate(${cx} ${cy}) scale(${k})" d="M-9 4a4 4 0 0 1 .6 -7.9a6 6 0 0 1 11.2 -1.2a4.6 4.6 0 0 1 6.4 4.6a2.4 2.4 0 0 1 -.6 4.5Z" fill="${night ? "#5b6a84" : grey ? "#eef2f6" : "#ffffff"}"/>`;
    const at = (fx, fy) => [x + w * fx, y + h * fy];
    const [sx, sy] = at(0.72, night ? 0.26 : 0.3);
    const falls = (n, one) => Array.from({ length: h > 50 ? n * 2 : n }, (_, i) => one(x + (((i % n) + 0.6) * w) / n, y + h * ((i % 2 ? 0.34 : 0.5) + (h > 50 ? (i < n ? -0.14 : 0.22) : 0)))).join("");
    return (
      `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="${back}"/>` +
      (grey ? "" : night
        ? `<circle cx="${x + w * 0.3}" cy="${y + h * 0.3}" r="0.9" fill="#ffffff"/><circle cx="${x + w * 0.7}" cy="${y + h * 0.5}" r="0.8" fill="#ffffff"/><circle cx="${sx}" cy="${sy}" r="3.2" fill="#f3eed2"/>`
        : `<circle cx="${sx}" cy="${sy}" r="3.6" fill="#ffd65a"/>`) +
      (sky === "partly" ? cloud(...at(0.5, 0.42), 0.8) : "") +
      (grey && sky !== "fog" ? cloud(...at(0.34, 0.3), 0.95) + cloud(...at(0.7, 0.22), 0.8) : "") +
      (sky === "fog" ? `<path d="M${x + 5} ${y + h * 0.3}H${x + w - 8}M${x + 9} ${y + h * 0.45}H${x + w - 4}M${x + 4} ${y + h * 0.62}H${x + w - 9}M${x + 8} ${y + h * 0.78}H${x + w - 5}" stroke="${night ? "#7d8aa0" : "#f4f7fa"}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>` : "") +
      (sky === "rain" || sky === "storm" ? `<g class="rain" stroke="${night ? "#8fc3ee" : "#2f7fc4"}" stroke-width="1.3" stroke-linecap="round">${falls(6, (fx, fy) => `<path d="M${fx.toFixed(1)} ${fy.toFixed(1)}l-1.4 5"/>`)}</g>` : "") +
      (sky === "snow" ? `<g class="snowfall" fill="#ffffff">${falls(7, (fx, fy) => `<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="1.3"/>`)}</g>` : "") +
      (sky === "storm" ? `<path class="blink" d="M${x + w * 0.52} ${y + h * 0.34}l-5 9h4l-3 8l8 -11h-4l3 -6Z" fill="#ffd23f"/>` : "")
    );
  };
  // A window on the wall, what is outside behind its panes, a roller shutter down to its closed share; its two sashes
  // swung into the room when open. `door`: a French window, glazed down to the floor, `single`:
  // one leaf, narrower, hinged at the left; `rail`: a railing outside, else the ground of a garden.
  const roomWindow = (c, mode, left, top, width, height, shut = 0, { open = false, outside, unit = null, door = false, single = false, rail = true } = {}) => {
    const w = single ? 28 : width;
    const x = left + (width - w) / 2;
    const y = door ? 9 : top;
    const h = door ? 68 : height;
    let railing = "";
    if (door && !rail) {
      const { night = mode === "dark", sky = "clear" } = outside || {};
      const lawn = sky === "snow" ? (night ? "#8f9db3" : "#f3f7fb") : night ? "#23452f" : "#8fbf6b";
      railing = `<path d="M${x} ${y + 50}Q${x + w * 0.45} ${y + 45} ${x + w} ${y + 49}V${y + h}H${x}Z" fill="${lawn}"/><path d="M${x} ${y + 60}H${x + w}V${y + h}H${x}Z" fill="${night ? "#4a4f5a" : "#c9c2b6"}"/><path d="M${x} ${y + 60}H${x + w}" stroke="#000" stroke-opacity=".18" stroke-width=".7"/>`;
    } else if (door) {
      for (let bx = x + 5; bx < x + w - 2; bx += 5) railing += `M${bx} ${y + 43}V${y + h - 2}`;
      railing = `<path d="${railing}M${x + 2} ${y + 43}H${x + w - 2}" stroke="${c.line}" stroke-width="1.3" fill="none" opacity=".85"/>`;
    }
    const sh = Math.round((h - 4) * Math.max(0, Math.min(1, shut)));
    let slats = "";
    for (let yy = y + 2 + 4; yy < y + 2 + sh; yy += 4) slats += `<path d="M${x + 2} ${yy} H${x + w - 2}" stroke="${c.line}" stroke-width="0.6" opacity="0.6"/>`;
    const sash = (hinge, edge) =>
      `<path d="M${hinge} ${y + 1}L${edge} ${y - 3}V${y + h + 2}L${hinge} ${y + h - 1}Z" fill="#cfe8fa" fill-opacity=".45" stroke="url(#dh-appl)" stroke-width="2.4" stroke-linejoin="round"/><path d="M${hinge} ${y + 1}L${edge} ${y - 3}V${y + h + 2}L${hinge} ${y + h - 1}Z M${hinge} ${y + h / 2}L${edge} ${y + h / 2}" fill="none" stroke="${c.line}" stroke-width=".9" stroke-linejoin="round"/>`;
    return (
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#dh-appl)" stroke="${c.line}"/>` +
      `<clipPath id="win-panes-${Math.round(x)}-${y}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}"/></clipPath><g clip-path="url(#win-panes-${Math.round(x)}-${y})">${windowSky(x, y, w, h, outside || outsideOf({}, mode))}${railing}${unit ? outdoorUnit(c, unit.on, x + w - 25, y + h - 20) : ""}</g>` +
      (open ? "" : `<path d="M${x + 4} ${y + 12}l8 -8 M${x + 5} ${y + 16}l11 -11" stroke="#fff" opacity=".38"/><path d="${single ? "" : `M${x + w / 2} ${y + 2} V${y + h - 2}`}${door ? "" : ` M${x + 2} ${y + h / 2} H${x + w - 2}`}" stroke="${c.appl}" stroke-width="${door ? 3.4 : 1.6}"/>${door ? `${single ? "" : `<path d="M${x + w / 2} ${y + 2}V${y + h - 2}" stroke="${c.line}" stroke-width=".7"/>`}<path d="M${single ? x + w - 4 : x + w / 2 + 2.6} ${y + 35}v6" stroke="${c.line}" stroke-width="1.6" stroke-linecap="round"/>` : ""}`) +
      (sh > 0 ? `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${sh}" fill="url(#dh-floor2)"/>${slats}` : "") +
      `<rect x="${x - 3}" y="${y + h}" width="${w + 6}" height="3" rx="1" fill="url(#dh-line)"/>` +
      (open ? (single ? sash(x + 1, x - 14) : sash(x + 1, x - 9) + sash(x + w - 1, x + w + 9)) : "")
    );
  };
  // `window_type: french_window` (also patio_door, door, porte-fenêtre…), glazed down to the floor. Two leaves, one when it says
  // single (or simple), for a window too: `window_single`.
  const isFrenchWindow = (st) => /french|patio|door|porte/i.test(String(st.window_type ?? ""));
  const isSingleLeaf = (st) => /single|simple/i.test(String(st.window_type ?? ""));
  const windowState = (st, mode, p) => ({ door: isFrenchWindow(st), single: isSingleLeaf(st), rail: !/^(false|off|no|none|0)$/i.test(String(st.railing ?? "")), open: truthy(st.window), outside: outsideOf(st, mode), unit: isPortaSplit(st) ? airState(p, st.aircon) : null });

  // ---- Air: a standing fan, an air purifier, a wall air conditioner. Optional: drawn when their key is given. ----
  const given = (v) => v != null && v !== "";
  const standingFan = (c, p, on, x) =>
    `<g transform="translate(${x} 0)"><path d="M14 44V76" stroke="${c.line}" stroke-width="2.6"/><path d="M4 78Q4 74 14 74T24 78Z" fill="url(#dh-line)"/><rect x="11.5" y="52" width="5" height="7" rx="1.5" fill="url(#dh-white)" stroke="${c.line}" stroke-width=".6"/><circle cx="14" cy="55.5" r="1" fill="${on ? p.green : c.line}"/>` +
    `<circle cx="14" cy="32" r="13.5" fill="url(#dh-white)" fill-opacity=".55" stroke="${c.line}" stroke-width="1.4"/>` +
    `<g class="${on ? "spin" : ""}"><circle cx="14" cy="32" r="11.5" fill="none"/>${[0, 120, 240].map((a) => `<path d="M14 32C10 27 10 22 14 20.6C19 21 19.5 27 14 32Z" fill="${on ? p.cyan : c.line}" opacity=".8" transform="rotate(${a} 14 32)"/>`).join("")}</g>` +
    `<circle cx="14" cy="32" r="8" fill="none" stroke="${c.line}" stroke-width=".7" opacity=".7"/><path d="M14 18.5V45.5M.5 32H27.5M4.5 22.5L23.5 41.5M23.5 22.5L4.5 41.5" stroke="${c.line}" stroke-width=".5" opacity=".6"/><circle cx="14" cy="32" r="2.6" fill="url(#dh-line)"/></g>`;
  const purifier = (c, p, on, x) =>
    `<g transform="translate(${x} 0)">` +
    (on ? `<g class="steam" fill="none" stroke="${p.cyan}" stroke-width="1.8" stroke-linecap="round"><path d="M5 34q-3 -4 0 -8t0 -7"/><path d="M11 33q-3 -4 0 -8t0 -7"/><path d="M17 34q-3 -4 0 -8t0 -7"/></g>` : "") +
    `<rect x="0" y="38" width="22" height="40" rx="6" fill="url(#dh-white)" stroke="${c.line}"/><ellipse cx="11" cy="40.5" rx="8" ry="2.2" fill="url(#dh-rack)"/>` +
    `<circle cx="11" cy="49" r="3.6" fill="url(#dh-rack)"/><circle class="${on ? "pulse" : ""}" cx="11" cy="49" r="2" fill="${on ? p.green : c.line}"/>` +
    `<path d="M4 58h14M4 62h14M4 66h14M4 70h14" stroke="${c.line}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1.2 2.6"/></g>`;
  const airConditioner = (c, p, value, x, y = 7) => {
    const { on, color = c.line } = airState(p, value);
    return (
      `<g transform="translate(${x} ${y})">` +
      (on ? `<g class="ac-air" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"><path d="M10 16q-3 3 0 6t0 6"/><path d="M23 16q-3 3 0 6t0 6"/><path d="M36 16q-3 3 0 6t0 6"/></g>` : "") +
      `<rect width="46" height="14" rx="4" fill="url(#dh-white)" stroke="${c.line}"/><path d="M4 5H42" stroke="${c.line}" stroke-width=".7" opacity=".6"/>` +
      `<rect x="4" y="${on ? 10.5 : 11}" width="38" height="${on ? 3 : 1.4}" rx=".7" fill="${on ? "url(#dh-rack)" : c.line}"/><circle cx="40" cy="7.6" r="1.1" fill="${color}"/></g>`
    );
  };
  // The Midea PortaSplit (`aircon_model: portasplit`): its console on casters, the air rising from its top, the hose
  // going out by the window (`win`: its left edge and top) — else by the wall —, its outdoor unit behind the panes.
  const isPortaSplit = (st) => given(st.aircon) && /porta.?split/i.test(String(st.aircon_model ?? ""));
  const airState = (p, value) => {
    const s = String(value ?? "").toLowerCase();
    const on = truthy(value) || /cool|heat|dry|fan|auto/.test(s);
    return { on, color: !on ? undefined : /^heat(ing)?$/.test(s) ? p.red : /dry/.test(s) ? p.amber : p.blue };
  };
  const portaSplit = (c, p, value, x, win) => {
    const { on, color } = airState(p, value);
    const hose = win ? `M${x + 19} 41C${x + 20} 25 ${win.x - 3} 24 ${win.x + 5} ${win.y + 25}` : `M${x + 19} 41C${x + 27} 26 ${x + 22} 19 ${x + 11} 19`;
    return (
      (win ? "" : `<circle cx="${x + 10}" cy="19" r="4.6" fill="url(#dh-line)"/>`) +
      `<path d="${hose}" fill="none" stroke="${c.line}" stroke-width="5.4" stroke-linecap="round"/><path d="${hose}" fill="none" stroke="#f1f4f7" stroke-width="4" stroke-linecap="round"/><path d="${hose}" fill="none" stroke="#8f9aa6" stroke-width="4" stroke-dasharray=".7 1.9" opacity=".7"/>` +
      `<g transform="translate(${x} 0)">` +
      (on ? `<g class="steam" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round"><path d="M4 36q-3 -4 0 -8t0 -7"/><path d="M9.5 35q-3 -4 0 -8t0 -7"/><path d="M15 36q-3 -4 0 -8t0 -7"/></g>` : "") +
      `<circle cx="5" cy="77.5" r="1.9" fill="url(#dh-rack)"/><circle cx="19" cy="77.5" r="1.9" fill="url(#dh-rack)"/><rect x="0" y="38" width="24" height="38" rx="5" fill="url(#dh-white)" stroke="${c.line}"/>` +
      `<path d="M.5 51V43Q.5 38.5 5 38.5H19Q23.5 38.5 23.5 43V51Z" fill="#c3cbd4"/><rect x="3" y="38.3" width="18" height="2.4" rx="1.2" fill="#3a434e"/>${on ? '<rect x="4" y="38" width="16" height="1" rx=".5" fill="#eef1f4"/>' : ""}` +
      `<rect x="7" y="43.5" width="10" height="5" rx="1.2" fill="#1d2632"/>${on ? `<path d="M9 46H12.5" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>` : ""}<circle class="${on ? "pulse" : ""}" cx="20.3" cy="46" r="1" fill="${on ? color : c.line}"/></g>`
    );
  };
  const wallAir = (c, p, st, x, y) => (given(st.aircon) && !isPortaSplit(st) ? airConditioner(c, p, st.aircon, x, y) : "");
  const outdoorUnit = (c, on, x, y) =>
    `<g transform="translate(${x} ${y})"><rect width="21" height="19" rx="2" fill="#f1f4f7" stroke="${c.line}" stroke-width=".8"/><circle cx="11.5" cy="10" r="7" fill="#2b333d"/>` +
    `<g class="${on ? "spin" : ""}" fill="#8b97a4"><circle cx="11.5" cy="10" r="6.5" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 11.5 10)" d="M11.5 10C13 6.7 15.5 5.7 17 7C16.5 9 14 10 11.5 10Z"/>`).join("")}</g><circle cx="11.5" cy="10" r="4" fill="none" stroke="#c3cad2" stroke-width=".4"/></g>`;
  // The optional things standing on the floor, laid out from the scene's left edge outwards.
  const floorRow = (c, p, st, edge, first = [], win = null) => {
    const items = isPortaSplit(st) ? [[24, (x) => portaSplit(c, p, st.aircon, x, win && isSingleLeaf(st) ? { ...win, x: win.x + 5 } : win)], ...first] : [...first];
    if (given(st.purifier)) items.push([22, (x) => purifier(c, p, truthy(st.purifier), x)]);
    if (given(st.fan)) items.push([28, (x) => standingFan(c, p, truthy(st.fan), x)]);
    let left = edge;
    let svg = "";
    for (const [width, draw] of items) {
      left -= width + 10;
      svg += draw(left);
    }
    return { svg, left };
  };
  // Light that fades with the distance, as real light does: `glow` around a source (a lamp, a screen, a neon), `lightCone`
  // under a shade (brighter near the bulb, its edges soft) with the pool it leaves on the floor. Stronger by night.
  const glow = (color, cx, cy, rx, ry, strength = 0.5) => {
    const id = `glow-${Math.round(cx)}-${Math.round(cy)}-${Math.round(rx)}`;
    const stops = [[0, 1], [0.2, 0.62], [0.45, 0.26], [0.7, 0.08], [1, 0]];
    return (
      `<radialGradient id="${id}">${stops.map(([at, k]) => `<stop offset="${at}" stop-color="${esc(color)}" stop-opacity="${(strength * k).toFixed(3)}"/>`).join("")}</radialGradient>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`
    );
  };
  const WARM = "#ffcf70";
  const warmth = (c) => (c.stars ? 0.55 : 0.75);
  const lightCone = (c, x, top, half, bottom, spread, pool = true) => {
    const id = `cone-${Math.round(x)}-${Math.round(top)}`;
    const k = warmth(c);
    const layer = (share) => {
      const w = half + (spread - half) * share;
      return `<path d="M${x - half * share} ${top}L${x - w} ${bottom}Q${x} ${bottom + 5} ${x + w} ${bottom}L${x + half * share} ${top}Z" fill="url(#${id})"/>`;
    };
    return (
      `<linearGradient id="${id}" x2="0" y2="1">${[[0, 0.19], [0.35, 0.09], [0.75, 0.036], [1, 0.014]].map(([at, o]) => `<stop offset="${at}" stop-color="${WARM}" stop-opacity="${(o * k).toFixed(4)}"/>`).join("")}</linearGradient>` +
      Array.from({ length: 8 }, (_, i) => layer(1 - i * 0.085)).join("") +
      glow(WARM, x, top + 1, half * 2.4, 11, 0.7 * k) +
      (pool ? glow(WARM, x, bottom + 5, spread * 1.05, 5.5, 0.5 * k) : "")
    );
  };
  // A ceiling light hanging from the top edge: a cone of warm light when on.
  const ceilingLamp = (c, x, on, len = 14) =>
    `<path d="M${x} 0 V${len}" stroke="${c.line}" stroke-width="1.2"/>` +
    (on ? lightCone(c, x, len + 6, 8, 73, 34) : "") +
    `<path d="M${x - 9} ${len + 7} Q${x} ${len - 4} ${x + 9} ${len + 7}Z" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/>`;
  // A bedside / desk lamp: a shade on a stand, a glow when on.
  const tableLamp = (c, x, y, on) =>
    (on ? glow(WARM, x, y - 9, 27, 24, 0.75 * warmth(c)) : "") +
    `<path d="M${x} ${y} V${y - 6}" stroke="${c.line}" stroke-width="1.6"/><rect x="${x - 5}" y="${y}" width="10" height="2" rx="1" fill="url(#dh-line)"/>` +
    `<path d="M${x - 6} ${y - 6} L${x - 4} ${y - 14} H${x + 4} L${x + 6} ${y - 6}Z" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/>`;
  // "z z Z" rising over a sleeper.
  const sleepZ = (x, y, color) =>
    `<g class="zzz" fill="${color}" font-family="inherit" font-weight="700"><text x="${x}" y="${y}" font-size="8">z</text>` +
    `<text x="${x + 7}" y="${y - 7}" font-size="10">z</text><text x="${x + 16}" y="${y - 16}" font-size="12">Z</text></g>`;
  // An extractor fan in its grille, spinning when on.
  // The bathtub of ha-room-card's lights card, its shower running over the foam (drawn in that card's frame, 80 = floor).
  const bathtub = (mode) => {
    const k = (day, dark) => (mode === "dark" ? dark : day);
    const foam = [[258, 49, 6], [268, 47, 7], [279, 49, 6], [288, 50, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
    return (
      `<g transform="translate(748 -10) scale(1.15)">` +
      `<path d="M224 54h76v10q0 13 -12 13h-52q-12 0 -12 -13Z" fill="${k("#fff", "#aeb8c6")}" stroke="#c3ccd6"/>` +
      `<rect x="220" y="51" width="84" height="5" fill="${k("#fff", "#c4cdd8")}" rx="2.5" stroke="#c3ccd6" stroke-width="0.8"/>` +
      `<path d="M232 77v3M292 77v3" stroke="#8b98a8" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M232 51V26q0 -5 6 -5h6" stroke="#8b98a8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M240 21h10l2 5h-14Z" fill="#8b98a8"/>` +
      `<path d="M241 29v14M245 30v15M249 29v14" stroke="#7cc4ee" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2.5 3"/>` +
      `<g fill="#fff" opacity="0.92" stroke="#cfe6f2" stroke-width="0.6">${foam}</g></g>`
    );
  };
  // The toilet of ha-room-card's lights card, with its paper roll and its brush.
  const toiletSeat = (mode) => {
    const k = (day, dark) => (mode === "dark" ? dark : day);
    const china = k("#fff", "#c4cdd8");
    return (
      `<g transform="translate(817 -11) scale(1.15)">` +
      `<rect x="240" y="28" width="28" height="24" fill="${china}" rx="3" stroke="#b9c5d1"/><rect x="250" y="25" width="8" height="3" fill="#8b98a8" rx="1"/>` +
      `<path d="M234 54h40q1 14 -12 18l2 8h-20l2 -8q-13 -4 -12 -18Z" fill="${china}" stroke="#b9c5d1"/>` +
      `<rect x="232" y="51" width="44" height="4.5" fill="${k("#eef2f5", "#aeb8c6")}" rx="2.2" stroke="#b9c5d1" stroke-width="0.8"/>` +
      `<rect x="290" y="48" width="5" height="5" fill="#8b98a8" rx="1"/><circle cx="298" cy="54" r="7" fill="#fff" stroke="#c3ccd6"/><circle cx="298" cy="54" r="2.2" fill="#c99a68"/>` +
      `<rect x="296" y="58" width="9" height="12" fill="#fff" stroke="#c3ccd6" stroke-width="0.7"/>` +
      `<rect x="310" y="60" width="10" height="20" fill="${k("#dfe5ea", "#8b98a8")}" rx="3"/><path d="M315 60V44" stroke="#a57a4e" stroke-width="2" stroke-linecap="round"/></g>`
    );
  };
  const extractor = (c, x, y, on) =>
    `<circle cx="${x}" cy="${y}" r="9" fill="url(#dh-appl)" stroke="${c.line}"/>` +
    `<g class="${on ? "spin" : ""}"><path d="M${x} ${y} L${x} ${y - 7} A7 7 0 0 1 ${x + 5} ${y - 5}Z M${x} ${y} L${x + 7} ${y} A7 7 0 0 1 ${x + 5} ${y + 5}Z M${x} ${y} L${x} ${y + 7} A7 7 0 0 1 ${x - 5} ${y + 5}Z M${x} ${y} L${x - 7} ${y} A7 7 0 0 1 ${x - 5} ${y - 5}Z" fill="url(#dh-line)"/></g>`;
  const plant = (_c, x, y = 72) =>
    `<rect x="${x - 6}" y="${y - 12}" width="12" height="12" rx="2" fill="url(#dh-clay)"/>` +
    `<g fill="url(#dh-leaf)"><ellipse cx="${x - 5}" cy="${y - 18}" rx="4" ry="7" transform="rotate(-20 ${x - 5} ${y - 18})"/><ellipse cx="${x + 5}" cy="${y - 18}" rx="4" ry="7" transform="rotate(20 ${x + 5} ${y - 18})"/><ellipse cx="${x}" cy="${y - 22}" rx="3.5" ry="8"/></g>` +
    `<path transform="translate(${x} ${y})" d="M-6 -10H6 M0 -13V-26 M-3 -13L-7 -22 M3 -13L7 -22" stroke="#fff" opacity=".45"/>`;
  // A bed seen from the side: headboard on the left, mattress, duvet of the given color, pillows.
  const bed = (c, x, w, duvet, { pillows = 1, foot = true } = {}) =>
    `<rect x="${x}" y="40" width="8" height="36" rx="2" fill="url(#dh-wood)"/>` +
    (foot ? `<rect x="${x + w - 6}" y="56" width="6" height="20" rx="2" fill="url(#dh-wood)"/>` : "") +
    `<rect x="${x + 6}" y="60" width="${w - 10}" height="10" rx="2" fill="url(#dh-paper)"/>` +
    `<rect x="${x + 6}" y="70" width="${w - 10}" height="4" fill="url(#dh-wood)"/>` +
    `<path d="M${x + 6 + w * 0.3} 60 Q${x + 6 + w * 0.3} 54 ${x + 14 + w * 0.3} 54 H${x + w - 8} Q${x + w - 4} 54 ${x + w - 4} 60 V68 H${x + 6 + w * 0.3}Z" fill="${duvet}"/>` +
    `<path d="M${x + w * 0.3 + 12} 57H${x + w - 9} M${x + w * 0.3 + 10} 65H${x + w - 7}" stroke="#fff" stroke-dasharray="3 2" opacity=".55"/>` +
    Array.from({ length: pillows }, (_, i) => `<rect x="${x + 10 + i * 6}" y="${52 - i * 3}" width="22" height="9" rx="4.5" fill="url(#dh-white)" stroke="${c.line}" stroke-width="0.6"/>`).join("") +
    `<rect x="${x + 6}" y="74" width="3" height="4" fill="url(#dh-wood)"/><rect x="${x + w - 7}" y="74" width="3" height="4" fill="url(#dh-wood)"/>`;
  // A colored light (LED strip, neon sign): none when off, the fallback when simply on, else its color (a palette name
  // or a CSS color).
  // (an entity id left as it is, its entity missing, is no color either)
  const lightColor = (raw, mode, fallback) =>
    raw == null || raw === "" || /^(off|false|0|none|unavailable|unknown)$/i.test(String(raw)) || ENTITY_ID.test(String(raw).trim())
      ? null
      : truthy(raw)
        ? fallback
        : colorOf(raw, mode, fallback);
  // A state worth reading: not empty, unknown or unavailable, nor an entity id given back as it is (its entity missing).
  const known = (v) => {
    const s = String(v ?? "").trim().toLowerCase();
    return s !== "" && s !== "unknown" && s !== "unavailable" && s !== "none" && !ENTITY_ID.test(s);
  };
  // A temperature in °C and a wind speed in km/h, from the entity's own unit (°F, K; m/s, mph, kn, ft/s).
  const toCelsius = (n, unit) => (n === null ? null : /°?\s*F$/i.test(unit || "") ? ((n - 32) * 5) / 9 : /^K$/.test(unit || "") ? n - 273.15 : n);
  const WIND_KMH = { "m/s": 3.6, mph: 1.609344, kn: 1.852, kt: 1.852, "ft/s": 1.09728, "km/h": 1 };
  const toKmh = (n, unit) => (n === null ? null : n * (WIND_KMH[String(unit || "").trim().toLowerCase()] ?? 1));
  // How many of `max` things are on: a number (e.g. a count of lights on), or all of them when simply on.
  const countOn = (v, max) => {
    const n = numOf(v);
    if (n !== null) return Math.max(0, Math.min(max, Math.round(n)));
    return truthy(v) ? max : 0;
  };
  const frame = (_c, x, y, w, h, inner) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="url(#dh-wood)"/><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="${inner}"/>`;
  // Soft per-mode colors of the room scenes (duvets, toys, towels).
  const ROOM = {
    light: { duvet: "#b9c4ec", baby: "#f5c9d3", kid: "#f2c94c", kid2: "#e86f5c", kid3: "#5b9bd5", teen: "#6b5bd6", towel: "#5fb8c9", tile: "#d8e4ea", bath: "#ffffff",
      water: "#7ccfe4", glow: "#c4f4ff", cover: "#8fa3b8", felt: "#2f8a58", sofa: "#8fa6c9",
      stone: "#c9ccd2", wine: "#8a2b3a", guest: "#c9dccb", seat: "#7a2e3e", curtain: "#9a3346", cork: "#d8b98a" },
    dark: { duvet: "#3b4470", baby: "#6a4652", kid: "#9a7f2a", kid2: "#8a4337", kid3: "#2f5a82", teen: "#4a3fa0", towel: "#2d6e7a", tile: "#2a333b", bath: "#c9d0db",
      water: "#1f5f73", glow: "#3fb6d4", cover: "#3a4658", felt: "#1d5a3a", sofa: "#3f4d6a",
      stone: "#323843", wine: "#5e1f2a", guest: "#34483a", seat: "#4e1f2a", curtain: "#5a1f2b", cork: "#4d3d2b" },
  };

  // ---- Updates and people (the updates and people scenes) ----
  // How many updates wait: a number (a count of update entities on), else one when simply on.
  const updateCount = (v) => {
    const n = numOf(v);
    if (n !== null) return Math.max(0, Math.round(n));
    return known(v) && truthy(v) ? 1 : 0;
  };
  // A round count badge (99+ beyond, in a smaller type).
  const countBadge = (x, y, n, color) => {
    const text = n > 99 ? "99+" : String(n);
    return `<circle cx="${x}" cy="${y}" r="9" fill="${color}"/>${svgText(x, y + (text.length > 2 ? 2.7 : 3.6), text, "#ffffff", text.length > 2 ? 7.5 : 10.5)}`;
  };
  // The first character of a name (an emoji or an accented letter kept whole), upper case.
  const initialOf = (name) => (Array.from(String(name ?? "").trim())[0] || "?").toUpperCase();
  // A label cut to `max` characters with an ellipsis.
  const shorten = (s, max) => {
    const chars = Array.from(String(s ?? ""));
    return chars.length > max ? `${chars.slice(0, max - 1).join("")}…` : chars.join("");
  };
  // The people of the people scene: person entities (their state: home, not_home or a zone's name; their picture and
  // name), or { entity, name, picture, state, color } objects whose state can be an entity (a device tracker…) or a
  // template. At most six.
  const peopleList = (raw, hass, val) => {
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const pictureOf = (v) => (typeof v === "string" && /^(https?:\/\/|\/)/.test(v) ? v : null);
    return list.slice(0, 6).map((v) => {
      const o = v && typeof v === "object" ? v : { entity: v };
      const e = typeof o.entity === "string" ? hass?.states?.[o.entity] : null;
      const name = String(o.name ?? e?.attributes?.friendly_name ?? o.entity ?? "?");
      const state = String(readValue(o.state, hass, val) ?? e?.state ?? "");
      const s = state.trim().toLowerCase();
      const where = s === "home" ? "home" : !known(state) || s === "not_home" || s === "away" ? "away" : "zone";
      return { name, initial: initialOf(name), picture: pictureOf(o.picture ?? e?.attributes?.entity_picture), where, zone: where === "zone" ? state.trim() : "", color: o.color };
    });
  };

  // The updates scene: a screen on a desk listing the updates (Home Assistant's own first, a progress bar on it while
  // installing, the count in a badge), a refresh arrow that turns while installing, a green tick when all is up to date.
  const updatesDraw = (c, st, p, mode, narrow) => {
    const n = updateCount(st.updates);
    const installing = n > 0 && truthy(st.installing);
    const state = n === 0 ? p.green : installing ? p.blue : p.amber;
    const icons = [p.blue, p.violet, p.amber];
    const row = (i) => {
      const y = 22 + i * 13;
      return (
        (i === 0
          ? `<path d="M1086 ${y + 8} V${y + 3.5} L1090 ${y} L1094 ${y + 3.5} V${y + 8}Z" fill="${p.blue}"/>`
          : `<rect x="1086" y="${y}" width="8" height="8" rx="2" fill="${icons[i]}"/>`) +
        `<rect x="1098" y="${y + 1}" width="${44 - i * 8}" height="2.6" rx="1.3" fill="url(#dh-line)" opacity="0.7"/>` +
        (installing && i === 0
          ? `<rect x="1098" y="${y + 5.4}" width="56" height="2" rx="1" fill="url(#dh-line)" opacity="0.3"/><rect class="progress" x="1098" y="${y + 5.4}" width="56" height="2" rx="1" fill="${p.blue}"/>`
          : "") +
        `<rect x="1160" y="${y}" width="22" height="8" rx="4" fill="${installing && i === 0 ? p.blue : p.amber}"/>` +
        `<path d="M1171 ${y + 6} V${y + 2.4} M1169 ${y + 4} L1171 ${y + 2} L1173 ${y + 4}" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>`
      );
    };
    // (on phones the desk moves left, clear of the right edge of the band)
    return (
      floorStrip() +
      `<g transform="translate(${narrow ? -40 : 0} 0)">` +
      plant(c, 1010, 78) +
      `<rect x="1074" y="12" width="120" height="58" rx="4" fill="url(#dh-rack)"/><rect x="1078" y="16" width="112" height="48" rx="2" fill="${mode === "dark" ? "#1a2030" : "#f4f7fb"}"/>` +
      (n > 0
        ? Array.from({ length: Math.min(n, 3) }, (_, i) => row(i)).join("")
        : `<path d="M1123 40 l7 7 l15.4 -16.8" fill="none" stroke="${p.green}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`) +
      `<path d="M1126 70 L1122 78 H1146 L1142 70" fill="url(#dh-line)"/>` +
      (n > 0 ? countBadge(1192, 14, n, state) : "") +
      `<rect x="1050" y="78" width="200" height="4" rx="1" fill="url(#dh-wood)"/>` +
      `<rect x="1206" y="70" width="18" height="8" rx="2" fill="${ROOM[mode].kid3}"/><path d="M1224 72 q4 0 4 2.5 t-4 2.5" fill="none" stroke="${ROOM[mode].kid3}" stroke-width="1.4"/>` +
      `<g class="${installing ? "spin" : ""}"><path d="M1262 44 a12 12 0 1 1 -3.5 -8.5" fill="none" stroke="${state}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M1260 30 L1259 36 L1253 35" fill="none" stroke="${state}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      `</g>` +
      ground(c.wood)
    );
  };

  // The people scene: a dotted route from the house to the zones' pins (two at most: the second gathers any other
  // zone) and on into the distance; each person's avatar (their picture, else their initial on their color) floats as
  // a pin over where they are, grayed on a cloud when away; the house is lit when someone is home, the count beside it.
  const peopleDraw = (c, st, p, mode, hass, val, narrow) => {
    const people = peopleList(st.people, hass, val);
    const colors = [p.blue, p.violet, p.amber, p.cyan, p.red, p.green];
    const col = (w, i) => colorOf(w.color, mode, colors[i % colors.length]);
    const tagged = people.map((w, i) => ({ w, i }));
    const home = tagged.filter((x) => x.w.where === "home");
    const away = tagged.filter((x) => x.w.where === "away");
    const zones = [];
    for (const x of tagged.filter((t) => t.w.where === "zone")) {
      let z = zones.find((zz) => zz.names.includes(x.w.zone));
      if (!z && zones.length < 2) zones.push((z = { names: [x.w.zone], list: [] }));
      if (!z) {
        z = zones[1];
        if (!z.names.includes(x.w.zone)) z.names.push(x.w.zone);
      }
      z.list.push(x);
    }
    const radius = narrow ? 6 : 12;
    let clip = 0;
    const avatar = (x, y, r, w, color, faded) => {
      const id = `dh-av-${++clip}`;
      return (
        `<g opacity="${faded ? 0.78 : 1}">` +
        `<circle cx="${x}" cy="${y + 1}" r="${r + 1.6}" fill="#122842" opacity=".23"/>` +
        (w.picture
          ? `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>` +
            `<image href="${esc(w.picture)}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>`
          : `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>${svgText(x, y + r * 0.38, w.initial, "#ffffff", r * 1.05)}`) +
        `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#f5faff" stroke-width="1.7"/></g>`
      );
    };
    const bubble = (x, y, { w, i }, faded) => {
      const color = faded ? "#60718a" : col(w, i);
      return `<g class="${faded || narrow ? "" : "drift"}"><path d="M${x - 4} ${y + radius - 1} L${x} ${y + radius + 4} L${x + 4} ${y + radius - 1}Z" fill="${color}"/>${avatar(x, y, radius, w, color, faded)}</g>`;
    };
    const more = (x, y, k) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${c.appl}" stroke="${c.line}" stroke-width="1"/>${svgText(x, y + 3.4, `+${k}`, c.text, narrow ? 7 : 10)}`;
    // A row of avatars centered on x: `max` at most, the rest counted in a "+N" bubble.
    const row = (list, cx, y, max, faded) => {
      const shown = list.length > max ? list.slice(0, max - 1) : list;
      const items = shown.map((x) => (xx) => bubble(xx, y, x, faded));
      if (list.length > shown.length) items.push((xx) => more(xx, y, list.length - shown.length));
      return items.map((draw, k) => draw(cx + (k - (items.length - 1) / 2) * (narrow ? 17 : 28))).join("");
    };
    const pin = (x) =>
      `<g transform="translate(${x} 0)"><ellipse cy="71" rx="10" ry="2.5" fill="#132644" opacity=".22"/>` +
      `<path d="M0 72C-4 66 -11 60 -11 54a11 11 0 0 1 22 0C11 60 4 66 0 72Z" fill="${p.green}" stroke="#f6fffb" stroke-width="1.3"/>` +
      '<circle cy="54" r="5" fill="#fff"/><path d="M-7 51Q-5 46 0 46" fill="none" stroke="#fff" opacity=".55" stroke-linecap="round"/></g>';
    const label = (x, names) => {
      const suffix = names.length > 1 ? ` +${names.length - 1}` : "";
      const text = shorten(names[0], narrow ? 9 - suffix.length : 12) + suffix;
      const w = Math.min(narrow ? 55 : 94, Math.round(Array.from(text).length * (narrow ? 5 : 6) + 12));
      return `<rect x="${x - w / 2}" y="${narrow ? 79 : 73}" width="${w}" height="${narrow ? 10 : 13}" rx="6.5" fill="${c.appl}" stroke="${c.line}" stroke-width=".6"/>` +
        svgText(x, narrow ? 87 : 82.4, text, c.text, narrow ? 8 : 9);
    };
    const zoneX = narrow ? (zones.length > 1 ? [1128, 1186] : [1157]) : (zones.length > 1 ? [1010, 1112] : [1060]);
    const zonePins = zones.map((z, k) => {
      const x = zoneX[k];
      return (narrow ? "" : pin(x)) + label(x, z.names) + row(z.list, x, narrow ? 71 : 22, zones.length > 1 ? 2 : 3, false);
    }).join("");
    const count = (x, y) => home.length
      ? `<rect x="${x - 11}" y="${y - 7}" width="22" height="14" rx="7" fill="${p.green}" stroke="#fff"/>${svgText(x, y + 3.5, String(home.length), "#fff", 10)}`
      : "";
    const landscape = hills(c, "M0 76 Q250 66 500 72 T1000 70 T1400 72 V90 H0z");
    // Reserve the bottom of the narrow band for people, below the toolbar.
    if (narrow) return (
      landscape + ground("url(#dh-lawn)") + '<g transform="translate(-50 0)">' +
      cloudBank(1070, 83, .68) + row(away, 1072, 70, 3, true) +
      `<g transform="translate(1267 64) scale(.25)">${housePlain(c, 0, home.length > 0)}</g>` +
      row(home, 1240, 71, 3, false) + count(1240, 83) + zonePins + "</g>"
    );
    const route = "M920 67C963 66 966 71 1010 71H1112Q1161 71 1196 81";
    return (
      stars(c, [[895, 14, 1], [971, 21, 1.3], [1154, 17, 1], [1317, 27, 1]]) +
      cloudBank(797, 28, .85) + cloudBank(1354, 23, .85) + landscape +
      `<path d="${route}" fill="none" stroke="${c.line}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="${route}" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="4 5"/>` +
      tree(c, 1169, 53, 12) + bush(1260, .66) + tree(c, 1314, 49, 17) +
      cloudBank(918, 60, 1.1) + row(away, 920, 30, 3, true) +
      `<g transform="translate(1190 25) scale(.71)">${housePlain(c, 0, home.length > 0)}</g>` +
      row(home, 1227, 16, 3, false) + count(1278, 57) +
      lawn() + zonePins
    );
  };

  // The combined room keeps the lounge controls and adds a small dining area by the window.
  const diningCorner = (c, on) => {
    const chair = (x, direction) =>
      `<g transform="translate(${x} 0) scale(${direction} 1)"><path d="M0 78V46M15 64V78" stroke="${c.wood}" stroke-width="3"/><rect x="-3" y="43" width="7" height="19" rx="3" fill="url(#dh-teal)"/><rect x="-2" y="61" width="20" height="5" rx="2" fill="url(#dh-teal)"/></g>`;
    return (
      ceilingLamp(c, 986, on, 16) +
      chair(944, 1) + chair(1028, -1) +
      '<rect x="950" y="55" width="72" height="5" rx="2" fill="url(#dh-wood)"/>' +
      `<path d="M966 60l-3 18m43 -18 3 18" stroke="${c.wood}" stroke-width="3"/>` +
      '<path d="M958 54h14m28 0h14" stroke="#fff" stroke-width="2.5"/>' +
      '<path d="M986 49v-9m0 7 -5 -5m5 5 5 -6" stroke="#688941" fill="none"/><circle cx="986" cy="39" r="3" fill="url(#dh-kid2)"/><circle cx="991" cy="41" r="2" fill="url(#dh-kid)"/><path d="M982 46h8q4 9 -4 9t-4 -9" fill="url(#dh-clay)"/>'
    );
  };
  // ---- Appliances (dishwasher, washing machine, dryer) ----
  // Drawn and animated as in ha-smart-appliance-card, from the state of the machine: a programme's state (`run`,
  // `pause`, `delayedstart`, `finished`, `actionrequired`, `error`… and their names in other integrations) or a plain
  // on / off. Null when it is off, inactive or unknown: the machine is then left out of the scene.
  const APPLIANCE_STATES = [
    ["run", /^(run|running|on|true|active|in_use|cleaning|washing|drying|rinsing|spinning)$/],
    ["pause", /^(pause|paused)$/],
    ["delayed", /^(delayed_?start|waiting_to_start|scheduled|delay_wait)$/],
    ["finished", /^(finished|program_ended|completed?|end|done)$/],
    ["alert", /^(action_?required|rinse_hold)$/],
    ["error", /^(error|failure|aborting)$/],
    ["ready", /^ready$/],
  ];
  const applianceState = (v) => {
    const s = String(v ?? "").trim().toLowerCase();
    return APPLIANCE_STATES.find(([, re]) => re.test(s))?.[0] ?? (truthy(v) ? "run" : null);
  };
  // The machine as the scene shows it, from its state key and its door's (`<key>_door`), or null when there is nothing to
  // show (`always`: a machine that belongs to the scene, there even when off).
  const applianceOf = (st, key, always = false) => {
    const state = applianceState(st[key]);
    const open = truthy(st[`${key}_door`]);
    return always || state || open ? { state, open } : null;
  };
  // The state's round badge at the machine's corner: pause bars, a clock with turning hands, a check, an exclamation mark.
  const APPLIANCE_BADGES = {
    pause: '<path d="M-3.4 -5V5M3.4 -5V5" stroke-width="3.4"/>',
    delayed: '<circle r="7" stroke-width="1.8"/><path class="ap-hand slow" d="M0 0V-3.6"/><path class="ap-hand" d="M0 0V-5.4" stroke-width="1.6"/>',
    finished: '<path class="ap-check" d="M-5 .4L-1.6 4L5 -3.8" stroke-width="2.8"/>',
    alert: '<path d="M0 -6V1M0 5.4V5.6" stroke-width="3"/>',
    error: '<path d="M0 -6V1M0 5.4V5.6" stroke-width="3"/>',
  };
  const applianceColor = (c, p, state) =>
    ({ run: p.blue, ready: p.blue, pause: p.amber, delayed: p.violet, finished: p.green, alert: p.amber, error: p.red })[state] || c.line;
  const applianceBadge = (c, color, state, x, y, scale = 1) =>
    APPLIANCE_BADGES[state]
      ? `<g transform="translate(${x} ${y}) scale(${scale})"><g class="ap-badge"><circle r="13" fill="${color}" stroke="${c.white}" stroke-width="2"/><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${APPLIANCE_BADGES[state]}</g></g></g>`
      : "";
  const applianceSparkles = (p, state, points, size = 7) => {
    if (state !== "finished") return "";
    const a = size * 0.72, b = size * 0.28;
    return `<g class="ap-sparkles" fill="${p.green}">${points.map(([x, y]) => `<path d="M${x} ${y - size}l${b} ${a} ${a} ${b} -${a} ${b} -${b} ${a} -${b} -${a} -${a} -${b} ${a} -${b}Z"/>`).join("")}</g>`;
  };
  const applianceClass = ({ state, open }) => `ap ap-${state || "off"}${open ? " ap-open" : ""}`;
  // The machine in an 80 × 94 box as in the card, its feet on the floor.
  // Its door open, it is shown even when off, with the open drawing of the card: the racks over the lowered door, or the
  // empty drum beside the swung porthole.
  const appliance = (c, p, kind, { state, open }, x, { y = 23, scale = 0.62 } = {}) => {
    const color = applianceColor(c, p, state);
    const feet = `<path d="M10 90h9M61 90h9" stroke="${c.line}" stroke-width="4"/>`;
    const led = (lx, w) => `<rect x="${lx}" y="8" width="19" height="8" rx="2" fill="#1d2632"/><rect class="ap-led" x="${lx + 3}" y="10.8" width="${w}" height="2.4" rx="1.2" fill="${color}"/>`;
    const porthole = (inside) =>
      `<circle cx="40" cy="55" r="25" fill="url(#dh-line)"/><circle cx="40" cy="55" r="21" fill="url(#dh-white)"/><clipPath id="ap-${kind}"><circle cx="40" cy="55" r="17"/></clipPath>` +
      `<g clip-path="url(#ap-${kind})">${inside}</g><path d="M28 44a16 16 0 0 1 12 -6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><rect x="62.5" y="50" width="3" height="10" rx="1.5" fill="${c.line}"/>`;
    const body = `<rect x="4" y="2" width="72" height="87" rx="8" fill="url(#dh-appl)" stroke="${c.line}" stroke-width="1.4"/>`;
    const vapor = (cls, y0, stroke) =>
      `<g class="${cls}" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round">${[26, 40, 54].map((vx) => `<path d="M${cls === "ap-heat" ? 40 + (vx - 40) / 2 : vx} ${y0}q-3 -4 0 -8t0 -8"/>`).join("")}</g>`;
    const openDrum = () =>
      `${feet}${body}<path d="M5 21H75" stroke="${c.line}"/><path d="M12 12h14" stroke="${c.line}" stroke-width="3" stroke-linecap="round"/>${led(32, 9)}<circle cx="64" cy="12" r="5" fill="url(#dh-white)" stroke="${c.line}"/>` +
      `<circle cx="42" cy="55" r="23" fill="url(#dh-line)"/><circle cx="42" cy="55" r="19" fill="url(#dh-rack)"/>` +
      `<path d="M42 43h.1M33 49h.1M51 49h.1M36 61h.1M48 61h.1M42 67h.1" stroke="${c.line}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<ellipse cx="11" cy="55" rx="8" ry="24" fill="url(#dh-white)" stroke="${c.line}" stroke-width="1.4"/><ellipse cx="11.5" cy="55" rx="5" ry="18" fill="#5aa9e6" opacity=".8"/>` +
      '<path d="M9.5 42q-1.5 6 0 12" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>';
    const plates = (xs, cy, rx, ry) => xs.map((px) => `<ellipse cx="${px}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join("");
    const openRacks = () =>
      `<rect x="4" y="2" width="72" height="64" rx="8" fill="url(#dh-appl)" stroke="${c.line}" stroke-width="1.4"/>` +
      `<path d="M12 2h56a8 8 0 0 1 8 8v9H4v-9a8 8 0 0 1 8 -8Z" fill="url(#dh-rack)"/>${led(10, 10)}` +
      `<path d="M45 11h.1M52 11h.1M59 11h.1M67 11h.1" stroke="${c.line}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<rect x="9" y="20" width="62" height="45" fill="url(#dh-unit)"/><path d="M11 37h58M11 59h58" stroke="${c.line}" stroke-width="1.8"/>` +
      `<g fill="${c.white}" stroke="${c.line}" stroke-width=".7"><path d="M16 27h7v9h-7ZM27 27h7v9h-7ZM39 25h5v11h-5ZM49 27h7v9h-7ZM60 25h5v11h-5Z"/>${plates([17, 24, 31, 38], 49, 3, 9.5)}${plates([50, 56, 62], 51, 2.6, 7.5)}</g>` +
      `<path d="M4 65h72l4 22H0Z" fill="url(#dh-appl)" stroke="${c.line}" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 68h60l2.4 14H7.6Z" fill="url(#dh-line)" opacity=".4"/>` +
      `<rect x="14" y="87" width="52" height="4" rx="2" fill="${c.line}"/>`;
    const closed = {
      dishwasher: () =>
        `<g class="ap-floor">${glow(color, 40, 91, 44, 7, 1)}</g>` + vapor("ap-steam", 0, p.cyan) + feet + body +
        `<path d="M12 2h56a8 8 0 0 1 8 8v9H4v-9a8 8 0 0 1 8 -8Z" fill="url(#dh-rack)"/>${led(10, 10)}` +
        `<path d="M45 11h.1M52 11h.1M59 11h.1M67 11h.1" stroke="${c.line}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<rect x="14" y="24" width="52" height="5" rx="2.5" fill="url(#dh-line)"/><rect x="10" y="34" width="60" height="45" rx="4" fill="none" stroke="${c.line}" opacity=".6"/>` +
        '<path d="M18 37l20 38M30 37l20 38" stroke="#fff" stroke-width="5" opacity=".2" stroke-linecap="round"/>' +
        `<g class="ap-drops" fill="${p.blue}"><circle cx="24" cy="52" r="2.2"/><circle cx="40" cy="46" r="2.2"/><circle cx="56" cy="52" r="2.2"/><circle cx="32" cy="64" r="2"/><circle cx="48" cy="64" r="2"/></g>`,
      washer: () =>
        `<g class="ap-shake">${feet}${body}<path d="M5 21H75" stroke="${c.line}"/><path d="M12 12h14" stroke="${c.line}" stroke-width="3" stroke-linecap="round"/>${led(32, 9)}<circle cx="64" cy="12" r="5" fill="url(#dh-white)" stroke="${c.line}"/>` +
        porthole(
          '<circle cx="40" cy="55" r="17" fill="#2f7fcf"/><path class="ap-wave" d="M14 58q6.5 -4 13 0t13 0 13 0 13 0V80H14Z" fill="#7fd0ff" opacity=".6"/>' +
          '<g class="ap-drum"><circle cx="33" cy="61" r="5.5" fill="#ff8a65"/><circle cx="46" cy="63" r="4.5" fill="#fff59d"/><circle cx="41" cy="47" r="3.5" fill="#fff" opacity=".6"/><circle cx="31" cy="50" r="3" fill="#80cbc4"/></g>' +
          '<g class="ap-bubbles" fill="#fff"><circle cx="34" cy="62" r="2"/><circle cx="44" cy="64" r="1.6"/><circle cx="39" cy="60" r="1.4"/></g>',
        ) + "</g>",
      dryer: () =>
        `<g class="ap-shake">${feet}${body}<path d="M5 21H75" stroke="${c.line}"/><circle cx="16" cy="12" r="5" fill="url(#dh-white)" stroke="${c.line}"/>${led(30, 10)}<path d="M58 12h.1M65 12h.1" stroke="${c.line}" stroke-width="3.6" stroke-linecap="round"/>` +
        porthole(
          '<circle cx="40" cy="55" r="17" fill="#e07f24"/>' +
          '<g class="ap-tumble"><rect x="28" y="56" width="12" height="7" rx="3.5" fill="#ffccbc" transform="rotate(-18 34 59)"/><rect x="40" y="58" width="11" height="6" rx="3" fill="#fff59d" transform="rotate(14 45 61)"/><rect x="34" y="46" width="10" height="6" rx="3" fill="#80cbc4" transform="rotate(8 39 49)"/></g>' +
          vapor("ap-heat", 68, "#fff3e0"),
        ) + `<path d="M28 84h24" stroke="${c.line}" stroke-width="2.4" stroke-linecap="round"/></g>`,
    }[kind];
    const art = open ? (kind === "dishwasher" ? openRacks : openDrum)() : closed();
    return (
      `<g class="${applianceClass({ state, open })}" transform="translate(${x} ${y}) scale(${scale})">${art}` +
      applianceSparkles(p, state, [[6, 0], [76, 22], [2, 44]]) + applianceBadge(c, color, state, 68, 78) + "</g>"
    );
  };

  // ---- Television ----
  // What a TV or its player does: `playing` (and buffering), `paused`, `idle` (its home screen), or simply `on`; null when
  // it is off, on standby or unknown.
  const tvState = (v) => {
    const s = String(v ?? "").trim().toLowerCase();
    if (/^(playing|buffering)$/.test(s)) return "playing";
    if (/^(paused|pause)$/.test(s)) return "paused";
    if (s === "idle") return "idle";
    return truthy(v) ? "on" : null;
  };
  // The picture on a 58 × 30 screen: the programme (`art`), with a progress bar running while it plays, dimmed under a
  // pause sign while paused; the tiles of the home screen when idle.
  const tvPicture = (p, state, x, y, art) => {
    if (!state) return "";
    if (state === "on") return `<g class="pulse">${art}</g>`;
    if (state === "idle")
      return `<g transform="translate(${x} ${y})">${[p.red, p.blue, p.green, p.amber, p.violet, p.cyan].map((color, i) => `<rect x="${7 + (i % 3) * 15.5}" y="${5 + Math.floor(i / 3) * 11}" width="13" height="8.5" rx="1.6" fill="${color}" opacity=".85"/>`).join("")}</g>`;
    const bar = `<rect x="4" y="25" width="50" height="2" rx="1" fill="#fff" opacity=".45"/>`;
    return state === "playing"
      ? `<g class="pulse">${art}</g><g transform="translate(${x} ${y})">${bar}<rect class="progress" x="4" y="25" width="50" height="2" rx="1" fill="${p.red}"/></g>`
      : `<g opacity=".5">${art}</g><g transform="translate(${x} ${y})">${bar}<rect x="4" y="25" width="24" height="2" rx="1" fill="${p.red}"/><circle cx="29" cy="13" r="8" fill="#10151d" opacity=".78"/><path d="M26.4 9.5V16.5M31.6 9.5V16.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`;
  };

  // The television on its cabinet (72 wide), lit by what it does.
  const tvSet = (c, p, mode, state, x) =>
    `<g transform="translate(${x} 0)">` +
    (state ? glow(p.blue, 36, 40, 60, 36, c.stars ? 0.5 : 0.1) : "") +
    `<rect x="4" y="22" width="64" height="36" rx="2" fill="url(#dh-rack)"/><rect x="7" y="25" width="58" height="30" fill="${state ? (mode === "dark" ? "#1d3550" : "#d6e6fb") : c.unit}"/>` +
    tvPicture(p, state, 7, 25, `<path d="M7 46 Q26 34 42 42 T65 38 V55 H7Z" fill="${p.green}" opacity="0.5"/><circle cx="52" cy="33" r="3.2" fill="${p.amber}"/>`) +
    `<rect x="0" y="62" width="72" height="14" rx="2" fill="url(#dh-wood)"/><path d="M36 62 V76" stroke="${c.wall}" stroke-width="1"/><circle cx="28" cy="69" r="1" fill="url(#dh-line)"/><circle cx="44" cy="69" r="1" fill="url(#dh-line)"/>` +
    `<path d="M5 65h21m-16 8h19m16 -8h21m-20 8h16 M11 37l9 -9m-6 13 13 -13" stroke="${c.paper}" fill="none" opacity=".44"/><circle cx="62" cy="56.5" r=".8" fill="${state ? p.green : p.red}"/></g>`;
  // Phones: a room keeps its two or three main pieces, and what is going on in it (a window open, a machine or a TV
  // running, a light on); at most five: what is "minor" is left out first, a "main" piece never. Each part is [left, right, drawing, rank], in
  // the coordinates of the wide drawing; they stand in a row at the right, larger in a tall band (`phone_height`).
  const phoneRow = (st, list) => {
    let parts = list.filter(Boolean);
    while (parts.length > 5) {
      const minor = parts.findLastIndex((part) => part[3] === "minor");
      const drop = minor < 0 ? parts.findLastIndex((part) => part[3] !== "main") : minor;
      parts = parts.filter((_, i) => i !== drop);
    }
    const room = st.tall ? 344 : 178;
    const width = parts.reduce((sum, [left, right]) => sum + right - left, 0);
    const between = parts.length - 1;
    const scale = Math.min(st.tall ? 0.72 : 0.5, Math.floor(((room - 8 * between) / width) * 100) / 100);
    const gap = between ? Math.min(st.tall ? 26 : 14, (room - width * scale) / between) : 0;
    let x = 1238 - width * scale - gap * between;
    return parts
      .map(([left, right, svg]) => {
        const at = x - left * scale;
        x += (right - left) * scale + gap;
        return `<g transform="translate(${at.toFixed(1)} ${(79 - 78 * scale).toFixed(1)}) scale(${scale})">${svg}</g>`;
      })
      .join("");
  };
  // In a tall band, a scene without a drawing of its own for phones is drawn smaller, clear of the buttons.
  const lowered = (tall, svg) => (tall ? `<g transform="translate(262 22.5) scale(.75)">${svg}</g>` : svg);
  // The parts of a room's open windows, and of the air appliances that run.
  const openWindows = (c, st, p, mode, windows = [st]) =>
    windows
      .filter((w) => truthy(w.window))
      .map((w, i) => {
        const x = 700 + 100 * i;
        const [left, right] = isSingleLeaf(w) ? [x - 10, x + 38] : [x - 11, x + 51];
        return [left, right, roomWindow(c, mode, x, 20, 40, 40, closedShare(w.shutter), { ...windowState(w, mode, p), unit: null })];
      });
  const runningAir = (c, st, p) => {
    const cooled = given(st.aircon) && airState(p, st.aircon).on;
    return [
      truthy(st.fan) && [0, 28, standingFan(c, p, true, 0)],
      truthy(st.purifier) && [0, 22, purifier(c, p, true, 0)],
      cooled && (isPortaSplit(st) ? [0, 34, portaSplit(c, p, st.aircon, 0, null)] : [0, 46, airConditioner(c, p, st.aircon, 0, 22)]),
    ];
  };
  // A ceiling lamp of the row, drawn while it is lit.
  const phoneLamp = (c, x, on, len) => (on ? ceilingLamp(c, x, true, len) : "");
  // A decorated fir tree, its lights twinkling when on.
  const christmasTree = (c, p, on, x) => {
    const balls = [[-7, 66, p.red], [6, 68, p.amber], [0, 58, p.blue], [-5, 50, p.amber], [6, 52, p.red], [1, 43, p.violet], [-3, 36, p.red], [4, 35, p.amber]];
    const lights = [[-12, 69], [0, 70], [12, 69], [-8, 58], [8, 58], [-2, 51], [-6, 42], [6, 43], [0, 33]];
    return (
      `<g transform="translate(${x} 0)">` +
      `<rect x="-3" y="70" width="6" height="7" fill="url(#dh-wood)"/><path d="M-7 76H7L5.5 82H-5.5Z" fill="url(#dh-clay)"/>` +
      `<path d="M0 44L-17 72H17Z M0 32L-13 57H13Z M0 20L-9 42H9Z" fill="${c.stars ? "#1f5a34" : "#2f7d46"}"/><path d="M0 20L9 42H5L11 57H7L17 72H4Z" fill="#000" opacity=".12"/>` +
      `<path d="M-13 66Q0 72 14 66M-9 53Q0 58 10 53M-6 39Q0 43 7 39" fill="none" stroke="${p.amber}" stroke-width="1" opacity=".75"/>` +
      balls.map(([bx, by, color]) => `<circle cx="${bx}" cy="${by}" r="1.9" fill="${color}"/>`).join("") +
      `<g class="${on ? "fairy" : ""}">${lights.map(([lx, ly]) => `<g>${on ? `<circle cx="${lx}" cy="${ly}" r="4.2" fill="url(#dh-halo)"/>` : ""}<circle cx="${lx}" cy="${ly}" r="${on ? 1.4 : 1}" fill="${on ? "#fffbe0" : c.line}"/></g>`).join("")}</g>` +
      (on ? '<circle cx="0" cy="18" r="8.5" fill="url(#dh-halo)" opacity=".8"/>' : "") +
      `<path d="M0 12l2 4.4 4.8 .6-3.5 3.2 .9 4.7L0 22.6l-4.2 2.3 .9-4.7L-6.8 17l4.8 -.6Z" fill="${on ? "#ffd23f" : p.amber}"/></g>`
    );
  };

  // ---- The fitted kitchen, in the kitchen scene and in the kitchen corner of the living & dining room. ----
  const splashback = (c, left, width) => {
    let tiles = "";
    for (let x = left + 4; x <= left + width - 4; x += 12) tiles += `<path d="M${x} 20 V40" stroke="${c.line}" stroke-width="0.5" opacity="0.35"/>`;
    return `<rect x="${left}" y="20" width="${width}" height="20" fill="url(#dh-tile)"/>${tiles}<path d="M${left} 30 H${left + width}" stroke="${c.line}" stroke-width="0.5" opacity="0.35"/>`;
  };
  const wallUnit = (c, x, w) =>
    `<rect x="${x}" y="3" width="${w}" height="17" rx="2" fill="url(#dh-appl)" stroke="${c.line}"/><path d="M${x + w / 2} 3 V20" stroke="${c.line}"/><path d="M${x + w / 2 - 5} 13 V17 M${x + w / 2 + 5} 13 V17" stroke="${c.line}" stroke-width="1.6"/>`;
  const underLight = (c, on, x, w) =>
    `${on ? `<linearGradient id="under-${x}" x2="0" y2="1"><stop stop-color="${WARM}" stop-opacity="${0.75 * warmth(c)}"/><stop offset=".4" stop-color="${WARM}" stop-opacity="${0.28 * warmth(c)}"/><stop offset="1" stop-color="${WARM}" stop-opacity="${0.06 * warmth(c)}"/></linearGradient><path d="M${x} 21H${x + w}L${x + w + 3} 40H${x - 3}Z" fill="url(#under-${x})"/>` : ""}<rect x="${x}" y="20" width="${w}" height="2" fill="${on ? c.lampOn : c.line}"/>`;
  const baseUnit = (c, x, w, doors = 1) =>
    `<rect x="${x}" y="44" width="${w}" height="34" fill="url(#dh-appl)" stroke="${c.line}"/>` +
    (doors === 2
      ? `<path d="M${x + w / 2} 44 V78" stroke="${c.line}"/><path d="M${x + w / 2 - 4} 49 V56 M${x + w / 2 + 4} 49 V56" stroke="${c.line}" stroke-width="1.6"/>`
      : `<path d="M${x} 55 H${x + w} M${x} 66 H${x + w}" stroke="${c.line}" stroke-width=".8"/><path d="M${x + w / 2 - 5} 49 H${x + w / 2 + 5} M${x + w / 2 - 5} 60 H${x + w / 2 + 5} M${x + w / 2 - 5} 71 H${x + w / 2 + 5}" stroke="${c.line}" stroke-width="1.6"/>`);
  // The hood (its fan turning) over the hob (steam over the pan while cooking), and the oven under it (lit when on).
  const hobTop = (c, p, st) => {
    const hood = truthy(st.hood);
    const cook = truthy(st.cooking);
    return (
      `<path d="M1086 0 V6 H1114 V0Z M1074 17 L1086 6 H1114 L1126 17Z" fill="url(#dh-line)"/><rect x="1072" y="17" width="56" height="3" rx="1" fill="url(#dh-line)"/>` +
      `<g class="${hood ? "spin" : ""}"><path d="M1100 11.5 l-4 -2.6 M1100 11.5 l4 -2.6 M1100 11.5 v4.4" stroke="${c.appl}" stroke-width="1.4"/></g>` +
      (cook
        ? `<g class="steam" fill="none" stroke="${p.cyan}" stroke-width="2" stroke-linecap="round" opacity="0.7"><path d="M1092 33 q-3 -3 0 -6 q3 -3 0 -6"/><path d="M1100 32 q-3 -3 0 -6 q3 -3 0 -6"/><path d="M1108 33 q-3 -3 0 -6 q3 -3 0 -6"/></g>`
        : "") +
      `<path d="M1084 33 H1116 V37 Q1116 39 1114 39 H1086 Q1084 39 1084 37Z" fill="url(#dh-rack)"/><path d="M1116 34 H1128" stroke="${c.rack}" stroke-width="2.4"/>`
    );
  };
  const ovenFront = (c, p, st) => {
    const oven = truthy(st.oven);
    const cook = truthy(st.cooking);
    return (
      `<rect x="1076" y="44" width="48" height="34" fill="url(#dh-rack)"/><circle cx="1083" cy="48" r="1.4" fill="${oven ? p.red : c.line}"/><circle cx="1117" cy="48" r="1.4" fill="${cook ? p.red : c.line}"/>` +
      `<rect x="1080" y="55" width="40" height="19" rx="1.5" fill="${oven ? c.lampOn : c.unit}" opacity="${oven ? 0.8 : 1}"/><path d="M1082 52.5 H1118" stroke="${c.line}" stroke-width="1.6"/>` +
      (oven ? `<rect class="pulse" x="1080" y="55" width="40" height="19" rx="1.5" fill="${p.red}" opacity="0.25"/>` : "") +
      `<path d="M1082 64.5 H1118" stroke="${c.line}" stroke-width=".8"/>`
    );
  };
  const fridge = (c) =>
      `<rect x="1262" y="8" width="42" height="70" rx="3" fill="url(#dh-appl)" stroke="${c.line}"/><path d="M1262 32 H1304" stroke="${c.line}"/><path d="M1268 16 V26 M1268 38 V52" stroke="${c.line}" stroke-width="2"/>` +
      `<path d="M1268 78 v4 M1298 78 v4" stroke="${c.line}" stroke-width="2"/>`;
  const kitchenCorner = (c, p, st) => {
    const on = truthy(st.lights);
    return (
      splashback(c, 1030, 138) +
      wallUnit(c, 1032, 38) + wallUnit(c, 1130, 38) + underLight(c, on, 1034, 34) + underLight(c, on, 1132, 34) +
      hobTop(c, p, st) +
      `<path d="M1142 38 V29 Q1142 25 1148 25 H1152 V28" fill="none" stroke="${c.line}" stroke-width="2"/>` +
      `<rect x="1032" y="44" width="42" height="34" fill="${c.unit}"/>` +
      ovenFront(c, p, st) +
      baseUnit(c, 1126, 41, 2) +
      `<rect x="1030" y="40" width="138" height="4" rx="1" fill="url(#dh-wood)"/><rect x="1076" y="39" width="48" height="2" fill="${truthy(st.cooking) ? p.red : c.rack}"/><rect x="1134" y="38" width="28" height="3" rx="1" fill="url(#dh-line)"/>` +
      `<g transform="translate(-277 0)">${fridge(c)}</g>` +
      appliance(c, p, "dishwasher", applianceOf(st, "dishwasher", true), 1037.4, { y: 43.4, scale: 0.39 })
    );
  };

  const floorLamp = (c, on) =>
    (on ? glow(WARM, 1026, 24, 36, 30, 0.75 * warmth(c)) : "") +
    `<path d="M1026 30 V76 M1018 78 H1034" stroke="${c.line}" stroke-width="2"/><path d="M1016 30 L1020 18 H1032 L1036 30Z" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/><path d="M1024 19l-2 10 M1028 19l2 10" stroke="${c.wall}" opacity=".65"/>`;
  // The windows of a living room (`windows`): sensors, or { entity, type, railing, shutter, zone, side } objects, left to
  // right; what an entry leaves out comes from the scene's own keys. At most four.
  const windowList = (st, hass, val) => {
    if (!given(st.windows)) return null;
    return [st.windows].flat().slice(0, 4).map((v) => {
      const o = v && typeof v === "object" ? v : { entity: v };
      const read = (x) => readValue(x, hass, val);
      return {
        ...st,
        window: read(o.entity ?? o.state),
        window_type: read(o.type ?? o.window_type) ?? st.window_type,
        railing: read(o.railing) ?? st.railing,
        shutter: read(o.shutter) ?? st.shutter,
        zone: zoneOf(o.zone),
        side: /right|droite/i.test(String(o.side ?? "")) ? "right" : /left|gauche/i.test(String(o.side ?? "")) ? "left" : null,
      };
    });
  };
  // The parts of the living & dining room, left to right (`zones`), in English or in French. The lounge is always there.
  const zoneOf = (v) => {
    const s = String(v ?? "").toLowerCase();
    return /kitchen|cuisine/.test(s) ? "kitchen" : /dining|manger/.test(s) ? "dining" : /lounge|salon|living/.test(s) ? "lounge" : null;
  };
  const zoneList = (v) => {
    const list = [...new Set((Array.isArray(v) ? v : String(v ?? "").split(",")).map(zoneOf).filter(Boolean))];
    if (!list.length) return ["dining", "lounge"];
    return list.includes("lounge") ? list : [...list, "lounge"];
  };
  const moved = (dx, svg) => (dx ? `<g transform="translate(${dx} 0)">${svg}</g>` : svg);

  const sofa = (c) =>
    `<path d="M1048 48 Q1048 42 1054 42 H1144 Q1150 42 1150 48 V60 H1048Z" fill="url(#dh-sofa)"/>` +
    `<rect x="1042" y="54" width="12" height="20" rx="4" fill="url(#dh-sofa)"/><rect x="1144" y="54" width="12" height="20" rx="4" fill="url(#dh-sofa)"/>` +
    `<rect x="1052" y="58" width="94" height="12" rx="3" fill="url(#dh-sofa)"/><path d="M1099 58 V70" stroke="${c.wall}" stroke-width="1" opacity="0.6"/>` +
    `<rect x="1060" y="48" width="14" height="10" rx="3" fill="url(#dh-kid)"/><rect x="1124" y="48" width="14" height="10" rx="3" fill="url(#dh-kid3)"/>` +
    `<path d="M1099 43V58 M1054 59H1144 M1054 66H1144 M1054 55V69 M1144 55V69" stroke="${c.wall}" opacity=".48"/><path d="M1063 51l8 4m-8 0 8-4 M1127 51l8 4m-8 0 8-4" stroke="${c.wall}" opacity=".65"/>` +
    `<g fill="none" stroke="${c.white}" opacity=".65"><path d="M1051 52V48Q1051 45 1055 45H1143Q1147 45 1147 48V52 M1045 68V57H1051V68 M1147 68V57H1153V68 M1057 61H1096 M1102 61H1141" stroke-dasharray="2 2"/><path d="M1062 53l5 -4 5 4 -5 4Z M1126 53l5 -4 5 4 -5 4Z"/></g><path d="M1082 50h3m-1.5 -1.5v3 M1113 50h3m-1.5 -1.5v3 M1091 54h3m-1.5 -1.5v3 M1104 54h3m-1.5 -1.5v3" stroke="${c.wall}" opacity=".7"/>` +
    `<path d="M1048 70 v6 M1150 70 v6" stroke="${c.wood}" stroke-width="2.4"/>`;
  const corner = (c, st, p) => (given(st.christmas_tree) ? christmasTree(c, p, truthy(st.christmas_tree), 1302) : plant(c, 1298, 78));
  const loungeCorner = (c, st, p, mode, tv, over) =>
    `<rect x="1060" y="76" width="130" height="4" rx="2" fill="${p.red}" opacity="0.35"/>` +
    wallAir(c, p, st, 1140) +
    (over
      ? roomWindow(c, mode, 1079, 7, 40, 36, closedShare(over.shutter), { ...windowState(over, mode, p), unit: null })
      : frame(c, 1074, 14, 50, 26, mode === "dark" ? "#33405c" : "#cfe0d0") +
        `<path d="M1078 36 L1090 26 L1098 32 L1108 22 L1120 36Z" fill="url(#dh-leaf)"/>` +
        `<circle cx="1086" cy="22" r="3" fill="${p.amber}"/>`) +
    sofa(c) +
    `<rect x="1164" y="64" width="34" height="4" rx="1" fill="url(#dh-wood)"/><path d="M1168 68 V76 M1194 68 V76" stroke="${c.wood}" stroke-width="2"/><rect x="1176" y="60" width="8" height="4" rx="1" fill="url(#dh-clay)"/>` +
    tvSet(c, p, mode, tv, 1210) +
    corner(c, st, p) +
    `<path d="M1166 65h9m8 1h12${given(st.christmas_tree) ? "" : " M1294 73l2 -2 2 2 2 -2 2 2"}" stroke="${c.paper}" fill="none" opacity=".44"/><path d="M1064 78h120" stroke="${c.wall}" stroke-width="2" stroke-dasharray="3 3"/><path d="M1168 67h12" stroke="${c.wood}" opacity=".35"/>`;

  // The living rooms, laid out from the right edge: the zones, each with its windows at its left, or at its right with
  // `side` (a plain window given to the lounge without a side goes over the sofa, in place of the picture), then the dishwasher and what stands on the floor.
  const lounge = (c, st, p, mode, zones, narrow = false, hass = undefined, val = undefined, pendant = false) => {
    const lit = (key) => truthy(given(st[key]) ? st[key] : st.lights);
    const on = lit("dining_lights");
    const dining = zones.includes("dining");
    // (the lounge-only room always has its floor lamp, the living & dining room when it is given)
    const lamp = !dining || given(st.floor_lamp);
    const listed = windowList(st, hass, val);
    const windows = (listed || [{ ...st, zone: zones[0] }]).map((w) => ({ ...w, zone: zones.includes(w.zone) ? w.zone : isFrenchWindow(w) ? zones[0] : "lounge" }));
    const over = listed ? windows.find((w) => w.zone === "lounge" && !w.side && !isFrenchWindow(w)) : null;
    if (narrow) {
      const dishes = zones.length > 1 ? applianceOf(st, "dishwasher") : null;
      const lounged = pendant && lit("lounge_lights");
      const cooking = zones.includes("kitchen") && ["cooking", "oven", "hood"].some((k) => truthy(st[k]));
      return (
        phoneRow(st, [
          cooking && [1071, 1129, `${hobTop(c, p, st)}<rect x="1072" y="40" width="56" height="4" rx="1" fill="url(#dh-wood)"/>${ovenFront(c, p, st)}`],
          dishes && [0, 48, appliance(c, p, "dishwasher", dishes, 0)],
          ...openWindows(c, st, p, mode, windows),
          ...runningAir(c, st, p),
          dining && truthy(st.dining_lights) && [940, 1032, phoneLamp(c, 986, true, 16) + diningCorner(c, true), "minor"],
          (given(st.floor_lamp) ? truthy(st.floor_lamp) : !pendant) && [1012, 1040, floorLamp(c, given(st.floor_lamp) || on), "minor"],
          [1041, 1157, phoneLamp(c, 1099, lounged, 10) + sofa(c), "main"],
          [1209, 1283, tvSet(c, p, mode, tvState(st.tv), 1210), "main"],
          [1284, 1320, corner(c, st, p), "minor"],
        ])
      );
    }
    const box = { lounge: [lamp ? 1008 : 1042, 1318], dining: [938, 1034], kitchen: [985, 1168] };
    let edge = 1326;
    let win = null;
    let svg = "";
    // (what hangs from the ceiling, drawn up to it when the room is drawn smaller)
    let hung = "";
    const walls = [];
    const hang = (zone, right) => {
      for (const w of windows.filter((one) => one.zone === zone && one !== over && (one.side === "right") === right).reverse()) {
        edge -= win ? 60 : 48;
        win = { ...w, x: edge, y: 18 };
        walls.push(win);
      }
    };
    for (const zone of [...zones].reverse()) {
      hang(zone, true);
      const [left, right] = box[zone];
      const dx = edge - (win ? 14 : 8) - right;
      edge = left + dx;
      win = null;
      if (zone === "dining" || (zone === "lounge" && pendant)) hung += `<path d="M${(zone === "dining" ? 986 : 1196) + dx} -30V1" stroke="${c.line}" stroke-width="1.2"/>`;
      if (zone === "kitchen") hung += `<rect x="${1086 + dx}" y="-30" width="28" height="31" fill="url(#dh-line)"/>`;
      svg += moved(dx, zone === "kitchen" ? kitchenCorner(c, p, { ...st, lights: lit("kitchen_lights") }) : zone === "dining" ? diningCorner(c, on) : (lamp ? floorLamp(c, given(st.floor_lamp) ? truthy(st.floor_lamp) : lit("lounge_lights")) : "") + loungeCorner(c, st, p, mode, tvState(st.tv), over) + (pendant ? ceilingLamp(c, 1196, lit("lounge_lights"), 10) : ""));
      hang(zone, false);
    }
    const dishwasher = dining && !zones.includes("kitchen") ? applianceOf(st, "dishwasher") : null;
    if (dishwasher) edge -= 56;
    const row = floorRow(c, p, win ? { ...st, window_type: win.window_type } : st, edge - (!dishwasher && truthy(win?.window) ? 8 : 0), [], dishwasher ? null : win);
    const left = dining ? row.left : Math.min(row.left, 890);
    // (a long row is drawn a little smaller on wide screens too, clear of the title)
    const scale = Math.min(1, Math.floor((610 / (1310 - left)) * 100) / 100);
    const room =
      walls.map((w, i) => roomWindow(c, mode, w.x, w.y, 40, 42, closedShare(w.shutter), { ...windowState(w, mode, p), ...(i < walls.length - 1 ? { unit: null } : {}) })).join("") +
      row.svg +
      (dishwasher ? appliance(c, p, "dishwasher", dishwasher, edge) : "") +
      svg;
    return (
      (scale === 1 ? room : `<g transform="translate(${(1310 * (1 - scale)).toFixed(1)} ${(80 * (1 - scale)).toFixed(1)}) scale(${scale})">${hung}${room}</g>`)
    );
  };

  // The optional keys shared by the rooms.
  const WINDOW_KEYS = ["window", "window_type", "railing", "weather", "sun"];
  const AIR_KEYS = ["fan", "purifier", "aircon", "aircon_model"];

  const SCENES = {
    maison: {
      icon: "mdi:home-assistant",
      accent: "blue",
      bg: "sky",
      keys: ["lights"],
      draw: (c, st, _p, _mode, _hass, _val, narrow) =>
        stars(c, [[620, 18, 1.2], [760, 36, 1], [900, 14, 1.4], [1310, 22, 1.2]]) +
        sun(c, narrow, 860, 30, 13) +
        cloudBank(662, 31, 1.1) + cloudBank(1290, 40, .78) +
        hills(c, "M0 72 Q175 54 350 68 T700 64 T1050 70 T1400 62 V90 H0z") +
        tree(c, 1040, 54, 17) +
        tree(c, 1236, 51, 19) +
        house(c, { lit: truthy(st.lights) }) +
        bush(1081, .56) + bush(1187, .6) + grass(987) + grass(1057) + grass(1262) +
        lawn(),
    },
    equipements: {
      icon: "mdi:devices",
      accent: "violet",
      bg: "wall",
      keys: ["vacuum", "appliance", "printer"],
      draw: (c, st, p) => {
        const away = /clean|return|moving|mowing/.test(String(st.vacuum ?? "").toLowerCase());
        const running = truthy(st.appliance);
        const printerAlert = truthy(st.printer);
        return (
          floorStrip() +
          '<path d="M1002 75h66m40 8h44m10 -5h31m37 6h54" stroke="#151b30" stroke-width="3" stroke-linecap="round" opacity=".21"/>' +
          `<rect x="1000" y="50" width="70" height="24" rx="5" fill="url(#dh-appl)" stroke="${c.line}"/>` +
          `<rect x="1012" y="40" width="46" height="12" fill="url(#dh-paper)" stroke="${c.line}"/>` +
          `<path d="M1001 60h68M1015 53h40" stroke="${c.line}" opacity=".68"/><path d="M1017 44h22m-22 4h35" stroke="#82a3c6" stroke-width="1.5"/><rect x="1006" y="54" width="11" height="4" rx="1" fill="#204162"/><path d="M1008 56h6" stroke="#81e8ec"/><path d="M1021 56h7" stroke="${c.line}" stroke-width="2" stroke-dasharray="2 2"/>` +
          `<rect x="1012" y="64" width="46" height="4" fill="url(#dh-line)"/>` +
          `<path d="M1015 66h40l4 10h-48Z" fill="url(#dh-paper)" stroke="${c.line}" stroke-width=".6"/><path d="M1019 69h28m-29 3h16" stroke="#89a1bc"/><path d="M1041 73h10" stroke="${p.cyan}" stroke-width="2"/>` +
          `<circle class="${printerAlert ? "blink" : ""}" cx="1062" cy="57" r="2.2" fill="${printerAlert ? p.red : p.green}"/>` +
          `<g class="${away ? "robot-away" : ""}"><ellipse cx="1130" cy="77" rx="24" ry="7" fill="url(#dh-line)"/>` +
          `<ellipse cx="1130" cy="73" rx="24" ry="7" fill="url(#dh-appl)" stroke="${c.line}"/><circle cx="1130" cy="71" r="4" fill="url(#dh-rack)"/><ellipse cx="1130" cy="69" rx="4" ry="2.4" fill="url(#dh-line)"/><path d="M1107 75Q1129 84 1153 75" stroke="#192841" stroke-width="2" fill="none"/><path d="M1126 80h8" stroke="${p.cyan}" stroke-width="1.7"/><path d="M1113 72q3 -3 9 -3" fill="none" stroke="#fff" opacity=".8"/></g>` +
          `<rect x="1162" y="44" width="30" height="34" rx="6" fill="url(#dh-appl)" stroke="${c.line}"/>` +
          `<path d="M1163 58h28m-24 4h20" stroke="${c.line}"/><rect x="1167" y="68" width="20" height="10" rx="2" fill="url(#dh-rack)"/><path d="M1171 72v4m12 -4v4" stroke="#efbc66" stroke-width="2"/><path d="M1172 48h10" stroke="${c.line}" stroke-linecap="round"/>` +
          `<circle cx="1177" cy="52" r="2.5" fill="${away ? p.amber : p.green}"/>` +
          `<rect x="1230" y="28" width="54" height="56" rx="4" fill="url(#dh-appl)" stroke="${c.line}"/>` +
          `<rect x="1236" y="34" width="42" height="6" rx="2" fill="url(#dh-line)"/>` +
          `<path d="M1231 49h52M1234 80h46" stroke="${c.line}" opacity=".6"/><rect x="1238" y="35" width="12" height="4" rx="1" fill="#263951"/><path d="M1240 37h8" stroke="${running ? "#78e9fc" : c.line}" stroke-dasharray="2 1"/><circle cx="1272" cy="37" r="4.3" fill="url(#dh-paper)" stroke="${c.line}"/><path d="M1272 37l2 -2" stroke="#345473"/><circle cx="1257" cy="64" r="13" fill="url(#dh-rack)"/><circle cx="1257" cy="64" r="9" fill="url(#dh-unit)"/>${running ? '<path d="M1248 64q4 -3 9 0t9 0a9 9 0 0 1 -18 0" fill="url(#dh-water)"/><g fill="#e1fbff"><circle cx="1254" cy="66" r="1.5"/><circle cx="1259" cy="62" r="1.1"/></g>' : ""}<path d="M1250 63q1 -5 7 -6" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>` +
          (running ? `<rect class="progress" x="1236" y="44" width="28" height="3" rx="1.5" fill="${p.amber}"/>` : "") +
          `<circle cx="1257" cy="64" r="12" fill="none" stroke="${c.line}" stroke-width="2"/>` +
          ground(c.wood)
        );
      },
    },
    voitures: {
      icon: "mdi:car",
      accent: "cyan",
      band: (mode) => VC_SKY[mode],
      keys: ["vehicles", "layout", "prices"],
      // ha-vehicle-card's roadside; each car is its own picture (the official photo of ha-renault-picture, the
      // integration's image entity…), a car of the catalogue or a drawn car. Three layouts: on the road, on the driveway of
      // the house (a car away leaves its spot empty), at the station (price totem, the low car at the pump).
      draw: (c, st, p, mode, hass, val) => {
        const v = VC[mode];
        const night = mode === "dark";
        const cars = vehicleList(st.vehicles, hass, val);
        const layout = /drive|allee|allée|home|maison/.test(String(st.layout ?? "").toLowerCase())
          ? "driveway"
          : /station|fuel|pump|carbu/.test(String(st.layout ?? "").toLowerCase())
            ? "station"
            : "road";
        const car = (k, x, y = 20) =>
          dhCarImage({ ...cars[k], redraw: st.redraw, part: st.part }, x + 62, y + 63, 120) ??
          (cars[k].img
            ? `<image href="${esc(cars[k].img)}" x="${x}" y="${y}" width="124" height="66" preserveAspectRatio="xMidYMax meet"/>`
            : dhCityCar(x + 16, y + 59, 92));
        const sky =
          (night
            ? [[1012, 8], [1044, 18], [1096, 6], [1132, 26], [1166, 8], [1190, 22], [970, 30], [1112, 16], [880, 12], [930, 22]]
                .map(([x, y], i) => `<circle class="${i % 2 ? "twinkle" : ""}" cx="${x}" cy="${y}" r="0.8" fill="#ffffff" opacity="0.8"/>`)
                .join("") +
              `<circle cx="1248" cy="12" r="5.5" fill="#f3eed2"/><circle cx="1250.5" cy="10" r="4.5" fill="#0c1b37"/>`
            : daylight(1248, 12, 6)) +
          `<path class="drift" transform="translate(1126 14) scale(.52)" d="${cloudShape}" fill="url(#dh-mist)" opacity="${night ? 0.65 : v.cloud}"/>` +
          `<path class="drift slow" transform="translate(1174 24) scale(.38)" d="${cloudShape}" fill="url(#dh-mist)" opacity="${night ? 0.65 : v.cloud}"/>` +
          `<path d="M880,80 C960,70 1020,64 1100,66 C1180,68 1260,60 1340,62 C1420,64 1500,60 1600,62 L1600,80Z" fill="${v.far}"/>` +
          `<path d="M840,80 C960,74 1100,75 1600,72 L1600,80Z" fill="${v.hill}"/>`;
        const road =
          `<rect x="0" y="80" width="1600" height="10" fill="${v.road}"/><rect x="0" y="80" width="1600" height="1" fill="${v.roadLine}"/>` +
          `<path d="M0 85 H1600" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="9 9" opacity="${v.dash}"/>`;
        const roadsideBush = (x) => `<g fill="url(#dh-hedge)"><circle cx="${x}" cy="72" r="6"/><circle cx="${x - 7}" cy="75" r="5"/></g>`;
        const slots = PARKING[cars.length] || []; // (an empty list: the road alone)

        if (layout === "driveway") {
          // The house and its garage on the left, the cars on the driveway; an away car leaves a dashed spot.
          const spot = (x) => `<rect x="${x + 14}" y="66" width="96" height="13" rx="4" fill="none" stroke="${v.pole}" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.7"/>`;
          return (
            sky +
            `<rect x="890" y="36" width="112" height="44" fill="url(#dh-facade)"/>` +
            `<polygon points="880,38 946,10 1012,38" fill="url(#dh-tiles)"/>` +
            `<rect x="902" y="46" width="18" height="14" rx="2" fill="${night ? c.winOn : c.winOff}"/>` +
            `<rect x="930" y="52" width="60" height="28" rx="2" fill="url(#dh-teal)"/>` +
            `<path d="M930 59 H990 M930 66 H990 M930 73 H990" stroke="${c.house}" stroke-width="1" opacity="0.5"/>` +
            (night ? `<circle cx="996" cy="47" r="9" fill="#ffd27a" opacity="0.3"/>` : "") +
            `<circle cx="996" cy="47" r="2.2" fill="${night ? "#ffd27a" : v.bulb}"/>` +
            `<path d="M990 80 L1010 70 H1380 L1400 80 Z" fill="${v.drive}"/>` +
            roadsideBush(1408) +
            road +
            slots.map((x, k) => (cars[k].away ? spot(x) : car(k, x, 16))).join("")
          );
        }

        if (layout === "station") {
          // Price totem, canopy, pump; the car with a low tank (else the first) parks at the pump.
          const prices = st.prices && typeof st.prices === "object" ? Object.entries(st.prices).slice(0, 2) : [];
          const lang = hass?.locale?.language || hass?.language || "en";
          const price = (raw) => {
            const x = val ? val(raw) : raw;
            const n = Number(x);
            return x === "" || x == null || Number.isNaN(n) ? esc(x ?? "") : n.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 3 });
          };
          const atPump = Math.max(0, cars.findIndex((x) => x.low));
          const order = [atPump, ...cars.map((_, k) => k).filter((k) => k !== atPump)].slice(0, cars.length);
          const pos = { 1: [1120], 2: [1120, 1250], 3: [1110, 1220, 1330] }[cars.length];
          return (
            sky +
            `<rect x="0" y="76" width="1600" height="4" fill="${v.drive}"/>` +
            (prices.length
              ? `<path d="M985 80 V30" stroke="${v.pole}" stroke-width="3"/><rect x="930" y="10" width="110" height="${prices.length * 17 + 8}" rx="5" fill="${v.board}"/>` +
                prices
                  .map(
                    ([label, raw], i) =>
                      `<text x="938" y="${24 + i * 17}" font-size="9" font-weight="700" fill="${v.boardText}" font-family="inherit">${esc(String(label).slice(0, 9))}</text>` +
                      `<text x="1032" y="${24 + i * 17}" font-size="10" font-weight="700" text-anchor="end" fill="#f2b33a" font-family="ui-monospace, Menlo, monospace">${price(raw)}</text>`,
                  )
                  .join("")
              : "") +
            `<rect x="1050" y="18" width="330" height="7" rx="2" fill="${v.canopy}"/><rect x="1050" y="25" width="330" height="3" fill="${p.cyan}"/>` +
            `<path d="M1070 28 V80 M1360 28 V80" stroke="${v.pole}" stroke-width="4"/>` +
            `<rect x="1084" y="46" width="22" height="34" rx="3" fill="${v.pump}" stroke="${v.pole}"/>` +
            `<rect x="1088" y="51" width="14" height="8" rx="1" fill="${p.cyan}"/>` +
            `<path d="M1106 56 C1118 56 1122 62 1126 70" fill="none" stroke="${v.tyre}" stroke-width="2"/>` +
            road +
            order.map((k, i) => car(k, pos[i])).join("")
          );
        }

        return sky + streetLamp(v, 1010, night) + roadsideBush(1352) + road + slots.map((x, k) => car(k, x)).join("");
      },
    },
    energie: {
      icon: "mdi:lightning-bolt",
      accent: "amber",
      bg: "sky",
      keys: ["tempo", "power", "layout", "electricity", "gas", "water", "lights", "period", "solar", "battery", "grid", "total"],
      // The meter between two pylons, or one of the three layouts made for the Energy panel's tabs.
      draw: (c, st, p, mode, hass, _val, narrow) => {
        const layout = energyLayout(st.layout);
        if (layout) return ENERGY_LAYOUTS[layout](c, st, p, mode, hass, narrow);
        return energyMeter(c, st, p, mode, narrow);
      },
    },
    systeme: {
      icon: "mdi:server",
      accent: "blue",
      bg: "wall2",
      keys: ["alert"],
      draw: (c, st, p) => {
        const a = String(st.alert ?? "").toLowerCase();
        const level = /error|critical|problem|red/.test(a) ? "error" : truthy(st.alert) || /warn|update|amber/.test(a) ? "warning" : "ok";
        const warn = level === "error" ? p.red : p.amber;
        const led = (x, y, i) => {
          const bad = level !== "ok" && i === 3;
          return `<circle class="${bad ? "blink" : ""}" cx="${x}" cy="${y}" r="1.8" fill="${bad ? warn : i % 2 ? p.blue : p.green}"/>`;
        };
        const units = [18, 34, 50, 66];
        const drive = (i) =>
          `<g transform="translate(${1025 + i * 11} 0)"><rect y="49" width="8" height="29" rx="2" fill="url(#dh-unit)" stroke="#162335"/>` +
          '<path d="M2 59h4m-4 3h4m-4 3h4m-4 3h4" stroke="#0f182a"/><rect x="1" y="71" width="6" height="4" rx="1" fill="url(#dh-line)"/>' +
          led(4, 54, i) + "</g>";
        const server = (y, i) =>
          `<g transform="translate(1106 ${y})"><rect width="58" height="11" rx="2" fill="url(#dh-unit)"/>` +
          '<path d="M-3 2v7M61 2v7" stroke="#a1acbc" stroke-width="1.5" stroke-linecap="round"/>' +
          led(6, 5.5, 0) + led(12, 5.5, i) +
          (i === 0
            ? '<path d="M18 5h36" stroke="#101c2c" stroke-width="6" stroke-dasharray="5 1"/><path d="M19 7h34" stroke="#f8bf5d" stroke-width="1" stroke-dasharray="3 3"/>'
            : '<rect x="18" y="3" width="13" height="5" rx="1" fill="#132339"/><path d="M20 5.5h8" stroke="#78cfee" stroke-dasharray="2 1"/><path d="M35 5.5h20" stroke="#0d192a" stroke-width="6" stroke-dasharray="1.6 1.4"/>') +
          "</g>";
        return (
          '<rect y="76" width="1600" height="10" fill="url(#dh-floor2)"/><path d="M1017 84h56m24 0h76m34 -3h66" stroke="#131f36" stroke-width="4" opacity=".26" stroke-linecap="round"/>' +
          '<path d="M1066 61h10q5 0 5 -6V29q0 -6 6 -6h18M1163 23h18q6 0 6 6v39q0 6 6 6h22" stroke="#4299e6" fill="none" stroke-width="2.4"/>' +
          '<path d="M1067 71h19q5 0 5 -5V47q0 -7 8 -7h7" stroke="#e9a546" fill="none" stroke-width="2"/>' +
          '<rect x="1020" y="44" width="50" height="40" rx="4" fill="url(#dh-rack)"/>' +
          [0, 1, 2, 3].map(drive).join("") +
          '<path d="M1026 81h12m23 0h4" stroke="#90a5bb" stroke-width="1.6"/>' +
          '<rect x="1100" y="12" width="70" height="72" rx="4" fill="url(#dh-rack)" stroke="#52617b"/>' +
          '<path d="M1105 15h60m-60 65h60" stroke="#8091ae" stroke-dasharray="2 2"/>' +
          units.map(server).join("") +
          '<path d="M1127 24Q1127 33 1113 33H1098Q1081 33 1081 26M1156 24q0 10 14 10t17 -5" fill="none" stroke="#4299e6" stroke-width="1.6"/>' +
          `<path d="M1218 68l-6 -23m48 23 6 -23" stroke="${c.line}" stroke-width="3.6" stroke-linecap="round"/>` +
          `<rect x="1210" y="65" width="60" height="15" rx="5" fill="url(#dh-appl)" stroke="${c.line}"/>` +
          '<rect x="1215" y="70" width="50" height="6" rx="2" fill="#152339"/><path d="M1242 73h19" stroke="#7d94ad" stroke-width="3" stroke-dasharray="1.5 2"/>' +
          led(1220, 73, 0) + led(1226, 73, 1) + led(1232, 73, 0) +
          `<path d="M1222 40q18 -17 36 0M1228 47q12 -12 24 0M1234 54q6 -6 12 0" fill="none" stroke="${p.blue}" stroke-width="2.6" stroke-linecap="round"/><circle cx="1240" cy="59" r="2" fill="${p.blue}"/>` +
          ground(c.floorBar)
        );
      },
    },
    securite: {
      icon: "mdi:shield-home",
      accent: "green",
      bg: "sky",
      keys: ["alarm", "lock", "camera_privacy"],
      draw: (c, st, p) => {
        const alarm = String(st.alarm ?? "").toLowerCase();
        const alarmColor = /triggered/.test(alarm) ? p.red : /pending|arming/.test(alarm) ? p.amber : alarm.startsWith("armed") ? p.green : p.gray;
        const lock = String(st.lock ?? "locked").toLowerCase();
        const privacy = truthy(st.camera_privacy);
        const lockColor = lock === "locked" ? p.green : /jammed|open$/.test(lock) ? p.red : p.amber;
        return (
          stars(c, [[660, 18, 1.2], [820, 30, 1]]) +
          hills(c, "M0 74 Q200 62 400 72 T800 68 T1400 70 V90 H0z") +
          cloudBank(990, 23, .85) + tree(c, 1060, 51, 15) +
          '<path d="M952 69h90M952 79h90" stroke="#745038" stroke-width="3"/>' +
          Array.from({ length: 10 }, (_, i) => `<path transform="translate(${953 + 9 * i} 0)" d="M0 86V62l3 -4 3 4v24Z" fill="url(#dh-wood)" stroke="#684631" stroke-width=".55"/>`).join("") +
          bush(1010, .66) +
          house(c, { led: { color: lockColor, blink: lockColor === p.red } }) +
          '<path d="M1194 59h11l6 -10" fill="none" stroke="#637587" stroke-width="4"/>' +
          `<g transform="translate(1211 46) rotate(16)"><rect x="-11" y="-6" width="23" height="13" rx="4" fill="url(#dh-appl)" stroke="${c.line}"/><path d="M-12 -4v-3h27l-3 3Z" fill="url(#dh-line)"/><ellipse cx="11" cy="1" rx="4" ry="6" fill="#14253a"/><ellipse cx="11" cy="1" rx="2" ry="3" fill="#5a8ebe"/><circle cx="-5" cy="1" r="2" fill="${privacy ? p.violet : p.green}"/>${privacy ? `<path d="M6 -5l10 12" stroke="${p.violet}" stroke-width="2.5"/>` : ""}</g>` +
          bush(1186, .69) + tree(c, 1314, 55, 14) +
          '<path d="M1260 25l18 7v13q0 15 -18 22 -18 -7 -18 -22V32Z" fill="url(#dh-appl)" stroke="#7690a8"/>' +
          `<path class="${/triggered/.test(alarm) ? "blink" : ""}" d="M1260 30 l14 5v10c0 9-6 14-14 16-8-2-14-7-14-16V35z" fill="${alarmColor}" opacity="0.9"/>` +
          '<path d="M1260 31l-13 5v9q0 9 13 15Z" fill="#fff" opacity=".14"/>' +
          `<path d="${/triggered/.test(alarm) ? "M1260 38v9m0 5v.1" : "M1254 46l4 4 8 -8"}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
          lawn()
        );
      },
    },
    famille: {
      icon: "mdi:calendar-heart",
      accent: "red",
      bg: "sky",
      keys: ["school", "bin"],
      draw: (c, st, p, _mode, _hass, _val, narrow) => {
        const school = st.school === undefined ? true : truthy(st.school);
        const bin = binColor(st.bin);
        return (
          sun(c, narrow, 920, 28, 12) +
          cloudBank(1000, 26, .8) + cloudBank(1350, 36, .9) +
          hills(c, "M0 74 Q250 60 500 70 T1000 66 T1400 70 V90 H0z") +
          `<path d="M1150 35V9" stroke="#54647a" stroke-width="2"/><circle cx="1150" cy="7" r="2" fill="#f3b94a"/>` +
          tree(c, 1047, 51, 16) + tree(c, 1310, 54, 15) +
          `<rect x="1151" y="${school ? 8 : 20}" width="20" height="12" fill="${school ? p.red : c.line}"/>` +
          `<rect x="1072" y="34" width="156" height="8" fill="url(#dh-tiles)"/>` +
          `<rect x="1080" y="42" width="140" height="44" fill="url(#dh-facade)"/>` +
          `<path d="M1080 44h140m-140 34h140" stroke="#152945" stroke-width="3" opacity=".46"/><path d="M1075 36h150" stroke="#ffa35c" stroke-dasharray="5 2"/><rect x="1133" y="40" width="34" height="44" fill="url(#dh-wood)"/><circle cx="1150" cy="43" r="10" fill="#fff6dc" stroke="#16324b" stroke-width="2"/><path d="M1150 36v7l5 2" fill="none" stroke="#283b53" stroke-width="1.6" stroke-linecap="round"/><circle cx="1150" cy="43" r="1.5" fill="#d95235"/>` +
          [1090, 1114, 1170, 1194].map((x) => `<rect x="${x}" y="50" width="16" height="12" rx="1" fill="url(#dh-winOff)"/><path d="M${x + 8} 50v12M${x} 56h16" stroke="#456784"/>`).join("") +
          `<rect x="1138" y="58" width="24" height="28" rx="2" fill="url(#dh-teal)"/><path d="M1150 58V86M1136 57H1164" stroke="#184656" stroke-width="1.5"/><path d="M1144 71h3m6 0h3" stroke="#ffe99c" stroke-width="2"/>` +
          `<path d="M1088 63h20m4 0h20m36 0h20m4 0h20" stroke="#e8d2b1" stroke-width="2"/><path d="M1133 82h34m-39 3h44" stroke="#b1b8c5" stroke-width="3"/><path d="M1141 62h6v6h-6zM1153 62h6v6h-6z" fill="url(#dh-winOff)"/>${bush(1070, .85)}${bush(1191, .95)}` +
          (bin ? `<rect x="1258" y="60" width="22" height="26" rx="3" fill="${esc(bin)}"/><rect x="1255" y="56" width="28" height="5" rx="2" fill="${esc(bin)}"/><path d="M1259 62h20m-16 4v12m12 -12v12" stroke="#18283e" opacity=".32" stroke-width="2"/><path d="M1262 55v-2h14v2" stroke="${c.line}" fill="none" stroke-width="2"/><circle cx="1262" cy="84" r="2.4" fill="url(#dh-tyre)"/><circle cx="1276" cy="84" r="2.4" fill="url(#dh-tyre)"/>` : "") +
          lawn()
        );
      },
    },
    exterieur: {
      icon: "mdi:tree",
      accent: "green",
      bg: "sky",
      keys: ["rain", "lamp"],
      draw: (c, st, p) => {
        const rain = truthy(st.rain);
        const lamp = truthy(st.lamp);
        return (
          stars(c, [[740, 18, 1.2], [1200, 22, 1]]) +
          cloudBank(903, 28, 1.15) +
          (rain
            ? `<g class="rain" stroke="${p.cyan}" stroke-width="2" stroke-linecap="round"><path d="M888 42 l-3 7"/><path d="M904 44 l-3 7"/><path d="M920 42 l-3 7"/><path d="M936 45 l-3 7"/></g>`
            : "") +
          (lamp ? glow(WARM, 1020, 28, 34, 32, 0.85 * warmth(c)) : "") +
          `<path d="M1020 76 V32" stroke="${c.line}" stroke-width="3"/>` +
          `<circle cx="1020" cy="28" r="6" fill="${lamp ? c.lampOn : c.lamp}"/>` +
          `<path d="M1100 42 Q1140 18 1180 42 Z" fill="${p.cyan}"/><path d="M1118 42Q1140 18 1162 42Z" fill="#fff" opacity=".42"/><path d="M1100 42h80" stroke="#154961" opacity=".5"/>` +
          `<path d="M1140 42 V76" stroke="${c.line}" stroke-width="2"/>` +
          `<rect x="1116" y="62" width="48" height="4" rx="2" fill="url(#dh-wood)"/>` +
          `<rect x="1240" y="64" width="20" height="12" rx="2" fill="url(#dh-clay)"/>` +
          `<circle cx="1244" cy="58" r="7" fill="url(#dh-leaf)"/><circle cx="1256" cy="56" r="8" fill="url(#dh-leaf)"/>` +
          `<rect x="0" y="76" width="1600" height="10" fill="url(#dh-deck)"/>` +
          `<path d="M0 81 H1600" stroke="${c.wood}" stroke-width="1" opacity="0.6"/>` +
          ground(c.wood)
        );
      },
    },
    bathroom: {
      icon: "mdi:shower",
      accent: "cyan",
      keys: ["light", "humidity", "fan", "washer", "washer_door", "dryer", "dryer_door"],
      // A bathtub (steam rising when the air is humid), the sink under its mirror, a towel, the extractor fan; the
      // washing machine and the dryer at the left while they are on (a single one next to the bathtub).
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const washer = applianceOf(st, "washer");
        const dryer = applianceOf(st, "dryer");
        const tub =
          (humid(st.humidity)
            ? `<g class="steam" fill="none" stroke="${p.cyan}" stroke-width="2" stroke-linecap="round" opacity="0.7"><path d="M1048 42 q-5 -6 0 -12 q5 -6 0 -12"/><path d="M1066 40 q-5 -6 0 -12 q5 -6 0 -12"/><path d="M1084 42 q-5 -6 0 -12 q5 -6 0 -12"/></g>`
            : "") +
          bathtub(mode);
        const sink =
          `<ellipse cx="1180" cy="34" rx="16" ry="20" fill="url(#dh-glassWin)" stroke="${c.line}" stroke-width="1.5"/>` +
          `<path d="M1172 26 l8 -6 M1172 34 l12 -10" stroke="#ffffff" stroke-width="1.4" opacity="0.6"/>` +
          `<rect x="1156" y="58" width="48" height="5" rx="2" fill="url(#dh-bath)" stroke="${c.line}"/><path d="M1180 58 V53 H1186" fill="none" stroke="${c.line}" stroke-width="2"/>` +
          `<rect x="1160" y="63" width="40" height="15" rx="2" fill="url(#dh-wood)"/><path d="M1180 63 V78" stroke="${c.wall2}" stroke-width="1"/>`;
        if (narrow) return phoneRow(st, [
          washer && [866, 914, appliance(c, p, "washer", washer, 866)],
          dryer && [916, 964, appliance(c, p, "dryer", dryer, 916)],
          truthy(st.fan) && [968, 992, extractor(c, 980, 40, true)],
          [998, 1102, phoneLamp(c, 1050, truthy(st.light), 6) + tub, "main"],
          [1154, 1206, sink],
        ]);
        return (
          ceilingLamp(c, 1140, truthy(st.light), 6) +
          (washer ? appliance(c, p, "washer", washer, dryer ? 866 : 916) : "") +
          (dryer ? appliance(c, p, "dryer", dryer, 916) : "") +
          extractor(c, 980, 22, truthy(st.fan)) +
          tub +
          sink +
          `<path d="M1226 40 H1256" stroke="${c.line}" stroke-width="2"/><rect x="1230" y="40" width="22" height="26" rx="2" fill="url(#dh-towel)"/><path d="M1230 60 H1252" stroke="#ffffff" stroke-width="1.5" opacity="0.6"/>` +
          plant(c, 1278)
        );
      },
    },
    toilet: {
      icon: "mdi:toilet",
      accent: "green",
      keys: ["light", "occupied", "fan"],
      // The toilet and its paper roll under a high window, the door with its free / occupied sign.
      draw: (c, st, p, mode) => {
        const busy = truthy(st.occupied);
        return (
          ceilingLamp(c, 1110, truthy(st.light), 6) +
          roomWindow(c, mode, 1020, 18, 26, 22) +
          extractor(c, 1210, 18, truthy(st.fan)) +
          toiletSeat(mode) +
          plant(c, 1205) +
          `<rect x="1226" y="20" width="44" height="58" rx="2" fill="url(#dh-teal)"/><circle cx="1262" cy="52" r="2" fill="url(#dh-line)"/>` +
          `<rect x="1236" y="28" width="24" height="10" rx="5" fill="url(#dh-rack)"/><circle class="${busy ? "pulse" : ""}" cx="1248" cy="33" r="3" fill="${busy ? p.red : p.green}"/>`
        );
      },
    },
    bedroom: {
      icon: "mdi:bed-king",
      accent: "violet",
      keys: ["lights", "shutter", "sleep", "tv", ...WINDOW_KEYS, ...AIR_KEYS],
      // A double bed between two bedside lamps, a picture above it, the window and its roller shutter; a TV at the left
      // when `tv` is given.
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const on = truthy(st.lights);
        const row = floorRow(c, p, st, 956, given(st.tv) ? [[72, (x) => tvSet(c, p, mode, tvState(st.tv), x)]] : [], { x: 960, y: 20 });
        const double = bed(c, 1058, 176, ROOM[mode].duvet, { pillows: 2 });
        const sleeping = truthy(st.sleep) ? sleepZ(1092, 44, p.violet) : "";
        const bedside =
          `<rect x="1022" y="58" width="26" height="18" rx="2" fill="url(#dh-wood)"/><path d="M1022 66 H1048" stroke="${c.wall}" stroke-width="1"/>` +
          tableLamp(c, 1035, 56, on);
        if (narrow) return phoneRow(st, [
          tvState(st.tv) && [0, 72, tvSet(c, p, mode, tvState(st.tv), 0)],
          ...openWindows(c, st, p, mode),
          ...runningAir(c, st, p),
          [1020, 1050, bedside],
          [1057, 1235, double + sleeping, "main"],
        ]);
        return (
          wallAir(c, p, st, 1042) +
          roomWindow(c, mode, 960, 20, 40, 40, closedShare(st.shutter), windowState(st, mode, p)) +
          row.svg +
          bedside +
          frame(c, 1112, 18, 46, 26, mode === "dark" ? "#33405c" : "#cfe0d0") +
          `<path d="M1116 40 L1128 30 L1136 36 L1146 26 L1154 40Z" fill="url(#dh-leaf)"/>` +
          double +
          `<rect x="1244" y="58" width="26" height="18" rx="2" fill="url(#dh-wood)"/><path d="M1244 66 H1270" stroke="${c.wall}" stroke-width="1"/>` +
          tableLamp(c, 1257, 56, on) +
          sleeping
        );
      },
    },
    nursery: {
      icon: "mdi:teddy-bear",
      accent: "violet",
      keys: ["night_light", "sleep", "music", "shutter", ...WINDOW_KEYS, ...AIR_KEYS],
      // A crib with its mobile (turning while the music plays), a night light on the dresser, a teddy bear, the window and its
      // roller shutter.
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const lit = truthy(st.night_light);
        let bars = "";
        for (let x = 1076; x <= 1176; x += 8) bars += `<path d="M${x} 52 V74" stroke="${c.white}" stroke-width="2.4"/>`;
        const row = floorRow(c, p, st, 922, [], { x: 934, y: 20 });
        const sleeping = truthy(st.sleep) ? sleepZ(1150, 46, p.violet) : "";
        const mobile =
          `<path d="M1126 0 V10" stroke="${c.line}" stroke-width="1"/>` +
          `<g class="${truthy(st.music) ? "sway" : ""}"><path d="M1106 12 H1146 M1106 12 V24 M1126 12 V28 M1146 12 V22" stroke="${c.line}" stroke-width="1" fill="none"/>` +
          `<circle cx="1106" cy="27" r="3.5" fill="${p.amber}"/><path d="M1126 28 l3 5 h-6z" fill="${p.cyan}"/><path d="M1146 22 q4 2 0 7 q-4 -3 0 -7z" fill="url(#dh-baby)"/></g>`;
        const crib =
          `<rect x="1068" y="44" width="5" height="34" rx="2" fill="url(#dh-white)"/><rect x="1180" y="44" width="5" height="34" rx="2" fill="url(#dh-white)"/>` +
          `<rect x="1072" y="62" width="108" height="8" rx="2" fill="url(#dh-baby)"/><path d="M1072 50 H1180" stroke="${c.white}" stroke-width="3"/>` +
          `<path d="M1072 74 H1180" stroke="${c.white}" stroke-width="3"/>${bars}` +
          `<ellipse cx="1150" cy="61" rx="18" ry="5" fill="url(#dh-white)" opacity="0.85"/><circle cx="1096" cy="58" r="5" fill="url(#dh-white)"/>`;
        const dresser =
          `<rect x="1208" y="54" width="44" height="22" rx="2" fill="url(#dh-white)" stroke="${c.line}" stroke-width="0.8"/><path d="M1208 65 H1252" stroke="${c.line}" stroke-width="0.6"/>` +
          (lit ? glow(WARM, 1230, 46, 34, 28, 0.85 * warmth(c)) : "") +
          `<path d="M1222 54 Q1222 38 1230 38 Q1238 38 1238 54Z" fill="${lit ? c.lampOn : c.lamp}"/>`;
        const bear =
          `<g fill="url(#dh-wood)"><circle cx="1278" cy="70" r="7"/><circle cx="1278" cy="58" r="5.5"/><circle cx="1273.5" cy="53.5" r="2.2"/><circle cx="1282.5" cy="53.5" r="2.2"/></g>` +
          `<circle cx="1278" cy="70" r="3.5" fill="url(#dh-baby)"/>`;
        if (narrow) return phoneRow(st, [
          ...openWindows(c, st, p, mode),
          ...runningAir(c, st, p),
          [1067, 1186, (truthy(st.music) ? mobile : "") + crib + sleeping, "main"],
          [1207, 1253, dresser],
          [1270, 1286, bear, "minor"],
        ]);
        return (
          roomWindow(c, mode, 934, 20, 34, 36, closedShare(st.shutter), windowState(st, mode, p)) +
          row.svg +
          wallAir(c, p, st, 1168) +
          `<g fill="url(#dh-baby)" opacity="0.9"><path d="M990 26 l2 5 5 0.5 -4 3 1.5 5 -4.5 -3 -4.5 3 1.5 -5 -4 -3 5 -0.5z"/><path d="M1020 44 l1.5 3.5 3.5 0.4 -2.8 2 1 3.5 -3.2 -2 -3.2 2 1 -3.5 -2.8 -2 3.5 -0.4z"/><circle cx="1240" cy="20" r="3"/></g>` +
          mobile +
          crib +
          dresser +
          bear +
          sleeping
        );
      },
    },
    kids_room: {
      icon: "mdi:toy-brick",
      accent: "amber",
      keys: ["lights", "sleep", "shutter", ...WINDOW_KEYS, ...AIR_KEYS],
      // A rocket poster, toy blocks and a toy box, a single bed with a bright duvet, a star lamp.
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const r = ROOM[mode];
        const on = truthy(st.lights);
        const row = floorRow(c, p, st, truthy(st.window) ? 954 : 960, [], { x: 960, y: 20 });
        const single = bed(c, 1150, 116, r.kid, { pillows: 1 });
        const sleeping = truthy(st.sleep) ? sleepZ(1180, 46, p.amber) : "";
        const toys =
          `<rect x="1068" y="68" width="10" height="10" fill="url(#dh-kid2)"/><rect x="1080" y="68" width="10" height="10" fill="url(#dh-kid3)"/><rect x="1074" y="58" width="10" height="10" fill="url(#dh-kid)"/>` +
          `<rect x="1100" y="58" width="34" height="20" rx="3" fill="url(#dh-kid3)"/><rect x="1098" y="55" width="38" height="5" rx="2" fill="url(#dh-kid)"/>`;
        if (narrow) return phoneRow(st, [
          ...openWindows(c, st, p, mode),
          ...runningAir(c, st, p),
          [1068, 1136, toys],
          [1149, 1267, phoneLamp(c, 1208, on, 10) + single + sleeping, "main"],
        ]);
        return (
          wallAir(c, p, st, 1090) +
          roomWindow(c, mode, 960, 22, 34, 34, closedShare(st.shutter), windowState(st, mode, p)) +
          row.svg +
          frame(c, 1022, 16, 30, 38, mode === "dark" ? "#16223a" : "#dfeefc") +
          `<path d="M1037 22 Q1043 30 1043 40 H1031 Q1031 30 1037 22Z" fill="url(#dh-kid2)"/><circle cx="1037" cy="32" r="2.2" fill="url(#dh-glassWin)"/>` +
          `<path d="M1031 40 l-3 6 h4 Z M1043 40 l3 6 h-4 Z" fill="url(#dh-kid3)"/><path d="M1035 42 l2 6 l2 -6z" fill="${p.amber}"/>` +
          toys +
          ceilingLamp(c, 1190, on, 10) +
          single +
          (on ? glow(WARM, 1284, 44, 28, 26, 0.8 * warmth(c)) : "") +
          `<path d="M1284 36 l2.4 5 5.4 0.6 -4 3.6 1.2 5.3 -5 -2.8 -5 2.8 1.2 -5.3 -4 -3.6 5.4 -0.6z" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/>` +
          sleeping
        );
      },
    },
    teen_room: {
      icon: "mdi:gamepad-variant",
      accent: "violet",
      keys: ["lights", "pc", "led", "tv", ...AIR_KEYS],
      // A desk with a gaming PC (screen lit when on), its chair, a LED strip along the ceiling in its color, a bed; a
      // TV at the left when `tv` is given.
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const r = ROOM[mode];
        const pc = truthy(st.pc);
        const ledColor = lightColor(st.led, mode, p.violet);
        const row = floorRow(c, p, st, 974, given(st.tv) ? [[72, (x) => tvSet(c, p, mode, tvState(st.tv), x)]] : []);
        const strip =
          (ledColor ? `<linearGradient id="led-wash" x2="0" y2="1"><stop stop-color="${esc(ledColor)}" stop-opacity=".42"/><stop offset=".3" stop-color="${esc(ledColor)}" stop-opacity=".17"/><stop offset="1" stop-color="${esc(ledColor)}" stop-opacity="0"/></linearGradient><rect x="0" y="4" width="1600" height="42" fill="url(#led-wash)"/><rect x="0" y="2" width="1600" height="3" fill="${esc(ledColor)}"/>` : `<rect x="0" y="2" width="1600" height="3" fill="url(#dh-line)" opacity="0.5"/>`);
        const desk =
          (pc ? glow(p.cyan, 1074, 42, 54, 34, c.stars ? 0.48 : 0.1) : "") +
          `<rect x="1046" y="26" width="56" height="32" rx="2" fill="url(#dh-rack)"/><rect x="1049" y="29" width="50" height="24" fill="${pc ? (mode === "dark" ? "#18344a" : "#cfe9f5") : c.unit}"/>` +
          (pc ? `<path d="M1054 46 l8 -8 6 5 10 -10 8 6 8 -6" fill="none" stroke="${p.cyan}" stroke-width="1.6"/><circle cx="1090" cy="35" r="2" fill="${p.violet}"/>` : "") +
          `<path d="M1074 58 V62 M1066 62 H1082" stroke="${c.rack}" stroke-width="2.4"/>` +
          `<rect x="1110" y="38" width="16" height="24" rx="2" fill="url(#dh-rack)"/><circle cx="1118" cy="44" r="1.6" fill="${pc ? p.violet : c.line}"/><path d="M1113 52 H1123" stroke="${pc ? r.teen : c.unit}" stroke-width="2"/>` +
          `<rect x="1036" y="62" width="94" height="4" rx="1" fill="url(#dh-wood)"/><path d="M1040 66 V78 M1126 66 V78" stroke="${c.wood}" stroke-width="3"/>` +
          `<rect x="1054" y="60" width="30" height="3" rx="1.5" fill="url(#dh-line)"/>`;
        const single =
          bed(c, 1196, 92, r.teen, { pillows: 1, foot: false }) +
          `<path d="M1260 52 a6 6 0 0 1 12 0" fill="none" stroke="${c.rack}" stroke-width="2"/><rect x="1258" y="51" width="4" height="6" rx="1.5" fill="url(#dh-rack)"/><rect x="1270" y="51" width="4" height="6" rx="1.5" fill="url(#dh-rack)"/>`;
        if (narrow) return (st.tall ? `<g transform="translate(0 -28)">${strip}</g>` : strip) + phoneRow(st, [
          tvState(st.tv) && [0, 72, tvSet(c, p, mode, tvState(st.tv), 0)],
          ...runningAir(c, st, p),
          [1034, 1132, desk, "main"],
          [1195, 1289, phoneLamp(c, 1242, truthy(st.lights), 8) + single, "main"],
        ]);
        return (
          strip +
          row.svg +
          wallAir(c, p, st, 1132, 10) +
          ceilingLamp(c, 1220, truthy(st.lights), 8) +
          frame(c, 982, 18, 28, 38, mode === "dark" ? "#2e2347" : "#efe7fb") +
          `<path d="M988 50 L996 24 L1004 50 M990 44 H1002" fill="none" stroke="${r.teen}" stroke-width="2"/>` +
          desk +
          `<path d="M1150 40 Q1150 34 1158 34 H1164 Q1170 34 1170 40 V62 H1150Z" fill="url(#dh-teen)"/><rect x="1146" y="62" width="28" height="5" rx="2" fill="url(#dh-teen)"/><path d="M1160 67 V76 M1150 78 H1170" stroke="${c.line}" stroke-width="2.4"/>` +
          single
        );
      },
    },
    garage: {
      icon: "mdi:garage",
      accent: "gray",
      keys: ["door", "car", "light", "model", "paint"],
      // A workbench under its tool board, the car inside (a car of the catalogue with `model`; or its empty spot), the sectional door raised to its position.
      draw: (c, st, p, mode) => {
        const shut = closedShare(st.door);
        const moving = /opening|closing/.test(String(st.door ?? "").toLowerCase());
        const car = st.car === undefined ? true : truthy(st.car);
        const doorH = Math.round(62 * shut);
        let panels = "";
        for (let y = 80 - doorH + 10; y < 80; y += 10) panels += `<path d="M1214 ${y} H1294" stroke="${c.line}" stroke-width="0.8" opacity="0.7"/>`;
        return (
          ceilingLamp(c, 1110, truthy(st.light), 4) +
          `<rect x="972" y="20" width="76" height="30" rx="2" fill="url(#dh-wood)" opacity="0.5"/>` +
          `<path d="M984 26 V42 M980 26 H988" stroke="${c.line}" stroke-width="2"/><path d="M1000 24 V44" stroke="${c.line}" stroke-width="2.6"/><path d="M996 24 H1004 V30 H996Z" fill="url(#dh-line)"/>` +
          `<path d="M1016 26 L1022 44 M1028 26 L1022 44" stroke="${c.line}" stroke-width="2"/><circle cx="1038" cy="32" r="5" fill="none" stroke="${c.line}" stroke-width="2"/>` +
          `<rect x="968" y="56" width="84" height="5" rx="1" fill="url(#dh-wood)"/><path d="M972 61 V78 M1048 61 V78" stroke="${c.wood}" stroke-width="3"/>` +
          `<rect x="978" y="64" width="20" height="12" rx="1.5" fill="${p.red}" opacity="0.85"/><rect x="1020" y="48" width="14" height="8" rx="1.5" fill="url(#dh-line)"/>` +
          (car
            ? (dhCarImage({ car: st.model, paint: st.paint, redraw: st.redraw, part: st.part }, 1126, 80, 120) ?? dhCityCar(1076, 79, 92))
            : `<rect x="1084" y="74" width="84" height="5" rx="2" fill="none" stroke="${c.line}" stroke-width="1.2" stroke-dasharray="5 4"/>`) +
          `<rect x="1206" y="14" width="96" height="66" fill="url(#dh-rack)"/>` +
          `<rect x="1212" y="18" width="84" height="62" fill="${mode === "dark" ? "#16223a" : "#bcdcf5"}"/>` +
          `<rect x="1212" y="66" width="84" height="14" fill="${c.grass}"/>` +
          (doorH > 0 ? `<rect class="${moving ? "pulse" : ""}" x="1212" y="${80 - doorH}" width="84" height="${doorH}" fill="url(#dh-appl)"/>${panels}` : "") +
          `<rect x="1204" y="12" width="100" height="4" fill="url(#dh-line)"/>` +
          `<circle class="${moving ? "blink" : ""}" cx="1310" cy="22" r="2.4" fill="${moving ? p.amber : shut >= 1 ? p.green : p.blue}"/>`
        );
      },
    },
    hallway: {
      icon: "mdi:coat-rack",
      accent: "amber",
      keys: ["lights", "motion", "door"],
      // Frames and a console with its lamp and key bowl, a runner on the floor, a coat rack, a room door (ajar
      // when open), a motion sensor in the corner.
      draw: (c, st, p, mode) => {
        const on = truthy(st.lights);
        const motion = truthy(st.motion);
        const open = truthy(st.door);
        return (
          `<rect x="980" y="76" width="220" height="5" rx="2" fill="${p.red}" opacity="0.45"/>` +
          ceilingLamp(c, 1010, on, 4) +
          ceilingLamp(c, 1150, on, 4) +
          frame(c, 990, 28, 26, 20, mode === "dark" ? "#2b3a4f" : "#d7e6f4") +
          frame(c, 1024, 22, 20, 26, mode === "dark" ? "#3a2f2a" : "#f1e1cf") +
          `<rect x="1064" y="54" width="60" height="4" rx="1" fill="url(#dh-wood)"/><path d="M1068 58 V76 M1120 58 V76" stroke="${c.wood}" stroke-width="2.6"/>` +
          tableLamp(c, 1078, 54, on) +
          `<path d="M1096 54 Q1104 48 1112 54Z" fill="url(#dh-clay)"/><circle cx="1102" cy="51" r="1.6" fill="${p.amber}"/>` +
          `<path d="M1180 22 V76 M1172 78 H1188 M1170 26 H1190" stroke="${c.wood}" stroke-width="2.6"/>` +
          `<path d="M1170 26 Q1164 40 1166 58 H1176 Q1176 40 1172 26Z" fill="${p.blue}" opacity="0.75"/><path d="M1190 26 Q1196 38 1194 52 H1186 Q1186 38 1188 26Z" fill="${p.amber}" opacity="0.75"/>` +
          `<rect x="1218" y="16" width="56" height="62" rx="2" fill="url(#dh-wood)"/>` +
          (open
            ? `<rect x="1222" y="20" width="48" height="58" fill="${on ? c.winOn : mode === "dark" ? "#2a2f3a" : "#5d5446"}" opacity="${on ? 0.55 : 1}"/><polygon points="1222,20 1236,24 1236,74 1222,78" fill="url(#dh-teal)"/>`
            : `<rect x="1222" y="20" width="48" height="58" fill="url(#dh-teal)"/><rect x="1228" y="26" width="36" height="20" rx="1" fill="none" stroke="${c.line}" stroke-width="0.8" opacity="0.6"/><rect x="1228" y="52" width="36" height="20" rx="1" fill="none" stroke="${c.line}" stroke-width="0.8" opacity="0.6"/><circle cx="1262" cy="50" r="2" fill="${c.lampOn}"/>`) +
          `<rect x="1292" y="6" width="10" height="8" rx="2" fill="url(#dh-appl)" stroke="${c.line}"/><circle class="${motion ? "blink" : ""}" cx="1297" cy="10" r="2" fill="${motion ? p.red : c.line}"/>` +
          (motion ? `<path d="M1288 18 a10 10 0 0 1 18 0 M1284 24 a16 16 0 0 1 26 0" fill="none" stroke="${p.red}" stroke-width="1.2" opacity="0.6"/>` : "")
        );
      },
    },
    office: {
      icon: "mdi:desk",
      accent: "blue",
      keys: ["pc", "lamp", "busy", ...AIR_KEYS],
      // A bookcase, a desk with two screens (lit when the computer is on), its lamp and chair, a plant, an "on air"
      // light over the desk during a call.
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const pc = truthy(st.pc);
        const busy = truthy(st.busy);
        const screen = pc ? (mode === "dark" ? "#1d3550" : "#d6e6fb") : c.unit;
        const books = [p.blue, p.amber, p.green, p.red, p.violet, p.cyan, p.gray];
        let shelf = "";
        for (const [row, y] of [[0, 24], [1, 44], [2, 64]])
          for (let i = 0; i < 5; i++) shelf += `<rect x="${978 + i * 8 + (row % 2) * 2}" y="${y - (i % 2 ? 12 : 14)}" width="6" height="${i % 2 ? 12 : 14}" fill="${books[(i + row * 2) % books.length]}" opacity="0.8"/>`;
        const row = floorRow(c, p, st, 972);
        const sign =
          `<rect x="1104" y="8" width="40" height="13" rx="3" fill="url(#dh-rack)"/>` +
          `<text class="${busy ? "pulse" : ""}" x="1124" y="17.5" font-size="7.5" font-weight="700" text-anchor="middle" fill="${busy ? p.red : c.line}" font-family="inherit">ON AIR</text>`;
        const desk =
          (pc ? glow(p.blue, 1123, 44, 84, 36, c.stars ? 0.48 : 0.1) : "") +
          `<rect x="1072" y="30" width="48" height="28" rx="2" fill="url(#dh-rack)"/><rect x="1075" y="33" width="42" height="21" fill="${screen}"/>` +
          `<rect x="1126" y="30" width="48" height="28" rx="2" fill="url(#dh-rack)"/><rect x="1129" y="33" width="42" height="21" fill="${screen}"/>` +
          (pc
            ? `<path d="M1079 38 H1105 M1079 43 H1111 M1079 48 H1099" stroke="${p.blue}" stroke-width="1.6"/><rect x="1134" y="38" width="12" height="12" fill="${p.green}" opacity="0.7"/><rect x="1150" y="42" width="8" height="8" fill="${p.amber}" opacity="0.7"/><rect x="1162" y="36" width="5" height="14" fill="${p.blue}" opacity="0.7"/>`
            : "") +
          `<path d="M1096 58 V62 M1150 58 V62" stroke="${c.rack}" stroke-width="2.4"/>` +
          `<rect x="1060" y="62" width="150" height="4" rx="1" fill="url(#dh-wood)"/><path d="M1064 66 V78 M1206 66 V78" stroke="${c.wood}" stroke-width="3"/>` +
          tableLamp(c, 1194, 62, truthy(st.lamp)) +
          `<rect x="1108" y="59" width="32" height="3" rx="1.5" fill="url(#dh-line)"/>` +
          `<path d="M1218 42 Q1218 36 1226 36 H1232 Q1238 36 1238 42 V62 H1218Z" fill="url(#dh-rack)"/><rect x="1214" y="62" width="28" height="5" rx="2" fill="url(#dh-rack)"/><path d="M1228 67 V76 M1218 78 H1238" stroke="${c.line}" stroke-width="2.4"/>`;
        if (narrow) return phoneRow(st, [
          ...runningAir(c, st, p),
          [1058, 1242, (busy ? `<g transform="translate(0 5)">${sign}</g>` : "") + desk, "main"],
          [1258, 1282, plant(c, 1270, 78), "minor"],
        ]);
        return (
          row.svg +
          wallAir(c, p, st, 1038) +
          `<rect x="972" y="8" width="52" height="70" rx="2" fill="url(#dh-wood)"/>` +
          [24, 44, 64].map((y) => `<rect x="974" y="${y}" width="48" height="2" fill="${c.wall}"/>`).join("") +
          shelf +
          sign +
          desk +
          plant(c, 1270, 78)
        );
      },
    },
    laundry: {
      icon: "mdi:washing-machine",
      accent: "cyan",
      keys: ["washer", "washer_door", "dryer", "dryer_door"],
      // A shelf of detergent, the washing machine and the dryer (animated by state, open with their door), a laundry basket
      // and a drying rack.
      draw: (c, st, p) => {
        return (
          `<rect x="1016" y="16" width="130" height="3" rx="1" fill="url(#dh-wood)"/>` +
          `<rect x="1026" y="2" width="12" height="14" rx="2" fill="${p.blue}" opacity="0.8"/><rect x="1044" y="5" width="10" height="11" rx="2" fill="${p.green}" opacity="0.8"/><rect x="1060" y="4" width="14" height="12" rx="2" fill="url(#dh-towel)"/>` +
          appliance(c, p, "washer", applianceOf(st, "washer", true), 1021) +
          appliance(c, p, "dryer", applianceOf(st, "dryer", true), 1085) +
          `<path d="M1162 56 H1206 L1200 78 H1168Z" fill="url(#dh-wood)" opacity="0.8"/><path d="M1166 60 H1202 M1168 66 H1200 M1170 72 H1198" stroke="${c.wall2}" stroke-width="1"/>` +
          `<path d="M1168 56 q6 -8 14 -2 q6 -6 16 0" fill="url(#dh-towel)"/>` +
          `<path d="M1222 78 L1244 34 L1266 78 M1210 78 L1244 34 L1278 78 M1226 44 H1262" stroke="${c.line}" stroke-width="1.8" fill="none"/>` +
          `<rect x="1230" y="44" width="10" height="16" rx="1" fill="${p.violet}" opacity="0.6"/><rect x="1244" y="44" width="14" height="12" rx="1" fill="${p.amber}" opacity="0.6"/>`
        );
      },
    },
    entrance: {
      icon: "mdi:door-closed",
      accent: "amber",
      bg: "sky",
      keys: ["light", "door", "doorbell", "mailbox", "parcel"],
      // The front of the house: the door under its porch light (ringing doorbell, door open), the steps and the path,
      // the letterbox (flag up when there is mail), a parcel left on the doorstep.
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const lit = truthy(st.light);
        const open = truthy(st.door);
        const ring = truthy(st.doorbell);
        const mail = truthy(st.mailbox);
        return (
          stars(c, [[640, 16, 1.2], [780, 32, 1], [960, 12, 1.3]]) +
          sun(c, narrow, 880, 26, 12) +
          hills(c, "M0 74 Q250 62 500 70 T1000 66 T1400 70 V90 H0z") +
          tree(c, 1010, 60, 13) +
          `<rect x="1080" y="36" width="190" height="50" fill="url(#dh-facade)"/><polygon points="1066,38 1175,6 1284,38" fill="url(#dh-tiles)"/>` +
          `<rect x="1232" y="18" width="10" height="14" fill="url(#dh-tiles)"/>` +
          `<rect x="1094" y="46" width="24" height="18" rx="2" fill="${lit ? c.winOn : c.winOff}"/><rect x="1232" y="46" width="24" height="18" rx="2" fill="${lit ? c.winOn : c.winOff}"/>` +
          '<path d="M1106 46v18M1094 55h24 M1244 46v18M1232 55h24" stroke="#243449" stroke-width="1.5"/>' +
          `<polygon points="1140,48 1175,40 1210,48" fill="url(#dh-tiles)"/>` +
          `<rect x="1152" y="48" width="46" height="32" fill="url(#dh-wood)"/>` +
          (open
            ? `<rect x="1156" y="52" width="38" height="28" fill="${mode === "dark" ? "#2a2f3a" : "#5d5446"}"/><polygon points="1156,52 1166,55 1166,78 1156,80" fill="url(#dh-teal)"/>`
            : `<rect x="1156" y="52" width="38" height="28" fill="url(#dh-teal)"/><rect x="1167" y="56" width="16" height="8" rx="2" fill="url(#dh-glassWin)"/><circle cx="1188" cy="68" r="1.8" fill="${c.lampOn}"/>`) +
          (lit ? glow(WARM, 1142, 56, 28, 28, 0.9 * warmth(c)) : "") +
          `<rect x="1138" y="52" width="7" height="9" rx="2" fill="${lit ? c.lampOn : c.lamp}" stroke="${c.line}" stroke-width="0.8"/>` +
          `<rect x="1203" y="60" width="6" height="9" rx="1.5" fill="url(#dh-appl)" stroke="${c.line}" stroke-width="0.8"/><circle class="${ring ? "blink" : ""}" cx="1206" cy="64.5" r="1.8" fill="${ring ? p.amber : c.line}"/>` +
          (ring ? `<g class="pulse" fill="none" stroke="${p.amber}" stroke-width="1.4" stroke-linecap="round"><path d="M1213 59 a7 7 0 0 1 0 11"/><path d="M1217 56 a12 12 0 0 1 0 17"/></g>` : "") +
          `<rect x="1144" y="80" width="62" height="3" fill="url(#dh-line)"/><rect x="1138" y="83" width="74" height="3" fill="url(#dh-line)" opacity="0.8"/>` +
          (truthy(st.parcel) ? `<rect x="1194" y="70" width="14" height="10" rx="1" fill="url(#dh-clay)"/><path d="M1194 74 H1208 M1201 70 V80" stroke="${c.wood}" stroke-width="1"/>` : "") +
          `<path d="M1288 86 V60" stroke="${c.line}" stroke-width="2.4"/>` +
          `<path d="M1278 48 H1294 Q1300 48 1300 54 V62 H1278Z" fill="${p.blue}" opacity="0.85"/><rect x="1280" y="54" width="10" height="2" fill="url(#dh-appl)"/>` +
          `<path d="M1300 56 V${mail ? 42 : 56}" stroke="${mail ? p.red : c.line}" stroke-width="1.6"/>` +
          (mail ? `<rect x="1300" y="42" width="8" height="5" fill="${p.red}"/>` : `<rect x="1300" y="54" width="8" height="3" fill="url(#dh-line)"/>`) +
          `<g fill="url(#dh-leaf)"><circle cx="1072" cy="78" r="7"/><circle cx="1063" cy="81" r="5"/><circle cx="1228" cy="78" r="6"/></g>` +
          lawn()
        );
      },
    },
    garden: {
      icon: "mdi:flower",
      accent: "green",
      bg: "sky",
      keys: ["watering", "mower", "lights"],
      // Trees, a shed, flower beds and garden lamps; the sprinkler sprays while watering, the robot mower leaves
      // its station while mowing.
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const water = truthy(st.watering);
        const mowing = /mow|clean|run|on|active|tonte|leaving/.test(String(st.mower ?? "").toLowerCase()) && !/dock|charg|home|off|paus|idle/.test(String(st.mower ?? "").toLowerCase());
        const lamp = truthy(st.lights);
        const r = ROOM[mode];
        const flowers = (x) =>
          [0, 10, 20, 30].map((d, i) =>
            `<g transform="translate(${x + d} ${[65, 58, 64, 60][i]})"><path d="M0 0V22" stroke="#407336" stroke-width="1.5"/><path d="M0 12q-6 0 -6 -6 6 1 6 6M0 16q6 0 6 -7 -6 1 -6 7" fill="url(#dh-leaf)"/><path d="M-2 -2a2 2 0 0 1 4 0 2 2 0 0 1 0 4 2 2 0 0 1 -4 0 2 2 0 0 1 0 -4Z" fill="${[r.kid2, r.kid, r.baby, p.violet][i]}"/><circle r="1.9" fill="#fff1a1"/></g>`
          ).join("") +
          `<rect x="${x - 6}" y="77" width="42" height="8" rx="2" fill="url(#dh-wood)"/><path d="M${x - 6} 79h42" stroke="#f4d0a6"/>`;
        const gardenLamp = (x) =>
          `<g transform="translate(${x} 66)">${lamp ? '<circle r="16" fill="url(#dh-halo)"/>' : ""}<path d="M0 20V4m-4 15h8" stroke="#394a54" stroke-width="2.5"/><rect x="-4" y="-5" width="8" height="10" rx="1" fill="${lamp ? "url(#dh-lit)" : c.lamp}" stroke="#394a54"/><path d="M-6 -5L0 -10 6 -5Z" fill="url(#dh-rack)"/></g>`;
        return (
          stars(c, [[700, 18, 1.2], [860, 30, 1], [1300, 14, 1.2]]) +
          sun(c, narrow, 900, 24, 12) +
          cloudBank(1180, 20, .87) +
          hills(c, "M0 72 Q200 58 420 68 T860 64 T1400 66 V90 H0z") +
          `<rect x="0" y="76" width="1600" height="10" fill="${c.grass}" opacity="0.6"/>` +
          tree(c, 990, 52, 16) +
          tree(c, 1024, 62, 10) +
          `<rect x="1046" y="50" width="44" height="30" fill="url(#dh-wood)"/><polygon points="1040,52 1068,36 1096,52" fill="url(#dh-tiles)"/><rect x="1062" y="60" width="12" height="20" fill="url(#dh-teal)"/>` +
          `<path d="M1047 55h42m-42 5h14m14 0h14m-42 6h14m14 0h14m-42 6h14m14 0h14" stroke="#754820" opacity=".55"/><path d="M1040 52l28 -16 28 16" stroke="#ff9a49" fill="none" stroke-width="1.5"/><circle cx="1068" cy="47" r="3" fill="#44352c"/><rect x="1049" y="58" width="10" height="10" fill="url(#dh-winOff)" stroke="#74462b"/><path d="M1054 58v10m-5 -5h10M1064 63l8 14m-8 0 8 -14" stroke="#fff" opacity=".7"/><circle cx="1072" cy="70" r="1.1" fill="#ffdb71"/>${bush(1081, .52)}` +
          `<rect x="1046" y="80" width="18" height="5" rx="2" fill="url(#dh-line)"/>` +
          `<g class="${mowing ? "robot-away" : ""}"><path d="M1102 82 Q1104 74 1114 74 H1124 Q1132 74 1134 82Z" fill="${p.green}"/><circle cx="1108" cy="83" r="2.6" fill="url(#dh-tyre)"/><circle cx="1128" cy="83" r="2.6" fill="url(#dh-tyre)"/><path d="M1112 77h10" stroke="#174939" stroke-width="2"/><rect x="1117" y="72" width="7" height="3" rx="1" fill="#e76039"/><path d="M1107 83h2m18 0h2" stroke="#b5cada"/></g>` +
          flowers(1150) +
          `<path d="M1222 86 V78" stroke="${c.line}" stroke-width="2.4"/><circle cx="1222" cy="77" r="2.6" fill="url(#dh-line)"/>` +
          (water
            ? `<g class="spray" fill="${p.cyan}"><circle cx="1206" cy="66" r="1.6"/><circle cx="1196" cy="70" r="1.4"/><circle cx="1214" cy="60" r="1.6"/><circle cx="1230" cy="60" r="1.6"/><circle cx="1240" cy="66" r="1.6"/><circle cx="1248" cy="72" r="1.4"/></g>` +
              `<path d="M1198 76 Q1222 44 1246 76" fill="none" stroke="${p.cyan}" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.7"/>`
            : "") +
          flowers(1252) +
          gardenLamp(1140) +
          gardenLamp(1294) +
          lawn()
        );
      },
    },
    entryway: {
      icon: "mdi:door-open",
      accent: "green",
      keys: ["lights", "lock", "alarm", "door"],
      // The front door from inside (its lock LED, open when it is), the alarm keypad beside it, coat hooks, a mirror,
      // the key holder, a shoe bench and an umbrella stand on the doormat.
      draw: (c, st, p, mode) => {
        const on = truthy(st.lights);
        const lock = String(st.lock ?? "locked").toLowerCase();
        const lockColor = lock === "locked" ? p.green : /jammed|open$/.test(lock) ? p.red : p.amber;
        const alarm = String(st.alarm ?? "").toLowerCase();
        const alarmColor = /triggered/.test(alarm) ? p.red : /pending|arming/.test(alarm) ? p.amber : alarm.startsWith("armed") ? p.green : p.gray;
        const open = truthy(st.door);
        return (
          ceilingLamp(c, 1060, on, 4) +
          `<path d="M968 30 H1032" stroke="${c.wood}" stroke-width="3"/>` +
          [976, 994, 1012, 1028].map((x) => `<circle cx="${x}" cy="33" r="1.8" fill="url(#dh-line)"/>`).join("") +
          `<path d="M974 34 Q968 46 970 62 H980 Q980 46 976 34Z" fill="${p.red}" opacity="0.7"/><path d="M992 34 Q988 44 990 56 H998 Q998 44 994 34Z" fill="${p.blue}" opacity="0.75"/>` +
          `<path d="M1010 34 Q1004 40 1006 50 H1018 Q1020 40 1012 34Z" fill="${p.amber}" opacity="0.7"/>` +
          `<rect x="966" y="64" width="70" height="5" rx="1" fill="url(#dh-wood)"/><rect x="970" y="69" width="62" height="7" fill="url(#dh-wood)" opacity="0.5"/>` +
          `<path d="M974 76 h10 v-3 q-6 0 -8 -3 h-2z M990 76 h10 v-3 q-6 0 -8 -3 h-2z" fill="url(#dh-rack)"/><path d="M1012 76 h12 v-4 q-7 0 -9 -2 h-3z" fill="${p.blue}" opacity="0.8"/>` +
          `<ellipse cx="1080" cy="38" rx="13" ry="18" fill="url(#dh-glassWin)" stroke="${c.wood}" stroke-width="2.5"/><path d="M1074 30 l8 -6 M1074 38 l12 -10" stroke="#ffffff" stroke-width="1.2" opacity="0.6"/>` +
          `<rect x="1110" y="34" width="22" height="12" rx="2" fill="url(#dh-wood)"/><path d="M1115 46 v5 M1121 46 v6 M1127 46 v4" stroke="${p.amber}" stroke-width="1.6"/>` +
          `<rect x="1158" y="18" width="62" height="62" rx="2" fill="url(#dh-wood)"/>` +
          (open
            ? `<rect x="1162" y="22" width="54" height="58" fill="${mode === "dark" ? "#16223a" : "#bcdcf5"}"/><rect x="1162" y="66" width="54" height="14" fill="${c.grass}"/>` +
              `<polygon points="1216,22 1236,16 1236,84 1216,80" fill="url(#dh-teal)"/>`
            : `<rect x="1162" y="22" width="54" height="58" fill="url(#dh-teal)"/><rect x="1170" y="28" width="38" height="20" rx="2" fill="${mode === "dark" ? "#16223a" : "#bcdcf5"}"/>` +
              `<path d="M1189 28 V48" stroke="${c.door}" stroke-width="2"/><rect x="1206" y="54" width="6" height="12" rx="2" fill="url(#dh-line)"/>` +
              `<circle class="${lockColor === p.red ? "blink" : ""}" cx="1209" cy="58" r="1.8" fill="${lockColor}"/>`) +
          `<rect x="1164" y="80" width="50" height="4" rx="1.5" fill="url(#dh-clay)"/>` +
          `<rect x="1242" y="40" width="20" height="26" rx="3" fill="url(#dh-appl)" stroke="${c.line}"/><rect x="1245" y="43" width="14" height="6" rx="1" fill="url(#dh-rack)"/>` +
          `<circle class="${/triggered|pending|arming/.test(alarm) ? "blink" : ""}" cx="1252" cy="46" r="1.8" fill="${alarmColor}"/>` +
          [0, 1, 2].map((row) => [0, 1, 2].map((col) => `<rect x="${1246 + col * 4.5}" y="${52 + row * 4}" width="3" height="2.5" rx="0.6" fill="url(#dh-line)"/>`).join("")).join("") +
          `<rect x="1270" y="60" width="14" height="18" rx="2" fill="url(#dh-rack)"/><path d="M1274 60 V40 Q1274 36 1278 38 M1280 60 V44" stroke="${p.violet}" stroke-width="2" fill="none"/>`
        );
      },
    },
    pool: {
      icon: "mdi:pool",
      accent: "cyan",
      bg: "sky",
      keys: ["pump", "light", "heater", "cleaner", "cover"],
      // The pool in its deck: ripples while the pump runs, an underwater glow when its light is on, the robot cleaner
      // crossing the bottom, the cover rolled over the water to its closed share, the heat pump's fan turning, a
      // parasol and a sun lounger.
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const r = ROOM[mode];
        const pump = truthy(st.pump);
        const lit = truthy(st.light);
        const heat = truthy(st.heater);
        const clean = truthy(st.cleaner);
        const coverW = Math.round(190 * closedShare(st.cover));
        let slats = "";
        for (let x = 1084 + 8; x < 1084 + coverW; x += 8) slats += `<path d="M${x} 70 V86" stroke="${c.line}" stroke-width="0.6" opacity="0.6"/>`;
        let waves = "";
        for (let x = 1096; x < 1262; x += 12) waves += `<path d="M${x} 75 q3 -2 6 0 t6 0" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.7"/>`;
        return (
          stars(c, [[700, 16, 1.2], [860, 30, 1], [1230, 14, 1.2]]) +
          sun(c, narrow, 900, 24, 12) +
          cloudBank(1160, 22, .87) +
          hills(c, "M0 72 Q220 58 440 68 T880 64 T1400 66 V90 H0z") +
          tree(c, 968, 52, 14) +
          `<rect x="0" y="76" width="1600" height="10" fill="url(#dh-deck)"/>` +
          `<path d="M1010 76 V30" stroke="${c.line}" stroke-width="2"/>` +
          `<path d="M982 36 Q1010 14 1038 36Z" fill="url(#dh-kid2)"/><path d="M1001 34 Q1010 18 1019 34Z" fill="url(#dh-white)" opacity="0.8"/>` +
          `<path d="M1000 68 H1040 L1056 56" fill="none" stroke="${c.wood}" stroke-width="3" stroke-linecap="round"/><path d="M1004 68 V76 M1036 68 V76 M1052 60 V76" stroke="${c.wood}" stroke-width="2"/>` +
          `<rect x="1080" y="68" width="198" height="3" rx="1.5" fill="url(#dh-white)"/>` +
          `<rect x="1084" y="71" width="190" height="15" fill="url(#dh-water)"/>` +
          (lit ? `${glow(r.glow, 1180, 80, 82, 9, 0.9)}<circle cx="1180" cy="82" r="2.4" fill="${c.lampOn}"/>` : "") +
          `<g class="${pump ? "ripple" : ""}">${waves}</g>` +
          `<g class="${clean ? "robot-away" : ""}"><rect x="1240" y="80" width="16" height="6" rx="2" fill="${p.violet}"/><path d="M1248 80 V74" stroke="${c.line}" stroke-width="1" opacity="0.7"/></g>` +
          (coverW > 0 ? `<rect x="1084" y="70" width="${coverW}" height="16" fill="url(#dh-cover)"/>${slats}` : "") +
          `<rect x="1072" y="64" width="10" height="22" rx="2" fill="url(#dh-line)"/>` +
          `<path d="M1258 86 V62 Q1258 56 1264 56 M1268 86 V62 Q1268 56 1274 56 M1258 74 H1268 M1258 80 H1268" fill="none" stroke="${c.line}" stroke-width="1.8"/>` +
          `<rect x="1292" y="52" width="38" height="28" rx="3" fill="url(#dh-appl)" stroke="${c.line}"/>` +
          extractor(c, 1306, 66, heat) +
          `<circle cx="1323" cy="58" r="2" fill="${heat ? p.amber : c.line}"/><path d="M1296 80 v4 M1326 80 v4" stroke="${c.line}" stroke-width="2"/>` +
          ground(c.wood)
        );
      },
    },
    game_room: {
      icon: "mdi:billiards",
      accent: "violet",
      keys: ["lights", "tv", "arcade", "neon"],
      // A neon sign in its color, an arcade cabinet (its screen lit), a pool table under its long lamp, a TV and its
      // console between two bean bags.
      draw: (c, st, p, mode) => {
        const on = truthy(st.lights);
        const tv = tvState(st.tv);
        const arcade = truthy(st.arcade);
        const neon = lightColor(st.neon, mode, p.violet);
        const screenOn = mode === "dark" ? "#18344a" : "#cfe9f5";
        return (
          (neon ? glow(neon, 1008, 21, 54, 24, c.stars ? 0.55 : 0.36) : "") +
          `<text class="${neon ? "pulse" : ""}" x="1008" y="26" font-size="13" font-weight="700" text-anchor="middle" fill="none" stroke="${neon ? esc(neon) : c.line}" stroke-width="1.4" font-family="inherit">PLAY</text>` +
          (arcade ? glow(p.cyan, 1001, 45, 36, 28, c.stars ? 0.48 : 0.1) : "") +
          `<path d="M984 78 V40 L990 34 V28 H1012 V34 L1018 40 V78Z" fill="url(#dh-rack)"/>` +
          `<rect x="990" y="36" width="22" height="16" fill="${arcade ? screenOn : c.unit}"/>` +
          (arcade
            ? `<g class="blink" fill="${p.green}"><rect x="994" y="40" width="3" height="3"/><rect x="1000" y="40" width="3" height="3"/><rect x="1006" y="40" width="3" height="3"/></g><rect x="999" y="47" width="5" height="2.4" fill="${p.amber}"/>`
            : "") +
          `<rect x="986" y="56" width="30" height="4" fill="url(#dh-unit)"/><circle cx="994" cy="56" r="2" fill="${p.red}"/><circle cx="1006" cy="57" r="1.6" fill="${p.blue}"/><circle cx="1011" cy="57" r="1.6" fill="${p.amber}"/>` +
          `<path d="M1110 0 V14 M1160 0 V14" stroke="${c.line}" stroke-width="1"/>` +
          (on ? lightCone(c, 1135, 21, 32, 54, 60, false) : "") +
          `<path d="M1100 20 Q1102 14 1110 14 H1160 Q1168 14 1170 20Z" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/><rect x="1100" y="19" width="70" height="2" fill="url(#dh-line)"/>` +
          `<rect x="1070" y="54" width="130" height="6" rx="2" fill="url(#dh-wood)"/><rect x="1074" y="54" width="122" height="3" fill="url(#dh-felt)"/>` +
          `<path d="M1078 60 L1080 78 M1192 60 L1190 78" stroke="${c.wood}" stroke-width="5"/><rect x="1086" y="60" width="98" height="6" fill="url(#dh-wood)" opacity="0.7"/>` +
          `<circle cx="1110" cy="51.5" r="2.6" fill="url(#dh-white)"/><circle cx="1146" cy="51.5" r="2.6" fill="${p.red}"/><circle cx="1152" cy="51.5" r="2.6" fill="${p.amber}"/><circle cx="1158" cy="51.5" r="2.6" fill="url(#dh-rack)"/>` +
          `<path d="M1066 30 L1088 52" stroke="${c.wood}" stroke-width="1.8" stroke-linecap="round"/>` +
          (tv ? glow(p.blue, 1254, 42, 58, 34, c.stars ? 0.5 : 0.1) : "") +
          `<rect x="1222" y="24" width="64" height="36" rx="2" fill="url(#dh-rack)"/><rect x="1225" y="27" width="58" height="30" fill="${tv ? screenOn : c.unit}"/>` +
          tvPicture(p, tv, 1225, 27, `<path d="M1232 50 l10 -10 8 6 12 -12 10 8" fill="none" stroke="${p.violet}" stroke-width="1.8"/><circle cx="1272" cy="34" r="3" fill="${p.amber}"/>`) +
          `<rect x="1230" y="66" width="48" height="8" rx="2" fill="url(#dh-wood)"/><rect x="1244" y="62" width="20" height="4" rx="1.5" fill="url(#dh-white)"/><circle cx="1260" cy="64" r="1" fill="${tv ? p.blue : c.line}"/>` +
          `<path d="M1206 78 Q1204 62 1216 62 Q1226 62 1226 78Z" fill="url(#dh-kid3)"/><path d="M1290 78 Q1288 62 1300 62 Q1310 62 1310 78Z" fill="url(#dh-kid2)"/>`
        );
      },
    },
    living_room: {
      icon: "mdi:sofa",
      accent: "amber",
      keys: ["lights", "floor_lamp", "tv", "shutter", "windows", ...WINDOW_KEYS, ...AIR_KEYS, "christmas_tree"],
      phone: true,
      draw: (c, st, p, mode, hass, val, narrow) => lounge(c, st, p, mode, ["lounge"], narrow, hass, val),
    },
    living_dining_room: {
      icon: "mdi:sofa",
      accent: "amber",
      keys: ["lights", "dining_lights", "lounge_lights", "kitchen_lights", "floor_lamp", "tv", "shutter", "zones", "cooking", "oven", "hood", "dishwasher", "dishwasher_door", "windows", ...WINDOW_KEYS, ...AIR_KEYS, "christmas_tree"],
      phone: true,
      draw: (c, st, p, mode, hass, val, narrow) => lounge(c, st, p, mode, zoneList(st.zones), narrow, hass, val, true),
    },
    kitchen: {
      icon: "mdi:stove",
      accent: "red",
      keys: ["lights", "cooking", "oven", "hood", "dishwasher", "dishwasher_door"],
      // Wall cabinets with lights under them, the hob (steam over the pan while cooking) under its hood (fan turning),
      // the oven (lit inside when on), the dishwasher (animated by state, open with its door), the sink and the fridge.
      draw: (c, st, p) => {
        const on = truthy(st.lights);
        const cook = truthy(st.cooking);
        return (
          splashback(c, 960, 290) +
          wallUnit(c, 960, 90) + wallUnit(c, 1150, 100) + underLight(c, on, 964, 82) + underLight(c, on, 1154, 92) +
          hobTop(c, p, st) +
          `<path d="M1170 38 V29 Q1170 25 1176 25 H1180 V28" fill="none" stroke="${c.line}" stroke-width="2"/>` +
          baseUnit(c, 962, 40, 2) +
          `<rect x="1002" y="44" width="36" height="34" fill="${c.unit}"/>` +
          baseUnit(c, 1038, 36) +
          ovenFront(c, p, st) +
          baseUnit(c, 1126, 40, 2) + baseUnit(c, 1168, 40, 2) + baseUnit(c, 1210, 40) +
          `<rect x="960" y="40" width="292" height="4" rx="1" fill="url(#dh-wood)"/><rect x="1076" y="39" width="48" height="2" fill="${cook ? p.red : c.rack}"/><rect x="1162" y="38" width="30" height="3" rx="1" fill="url(#dh-line)"/>` +
          fridge(c) +
          appliance(c, p, "dishwasher", applianceOf(st, "dishwasher", true), 1004.4, { y: 43.4, scale: 0.39 })
        );
      },
    },
    dining_room: {
      icon: "mdi:table-chair",
      accent: "green",
      keys: ["lights", "shutter", ...WINDOW_KEYS, ...AIR_KEYS],
      // The window and its roller shutter, a sideboard with a vase, the table and its chairs under the pendant lamp,
      // a mirror on the wall.
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const on = truthy(st.lights);
        const chair = (x, flip) =>
          `<path d="M${x} 78 V46" stroke="${c.wood}" stroke-width="3"/><path d="M${x} 62 H${x + (flip ? -16 : 16)} V78" fill="none" stroke="${c.wood}" stroke-width="3"/>`;
        const row = floorRow(c, p, st, truthy(st.window) ? 954 : 960, [], { x: 960, y: 20 });
        const sideboard =
          `<rect x="1016" y="52" width="56" height="26" rx="2" fill="url(#dh-wood)"/><path d="M1016 64 H1072 M1044 52 V78" stroke="${c.wall}" stroke-width="1"/>` +
          `<path d="M1030 52 Q1024 42 1030 36 H1036 Q1042 42 1036 52Z" fill="${p.blue}" opacity="0.7"/><path d="M1033 36 V28" stroke="${c.tree}" stroke-width="1.4"/><circle cx="1033" cy="27" r="3" fill="${p.red}" opacity="0.8"/>`;
        const table =
          chair(1106, false) +
          chair(1234, true) +
          `<rect x="1112" y="56" width="116" height="4" rx="1" fill="url(#dh-wood)"/><path d="M1120 60 V78 M1220 60 V78" stroke="${c.wood}" stroke-width="3.2"/>` +
          `<rect x="1150" y="52" width="10" height="4" rx="1" fill="url(#dh-white)"/><rect x="1180" y="52" width="10" height="4" rx="1" fill="url(#dh-white)"/>` +
          `<path d="M1168 56 V46" stroke="${c.white}" stroke-width="2.4"/>` +
          (on ? glow(WARM, 1168, 44, 13, 12, 0.9) : "") +
          `<path d="M1166.5 46 Q1168 42 1169.5 46Z" fill="${on ? p.amber : c.line}"/>`;
        if (narrow) return phoneRow(st, [
          ...openWindows(c, st, p, mode),
          ...runningAir(c, st, p),
          [1015, 1073, sideboard, "minor"],
          [1104, 1236, phoneLamp(c, 1170, on, 16) + table, "main"],
        ]);
        return (
          wallAir(c, p, st, 1086) +
          roomWindow(c, mode, 960, 18, 40, 42, closedShare(st.shutter), windowState(st, mode, p)) +
          row.svg +
          sideboard +
          `<ellipse cx="1060" cy="34" rx="10" ry="14" fill="url(#dh-glassWin)" stroke="${c.wood}" stroke-width="2.5"/>` +
          ceilingLamp(c, 1170, on, 16) +
          table +
          plant(c, 1270, 78)
        );
      },
    },
    cellar: {
      icon: "mdi:bottle-wine",
      accent: "red",
      keys: ["lights", "humidity", "water_heater", "leak"],
      // Stone walls under a vault, a bare bulb, wine racks, the water heater (heat rising while it heats), drops on
      // the wall when the air is humid, a puddle and a blinking sensor on a leak.
      draw: (c, st, p, mode) => {
        const r = ROOM[mode];
        const on = truthy(st.lights);
        const heat = truthy(st.water_heater);
        const leak = truthy(st.leak);
        let rack = "";
        for (let row = 0; row < 4; row++)
          for (let col = 0; col < 6; col++) rack += `<circle cx="${1036 + col * 10}" cy="${36 + row * 10}" r="3.6" fill="${(row + col) % 3 ? r.wine : c.rack}" stroke="${c.wood}" stroke-width="0.8"/>`;
        return (
          `<path d="M960 10 Q1280 -26 1600 10" fill="none" stroke="${c.line}" stroke-width="2" opacity="0.6"/>` +
          `<path d="M1100 0 V18" stroke="${c.line}" stroke-width="1"/>` +
          (on ? glow(WARM, 1100, 24, 62, 48, 0.8 * warmth(c)) : "") +
          `<circle cx="1100" cy="23" r="5" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/>` +
          `<rect x="1028" y="28" width="64" height="44" rx="2" fill="url(#dh-wood)"/>${rack}` +
          `<rect x="1028" y="72" width="64" height="6" fill="url(#dh-wood)"/>` +
          (humid(st.humidity) ? `<g class="pulse" fill="${p.cyan}" opacity="0.8"><path d="M990 30 q-3 5 0 7 q3 -2 0 -7z"/><path d="M1006 46 q-3 5 0 7 q3 -2 0 -7z"/><path d="M1126 34 q-3 5 0 7 q3 -2 0 -7z"/></g>` : "") +
          (heat ? `<g class="steam" fill="none" stroke="${p.amber}" stroke-width="2" stroke-linecap="round" opacity="0.7"><path d="M1196 16 q-4 -5 0 -10"/><path d="M1206 14 q-4 -5 0 -10"/><path d="M1216 16 q-4 -5 0 -10"/></g>` : "") +
          `<rect x="1186" y="20" width="40" height="56" rx="18" fill="url(#dh-appl)" stroke="${c.line}"/><rect x="1198" y="40" width="16" height="8" rx="2" fill="url(#dh-rack)"/>` +
          `<circle cx="1206" cy="44" r="2" fill="${heat ? p.amber : c.line}"/><path d="M1196 76 V82 M1216 76 V82" stroke="${c.line}" stroke-width="2.4"/>` +
          `<path d="M1206 20 V8 H1240" fill="none" stroke="${c.line}" stroke-width="2"/>` +
          (leak ? `<ellipse cx="1260" cy="80" rx="26" ry="3" fill="${p.blue}" opacity="0.55"/>` : "") +
          `<rect x="1252" y="74" width="12" height="6" rx="2" fill="url(#dh-appl)" stroke="${c.line}" stroke-width="0.8"/><circle class="${leak ? "blink" : ""}" cx="1258" cy="77" r="1.6" fill="${leak ? p.red : p.green}"/>` +
          `<rect x="1280" y="58" width="22" height="20" rx="1" fill="url(#dh-wood)" opacity="0.8"/><path d="M1280 66 H1302" stroke="${c.wall2}" stroke-width="1"/>`
        );
      },
    },
    attic: {
      icon: "mdi:home-roof",
      accent: "amber",
      keys: ["lights", "skylight"],
      // Under the sloping roof: its beams, a roof window with its shutter, a bare bulb, boxes, a trunk and a rocking
      // horse.
      draw: (c, st, p, mode) => {
        const on = truthy(st.lights);
        const night = mode === "dark";
        const shut = closedShare(st.skylight);
        const sh = Math.round(24 * shut);
        return (
          `<polygon points="0,-60 1140,-60 1140,-14 943,80 0,80" fill="${c.roof}" opacity="0.55"/><polygon points="1140,-60 1600,-60 1600,80 1337,80 1140,-14" fill="${c.roof}" opacity="0.55"/>` +
          `<path d="M943 80L1140 -14L1337 80" fill="none" stroke="${c.wood}" stroke-width="4"/>` +
          `<path d="M1060 24 L1010 48 M1220 24 L1270 48" stroke="${c.wood}" stroke-width="2.4" opacity="0.8"/>` +
          `<polygon points="1236,22 1262,34 1262,62 1236,50" fill="url(#dh-wood)"/>` +
          `<polygon points="1239,26 1259,36 1259,58 1239,48" fill="${night ? "#16223a" : "#bcdcf5"}"/>` +
          (night ? `<circle cx="1250" cy="38" r="2.4" fill="#f3eed2"/>` : `<circle cx="1250" cy="38" r="3" fill="#ffd65a"/>`) +
          (sh > 0 ? `<polygon points="1239,26 1259,36 1259,${36 + sh} 1239,${26 + sh}" fill="url(#dh-floor2)"/>` : "") +
          `<path d="M1140 0 V20" stroke="${c.line}" stroke-width="1"/>` +
          (on ? glow(WARM, 1140, 26, 58, 48, 0.8 * warmth(c)) : "") +
          `<circle cx="1140" cy="25" r="5" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/>` +
          `<rect x="1000" y="56" width="30" height="22" fill="url(#dh-clay)" opacity="0.8"/><rect x="1012" y="40" width="24" height="16" fill="url(#dh-clay)"/><path d="M1000 62 H1030 M1012 46 H1036" stroke="${c.wood}" stroke-width="1.2"/>` +
          `<rect x="1060" y="58" width="46" height="20" rx="3" fill="url(#dh-wood)"/><path d="M1060 54 Q1083 46 1106 54 V60 H1060Z" fill="url(#dh-wood)"/><path d="M1060 64 H1106" stroke="${p.amber}" stroke-width="1.4"/><rect x="1080" y="60" width="6" height="7" rx="1" fill="${p.amber}"/>` +
          `<path d="M1176 80 Q1200 72 1224 80" fill="none" stroke="${c.wood}" stroke-width="3"/><path d="M1186 76 L1190 62 M1214 76 L1210 62" stroke="${c.wood}" stroke-width="2.4"/>` +
          `<path d="M1186 62 H1214 Q1220 62 1222 54 L1226 46 Q1220 44 1216 50 L1212 56 H1190Z" fill="${p.red}" opacity="0.75"/><circle cx="1222" cy="48" r="1.2" fill="url(#dh-rack)"/>`
        );
      },
    },
    guest_room: {
      icon: "mdi:bed-queen",
      accent: "blue",
      keys: ["lights", "shutter", "occupied", "sleep", ...WINDOW_KEYS, ...AIR_KEYS],
      // The window and its shutter, a wardrobe, a made bed with a folded towel (a suitcase beside it when a guest is
      // staying), a bedside lamp.
      phone: true,
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        const r = ROOM[mode];
        const guest = truthy(st.occupied);
        const row = floorRow(c, p, st, truthy(st.window) ? 954 : 960, [], { x: 960, y: 20 });
        const sleeping = truthy(st.sleep) ? sleepZ(1150, 46, p.blue) : "";
        const bedside =
          `<rect x="1080" y="58" width="24" height="18" rx="2" fill="url(#dh-wood)"/>` +
          tableLamp(c, 1092, 56, truthy(st.lights));
        const single =
          bed(c, 1110, 140, r.guest, { pillows: 2 }) +
          `<rect x="1200" y="50" width="22" height="5" rx="2" fill="url(#dh-towel)"/>`;
        const side =
          (guest
            ? `<rect x="1262" y="48" width="30" height="28" rx="4" fill="${p.red}" opacity="0.85"/><path d="M1270 48 V42 H1284 V48" fill="none" stroke="${c.line}" stroke-width="2"/><path d="M1262 58 H1292" stroke="${c.white}" stroke-width="1.2" opacity="0.6"/><circle cx="1268" cy="78" r="1.8" fill="url(#dh-line)"/><circle cx="1286" cy="78" r="1.8" fill="url(#dh-line)"/>`
            : plant(c, 1278, 78));
        if (narrow) return phoneRow(st, [
          ...openWindows(c, st, p, mode),
          ...runningAir(c, st, p),
          [1078, 1106, bedside],
          [1109, 1250, single + sleeping, "main"],
          [1262, 1293, side, guest ? "" : "minor"],
        ]);
        return (
          wallAir(c, p, st, 1086) +
          roomWindow(c, mode, 960, 20, 40, 40, closedShare(st.shutter), windowState(st, mode, p)) +
          row.svg +
          `<rect x="1018" y="12" width="44" height="66" rx="2" fill="url(#dh-wood)"/><path d="M1040 12 V78" stroke="${c.wall}" stroke-width="1"/><path d="M1036 42 V50 M1044 42 V50" stroke="${c.line}" stroke-width="1.6"/>` +
          bedside +
          frame(c, 1150, 20, 40, 24, mode === "dark" ? "#2b3a4f" : "#d7e6f4") +
          `<path d="M1154 40 Q1170 26 1186 40Z" fill="${p.blue}" opacity="0.5"/>` +
          single +
          side +
          sleeping
        );
      },
    },
    home_cinema: {
      icon: "mdi:projector-screen",
      accent: "violet",
      keys: ["projector", "lights", "sound"],
      // Curtains around the screen (a film on it and the projector's beam when on), wall sconces, speakers sending out
      // sound waves, a row of seats.
      draw: (c, st, p, mode) => {
        const proj = truthy(st.projector);
        const on = truthy(st.lights);
        const sound = truthy(st.sound);
        const sconce = (x) => `${on ? glow(WARM, x, 26, 22, 26, 0.8 * warmth(c)) : ""}<path d="M${x - 5} 34 L${x - 3} 26 H${x + 3} L${x + 5} 34Z" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/>`;
        const seat = (x) =>
          `<path d="M${x} 56 Q${x} 50 ${x + 6} 50 H${x + 20} Q${x + 26} 50 ${x + 26} 56 V70 H${x}Z" fill="url(#dh-seat)"/><rect x="${x - 3}" y="64" width="32" height="10" rx="3" fill="url(#dh-seat)"/><rect x="${x + 2}" y="74" width="4" height="4" fill="url(#dh-rack)"/><rect x="${x + 20}" y="74" width="4" height="4" fill="url(#dh-rack)"/>`;
        return (
          `<path d="M1040 4 H1250" stroke="${c.line}" stroke-width="2"/>` +
          `<path d="M1040 4 Q1052 40 1044 72 H1066 V4Z" fill="url(#dh-curtain)"/><path d="M1250 4 Q1238 40 1246 72 H1224 V4Z" fill="url(#dh-curtain)"/>` +
          `<rect x="1068" y="10" width="154" height="44" fill="${proj ? (mode === "dark" ? "#1d3550" : "#e9f2fb") : c.unit}"/>` +
          (proj ? `<g class="pulse"><path d="M1068 54 L1110 30 L1140 42 L1180 22 L1222 40 V54Z" fill="${p.blue}" opacity="0.35"/><circle cx="1196" cy="22" r="5" fill="${p.amber}" opacity="0.8"/></g>` : "") +
          `<rect x="1066" y="8" width="158" height="3" fill="url(#dh-rack)"/>` +
          (proj ? `<linearGradient id="beam"><stop stop-color="#dfeaff" stop-opacity=".07"/><stop offset=".7" stop-color="#dfeaff" stop-opacity=".2"/><stop offset="1" stop-color="#ffffff" stop-opacity=".6"/></linearGradient><path d="M1225 5L1298 7.5V10.5L1225 54Z" fill="url(#beam)"/>` : "") +
          `<rect x="1296" y="4" width="18" height="10" rx="2" fill="url(#dh-rack)"/><circle cx="1298" cy="9" r="2.4" fill="${proj ? c.lampOn : c.line}"/>` +
          sconce(990) +
          sconce(1290) +
          `<rect x="1010" y="40" width="16" height="32" rx="2" fill="url(#dh-rack)"/><circle cx="1018" cy="50" r="4" fill="url(#dh-unit)"/><circle cx="1018" cy="63" r="5" fill="url(#dh-unit)"/>` +
          (sound ? `<g class="pulse" fill="none" stroke="${p.violet}" stroke-width="1.4" stroke-linecap="round"><path d="M1030 56 a8 8 0 0 1 0 12"/><path d="M1034 52 a14 14 0 0 1 0 20"/></g>` : "") +
          seat(1096) +
          seat(1134) +
          seat(1172)
        );
      },
    },
    gym: {
      icon: "mdi:dumbbell",
      accent: "green",
      keys: ["treadmill", "fan", "lights"],
      // A wall mirror, a dumbbell rack, a weight bench, the treadmill (its belt running when on) and a standing fan.
      draw: (c, st, p, mode) => {
        const run = truthy(st.treadmill);
        const fan = truthy(st.fan);
        const dumbbell = (x, y, w, color) => `<rect x="${x}" y="${y - 1}" width="${w}" height="2" fill="url(#dh-line)"/><rect x="${x - 3}" y="${y - 4}" width="5" height="8" rx="1.5" fill="${color}"/><rect x="${x + w - 2}" y="${y - 4}" width="5" height="8" rx="1.5" fill="${color}"/>`;
        return (
          ceilingLamp(c, 1060, truthy(st.lights), 4) +
          ceilingLamp(c, 1200, truthy(st.lights), 4) +
          `<rect x="966" y="14" width="56" height="44" rx="2" fill="url(#dh-glassWin)" stroke="${c.line}"/><path d="M976 24 l12 -8 M976 36 l22 -18" stroke="#ffffff" stroke-width="1.4" opacity="0.6"/>` +
          `<path d="M970 62 H1018 M970 72 H1018 M974 62 V78 M1014 62 V78" stroke="${c.rack}" stroke-width="2.4"/>` +
          dumbbell(976, 59, 12, p.red) +
          dumbbell(998, 59, 12, p.blue) +
          dumbbell(976, 69, 12, p.amber) +
          dumbbell(998, 69, 12, p.green) +
          `<rect x="1040" y="60" width="60" height="6" rx="3" fill="url(#dh-rack)"/><path d="M1050 66 V78 M1090 66 V78" stroke="${c.line}" stroke-width="3"/>` +
          `<path d="M1094 60 V36 M1080 36 H1108" stroke="${c.line}" stroke-width="2.4"/><rect x="1074" y="32" width="6" height="10" rx="1.5" fill="url(#dh-rack)"/><rect x="1108" y="32" width="6" height="10" rx="1.5" fill="url(#dh-rack)"/>` +
          `<path d="M1140 74 L1240 70 Q1246 70 1246 76 Q1246 80 1240 80 H1140Z" fill="url(#dh-rack)"/>` +
          `<path class="${run ? "flow" : ""}" d="M1144 73 L1238 69.5" fill="none" stroke="${run ? p.green : c.unit}" stroke-width="2"/>` +
          `<path d="M1236 70 L1226 30" stroke="${c.line}" stroke-width="3"/><rect x="1214" y="24" width="24" height="10" rx="2" fill="url(#dh-rack)"/>` +
          `<rect x="1218" y="26" width="16" height="6" rx="1" fill="${run ? (mode === "dark" ? "#18344a" : "#cfe9f5") : c.unit}"/>` +
          (run ? `<path class="blink" d="M1220 29 H1232" stroke="${p.green}" stroke-width="1.4"/>` : "") +
          `<path d="M1286 48 V78 M1276 78 H1296" stroke="${c.line}" stroke-width="2.4"/>` +
          `<circle cx="1286" cy="38" r="12" fill="url(#dh-appl)" stroke="${c.line}" stroke-width="1.4"/>` +
          `<g class="${fan ? "spin" : ""}"><path d="M1286 38 L1286 28 A10 10 0 0 1 1294 33Z M1286 38 L1296 40 A10 10 0 0 1 1290 47Z M1286 38 L1280 46 A10 10 0 0 1 1276 37Z" fill="${p.cyan}" opacity="0.8"/></g>`
        );
      },
    },
    workshop: {
      icon: "mdi:hammer-wrench",
      accent: "amber",
      keys: ["lights", "printer", "saw"],
      // A pegboard of tools, the workbench and its vise, a 3D printer (head moving and a part growing while it prints)
      // and a table saw (blade turning when on), a shop lamp.
      draw: (c, st, p, mode) => {
        const printing = truthy(st.printer);
        const saw = truthy(st.saw);
        let holes = "";
        for (let x = 974; x < 1074; x += 8) for (let y = 16; y < 52; y += 8) holes += `<circle cx="${x}" cy="${y}" r="0.8" fill="url(#dh-line)" opacity="0.6"/>`;
        return (
          ceilingLamp(c, 1130, truthy(st.lights), 4) +
          `<rect x="968" y="10" width="110" height="46" rx="2" fill="url(#dh-wood)" opacity="0.55"/>${holes}` +
          `<path d="M984 18 V40 M980 18 H988" stroke="${c.line}" stroke-width="2.4"/><path d="M1000 16 V42" stroke="${c.line}" stroke-width="2.6"/><path d="M996 16 H1004 V22 H996Z" fill="url(#dh-line)"/>` +
          `<path d="M1018 18 L1024 42 M1030 18 L1024 42" stroke="${c.line}" stroke-width="2"/><circle cx="1044" cy="26" r="6" fill="none" stroke="${c.line}" stroke-width="2"/><path d="M1060 18 V40" stroke="${p.red}" stroke-width="4"/><path d="M1060 40 V46" stroke="${c.line}" stroke-width="1.4"/>` +
          `<rect x="964" y="58" width="120" height="5" rx="1" fill="url(#dh-wood)"/><path d="M968 63 V78 M1080 63 V78" stroke="${c.wood}" stroke-width="3"/><rect x="972" y="70" width="104" height="3" fill="url(#dh-wood)" opacity="0.6"/>` +
          `<rect x="1060" y="50" width="16" height="8" rx="1" fill="${p.blue}" opacity="0.8"/><path d="M1068 58 V62" stroke="${c.line}" stroke-width="2"/>` +
          `<rect x="1000" y="52" width="26" height="6" rx="1" fill="url(#dh-clay)"/>` +
          `<rect x="1150" y="24" width="50" height="40" rx="2" fill="none" stroke="${c.rack}" stroke-width="3"/><rect x="1148" y="62" width="54" height="16" rx="2" fill="url(#dh-rack)"/>` +
          `<rect x="1156" y="66" width="14" height="6" rx="1" fill="${printing ? (mode === "dark" ? "#18344a" : "#cfe9f5") : c.unit}"/>` +
          `<rect x="1162" y="${printing ? 52 : 58}" width="20" height="${printing ? 8 : 2}" rx="1" fill="${p.amber}" opacity="0.85"/>` +
          `<path d="M1152 46 H1198" stroke="${c.line}" stroke-width="1.6"/>` +
          `<g class="${printing ? "sweep" : ""}"><rect x="1160" y="42" width="10" height="8" rx="1" fill="url(#dh-appl)" stroke="${c.line}" stroke-width="0.8"/><path d="M1165 50 V52" stroke="${p.amber}" stroke-width="1.4"/></g>` +
          `<rect x="1226" y="58" width="80" height="6" rx="1" fill="url(#dh-appl)" stroke="${c.line}"/><path d="M1232 64 L1236 78 M1300 64 L1296 78" stroke="${c.line}" stroke-width="2.6"/>` +
          `<g class="${saw ? "spin" : ""}"><circle cx="1266" cy="58" r="8" fill="url(#dh-white)" stroke="${c.line}" stroke-width="0.8"/><path d="M1266 50 l2 3 M1274 58 l-3 2 M1266 66 l-2 -3 M1258 58 l3 -2" stroke="${c.line}" stroke-width="1.6"/></g>` +
          `<rect x="1226" y="58" width="80" height="2" fill="url(#dh-line)"/><rect x="1284" y="66" width="8" height="6" rx="1" fill="${saw ? p.red : c.line}"/>`
        );
      },
    },
    loggia: {
      icon: "mdi:balcony",
      accent: "amber",
      bg: "sky",
      keys: ["lights", "blinds"],
      draw: (c, st, _p, mode, _hass, _val, narrow) => {
        const night = mode === "dark";
        const rail = night ? "#7b8fa8" : "#425974";
        const on = truthy(st.lights);
        const height = Math.round(63 * closedShare(st.blinds));
        const slats = Array.from({ length: Math.floor(height / 4) }, (_, i) => `M118 ${19 + 4 * i}h294`).join(" ");
        const blind = height ? `<rect x="118" y="16" width="294" height="${height}" fill="url(#dh-wood)"/><path d="${slats}" stroke="#694126" opacity=".45"/>` : "";
        const bulbs = [133, 157, 184, 211, 237, 263, 289, 316, 342, 369, 396].map((x, i) => {
          const y = 19 + 14 * Math.sin(Math.PI * (i % 5) / 5);
          const glow = on ? '<circle r="11" fill="url(#dh-halo)"/>' : "";
          return `<g transform="translate(${x} ${y})"><path d="M0 -5v4" stroke="#583929" stroke-width="2"/>${glow}<circle r="2.6" fill="${on ? "#fff9dc" : c.lamp}"/></g>`;
        }).join("");
        return (
          stars(c, [[864, 18, 1], [940, 26, 1], [1301, 21, 1], [1360, 37, 1]]) +
          cloudBank(930, 26, .88) + cloudBank(1290, 18, .7) +
          sun(c, narrow, 1330, 32, 10) +
          hills(c, "M0 67Q60 45 180 65T365 62T700 57T1050 65T1400 59 V90 H0z") +
          '<rect y="79" width="1600" height="11" fill="url(#dh-deck)"/><path d="M0 84h1600" stroke="#573827" opacity=".3"/>' +
          (narrow ? '<g transform="translate(1026 46) scale(.48)">' : '<g transform="translate(865 0)">') +
          '<path d="M100 8H430L412 17H118Z" fill="url(#dh-wood)"/><path d="M103 8L119 17V79H103ZM427 8L411 17V79H427Z" fill="url(#dh-stone)"/>' +
          `<path stroke="${rail}" stroke-width="1.5" d="${Array.from({ length: 25 }, (_, i) => `M${121 + i * 12} 51v28`).join(" ")}"/><path d="M116 51H414M115 76H412" stroke="${rail}" stroke-width="3"/>` +
          blind +
          `<rect x="97" width="336" height="9" fill="url(#dh-appl)"/><path d="M97 9h336" stroke="#78634b"/>` +
          `${[96, 422].map((x) => `<rect x="${x}" y="7" width="12" height="73" fill="url(#dh-appl)"/><rect x="${x - 2}" y="74" width="16" height="7" fill="url(#dh-stone)"/>`).join('')}` +
          `<path d="M119 15q68 27 144 0 75 28 148 0" fill="none" stroke="#644937"/>` +
          bulbs +
          `<rect x="176" y="78" width="184" height="6" rx="3" fill="url(#dh-clay)"/><path d="M182 81h171" stroke="#ffddb7" stroke-dasharray="3 3"/>` +
          `${[0, 1].map((i) => `<g transform="translate(${i ? 359 : 176} 0) scale(${i ? -1 : 1} 1)"><path d="M8 71L5 80M49 71L52 80" stroke="${c.wood}" stroke-width="4"/><rect y="42" width="55" height="32" rx="10" fill="url(#dh-sofa)"/><rect x="7" y="60" width="48" height="11" rx="5" fill="url(#dh-sofa)" stroke="#d392ca"/><rect y="53" width="10" height="21" rx="4" fill="url(#dh-sofa)"/><rect x="15" y="47" width="19" height="15" rx="4" fill="url(#dh-${i ? "kid" : "teal"})" transform="rotate(-10 24 54)"/><path d="M18 55l5 -5 7 3 -5 6Z" fill="none" stroke="#fff" opacity=".7"/></g>`).join('')}` +
          `<path d="M267 64v14m-11 0h22" stroke="${rail}" stroke-width="3"/><rect x="242" y="62" width="51" height="5" rx="2" fill="url(#dh-wood)"/>` +
          `<path d="M252 56h9v6h-9ZM275 56h9v6h-9Z" fill="url(#dh-paper)"/><path d="M261 57q6 0 0 4m14 -4q-6 0 0 4" fill="none" stroke="${c.paper}"/>` +
          `${plant(c,155,79)}${plant(c,378,79)}${plant(c,396,79)}` +
          `<g transform="translate(132 79) scale(1.46) translate(-132 -79)">${plant(c,132,79)}</g>` +
          "</g>" + ground(c.wood)
        );
      },
    },
    veranda: {
      icon: "mdi:greenhouse",
      accent: "green",
      bg: "sky",
      keys: ["blinds", "lights", "fan"],
      // The glass structure of the veranda against the house, its roof blinds drawn to their closed share, a ceiling
      // fan, hanging lights, an armchair and potted plants.
      draw: (c, st, _p, mode, _hass, _val, narrow) => {
        const on = truthy(st.lights);
        const fan = truthy(st.fan);
        const shut = closedShare(st.blinds);
        const blindW = Math.round(220 * shut);
        // The roof's slope, from 30 at the veranda's front to 14 against the house.
        const roofY = (x) => Math.round((30 - (16 * (x - 1060)) / 230) * 10) / 10;
        return (
          stars(c, [[680, 16, 1.2], [820, 30, 1], [940, 12, 1.3]]) +
          sun(c, narrow, 880, 24, 12) +
          hills(c, "M0 74 Q250 62 500 70 T1000 66 T1400 70 V90 H0z") +
          `<rect x="1290" y="10" width="40" height="76" fill="url(#dh-facade)"/><rect x="1300" y="40" width="20" height="46" fill="url(#dh-teal)"/>` +
          `<polygon points="1060,30 1290,14 1290,86 1060,86" fill="${mode === "dark" ? "#24324a" : "#e7f1fa"}" opacity="0.65"/>` +
          (blindW > 0 ? `<polygon points="${1290 - blindW},${roofY(1290 - blindW)} 1290,14 1290,21 ${1290 - blindW},${roofY(1290 - blindW) + 7}" fill="url(#dh-wood)" opacity="0.85"/>` : "") +
          `<path d="M1060 30 L1290 14 M1060 30 V86 M1117 26 V86 M1175 22 V86 M1232 18 V86 M1060 56 H1290" fill="none" stroke="${c.appl}" stroke-width="3"/>` +
          `<path d="M1060 30 L1290 14" stroke="${c.line}" stroke-width="1"/>` +
          (on ? glow(WARM, 1146, 40, 28, 26, 0.85 * warmth(c)) + glow(WARM, 1204, 36, 28, 26, 0.85 * warmth(c)) : "") +
          `<path d="M1146 24 V36 M1204 20 V32" stroke="${c.line}" stroke-width="1"/><circle cx="1146" cy="39" r="3.6" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/><circle cx="1204" cy="35" r="3.6" fill="${on ? c.lampOn : "url(#dh-lamp)"}"/>` +
          `<path d="M1260 16 V28" stroke="${c.line}" stroke-width="1.4"/><g class="${fan ? "spin" : ""}"><path d="M1246 28 H1274" stroke="${c.wood}" stroke-width="3" stroke-linecap="round"/></g><circle cx="1260" cy="28" r="2.4" fill="url(#dh-line)"/>` +
          `<path d="M1150 60 Q1150 54 1156 54 H1176 Q1182 54 1182 60 V68 H1150Z" fill="${ROOM[mode].kid3}"/><rect x="1144" y="66" width="44" height="8" rx="3" fill="${ROOM[mode].kid3}"/><path d="M1148 74 V82 M1184 74 V82" stroke="${c.wood}" stroke-width="2.4"/>` +
          `<rect x="1196" y="70" width="20" height="3" rx="1" fill="url(#dh-wood)"/><path d="M1206 73 V82" stroke="${c.wood}" stroke-width="2"/>` +
          plant(c, 1090, 82) +
          plant(c, 1240, 82) +
          tree(c, 1010, 60, 12) +
          lawn()
        );
      },
    },
    heating: {
      icon: "mdi:radiator",
      accent: "red",
      bg: "wall",
      keys: ["heating", "temperature", "mode", "boiler"],
      // A radiator under the window (heat rising while it heats), the wall thermostat showing the temperature, its
      // ring in the heating mode's color, an armchair with a throw, the wall-hung boiler (its flame lit when on).
      draw: (c, st, p, mode) => {
        const hs = known(st.heating) ? String(st.heating).toLowerCase() : "";
        const heat = Boolean(hs) && (truthy(st.heating) || /heating|chauff|comfort|confort|boost/.test(hs));
        // (an unknown, unavailable or missing mode leaves the ring neutral, or red while it heats)
        const m = known(st.mode) ? String(st.mode).toLowerCase() : "";
        const ring = /frost|hors|antigel/.test(m)
          ? p.cyan
          : /eco|away|absent|night|nuit|sleep|sommeil/.test(m)
            ? p.blue
            : /off|arret|arrêt/.test(m)
              ? p.gray
              : /comfort|confort|heat|chauff|boost|^home$|^on$|^manual$|^manuel$/.test(m) || heat
                ? p.red
                : c.line;
        const t = numOf(st.temperature);
        const boiler = truthy(st.boiler);
        let fins = "";
        for (let x = 1010; x < 1096; x += 8) fins += `<path d="M${x} 52 V74" stroke="${c.line}" stroke-width="0.8" opacity="0.55"/>`;
        return (
          floorStrip() +
          roomWindow(c, mode, 1024, 12, 48, 30) +
          (heat
            ? `<g class="steam" fill="none" stroke="${p.red}" stroke-width="2" stroke-linecap="round" opacity="0.6"><path d="M1030 46 q-4 -5 0 -10"/><path d="M1048 46 q-4 -5 0 -10"/><path d="M1066 46 q-4 -5 0 -10"/><path d="M1084 46 q-4 -5 0 -10"/></g>`
            : "") +
          `<rect x="1004" y="50" width="96" height="26" rx="3" fill="url(#dh-white)" stroke="${c.line}"/>${fins}` +
          `<path d="M1100 70 H1108 V80" fill="none" stroke="${c.line}" stroke-width="2"/><rect x="1102" y="58" width="8" height="10" rx="2" fill="${heat ? p.red : c.appl}" stroke="${c.line}" stroke-width="0.8"/>` +
          `<path d="M1010 76 v4 M1094 76 v4" stroke="${c.line}" stroke-width="2"/>` +
          plant(c, 980, 78) +
          `<circle cx="1140" cy="34" r="14" fill="url(#dh-appl)" stroke="${c.line}"/><circle class="${heat ? "pulse" : ""}" cx="1140" cy="34" r="11" fill="none" stroke="${ring}" stroke-width="2.4"/>` +
          (t !== null ? svgText(1140, 37, `${Math.round(t * 10) / 10}°`, c.text, 7.5) : `<circle cx="1140" cy="34" r="2" fill="url(#dh-line)"/>`) +
          `<path d="M1166 52 Q1166 44 1174 44 H1202 Q1210 44 1210 52 V64 H1166Z" fill="url(#dh-seat)"/><rect x="1160" y="60" width="56" height="10" rx="4" fill="url(#dh-seat)"/>` +
          `<path d="M1180 44 H1196 V60 L1190 66 L1184 60 L1180 66Z" fill="url(#dh-duvet)"/><path d="M1166 70 V78 M1210 70 V78" stroke="${c.wood}" stroke-width="2.4"/>` +
          `<rect x="1246" y="14" width="34" height="44" rx="4" fill="url(#dh-appl)" stroke="${c.line}"/><rect x="1254" y="22" width="18" height="12" rx="2" fill="url(#dh-rack)"/>` +
          (boiler
            ? `<path class="pulse" d="M1263 32 q-5 -3 -2 -8 q1 3 3 3 q-1 -3 2 -5 q1 4 2 5 q2 3 -1 5z" fill="${p.amber}"/>`
            : `<circle cx="1263" cy="28" r="1.6" fill="url(#dh-line)"/>`) +
          `<circle cx="1256" cy="46" r="2" fill="url(#dh-line)"/><circle cx="1270" cy="46" r="2" fill="${boiler ? p.green : c.line}"/>` +
          `<path d="M1252 58 V80 M1260 58 V80 M1268 58 V80 M1276 58 V80" stroke="${c.line}" stroke-width="2"/>` +
          ground(c.wood)
        );
      },
    },
    lighting: {
      icon: "mdi:lightbulb-group",
      accent: "amber",
      bg: "wall",
      keys: ["lights", "plugs", "led"],
      // Three pendant lamps and a floor lamp (as many lit as `lights` says, or all of them when on), a shelf with its
      // LED strip in its color, wall sockets (a plug in and a green LED for each one on), a lamp on a side table.
      draw: (c, st, p, mode) => {
        const lit = countOn(st.lights, 4);
        const plugs = countOn(st.plugs, 3);
        const led = lightColor(st.led, mode, p.amber);
        const socket = (x, on) =>
          `<rect x="${x - 8}" y="54" width="16" height="16" rx="3" fill="url(#dh-appl)" stroke="${c.line}"/><circle cx="${x}" cy="62" r="5" fill="${c.wall}" stroke="${c.line}" stroke-width="0.6"/>` +
          `<circle cx="${x - 2}" cy="62" r="0.9" fill="url(#dh-line)"/><circle cx="${x + 2}" cy="62" r="0.9" fill="url(#dh-line)"/>` +
          (on
            ? `<rect x="${x - 4}" y="58" width="8" height="8" rx="2" fill="url(#dh-rack)"/><path d="M${x} 66 Q${x} 80 ${x + 12} 80" fill="none" stroke="${c.rack}" stroke-width="1.6"/><circle cx="${x + 6}" cy="56.5" r="1.4" fill="${p.green}"/>`
            : "");
        return (
          floorStrip() +
          ceilingLamp(c, 990, lit >= 1, 12) +
          ceilingLamp(c, 1050, lit >= 2, 22) +
          ceilingLamp(c, 1110, lit >= 3, 12) +
          (lit >= 4 ? glow(WARM, 1160, 24, 36, 30, 0.75 * warmth(c)) : "") +
          `<path d="M1160 30 V76 M1152 78 H1168" stroke="${c.line}" stroke-width="2"/><path d="M1150 30 L1154 18 H1166 L1170 30Z" fill="${lit >= 4 ? c.lampOn : c.lamp}"/>` +
          (led ? `<linearGradient id="shelf-wash" x2="0" y2="1"><stop stop-color="${esc(led)}" stop-opacity=".6"/><stop offset=".35" stop-color="${esc(led)}" stop-opacity=".22"/><stop offset="1" stop-color="${esc(led)}" stop-opacity="0"/></linearGradient><path d="M1196 36H1292L1296 60H1192Z" fill="url(#shelf-wash)"/>` : "") +
          `<rect x="1194" y="30" width="100" height="5" rx="1" fill="url(#dh-wood)"/><rect x="1196" y="35" width="96" height="2" fill="${led ? esc(led) : c.line}" opacity="${led ? 1 : 0.5}"/>` +
          `<rect x="1204" y="20" width="10" height="10" rx="1" fill="url(#dh-clay)"/><rect x="1218" y="16" width="5" height="14" fill="${ROOM[mode].kid3}"/><rect x="1224" y="18" width="5" height="12" fill="${ROOM[mode].kid2}"/>` +
          `<path d="M1268 30 a6 6 0 0 1 12 0Z" fill="url(#dh-leaf)"/>` +
          socket(1214, plugs >= 1) +
          socket(1240, plugs >= 2) +
          socket(1266, plugs >= 3) +
          `<rect x="1288" y="64" width="26" height="4" rx="1" fill="url(#dh-wood)"/><path d="M1292 68 V78 M1310 68 V78" stroke="${c.wood}" stroke-width="2"/>` +
          tableLamp(c, 1301, 62, plugs >= 1) +
          ground(c.wood)
        );
      },
    },
    weather: {
      icon: "mdi:weather-partly-cloudy",
      accent: "blue",
      bg: "sky",
      keys: ["condition", "temperature", "wind", "wind_threshold"],
      // The sky of the weather entity's condition (sun or moon, clouds, rain, snow, a flash of lightning, fog) over a
      // house, a windsock and a weather station: its anemometer turns and the sock flies in the wind, the
      // thermometer rises with the temperature.
      draw: (c, st, p, mode, _hass, _val, narrow) => {
        // (no condition given: partly cloudy; unknown, unavailable or a missing entity: a plain sky, one cloud)
        const unset = st.condition == null || st.condition === "";
        const blank = !unset && !known(st.condition);
        const s = blank ? "" : String(st.condition ?? "").toLowerCase();
        const storm = /lightning|thunder|orage/.test(s);
        const snow = /snow|neige|hail|gr[eê]le/.test(s);
        const rain = /rain|pouring|pluie|averse|drizzle|bruine/.test(s) || /lightning-rainy/.test(s);
        const fog = /fog|brouillard|mist|brume|haz/.test(s);
        const partly = unset || /partly|eclaircie|éclaircie|variable/.test(s);
        const overcast = !partly && (/cloud|nuag|couvert|overcast/.test(s) || rain || snow || storm);
        const rawThreshold = toKmh(numOf(st.wind_threshold), st.units?.wind_threshold);
        const threshold = rawThreshold !== null && rawThreshold >= 0 ? rawThreshold : 30;
        const w = toKmh(numOf(st.wind), st.units?.wind);
        const windy = /wind|vent/.test(s) || (w === null ? truthy(st.wind) : w >= threshold);
        const t = toCelsius(numOf(st.temperature), st.units?.temperature);
        const level = t === null ? 0.5 : Math.max(0.08, Math.min(1, (t + 10) / 50));
        const cloud = (x, y, k = 1) => `<g class="drift">${cloudBank(x, y, k, storm || /pouring/.test(s))}</g>`;
        const drops = (x) => `<g class="rain" stroke="${p.cyan}" stroke-width="2" stroke-linecap="round"><path d="M${x - 14} 30 l-3 7"/><path d="M${x} 32 l-3 7"/><path d="M${x + 14} 30 l-3 7"/><path d="M${x + 28} 33 l-3 7"/></g>`;
        const flakes = (x) => `<g class="rain" stroke="${mode === "dark" ? c.white : c.line}" stroke-width="3.4" stroke-linecap="round"><path d="M${x - 12} 32 h0.01"/><path d="M${x + 2} 35 h0.01"/><path d="M${x + 16} 31 h0.01"/><path d="M${x + 30} 34 h0.01"/></g>`;
        return (
          (overcast || fog || blank ? "" : stars(c, [[680, 16, 1.2], [820, 30, 1], [1250, 12, 1.2]])) +
          (overcast || blank ? "" : sun(c, narrow, 1000, 26, 13)) +
          (overcast ? cloud(980, 20) + cloud(1060, 16, 1.2) + cloud(1150, 22, 0.9) : cloud(1024, 32, 0.8)) +
          (rain ? drops(978) + drops(1062) + drops(1150) : "") +
          (snow ? flakes(980) + flakes(1064) + flakes(1152) : "") +
          (storm ? `<path class="blink" d="M1078 26 L1068 44 H1076 L1070 60 L1088 38 H1080 L1086 26Z" fill="${p.amber}"/>` : "") +
          hills(c, "M0 74 Q200 60 420 70 T860 64 T1400 68 V90 H0z") +
          tree(c, 950, 58, 12) +
          housePlain(c, 1110, mode === "dark") +
          (fog
            ? `<g class="drift" stroke="${c.white}" stroke-width="3" stroke-linecap="round" opacity="0.65"><path d="M930 54 H1060 M1090 54 H1240"/><path d="M960 64 H1130 M1150 64 H1290"/><path d="M940 74 H1040 M1070 74 H1220"/></g>`
            : "") +
          `<path d="M1250 86 V34" stroke="${c.line}" stroke-width="2"/>` +
          (windy
            ? `<g class="flap"><path d="M1251 34 L1284 37 V43 L1251 46Z" fill="${p.red}"/><path d="M1262 35 V45 M1273 36 V44" stroke="${c.white}" stroke-width="3"/></g>`
            : `<path d="M1251 34 L1256 58 H1248Z" fill="${p.red}"/><path d="M1248.5 42 H1253.5 M1249 50 H1255" stroke="${c.white}" stroke-width="2.4"/>`) +
          `<path d="M1300 86 V30" stroke="${c.line}" stroke-width="2.4"/>` +
          `<g class="${windy ? "spin" : ""}"><path d="M1288 26 H1312 M1300 14 V38" stroke="${c.line}" stroke-width="1.4"/><circle cx="1288" cy="26" r="3" fill="url(#dh-line)"/><circle cx="1312" cy="26" r="3" fill="url(#dh-line)"/><circle cx="1300" cy="14" r="3" fill="url(#dh-line)"/><circle cx="1300" cy="38" r="3" fill="url(#dh-line)"/></g>` +
          `<rect x="1312" y="44" width="10" height="32" rx="5" fill="url(#dh-white)" stroke="${c.line}"/><circle cx="1317" cy="77" r="6" fill="${t !== null && t <= 0 ? p.blue : p.red}"/>` +
          `<rect x="1315" y="${Math.round(76 - 28 * level)}" width="4" height="${Math.round(28 * level)}" rx="2" fill="${t !== null && t <= 0 ? p.blue : p.red}"/>` +
          lawn()
        );
      },
    },
    todo: {
      icon: "mdi:clipboard-check-outline",
      accent: "violet",
      bg: "wall",
      keys: ["tasks", "overdue"],
      // A cork board with a sticky note per task to do (a green tick when none is left, the first note red when one is
      // overdue), a checklist on its clipboard, a wall calendar, a desk with its lamp, a mug and a pencil pot.
      draw: (c, st, p, mode) => {
        const r = ROOM[mode];
        const n = countOn(known(st.tasks) ? st.tasks : null, 6);
        const late = truthy(st.overdue);
        const colors = [r.kid, r.baby, r.kid3, r.guest, r.kid, r.baby];
        const slots = [[996, 18, -4], [1024, 20, 3], [1052, 17, -2], [1000, 40, 2], [1028, 41, -3], [1056, 40, 4]];
        const note = (i) => {
          const [x, y, a] = slots[i];
          const red = late && i === 0;
          return (
            `<g class="${red ? "pulse" : ""}" transform="rotate(${a} ${x + 10} ${y + 9})"><rect x="${x}" y="${y}" width="20" height="18" rx="1" fill="${red ? p.red : colors[i]}"/>` +
            `<path d="M${x + 4} ${y + 8} H${x + 16} M${x + 4} ${y + 12} H${x + 13}" stroke="${red ? "#ffffff" : c.line}" stroke-width="1" opacity="0.7"/><circle cx="${x + 10}" cy="${y + 2.5}" r="1.8" fill="${red ? c.white : p.red}"/></g>`
          );
        };
        // (the tick only for a real 0 or an off state: unknown, unavailable or a missing list leaves the board empty)
        const done = numOf(st.tasks) === 0 || st.tasks === false || /^(off|false)$/i.test(String(st.tasks ?? "").trim());
        const row = (y, ticked) =>
          `<rect x="1118" y="${y - 3.5}" width="7" height="7" rx="1.5" fill="url(#dh-white)" stroke="${c.line}" stroke-width="0.8"/>` +
          (ticked ? `<path d="M1119.5 ${y} l2 2 l4 -4.5" fill="none" stroke="${p.green}" stroke-width="1.6" stroke-linecap="round"/>` : "") +
          `<path d="M1129 ${y} H${ticked ? 1146 : 1150}" stroke="${c.line}" stroke-width="1.2" opacity="${ticked ? 0.45 : 0.8}"/>`;
        return (
          floorStrip() +
          frame(c, 984, 10, 108, 54, r.cork) +
          (done
            ? `<path d="M1022 38 l12 12 l24 -26" fill="none" stroke="${p.green}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
            : Array.from({ length: n }, (_, i) => note(i)).join("")) +
          `<rect x="1110" y="16" width="48" height="58" rx="3" fill="url(#dh-wood)"/><rect x="1114" y="22" width="40" height="49" fill="url(#dh-paper)"/>` +
          `<rect x="1124" y="12" width="20" height="8" rx="2" fill="url(#dh-line)"/>` +
          row(32, true) +
          row(44, done || (n > 0 && n < 3)) +
          row(56, done) +
          `<rect x="1180" y="14" width="40" height="36" rx="2" fill="url(#dh-paper)" stroke="${c.line}" stroke-width="0.8"/><rect x="1180" y="14" width="40" height="9" rx="2" fill="${p.red}"/>` +
          [0, 1, 2].map((rr) => [0, 1, 2, 3, 4].map((cc) => `<rect x="${1184 + cc * 7}" y="${27 + rr * 7}" width="4" height="4" rx="0.8" fill="url(#dh-line)" opacity="0.45"/>`).join("")).join("") +
          (late ? `<circle cx="${1186 + 2 * 7}" cy="${36}" r="4.5" fill="none" stroke="${p.red}" stroke-width="1.4"/>` : "") +
          `<rect x="1170" y="58" width="130" height="5" rx="1" fill="url(#dh-wood)"/><path d="M1176 63 V78 M1294 63 V78" stroke="${c.wood}" stroke-width="3"/>` +
          `<rect x="1178" y="53" width="22" height="5" rx="1" fill="url(#dh-white)" stroke="${c.line}" stroke-width="0.6"/>` +
          `<rect x="1214" y="48" width="10" height="10" rx="2" fill="url(#dh-kid3)"/><path d="M1224 51 q4 0 4 3 t-4 3" fill="none" stroke="${r.kid3}" stroke-width="1.4"/>` +
          `<rect x="1240" y="48" width="9" height="10" rx="1.5" fill="url(#dh-clay)"/><path d="M1242 48 L1240 38 M1245 48 V36 M1247 48 L1251 39" stroke="${c.line}" stroke-width="1.4"/>` +
          tableLamp(c, 1284, 56, true) +
          plant(c, 1318, 78) +
          ground(c.wood)
        );
      },
    },
    updates: {
      icon: "mdi:package-up",
      accent: "blue",
      bg: "wall",
      keys: ["updates", "installing"],
      draw: (c, st, p, mode, _hass, _val, narrow) => updatesDraw(c, st, p, mode, narrow),
    },
    people: {
      icon: "mdi:account-group",
      accent: "green",
      bg: "sky",
      keys: ["people"],
      phone: true,
      draw: peopleDraw,
    },
  };
  // The sports: their pictures are in a file next to this one, loaded when one of them is shown. Until then the band
  // keeps its background.
  const sportsFile = async (attempt) => {
    if (!here) throw new Error("the address of dashboard-header.js is unknown");
    return import(new URL(`dashboard-header.sports.js?v=${VERSION}${attempt ? `&retry=${attempt}` : ""}`, here).href);
  };
  const sportsDraw = dhSportsPictures(sportsFile, [dhCarImage, dhCast, { cloudBank, colorOf, dhCityCar, esc, floorStrip, given, glow, grass, hills, lightCone, stars, sun, svgText, tint, tree, truthy }]);
  for (const [name, scene] of Object.entries(DH_SPORTS_SCENES))
    SCENES[name] = { ...scene, draw: (c, st, ...args) => sportsDraw(name, st.redraw)?.(c, st, ...args) ?? "" };
  // Keep the same draw contract for the dashboard and the isolated scene previews.
  for (const [name, scene] of Object.entries(SCENES)) {
    const draw = scene.draw;
    const [wall, floor] = ROOM_SURFACES[name] || [];
    if (wall) scene.band = (mode) => WALL_PAINTS[wall][mode === "dark" ? 1 : 0];
    const surfaces = (mode) => (wall ? wallPaint(wall, mode === "dark") + floorPaint(floor, mode === "dark") : "");
    scene.draw = (c, st, p, mode, ...args) => scenePaint(surfaces(mode) + draw(c, st, p, mode, ...args), mode);
  }
  const SCENE_ALIASES = { home: "maison", house: "maison", devices: "equipements", equipment: "equipements", "équipements": "equipements", cars: "voitures", vehicles: "voitures", energy: "energie", "énergie": "energie", system: "systeme", "système": "systeme", security: "securite", "sécurité": "securite", family: "famille", outdoor: "exterieur", "extérieur": "exterieur",
    // The rooms, entrances and garden have English names; their French names (and a few others) are aliases.
    salle_de_bain: "bathroom", salle_de_bains: "bathroom", sdb: "bathroom", toilettes: "toilet", toilets: "toilet", wc: "toilet",
    chambre_parents: "bedroom", chambre: "bedroom", master_bedroom: "bedroom", parents: "bedroom",
    chambre_bebe: "nursery", baby: "nursery", bebe: "nursery", baby_room: "nursery",
    chambre_enfant: "kids_room", kids: "kids_room", kid: "kids_room", child: "kids_room", enfant: "kids_room",
    chambre_ado: "teen_room", chambre_adolescent: "teen_room", teen: "teen_room", teenager: "teen_room", ado: "teen_room", adolescent: "teen_room",
    couloir: "hallway", hall: "hallway", corridor: "hallway", bureau: "office", study: "office", buanderie: "laundry", laundry_room: "laundry",
    entree: "entrance", entree_exterieure: "entrance", front_door: "entrance", porch: "entrance", outdoor_entrance: "entrance",
    entree_interieure: "entryway", foyer: "entryway", mudroom: "entryway", inside_entrance: "entryway", entry: "entryway", indoor_entrance: "entryway",
    jardin: "garden", yard: "garden",
    piscine: "pool", swimming_pool: "pool", spa: "pool",
    salle_de_jeux: "game_room", salle_de_jeu: "game_room", games_room: "game_room", games: "game_room", gaming_room: "game_room", playroom: "game_room", billard: "game_room", arcade: "game_room",
    salon: "living_room", sejour: "living_dining_room", living: "living_room", lounge: "living_room",
    cuisine: "kitchen", salle_a_manger: "dining_room", dining: "dining_room",
    cave: "cellar", basement: "cellar", sous_sol: "cellar", cave_a_vin: "cellar", wine_cellar: "cellar", grenier: "attic", combles: "attic", loft: "attic",
    chambre_d_amis: "guest_room", chambre_amis: "guest_room", chambre_invites: "guest_room", guest: "guest_room", guests: "guest_room",
    home_cinema: "home_cinema", cinema: "home_cinema", home_theater: "home_cinema", home_theatre: "home_cinema", salle_de_cinema: "home_cinema",
    lodgia: "loggia", balcony: "loggia", balcon: "loggia",
    terrace: "exterieur", terrasse: "exterieur", patio: "exterieur",
    salle_de_sport: "gym", fitness: "gym", home_gym: "gym", atelier: "workshop", bricolage: "workshop", veranda: "veranda", sunroom: "veranda", conservatory: "veranda",
    // The pages by kind: heating, lighting (lights and plugs), weather, tasks to do.
    chauffage: "heating", heat: "heating", radiateur: "heating", radiateurs: "heating", radiators: "heating", thermostat: "heating", thermostats: "heating",
    eclairage: "lighting", lumiere: "lighting", lumieres: "lighting", lights: "lighting", lumieres_et_prises: "lighting", eclairage_et_prises: "lighting", lights_and_plugs: "lighting", prises: "lighting", plugs: "lighting",
    meteo: "weather", forecast: "weather", previsions: "weather",
    to_do: "todo", a_faire: "todo", suivi: "todo", suivi_a_faire: "todo", taches: "todo", tasks: "todo", todo_list: "todo", to_do_list: "todo", checklist: "todo",
    // Updates waiting to install, and where the household's people are.
    mises_a_jour: "updates", mise_a_jour: "updates", maj: "updates", update: "updates",
    personnes: "people", persons: "people", person: "people", presence: "people", household: "people",
    // Sports: their French names, their short ones and the leagues'.
    sport: "sports", multisport: "sports",
    course_automobile: "motorsport", course_auto: "motorsport", sport_auto: "motorsport", formule_1: "motorsport", formula_1: "motorsport", formula1: "motorsport", formule1: "motorsport", f1: "motorsport", racing: "motorsport", nascar: "motorsport", indycar: "motorsport",
    football: "soccer", foot: "soccer", futbol: "soccer", fussball: "soccer", calcio: "soccer",
    hockey: "ice_hockey", hockey_sur_glace: "ice_hockey", nhl: "ice_hockey",
    football_americain: "american_football", nfl: "american_football", gridiron: "american_football",
    basket: "basketball", basket_ball: "basketball", nba: "basketball",
    velo: "cycling", cyclisme: "cycling", tour_de_france: "cycling",
    moto: "motorcycle", moto_gp: "motorcycle", motogp: "motorcycle", superbike: "motorcycle",
    rallye: "rally", wrc: "rally", ski: "skiing", biathlon: "skiing", slalom: "skiing", voile: "sailing", regatta: "sailing", regate: "sailing",
    natation: "swimming", plongeon: "swimming", diving: "swimming", athletisme: "athletics", track_and_field: "athletics",
    hand: "handball", hand_ball: "handball", volley: "volleyball", volley_ball: "volleyball", beach_volley: "beach_volleyball", beachvolley: "beach_volleyball",
    boxe: "boxing", mlb: "baseball", base_ball: "baseball", equitation: "equestrian", horse_riding: "equestrian", show_jumping: "equestrian",
    surf: "surfing", boules: "petanque", flechettes: "darts", e_sport: "esports", e_sports: "esports", esport: "esports" };
  const sceneName = (v) => {
    const raw = String(v ?? "maison").toLowerCase();
    if (SCENES[raw]) return raw;
    if (SCENE_ALIASES[raw]) return SCENE_ALIASES[raw];
    // "Salle de bain", "chambre-bébé"…: accents dropped, spaces and dashes as underscores.
    const s = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/[\s'’-]+/g, "_");
    if (SCENES[s]) return s;
    if (SCENE_ALIASES[s]) return SCENE_ALIASES[s];
    return s === "none" ? "none" : "maison";
  };

  // Every leaf value of a config block (lists and objects included): the entities and templates it reads.
  const deepValues = (o) => (o && typeof o === "object" ? Object.values(o).flatMap(deepValues) : [o]);

  // The status pill's `tap_action`, run as Home Assistant's own actions do: navigate (in the app, without a reload), url
  // (in a new tab), more-info (the action's entity, else the status entity), toggle,
  // perform-action (`call-service` still read) or none. Returns false when nothing ran.
  const runAction = (el, hass, action, entity) => {
    const a = action && typeof action === "object" ? action : null;
    const kind = a?.action;
    if (!kind || kind === "none") return false;
    const fire = (type, detail) => el.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
    if (kind === "navigate") {
      if (!a.navigation_path) return false;
      history[a.navigation_replace ? "replaceState" : "pushState"](null, "", a.navigation_path);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: Boolean(a.navigation_replace) } }));
      return true;
    }
    if (kind === "url") {
      if (!a.url_path) return false;
      window.open(a.url_path, "_blank", "noopener");
      return true;
    }
    const id = a.entity || entity;
    if (kind === "more-info") {
      if (!id) return false;
      fire("hass-more-info", { entityId: id });
      return true;
    }
    if (kind === "toggle") {
      if (!id || !hass) return false;
      hass.callService("homeassistant", "toggle", { entity_id: id });
      return true;
    }
    if (kind === "perform-action" || kind === "call-service") {
      const svc = a.perform_action || a.service;
      if (!svc || !hass || !svc.includes(".")) return false;
      const [domain, name] = svc.split(".", 2);
      hass.callService(domain, name, a.data || a.service_data || {}, a.target);
      return true;
    }
    return false;
  };

  // ---- Configuration ----
  // The dashboard's `dashboard_header:` block, overlaid by the current view's own block (a view can change the
  // scene, the subtitle… or turn the header off with `enabled: false`).
  const resolveConfig = (lovelaceConfig, viewConfig) => {
    const base = lovelaceConfig?.dashboard_header;
    if (!base || typeof base !== "object") return null;
    const view = viewConfig?.dashboard_header && typeof viewConfig.dashboard_header === "object" ? viewConfig.dashboard_header : {};
    const cfg = { ...base, ...view, scene_state: { ...(base.scene_state || {}), ...(view.scene_state || {}) } };
    if (base.status || view.status) cfg.status = { ...(base.status || {}), ...(view.status || {}) };
    if (cfg.enabled === false) return null;
    const scene = sceneName(cfg.scene);
    const mode = cfg.mode === "compact" || cfg.mode === "auto" ? cfg.mode : "illustrated";
    const below = Number(cfg.compact_below);
    return {
      scene,
      mode,
      menuButton: cfg.menu_button !== false,
      tall: /^(tall|high)$/i.test(String(cfg.phone_height ?? "")),
      compactBelow: Number.isFinite(below) && below > 0 ? below : null,
      animations: cfg.animations !== false,
      collapse: mode !== "compact" && cfg.collapse_on_scroll !== false,
      title: cfg.title,
      subtitle: cfg.subtitle,
      icon: cfg.icon || (SCENES[scene] || SCENES.maison).icon,
      accent: cfg.accent || (SCENES[scene] || SCENES.maison).accent,
      status: cfg.status && (cfg.status.text != null || cfg.status.entity) ? cfg.status : null,
      sceneState: cfg.scene_state,
      illustrationTheme: cfg.illustration_theme === "day" || cfg.illustration_theme === "night" ? cfg.illustration_theme : null,
    };
  };

  // `mode: auto`: compact under `compact_below` px of window width, or (without it) where Home Assistant lays the page
  // out for a phone (its narrow layout, the sidebar hidden); illustrated otherwise. Resolved on every sync, so turning a
  // tablet or resizing the window switches the mode live.
  const effectiveMode = (cfg, width, narrow) => {
    if (cfg.mode !== "auto") return cfg.mode;
    return (cfg.compactBelow ? width < cfg.compactBelow : narrow) ? "compact" : "illustrated";
  };

  // A subview's header: the dashboard's block overlaid by the subview's own, no tabs (Home Assistant shows none there),
  // the back button in place of the sidebar button, the subview's title and icon. `subviews: false` on the dashboard
  // block keeps Home Assistant's native header on subviews.
  const resolveSubviewConfig = (lovelaceConfig, viewConfig) => {
    if (lovelaceConfig?.dashboard_header?.subviews === false && !viewConfig?.dashboard_header) return null;
    const cfg = resolveConfig(lovelaceConfig, viewConfig);
    if (!cfg) return null;
    const own = viewConfig?.dashboard_header || {};
    return {
      ...cfg,
      subview: true,
      title: own.title ?? viewConfig?.title ?? cfg.title,
      // The dashboard's title as a breadcrumb under the subview's, unless the subview gives its own subtitle.
      subtitle: own.subtitle ?? lovelaceConfig?.title ?? cfg.subtitle,
      icon: own.icon || viewConfig?.icon || cfg.icon,
    };
  };

  // App panels (add-on ingress pages such as /core_ssh) have no YAML of their own: their blocks are listed by URL path
  // under `dashboard_header.panels:` of any dashboard. The first dashboard listing a panel wins.
  const collectPanels = (configs) => {
    const map = {};
    for (const config of configs || []) {
      const panels = config?.dashboard_header?.panels;
      if (!panels || typeof panels !== "object") continue;
      for (const [key, block] of Object.entries(panels)) if (block && typeof block === "object" && !(key in map)) map[key] = block;
    }
    return map;
  };
  // A panel's block, read like a dashboard's; `views:` holds a block per view path (the Energy panel's tabs), laid
  // over it like a view's own block. App panels have no views and nothing to fold (the app scrolls inside its frame).
  const resolvePanelConfig = (panels, key, viewPath, fold = false) => {
    const block = key ? panels?.[key] : null;
    if (!block || typeof block !== "object") return null;
    const { views, ...base } = block;
    const view = viewPath != null && views && typeof views === "object" ? views[viewPath] : null;
    const cfg = resolveConfig({ dashboard_header: base }, { dashboard_header: view });
    return cfg && (fold ? cfg : { ...cfg, collapse: false });
  };

  // Views as Home Assistant shows them as tabs: no subviews, none hidden from the current user.
  const visibleViews = (views, hass) =>
    (views || [])
      .map((view, index) => ({ view, index }))
      .filter(({ view }) => {
        if (view.subview) return false;
        if (view.visible === false) return false;
        if (Array.isArray(view.visible)) return view.visible.some((v) => v?.user === hass?.user?.id);
        return true;
      });

  // ---- Locating Home Assistant's dashboard root ----
  const findMain = () => document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main");
  // A dashboard's root, or the Energy panel's (ha-panel-energy renders the same hui-root): the one of the current page.
  const findRoot = () => {
    const panels = findMain()?.shadowRoot?.querySelectorAll("ha-panel-lovelace, ha-panel-energy") || [];
    const roots = [...panels].map((panel) => panel.shadowRoot?.querySelector("hui-root")).filter(Boolean);
    const prefix = `/${location.pathname.split("/")[1] || ""}`;
    return roots.find((r) => r.route?.prefix === prefix) || roots[0] || document.querySelector("hui-root");
  };
  // The app panel (src/panels/app/ha-panel-app.ts): its own small header (phones, sidebar always hidden) and the iframe.
  const findApp = () => findMain()?.shadowRoot?.querySelector("ha-panel-app") || document.querySelector("ha-panel-app");
  // A part of the address, decoded; as it is when it cannot be (a lone `%`).
  const pathPart = (n) => {
    const part = location.pathname.split("/")[n] || "";
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  };
  const panelKey = (app) => app?.panel?.url_path || pathPart(1);
  // The view of the address first: it is right as soon as a tab is clicked, while Home Assistant may update its
  // `_curView` only later (a view already shown once is brought back without any DOM change the banner sees).
  const currentViewIndex = (root, views) => {
    const seg = pathPart(2);
    const byPath = seg ? views.findIndex((v, n) => (v.path || String(n)) === seg) : -1;
    if (byPath >= 0) return byPath;
    if (typeof root?._curView === "number") return root._curView;
    return 0;
  };

  // The native toolbar is kept (sidebar button, search, Assist, menu) and laid over the band; its own title and
  // tabs are hidden, the banner draws them. The sidebar button is hidden too: the banner draws its own in front of the
  // title, shown whenever Home Assistant's would be (phones, sidebar always hidden), and opening the sidebar the same way.
  const ROOT_CSS = `
    .header { background: var(--dh-top-bg, transparent) !important; box-shadow: none !important; backdrop-filter: none !important;
      color: var(--dh-text) !important; }
    .header > ${TAG} { display: block; }
    .header .toolbar { position: absolute; top: var(--safe-area-inset-top, 0px); left: 0; right: 0; height: var(--dh-bar-h) !important;
      border-bottom: none !important; background: none !important; pointer-events: none; z-index: 2; color: var(--dh-text); }
    .header .toolbar > * { pointer-events: auto; }
    .header .toolbar > ha-tab-group, .header .toolbar > .main-title { display: none !important; }
    .header .toolbar .action-items { margin-inline-start: auto; gap: 6px; }
    .header .toolbar ha-menu-button, .header .toolbar ha-icon-button-arrow-prev { display: none !important; }
    .header .toolbar .action-items ha-icon-button {
      --ha-icon-button-size: 44px; --mdc-icon-button-size: 44px; width: 44px; height: 44px; border-radius: 50%;
      background: var(--dh-btn-bg); border: var(--dh-btn-border); color: var(--dh-text); box-sizing: border-box; }
  `;

  // ---- Scenery ----
  // The pieces of a scene with hundreds of nodes that no state changes (the public of a stadium): each is named after its
  // content and written once, so a clock that ticks every second does not have the whole stadium parsed and compared again.
  const sceneryIds = new Map(); // markup → id
  const sceneryById = new Map();
  let sceneryCount = 0;
  const scenery = (svg) => {
    // (the shared paints are gathered from the scene's text: a piece that uses some stays in it)
    if (svg.includes("url(#dh-")) return svg;
    let id = sceneryIds.get(svg);
    if (id) {
      sceneryIds.delete(svg);
      sceneryIds.set(svg, id);
    } else {
      // (the one unused for the longest goes: colors that change all the time must not pile up)
      if (sceneryIds.size >= 60) {
        const [oldest, itsId] = sceneryIds.entries().next().value;
        sceneryIds.delete(oldest);
        sceneryById.delete(itsId);
      }
      sceneryCount += 1;
      id = `s${sceneryCount}`;
      sceneryIds.set(svg, id);
      sceneryById.set(id, svg);
    }
    return `<g data-part="${id}"></g>`;
  };
  const sceneryOf = (id) => sceneryById.get(id) || "";

  // ---- The banner element ----
  class DashboardHeaderBanner extends HTMLElement {
    constructor() {
      super();
      // The style sheet is written once; the drawings leave it where it is.
      this.attachShadow({ mode: "open" }).innerHTML = `<style data-rc-own>${BANNER_CSS}</style>`;
      // One drawing per frame, however many templates, states and pictures come in at once; none while the page is hidden.
      this._redraw = () => {
        if (this._frame) return;
        this._frame = true;
        requestAnimationFrame(() => {
          this._frame = false;
          if (this.isConnected) this.render();
        });
      };
      dhWatchCars(this.shadowRoot, this._redraw);
      this._tpl = new Map(); // template → { value, unsub }
      this._collapsed = false;
    }

    setup(root, cfg) {
      this._root = root;
      const key = JSON.stringify(cfg);
      if (key !== this._key) {
        this._key = key;
        this._cfg = cfg;
        this._subscribe();
      }
      this.render();
    }

    disconnectedCallback() {
      this._unsubscribeAll();
      this._actionsObserver?.disconnect();
      this._watched = null;
    }

    get hass() {
      return this._root?.hass;
    }

    // Every template the config uses, rendered live by Home Assistant (render_template subscription).
    _templates() {
      const c = this._cfg;
      const list = [c.title, c.subtitle, c.status?.text, c.status?.color, ...deepValues(c.sceneState)];
      return [...new Set(list.filter(isTemplate))];
    }

    _subscribe() {
      const wanted = new Set(this._templates());
      for (const [tpl, entry] of this._tpl) {
        if (!wanted.has(tpl)) {
          entry.unsub?.then?.((u) => u?.())?.catch?.(() => {});
          this._tpl.delete(tpl);
        }
      }
      const conn = this.hass?.connection;
      for (const tpl of wanted) {
        if (this._tpl.has(tpl)) continue;
        const entry = { value: "" };
        this._tpl.set(tpl, entry);
        if (!conn?.subscribeMessage) continue;
        entry.unsub = conn
          .subscribeMessage(
            (msg) => {
              if (msg && "result" in msg) {
                entry.value = msg.result;
                this._redraw();
              }
            },
            { type: "render_template", template: tpl, report_errors: false },
          )
          .catch(() => {});
      }
    }

    _unsubscribeAll() {
      for (const entry of this._tpl.values()) entry.unsub?.then?.((u) => u?.())?.catch?.(() => {});
      this._tpl.clear();
      this._key = undefined;
    }

    // A config value: template result, entity state, or the literal itself.
    value(v) {
      if (v == null) return v;
      if (isTemplate(v)) return this._tpl.get(v)?.value ?? "";
      if (typeof v === "string" && ENTITY_ID.test(v) && this.hass?.states?.[v]) return this.hass.states[v].state;
      return v;
    }

    // Entities read by the config (their changes redraw the banner).
    entities() {
      const c = this._cfg;
      if (!c) return [];
      const list = [c.title, c.subtitle, c.status?.text, c.status?.color, c.status?.entity, ...deepValues(c.sceneState)];
      return list.filter((v) => typeof v === "string" && ENTITY_ID.test(v));
    }

    get dark() {
      if (this._cfg?.illustrationTheme) return this._cfg.illustrationTheme === "night";
      return Boolean(this.hass?.themes?.darkMode);
    }

    set collapsed(v) {
      if (v === this._collapsed) return;
      this._collapsed = v;
      this.render();
    }

    // Total height the view keeps free under the header (its expanded size: folding does not move the content).
    expandedHeight() {
      const tabs = this._tabs().length > 1;
      if (this._cfg.mode === "compact") return COMPACT + (tabs && this._root?.narrow ? TABS : 0);
      return (this.tall ? TALL : BAND) + (tabs ? TABS : 0);
    }

    // The strip kept free at the right of the screen (a camera, a rounded edge), as Home Assistant's toolbar and cards
    // do: on phones the scene ends before it.
    insetRight() {
      if (typeof getComputedStyle !== "function") return 0;
      return Math.max(0, Math.round(Number.parseFloat(getComputedStyle(this).getPropertyValue("--safe-area-inset-right")) || 0));
    }

    // Height of the bar the native toolbar is laid over.
    barHeight() {
      return this._cfg.mode === "compact" || this._collapsed ? COMPACT : this.tall ? 70 : BAND - 4;
    }

    // The taller band, only where Home Assistant lays the page out for a phone.
    get tall() {
      return Boolean(this._cfg?.tall && this._root?.narrow);
    }

    _tabs() {
      const root = this._root;
      if (this._cfg?.subview) return [];
      const views = root?.lovelace?.config?.views || [];
      const cur = currentViewIndex(root, views);
      return visibleViews(views, this.hass).map(({ view, index }) => ({
        index,
        path: view.path || String(index),
        title: view.title || "",
        icon: view.icon && !(view.show_icon_and_title && view.title) ? view.icon : null,
        iconAndTitle: Boolean(view.show_icon_and_title && view.icon && view.title),
        active: index === cur,
      }));
    }

    _navigate(path) {
      const root = this._root;
      if (typeof root?._navigateToView === "function") return root._navigateToView(path);
      const prefix = root?.route?.prefix || `/${location.pathname.split("/")[1]}`;
      history.pushState(null, "", `${prefix}/${path}${location.search}`);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    }

    _goBack() {
      const root = this._root;
      // Home Assistant's own back (back_path, the history, or the dashboard's first view). Since the arrow became a link
      // to back_path, a plain click is caught only when it comes from that link: a click sent to the arrow itself is let
      // through and does nothing, so the root's back is called, or else the link inside the arrow is clicked.
      if (root && !root.embedded && typeof root._goBack === "function") return root._goBack();
      const arrow = root?.shadowRoot?.querySelector(".toolbar ha-icon-button-arrow-prev");
      const link = arrow?.shadowRoot?.querySelector("ha-icon-button")?.shadowRoot?.querySelector("a[href]");
      if (link) return link.click();
      if (arrow && !arrow.href) return arrow.click(); // older frontends: the arrow's own click handler
      const views = root?.lovelace?.config?.views || [];
      const back = views[currentViewIndex(root, views)]?.back_path;
      if (back) {
        history.replaceState(null, "", back);
        return window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: true } }));
      }
      history.back();
    }

    // The entity the status shows (status.entity, else status.text when it is an entity id): more-info and toggle use it.
    _statusEntity() {
      const st = this._cfg?.status;
      if (!st) return null;
      if (st.entity) return st.entity;
      return typeof st.text === "string" && ENTITY_ID.test(st.text) ? st.text : null;
    }

    _icon(icon, size) {
      if (customElements.get("ha-icon")) return `<ha-icon icon="${esc(icon)}" style="--mdc-icon-size:${size}px"></ha-icon>`;
      return "";
    }

    render() {
      const cfg = this._cfg;
      const root = this._root;
      if (!cfg || !root) return;
      const hass = this.hass;
      const mode = this.dark ? "dark" : "light";
      const p = PALETTE[mode];
      const c = SKY[mode];
      const scene = SCENES[cfg.scene];
      const accent = colorOf(cfg.accent, mode, p.blue);
      const title = this.value(cfg.title) || root.lovelace?.config?.title || hass?.panels?.[root.route?.prefix?.slice(1)]?.title || root.panel?.title || root._addon?.name || "Home Assistant";
      const subtitle = this.value(cfg.subtitle);
      const status = cfg.status;
      const statusText = status ? (status.text != null ? this.value(status.text) : this.value(status.entity)) : "";
      const statusColor = status ? colorOf(this.value(status.color), mode, accent) : accent;
      const tabs = this._tabs();
      const showTabs = tabs.length > 1;
      const compact = cfg.mode === "compact" || this._collapsed;
      const narrow = Boolean(root.narrow);
      const st = {};
      for (const k of scene ? scene.keys : []) {
        const raw = cfg.sceneState?.[k];
        st[k] = Array.isArray(raw) && !LIST_KEYS.has(k) ? combine(k, raw.map((v) => this.value(v))) : this.value(raw);
      }
      st.tall = this.tall;
      st.redraw = this._redraw;
      st.part = scenery;
      // Units of the entities given (the Energy layouts show values with them).
      st.units = {};
      for (const [k, v] of Object.entries(cfg.sceneState || {}))
        if (typeof v === "string" && ENTITY_ID.test(v)) {
          const u = hass?.states?.[v]?.attributes?.unit_of_measurement;
          if (u) st.units[k] = u;
        }
      // The scene is drawn apart from the rest: a subtitle that ticks does not have it parsed again, and once folded it stays
      // there, hidden, for when the page comes back to its top.
      const holder =
        scene && cfg.mode !== "compact"
          ? `<svg class="scene" data-part="scene" viewBox="0 ${this.tall ? BAND - TALL : 0} ${narrow ? 1250 + this.insetRight() : 1600} ${this.tall ? TALL : BAND}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"></svg>`
          : "";
      const bandBg = scene ? (scene.band ? scene.band(mode) : c[scene.bg]) : c.sky;
      const views = t(hass, "views");

      const tabHtml = tabs
        .map(
          (tab) =>
            `<a class="tab${tab.active ? " active" : ""}" href="${esc(`${root.route?.prefix || ""}/${tab.path}`)}" data-path="${esc(tab.path)}"` +
            `${tab.active ? ' aria-current="page"' : ""}${tab.icon ? ` aria-label="${esc(tab.title)}" title="${esc(tab.title)}"` : ""}>` +
            `${tab.icon || tab.iconAndTitle ? this._icon(tab.icon || root.lovelace.config.views[tab.index].icon, 18) : ""}` +
            `${tab.icon ? "" : `<span>${esc(tab.title)}</span>`}</a>`,
        )
        .join("");

      const tap = status?.tap_action?.action && status.tap_action.action !== "none";
      const pill = statusText
        ? `<span class="pill${tap ? " action" : ""}" ${tap ? 'role="button" tabindex="0"' : 'role="status"'} title="${esc(statusText)}" style="color:${esc(statusColor)}"><span class="dot" style="background:${esc(statusColor)}"></span><span class="label"${tap ? ' aria-live="polite"' : ""}>${esc(statusText)}</span></span>`
        : "";

      // Home Assistant's sidebar button decides when it shows (phones, sidebar always hidden, not with the companion
      // app's own sidebar…); the banner mirrors it, notification dot included.
      // An app panel draws its sidebar button in its own small header, shown under the same conditions.
      const app = root.localName === "ha-panel-app";
      const native = app ? null : root.shadowRoot?.querySelector(".toolbar ha-menu-button");
      const nativeMenu = app
        ? Boolean(root.shadowRoot?.querySelector(".header"))
        : native
          ? typeof native._show === "boolean"
            ? native._show
            : Boolean(native.shadowRoot?.querySelector("ha-icon-button"))
          : false;
      const showMenu = cfg.menuButton && nativeMenu;
      const menuDot = showMenu && Boolean(native?._hasNotifications);
      const backLabel = hass?.localize?.("ui.common.back") || "Back";
      const menuLabel = hass?.localize?.("ui.sidebar.sidebar_toggle") || "Menu";
      const menu = cfg.subview
        ? `<button class="menu back" data-k="menu" type="button" aria-label="${esc(backLabel)}" title="${esc(backLabel)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"/></svg></button>`
        : showMenu
        ? `<button class="menu" data-k="menu" type="button" aria-label="${esc(menuLabel)}" title="${esc(menuLabel)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z"/></svg>${menuDot ? '<span class="menu-dot"></span>' : ""}</button>`
        : "";
      const identity =
        `<div class="identity">${menu}<span class="badge" data-k="badge" style="color:${esc(accent)}">${this._icon(cfg.icon, 22)}</span>` +
        `<span class="names" data-k="names"><span class="title">${esc(title)}</span>${subtitle ? `<span class="sub">${esc(subtitle)}</span>` : ""}</span></div>`;

      const body = compact
        ? `<div class="bar compact">${holder}${identity}${showTabs && !narrow ? `<nav class="pills" aria-label="${esc(views)}">${tabHtml}</nav>` : ""}${pill}</div>` +
          // On a phone the pills get their own scrolling row under the bar.
          (showTabs && narrow ? `<nav class="pills row" aria-label="${esc(views)}">${tabHtml}</nav>` : "")
        : `<div class="bar band" style="background:${esc(bandBg)}">` +
          `${holder}${identity}${pill}</div>` +
          (showTabs ? `<nav class="tabs" aria-label="${esc(views)}">${tabHtml}</nav>` : "");

      const html = `<div class="dh ${mode}${narrow ? " narrow" : ""}${this.tall ? " tall" : ""}${compact ? " is-compact" : ""}${this._collapsed ? " collapsed" : ""}${cfg.animations ? "" : " still"}" style="--accent:${esc(accent)};--text:${c.text};--sub:${c.sub};--glass:${c.glass}">${body}</div>`;
      // Redrawn only when something shows differently: running animations and the tab row's scroll are kept.
      if (html !== this._html) {
        this._html = html;
        this._keepTabRow();
        rcMorph(this.shadowRoot, html);
        for (const a of this.shadowRoot.querySelectorAll("a.tab")) {
          rcOn(a, "click", (ev) => {
            if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
            ev.preventDefault();
            this._navigate(a.dataset.path);
          });
        }
        rcOn(this.shadowRoot.querySelector("button.menu:not(.back)"), "click", () =>
          this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })),
        );
        // The status pill's tap_action (Enter or Space from the keyboard too).
        const pillEl = this.shadowRoot.querySelector(".pill.action");
        if (pillEl) {
          const run = () => runAction(this, this.hass, this._cfg?.status?.tap_action, this._statusEntity());
          rcOn(pillEl, "click", run);
          // As a native button: Enter on press (held down, it runs once), Space on release.
          rcOn(pillEl, "keydown", (ev) => {
            if (ev.key !== "Enter" && ev.key !== " ") return;
            ev.preventDefault();
            if (ev.key === "Enter" && !ev.repeat) run();
          });
          rcOn(pillEl, "keyup", (ev) => {
            if (ev.key !== " ") return;
            ev.preventDefault();
            run();
          });
        }
        // Back: Home Assistant's own arrow does it (back_path, the history, or the dashboard's first view).
        rcOn(this.shadowRoot.querySelector("button.back"), "click", () => this._goBack());
        this._showActiveTab();
      }
      const svg = compact ? null : this.shadowRoot.querySelector("svg.scene");
      if (svg) {
        const drawing = lowered(this.tall && !scene.phone, scene.draw(c, st, p, mode, hass, (x) => this.value(x), narrow));
        if (svg.dhDrawn !== drawing) {
          svg.dhDrawn = drawing;
          rcMorphSvg(svg, drawing);
          // The new pieces of scenery are written (a grandstand holds its public: another pass).
          for (let pass = 0; pass < 4; pass += 1) {
            const pieces = svg.querySelectorAll("[data-part]:empty");
            if (!pieces.length) break;
            for (const el of pieces) el.innerHTML = sceneryOf(el.getAttribute("data-part"));
          }
        }
      }

      // The native toolbar follows: its height, text color and the button surface, plus the page background behind
      // the notch (safe area) on phones.
      const height = `${this.expandedHeight()}px`;
      const vars = {
        "--dh-bar-h": `${this.barHeight()}px`,
        "--dh-text": compact ? "var(--primary-text-color)" : c.text,
        "--dh-btn-bg": compact ? "transparent" : c.glass,
        "--dh-btn-border": compact ? "1px solid var(--divider-color, rgba(0,0,0,.12))" : "none",
        "--dh-top-bg": compact ? "var(--card-background-color, #fff)" : bandBg,
        "--header-height": height,
        "--dh-h": height,
      };
      // Written, and the buttons measured (a layout), only when something differs.
      let changed = false;
      for (const [name, value] of Object.entries(vars)) {
        if (root.style.getPropertyValue?.(name) === value) continue;
        root.style.setProperty(name, value);
        changed = true;
      }
      if (changed || !this._watched || root.shadowRoot?.querySelector(".toolbar .action-items") !== this._watched) this._measureActions();
    }

    // Folding and unfolding write another row: the one scrolled by hand is found again where it was.
    _keepTabRow() {
      const nav = this.shadowRoot.querySelector("nav");
      const seen = this._shown;
      if (!nav || seen?.nav !== nav) return;
      this._rows ??= new Map();
      if (seen.left !== nav.scrollLeft) this._rows.set(nav.className, { path: seen.path, left: nav.scrollLeft });
      else this._rows.delete(nav.className);
    }

    // The current tab in sight in a scrolling tab row (without scrolling the page): when the tab or the row changes, and
    // not once the row has been scrolled by hand, looking for another tab.
    _showActiveTab() {
      const nav = this.shadowRoot.querySelector("nav");
      const act = nav?.querySelector(".tab.active");
      if (!act) return;
      const path = act.dataset.path;
      const seen = this._shown;
      if (seen && seen.nav === nav && seen.path === path && seen.left !== nav.scrollLeft) return;
      const kept = seen?.nav !== nav && this._rows?.get(nav.className);
      if (kept && kept.path === path) {
        nav.scrollLeft = kept.left;
        // (no position is this one: the row still counts as scrolled by hand)
        this._shown = { nav, path, left: Number.NaN };
        return;
      }
      const row = nav.getBoundingClientRect();
      const tab = act.getBoundingClientRect();
      const start = row.left + nav.clientLeft;
      if (tab.left < start || tab.right > start + nav.clientWidth) nav.scrollLeft += tab.left - start - 16;
      this._shown = { nav, path, left: nav.scrollLeft };
    }

    // Room left for the native buttons (search, Assist, menu) at the right. Measured again whenever that row changes
    // width: Home Assistant adds some of its buttons after the page is drawn (a measure taken before let the status
    // pill run under them).
    _measureActions() {
      const tb = this._root?.shadowRoot?.querySelector(".toolbar");
      if (!tb) return;
      const actions = tb.querySelector(".action-items");
      const right = actions ? actions.getBoundingClientRect().width : 0;
      // (on the banner itself: a redraw of the bar leaves it there)
      const room = `${Math.ceil(right) + 16}px`;
      if (this.style && this.style.getPropertyValue("--right") !== room) this.style.setProperty("--right", room);
      if (actions !== this._watched && typeof ResizeObserver === "function") {
        this._actionsObserver ??= new ResizeObserver(() => this._measureActions());
        this._actionsObserver.disconnect();
        if (actions) this._actionsObserver.observe(actions);
        this._watched = actions;
      }
    }

  }

  // The loops of the scenes move twelve times a second, with their own easing: Safari paints the whole band again at each
  // step of anything that moves in it, two to three times less work than at every frame. `seconds`: the time from one
  // keyframe to the next. A browser without linear() keeps them smooth.
  const inSteps = (seconds) => Math.max(3, Math.round(seconds * 12));
  const eased = (seconds) => {
    const n = inSteps(seconds);
    const at = (i) => Number(((100 * i) / n).toFixed(1));
    return `linear(${Array.from({ length: n }, (_, i) => `${Number(((1 - Math.cos((Math.PI * i) / (n - 1))) / 2).toFixed(3))} ${at(i)}% ${at(i + 1)}%`).join(",")})`;
  };
  const STEPPED_CSS =
    Object.entries({ ".cheer": 0.7, ".hop": 0.9, ".flap": 1.4, ".sweep": 1.8, ".bob": 2.4, ".sway": 3, ".progress": 3, ".twinkle": 3.2, ".pulse": 0.8, ".drift, .robot-away": 6, ".drift.slow": 8 })
      .map(([rule, seconds]) => `${rule} { animation-timing-function: ${eased(seconds)}; }`).join("\n") +
    Object.entries({ ".spin": 1.4, ".flow": 0.9, ".ripple": 1.6, ".rain path": 0.45, ".snowfall circle": 1.2 })
      .map(([rule, seconds]) => `${rule} { animation-timing-function: steps(${inSteps(seconds)}); }`).join("\n");

  const BANNER_CSS = `
    :host { display: block; }
    .dh { font-family: inherit; color: var(--primary-text-color); }
    .bar { position: relative; display: flex; align-items: center; gap: 12px; box-sizing: border-box;
      padding: 0 calc(var(--right, 16px) + var(--safe-area-inset-right, 0px)) 0 16px; }
    .narrow .bar { padding-left: calc(16px + var(--safe-area-inset-left, 0px)); }
    .band { height: ${BAND}px; overflow: hidden; padding-bottom: 4px; color: var(--text); }
    .tall .band { height: ${TALL}px; padding-bottom: ${TALL - 70}px; }
    .scene { position: absolute; inset: 0; width: 100%; height: 100%; }
    .is-compact .scene { display: none; }
    .identity { position: relative; display: flex; align-items: center; gap: 12px; min-width: 0; flex: 0 1 auto; }
    .badge { width: 40px; height: 40px; border-radius: 50%; flex: none; display: inline-flex; align-items: center; justify-content: center;
      background: var(--glass); }
    .is-compact .badge { background: color-mix(in srgb, var(--accent) 14%, transparent); }
    .menu { position: relative; flex: none; width: 44px; height: 44px; margin-inline-start: -6px; margin-inline-end: -4px; border-radius: 50%;
      border: none; padding: 0; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text);
      background: transparent; }
    .is-compact .menu { color: var(--primary-text-color); }
    .menu:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .menu-dot { position: absolute; top: 8px; right: 8px; width: 10px; height: 10px; border-radius: 50%; background: var(--accent-color, #ff9800);
      border: 2px solid var(--card-background-color, #fff); box-sizing: border-box; }
    .names { display: flex; flex-direction: column; min-width: 0; }
    .title { font-size: 20px; font-weight: 700; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sub { font-size: 13px; line-height: 1.3; color: var(--sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .is-compact .title { font-size: 17px; }
    .is-compact .sub { font-size: 12.5px; color: var(--secondary-text-color); }
    .pill { position: relative; margin-inline-start: auto; flex: none; display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px;
      border-radius: 999px; background: var(--glass); font-size: 12px; font-weight: 600; white-space: nowrap; }
    .is-compact .pill { background: color-mix(in srgb, currentColor 12%, transparent); }
    .pill.action { cursor: pointer; }
    .pill.action:hover { filter: brightness(1.08); }
    .pill.action:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; }
    .tabs { display: flex; gap: 2px; padding: 0 8px; overflow-x: auto; scrollbar-width: none; background: var(--card-background-color, #fff);
      border-bottom: 1px solid var(--divider-color, rgba(0,0,0,.12)); }
    /* Phones: the tab row scrolls clear of the screen's reserved edges (a see-through border: no tab goes under it,
       the row's background and its bottom line do). */
    .narrow .tabs, .narrow .pills.row { border-inline: 0 solid transparent; border-left-width: var(--safe-area-inset-left, 0px);
      border-right-width: var(--safe-area-inset-right, 0px); border-bottom-color: transparent;
      background: linear-gradient(var(--divider-color, rgba(0,0,0,.12)), var(--divider-color, rgba(0,0,0,.12))) bottom / 100% 1px no-repeat border-box,
        var(--card-background-color, #fff); }
    .tabs::-webkit-scrollbar, .pills::-webkit-scrollbar { display: none; }
    .tab { flex: none; display: inline-flex; align-items: center; gap: 6px; text-decoration: none; cursor: pointer; }
    .tabs .tab { min-height: ${TABS - 1}px; padding: 0 14px; font-size: 14px; font-weight: 500; color: var(--secondary-text-color);
      border-bottom: 2px solid transparent; box-sizing: border-box; }
    .tabs .tab.active { color: var(--primary-text-color); font-weight: 600; border-bottom-color: var(--accent); }
    .compact { height: ${COMPACT}px; background: var(--card-background-color, #fff); border-bottom: 1px solid var(--divider-color, rgba(0,0,0,.12)); }
    .collapsed .compact { box-shadow: 0 2px 8px rgba(0,0,0,.08); }
    .pills { display: flex; gap: 6px; flex: 1 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; }
    /* The compact bar's pill tabs follow the ha-* buttons: an outline on a see-through face, never a fill; the active
       one as the selected pill of the ha-* panels' folded bar: a 1.5 px accent outline, its icon and text in the accent. */
    .pills .tab { min-height: 36px; padding: 0 12px; border-radius: 18px; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent);
      font-size: 13px; font-weight: 500; color: var(--primary-text-color); background: transparent; box-sizing: border-box; }
    .pills .tab:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); border-color: color-mix(in srgb, var(--accent) 40%, transparent); }
    .pills .tab.active { color: var(--accent); border: 1.5px solid var(--accent); background: transparent; }
    .pills .tab.active svg { color: var(--accent); }
    .pills.row { height: ${TABS}px; align-items: center; padding: 0 12px; box-sizing: border-box; background: var(--card-background-color, #fff);
      border-bottom: 1px solid var(--divider-color, rgba(0,0,0,.12)); }
    .narrow .compact { border-bottom: none; }
    .narrow .title { font-size: 18px; }
    .identity { flex: 1 1 0; }
    .is-compact .identity { flex: 0 1 auto; }
    .narrow.is-compact .identity { flex: 1 1 0; }
    .narrow .pill { width: 26px; height: 26px; padding: 0; justify-content: center; }
    .narrow .pill .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    .tab:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; border-radius: 8px; }
    .blink { animation: dh-blink 1.2s steps(2, jump-none) infinite; }
    .pulse { animation: dh-pulse 1.6s ease-in-out infinite; }
    .rain path { animation: dh-rain 0.9s linear infinite; }
    .rain path:nth-child(2) { animation-delay: -0.3s; }
    .rain path:nth-child(3) { animation-delay: -0.6s; }
    .rain path:nth-child(4) { animation-delay: -0.45s; }
    .robot-away { animation: dh-robot 6s ease-in-out infinite alternate; }
    .drift { animation: dh-drift 6s ease-in-out infinite alternate; }
    .drift.slow { animation-duration: 8s; }
    .flap { animation: dh-flap 1.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: left center; }
    @keyframes dh-flap { 0% { transform: rotate(-5deg); } 100% { transform: rotate(4deg) scaleX(0.92); } }
    .cheer { animation: dh-cheer 0.7s ease-in-out infinite alternate; }
    .cheer.late { animation-delay: -0.35s; }
    @keyframes dh-cheer { 0% { transform: translateY(0); } 100% { transform: translateY(-1.4px); } }
    .hop { animation: dh-hop 0.9s ease-in-out infinite alternate; }
    @keyframes dh-hop { 0% { transform: translateY(0); } 100% { transform: translateY(-4px); } }
    .rumble { animation: dh-rumble 0.24s steps(2, jump-none) infinite alternate; }
    @keyframes dh-rumble { 0% { transform: translateY(0); } 100% { transform: translateY(-0.7px); } }
    .bob { animation: dh-bob 2.4s ease-in-out infinite alternate; }
    @keyframes dh-bob { 0% { transform: translateY(0.8px); } 100% { transform: translateY(-1.2px); } }
    .twinkle { animation: dh-twinkle 3.2s ease-in-out infinite alternate; }
    .progress { animation: dh-progress 3s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: left center; }
    .flow { stroke-dasharray: 0.1 12; stroke-linecap: round; animation: dh-flow 0.9s linear infinite; }
    .flow.rev { animation-direction: reverse; }
    .spin { animation: dh-spin 1.4s linear infinite; transform-box: fill-box; transform-origin: center; }
    .steam path { animation: dh-steam 2.4s ease-in-out infinite; }
    .steam path:nth-child(2) { animation-delay: -0.8s; }
    .steam path:nth-child(3) { animation-delay: -1.6s; }
    .steam path:nth-child(4) { animation-delay: -0.4s; }
    .sway { animation: dh-sway 3s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center top; }
    .zzz text { animation: dh-zzz 3s ease-in-out infinite; }
    .sweep { animation: dh-sweep 1.8s ease-in-out infinite alternate; }
    @keyframes dh-sweep { 0% { transform: translateX(0); } 100% { transform: translateX(26px); } }
    .ripple { animation: dh-ripple 1.6s linear infinite; }
    @keyframes dh-ripple { 0% { transform: translateX(0); } 100% { transform: translateX(-12px); } }
    .spray circle { animation: dh-spray 1.2s ease-out infinite; }
    .spray circle:nth-child(2n) { animation-delay: -0.4s; }
    .spray circle:nth-child(3n) { animation-delay: -0.8s; }
    @keyframes dh-spray { 0% { opacity: 0; transform: translateY(4px); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(-3px); } }
    .zzz text:nth-child(2) { animation-delay: 0.5s; }
    .zzz text:nth-child(3) { animation-delay: 1s; }
    @keyframes dh-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    @keyframes dh-steam { 0% { transform: translateY(4px); opacity: 0; } 40% { opacity: 0.8; } 100% { transform: translateY(-8px); opacity: 0; } }
    @keyframes dh-sway { 0% { transform: rotate(-6deg); } 100% { transform: rotate(6deg); } }
    @keyframes dh-zzz { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
    @keyframes dh-flow { 0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -12.1; } }
    @keyframes dh-blink { 0% { opacity: 1; } 100% { opacity: 0.25; } }
    @keyframes dh-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
    @keyframes dh-rain { 0% { transform: translateY(-6px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(18px); opacity: 0; } }
    @keyframes dh-robot { 0% { transform: translateX(0); } 100% { transform: translateX(-150px); } }
    @keyframes dh-drift { 0% { translate: 0 0; } 100% { translate: 6px 0; } }
    @keyframes dh-twinkle { 0% { opacity: 0.8; } 100% { opacity: 0.2; } }
    @keyframes dh-progress { 0% { transform: scaleX(0.3); } 100% { transform: scaleX(1); } }
    .ac-air path { animation: dh-air 1.8s ease-out infinite; }
    .ac-air path:nth-child(2) { animation-delay: -0.6s; } .ac-air path:nth-child(3) { animation-delay: -1.2s; }
    .snowfall circle { animation: dh-snow 3.6s linear infinite; }
    .snowfall circle:nth-child(3n + 1) { animation-delay: -1.2s; } .snowfall circle:nth-child(3n + 2) { animation-delay: -2.4s; }
    .fairy > g { animation: dh-pulse 1.8s ease-in-out infinite; } .fairy > g:nth-child(2n) { animation-delay: -0.9s; }
    @keyframes dh-air { 0% { opacity: 0; transform: translateY(-4px); } 35% { opacity: 0.85; } 100% { opacity: 0; transform: translateY(6px); } }
    @keyframes dh-snow { 0% { opacity: 0; transform: translate(0, -12px); } 20%, 80% { opacity: 1; } 100% { opacity: 0; transform: translate(-3px, 18px); } }
    /* Appliances, with the animations of ha-smart-appliance-card (origins in the machine's own 80 × 94 box). */
    .ap * { transform-box: view-box; }
    .ap-shake { transform-origin: 40px 92px; }
    .ap-drum, .ap-tumble { transform-origin: 40px 55px; }
    .ap-floor, .ap-steam path, .ap-heat path, .ap-drops, .ap-bubbles { opacity: 0; }
    .ap-pause, .ap-delayed { opacity: 0.85; }
    .ap .ap-badge, .ap .ap-hand { transform-origin: 0 0; }
    .ap .ap-sparkles path { transform-box: fill-box; transform-origin: center; animation: ap-twinkle 1.8s ease-in-out infinite; }
    .ap .ap-sparkles path:nth-child(2) { animation-delay: -0.6s; } .ap .ap-sparkles path:nth-child(3) { animation-delay: -1.2s; }
    .ap-run .ap-shake { animation: ap-shake 0.3s ease-in-out infinite; }
    .ap-run .ap-drum { animation: dh-spin 1.2s linear infinite; }
    .ap-run .ap-wave { animation: ap-wave 0.8s ease-in-out infinite alternate; }
    .ap-run .ap-bubbles { animation: ap-rise 1.6s ease-in infinite; }
    .ap-run .ap-tumble { animation: ap-tumble 2.4s cubic-bezier(.45,0,.55,1) infinite; }
    .ap-run .ap-led { animation: ap-blink 1.6s ease-in-out infinite; }
    .ap-run .ap-floor { animation: ap-glow 2.2s ease-in-out infinite alternate; }
    .ap-run .ap-drops { animation: ap-spray 1.1s ease-in-out infinite; }
    .ap-run .ap-steam path { animation: ap-vapor 2.4s ease-out infinite; }
    .ap-run .ap-heat path { animation: ap-vapor 1.8s ease-out infinite; }
    .ap-run .ap-steam path:nth-child(2) { animation-delay: -0.8s; } .ap-run .ap-steam path:nth-child(3) { animation-delay: -1.6s; }
    .ap-run .ap-heat path:nth-child(2) { animation-delay: -0.6s; } .ap-run .ap-heat path:nth-child(3) { animation-delay: -1.2s; }
    .ap-pause .ap-badge { animation: ap-breathe 2s ease-in-out infinite; }
    .ap-alert .ap-badge, .ap-error .ap-badge { animation: dh-pulse 1.6s ease-in-out infinite; }
    .ap-delayed .ap-hand { animation: dh-spin 3s linear infinite; } .ap-delayed .ap-hand.slow { animation-duration: 36s; }
    .ap-check { stroke-dasharray: 20; animation: ap-draw 0.5s ease-out 0.2s both; }
    @keyframes ap-shake { 0%, 100% { transform: translateX(0) rotate(0); } 25% { transform: translateX(-0.6px) rotate(-0.5deg); } 75% { transform: translateX(0.6px) rotate(0.5deg); } }
    @keyframes ap-wave { from { transform: translateX(-6px); } to { transform: translateX(6px); } }
    @keyframes ap-rise { 0% { opacity: 0; transform: translateY(4px); } 30% { opacity: 0.8; } 100% { opacity: 0; transform: translateY(-14px); } }
    @keyframes ap-tumble { 0% { transform: rotate(0); } 45% { transform: rotate(200deg); } 55% { transform: rotate(180deg); } 100% { transform: rotate(360deg); } }
    @keyframes ap-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
    @keyframes ap-glow { from { opacity: 0.35; } to { opacity: 0.9; } }
    @keyframes ap-spray { 0%, 100% { opacity: 0; transform: translateY(6px); } 40% { opacity: 0.85; } 70% { opacity: 0.5; transform: translateY(-4px); } }
    @keyframes ap-vapor { 0% { opacity: 0; transform: translateY(2px); } 30% { opacity: 0.7; } 100% { opacity: 0; transform: translateY(-10px); } }
    @keyframes ap-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.88); } }
    @keyframes ap-draw { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
    @keyframes ap-twinkle { 0%, 100% { opacity: 0; transform: scale(0.4) rotate(0); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
    @media (prefers-reduced-motion: reduce) { .ap *, .ap .ap-sparkles path { animation: none !important; } .ap-run .ap-floor { opacity: 0.55; } }
    @media (prefers-reduced-motion: reduce) { .ac-air path, .snowfall circle, .fairy > g, .blink, .pulse, .rain path, .robot-away, .progress, .drift, .flap, .twinkle, .flow, .spin, .steam path, .sway, .zzz text, .spray circle, .ripple, .sweep, .cheer, .hop, .rumble, .bob { animation: none; } }
    ${STEPPED_CSS}
    /* animations: false — what the system's reduced motion setting does, for the headers that ask for it. */
    .still *, .still *::before, .still *::after { animation: none !important; transition: none !important; }
    .still .ap-run .ap-floor { opacity: 0.55; }
  `;

  if (!customElements.get(TAG)) customElements.define(TAG, DashboardHeaderBanner);

  // ---- Wiring: follow the current dashboard, its view, edit mode and scrolling ----
  const state = { root: null, banner: null, observer: null, unsubEvents: null, conn: null, watchKey: null, queued: false, lovelaceConfig: null, busConn: null };

  // In an app panel the banner sits above the app's frame: the panel's own small header is hidden (the banner draws its
  // sidebar button) and the frame keeps the rest of the height.
  const APP_CSS = `
    ${TAG} { display: block; padding-top: var(--safe-area-inset-top, 0px); background: var(--dh-top-bg, transparent); }
    .header { display: none !important; }
    iframe { padding-top: 0 !important; height: calc(100% - var(--dh-h, 0px) - var(--safe-area-inset-top, 0px)) !important; }
  `;

  // The banner has left the page: its entities are no longer followed, and nothing keeps its dashboard in memory.
  const release = () => {
    state.unsubEvents?.then?.((u) => u?.())?.catch?.(() => {});
    state.unsubEvents = null;
    state.watchKey = null;
    state.banner = null;
  };
  const deactivate = (root) => {
    if (!root) return;
    if (state.banner) release();
    root.shadowRoot?.getElementById(STYLE_ID)?.remove();
    root.shadowRoot?.querySelector(TAG)?.remove();
    for (const v of ["--header-height", "--dh-h", "--dh-bar-h", "--dh-text", "--dh-btn-bg", "--dh-btn-border", "--dh-top-bg"]) root.style.removeProperty(v);
  };

  // Only the entities the banner reads (subscribe_entities with their ids): a state_changed subscription would bring
  // every state change of the whole home to the browser a second time. Subscribed again when the list changes (another
  // view, a dashboard edit); none without entities.
  const watchStates = (banner) => {
    const conn = banner.hass?.connection;
    const ids = [...new Set(banner.entities())].sort();
    const key = ids.join(",");
    if (conn === state.conn && key === state.watchKey) return;
    state.unsubEvents?.then?.((u) => u?.())?.catch?.(() => {});
    state.unsubEvents = null;
    state.conn = conn;
    state.watchKey = key;
    if (!conn?.subscribeMessage || !ids.length) return;
    // The first message only carries the current states, which the banner has just drawn: not drawn again, so the
    // banner does not change while Home Assistant is still laying out the page (see relayout).
    let initial = true;
    state.unsubEvents = conn
      .subscribeMessage(
        () => {
          if (initial) {
            initial = false;
            return;
          }
          const b = state.banner;
          if (b?.isConnected) b._redraw();
        },
        { type: "subscribe_entities", entity_ids: ids },
      )
      .catch(() => {});
  };

  // Safari sometimes keeps a dashboard laid out for the width it had before the sidebar took its place, the banner
  // having come in while Home Assistant was still laying out the page: the view and the header then run a sidebar's
  // width past the window (the toolbar's buttons out of sight) until the page is laid out again, as leaving the edit
  // mode does. In Safari and the apps built on it, a little after the banner comes in, the root's style sheet is put back and a resize sent, so the page
  // is laid out again with the sidebar in place.
  const WEBKIT = typeof navigator === "object" && /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent);
  const relayout = (root) => {
    if (state.root !== root || !root.isConnected) return;
    const style = root.shadowRoot?.getElementById(STYLE_ID);
    if (style) root.shadowRoot.appendChild(style);
    void root.offsetWidth;
    window.dispatchEvent(new Event("resize"));
  };

  // The `panels:` blocks of every dashboard (lovelace/config of each one in the sidebar list), read once per connection
  // when an app panel is first shown, and again after a dashboard's configuration changed.
  const panelStore = { conn: null, map: null, loading: null };
  const panelConfigs = (hass) => {
    const conn = hass?.connection;
    if (!conn?.sendMessagePromise) return null;
    if (panelStore.conn === conn && (panelStore.map || panelStore.loading)) return panelStore.map;
    panelStore.conn = conn;
    panelStore.map = null;
    const paths = Object.values(hass.panels || {})
      .filter((p) => p?.component_name === "lovelace")
      .map((p) => (p.url_path === "lovelace" ? null : p.url_path));
    const loading = Promise.all(paths.map((url_path) => conn.sendMessagePromise({ type: "lovelace/config", url_path }).catch(() => null))).then(
      (configs) => {
        if (panelStore.loading !== loading) return;
        panelStore.loading = null;
        panelStore.map = collectPanels(configs);
        queue();
      },
    );
    panelStore.loading = loading;
    return null;
  };
  const resetPanels = () => {
    panelStore.map = null;
    panelStore.loading = null;
  };

  const ensureStyle = (shadow, css, prepend) => {
    if (shadow.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = css;
    if (prepend) shadow.prepend(style);
    else shadow.appendChild(style);
  };

  // Banner and style go first in the panel's shadow root, before the part Lit renders into: a re-render (the app
  // loaded, the small header shown or hidden) never removes them.
  const syncApp = (app) => {
    const cfg = app._kioskMode ? null : resolvePanelConfig(panelConfigs(app.hass), panelKey(app));
    if (!cfg || !app.shadowRoot.querySelector("iframe")) return deactivate(app);
    ensureStyle(app.shadowRoot, APP_CSS, true);
    let banner = app.shadowRoot.querySelector(TAG);
    if (!banner) {
      banner = document.createElement(TAG);
      app.shadowRoot.prepend(banner);
    }
    state.banner = banner;
    banner.collapsed = false;
    banner.setup(app, cfg);
    watchStates(banner);
  };

  // Changes that come with no DOM change of the panel: a dashboard saved (its `dashboard_header:` or another
  // dashboard's `panels:` list), a theme edited, a panel added or removed. Home Assistant announces them on its bus;
  // these three events are open to every user (not only administrators). Subscribed once per connection.
  const watchBus = (hass) => {
    const conn = hass?.connection;
    if (!conn?.subscribeEvents || conn === state.busConn) return;
    state.busConn = conn;
    const again = () => {
      resetPanels();
      state.lovelaceConfig = null;
      queue();
    };
    for (const type of ["lovelace_updated", "panels_updated", "themes_updated"]) conn.subscribeEvents(again, type).catch(() => {});
  };

  // The page can be built after this file has run, or a dashboard rebuilt in place (its resources loaded, a slow
  // connection): the elements around the dashboard's root are watched, so that its arrival draws the banner.
  const hosts = { roots: [], observer: null };
  const watchHosts = () => {
    if (typeof MutationObserver !== "function") return;
    const main = findMain();
    const panels = main?.shadowRoot?.querySelectorAll("ha-panel-lovelace, ha-panel-energy") || [];
    const roots = [document.querySelector("home-assistant"), main, ...panels].map((el) => el?.shadowRoot).filter(Boolean);
    if (roots.length === hosts.roots.length && roots.every((r, i) => r === hosts.roots[i])) return;
    hosts.observer?.disconnect();
    hosts.observer = new MutationObserver(queue);
    hosts.roots = roots;
    for (const r of roots) hosts.observer.observe(r, { childList: true, subtree: true });
  };
  // What comes without any DOM change (an element's shadow root, its `hass`, the dashboard's configuration) is looked
  // for again: every 100 ms for 5 s, then every second. Nothing runs once the page is complete.
  const wait = { timer: null, tries: 0 };
  const awaitPage = (root) => {
    const main = findMain();
    const panel = main?.shadowRoot?.querySelector("ha-panel-lovelace, ha-panel-energy");
    const ready = root ? root.shadowRoot && root.hass && (root.localName === "ha-panel-app" || root.lovelace?.config) : main?.shadowRoot && (!panel || panel.shadowRoot);
    if (ready) {
      wait.tries = 0;
      return;
    }
    if (wait.timer) return;
    wait.tries += 1;
    wait.timer = setTimeout(
      () => {
        wait.timer = null;
        queue();
      },
      wait.tries <= 50 ? 100 : 1000,
    );
  };

  const sync = () => {
    state.queued = false;
    const lovelace = findRoot();
    const root = lovelace || findApp();
    watchHosts();
    awaitPage(root);
    watchBus(root?.hass);
    if (state.root && state.root !== root) deactivate(state.root);
    if (root !== state.root) {
      state.observer?.disconnect();
      state.observer = null;
      state.root = root;
    }
    if (!root?.shadowRoot) return;
    if (!lovelace) {
      if (!root.hass) return;
      if (!state.observer) {
        state.observer = new MutationObserver(queue);
        state.observer.observe(root.shadowRoot, { childList: true, subtree: true });
      }
      return syncApp(root);
    }
    if (!root.lovelace?.config) return;
    // A dashboard edited (or another one opened) may change the `panels:` lists: read again on the next panel.
    if (root.lovelace.config !== state.lovelaceConfig) {
      state.lovelaceConfig = root.lovelace.config;
      if (root.lovelace.config.dashboard_header) resetPanels();
    }
    if (!state.observer) {
      state.observer = new MutationObserver(queue);
      state.observer.observe(root.shadowRoot, { childList: true, subtree: true });
    }
    const views = root.lovelace.config.views || [];
    const viewCfg = views[currentViewIndex(root, views)];
    // A generated panel (the Energy panel) has no YAML: its block comes from the `panels:` lists, by its URL path.
    const generated = !root.lovelace.config.dashboard_header && root.lovelace.mode === "generated" && root.lovelace.urlPath;
    let cfg = root.lovelace.editMode
      ? null
      : generated
        ? resolvePanelConfig(panelConfigs(root.hass), root.lovelace.urlPath, viewCfg?.path ?? String(views.indexOf(viewCfg)), true)
        : viewCfg?.subview
          ? resolveSubviewConfig(root.lovelace.config, viewCfg)
          : resolveConfig(root.lovelace.config, viewCfg);
    if (cfg?.mode === "auto") {
      const mode = effectiveMode(cfg, window.innerWidth, Boolean(root.narrow));
      cfg = { ...cfg, mode, collapse: mode === "illustrated" && cfg.collapse };
    }
    const header = root.shadowRoot.querySelector(".header");
    if (!cfg || !header) return deactivate(root);
    ensureStyle(root.shadowRoot, ROOT_CSS, false);
    let banner = header.querySelector(TAG);
    if (!banner) {
      banner = document.createElement(TAG);
      header.insertBefore(banner, header.firstChild);
      if (WEBKIT) for (const ms of [400, 1500]) setTimeout(() => relayout(root), ms);
    }
    state.banner = banner;
    // (setup draws: not once more here)
    if (!cfg.collapse || window.scrollY < EXPAND_AT) banner._collapsed = false;
    else if (window.scrollY > COLLAPSE_AT) banner._collapsed = true;
    banner.setup(root, cfg);
    watchStates(banner);
  };

  // Several triggers can fire in one frame (a navigation re-renders hui-root): one sync per frame.
  function queue(mutations) {
    if (mutations && Array.isArray(mutations) && mutations.every((m) => m.target === state.banner || m.target?.tagName === "STYLE")) return;
    if (state.queued) return;
    state.queued = true;
    requestAnimationFrame(sync);
  }

  // A navigation: drawn on the next frame, and once more when Home Assistant has settled the new view.
  const navigated = () => {
    queue();
    setTimeout(() => queue(), 250);
  };
  window.addEventListener("location-changed", navigated);
  window.addEventListener("popstate", navigated);
  window.addEventListener("resize", () => queue());
  window.addEventListener(
    "scroll",
    () => {
      const b = state.banner;
      if (!b?.isConnected || !b._cfg?.collapse) return;
      const y = window.scrollY;
      if (y > COLLAPSE_AT) b.collapsed = true;
      else if (y < EXPAND_AT) b.collapsed = false;
    },
    { passive: true },
  );
  // A theme switch (dark mode, another theme picked in the profile) is applied by Home Assistant on <html> (its
  // variables and classes): drawn again then. The rest comes from the bus (watchBus) and the panel's own DOM.
  if (typeof MutationObserver === "function" && document.documentElement) {
    new MutationObserver(() => queue()).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  }
  // Back on a tab left in the background: what changed meanwhile is drawn at once.
  document.addEventListener?.("visibilitychange", () => {
    if (document.visibilityState === "visible") queue();
  });
  queue();

  window.dashboardHeader = { VERSION, SCENES, applianceState, tvState, currentViewIndex, vehicleList, peopleList, PALETTE, STRINGS, resolveConfig, resolveSubviewConfig, runAction, effectiveMode, resolvePanelConfig, energyLayout, amount, numOf, collectPanels, panelConfigs, visibleViews, truthy, combine, colorOf, tempoColor, binColor, sceneName, isTemplate, sync, watchStates, watchBus, relayout, state };
  console.info(`%c DASHBOARD-HEADER %c ${VERSION} `, "color:#fff;background:#2459bd;font-weight:700", "color:#2459bd;background:#fff");
})();

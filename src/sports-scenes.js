// ── Sports: what the header knows of these scenes before their pictures are there ─────
// Same contract as the scenes of core.js, `draw` aside: the pictures (sports.js) are in dashboard-header.sports.js, a
// file next to this one, which a header without a sport never loads.
import { DH_RETRY } from "./catalogue.js";

export const DH_SPORTS_SCENES = {
  motorsport: {
    icon: "mdi:racing-helmet", accent: "red", bg: "sky", keys: ["live", "variant", "lap", "flag", "standings", "car_color", "countdown", "lights", "number", "rival_color"],
  },
  soccer: {
    icon: "mdi:soccer", accent: "green", bg: "sky", keys: ["live", "score", "clock", "home_color", "away_color"],
  },
  tennis: {
    icon: "mdi:tennis", accent: "amber", bg: "sky", keys: ["live", "home", "away", "home_color", "away_color", "home_sets", "away_sets", "surface"],
  },
  golf: {
    icon: "mdi:golf", accent: "green", bg: "sky", keys: ["standings", "cart_color", "flag_color", "hole"],
  },
  ice_hockey: {
    icon: "mdi:hockey-sticks", accent: "cyan", keys: ["live", "score", "clock", "home_color", "away_color"],
    band: (mode) => (mode === "dark" ? "linear-gradient(#141b2a,#1d2a3f)" : "linear-gradient(#d9e6f3,#f0f6fb)"),
  },
  rugby: {
    icon: "mdi:rugby", accent: "blue", bg: "sky", keys: ["live", "score", "clock", "home_color", "away_color"],
  },
  american_football: {
    icon: "mdi:football", accent: "amber", bg: "sky", keys: ["live", "score", "clock", "home_color", "away_color"],
  },
  basketball: {
    icon: "mdi:basketball", accent: "amber", keys: ["live", "score", "clock", "home_color", "away_color", "shot_clock"],
    band: (mode) => (mode === "dark" ? "linear-gradient(#1d1a24,#2a2230)" : "linear-gradient(#fbeedd,#fdf6ec)"),
  },
  cycling: {
    icon: "mdi:bike", accent: "amber", bg: "sky", keys: ["live", "distance", "jersey", "model", "paint"],
  },
  sports: {
    icon: "mdi:trophy", accent: "amber", bg: "wall", keys: ["home_color", "away_color"],
  },
  motorcycle: {
    icon: "mdi:motorbike", accent: "red", bg: "sky", keys: ["live", "lap", "flag", "standings"],
  },
  rally: {
    icon: "mdi:car-sports", accent: "amber", bg: "sky", keys: ["live", "clock", "lap", "car_color", "model", "number", "paint"],
  },
  skiing: {
    icon: "mdi:ski", accent: "blue", bg: "sky", keys: ["score"],
  },
  sailing: {
    icon: "mdi:sail-boat", accent: "blue", bg: "sky", keys: ["live", "home_color", "away_color"],
  },
  swimming: {
    icon: "mdi:swim", accent: "cyan", keys: ["live", "standings"],
    band: (mode) => (mode === "dark" ? "linear-gradient(#14263a,#1b3550)" : "linear-gradient(#e3f2f8,#f2fafc)"),
  },
  athletics: {
    icon: "mdi:run-fast", accent: "red", bg: "sky", keys: ["live", "clock", "lap"],
  },
  handball: {
    icon: "mdi:handball", accent: "blue", bg: "wall", keys: ["live", "score", "clock", "home_color", "away_color"],
  },
  volleyball: {
    icon: "mdi:volleyball", accent: "amber", bg: "wall", keys: ["live", "score", "clock", "home_color", "away_color"],
  },
  judo: {
    icon: "mdi:karate", accent: "blue", bg: "wall", keys: ["live", "clock", "home", "away", "away_color", "home_sets", "away_sets"],
  },
  beach_volleyball: {
    icon: "mdi:volleyball", accent: "amber", bg: "sky", keys: ["live", "home_color", "away_color"],
  },
  boxing: {
    icon: "mdi:boxing-glove", accent: "red", bg: "wall", keys: ["live", "clock", "lap", "home_color", "away_color"],
  },
  baseball: {
    icon: "mdi:baseball-bat", accent: "red", bg: "sky", keys: ["live", "home_color", "away_color", "home_sets", "away_sets"],
  },
  equestrian: {
    icon: "mdi:horse-human", accent: "green", bg: "sky", keys: ["live", "score", "clock", "jersey"],
  },
  surfing: {
    icon: "mdi:surfing", accent: "cyan", bg: "sky", keys: ["score"],
  },
  petanque: {
    icon: "mdi:billiards-rack", accent: "amber", bg: "sky", keys: ["score"],
  },
  darts: {
    icon: "mdi:bullseye-arrow", accent: "green", bg: "wall", keys: ["home_color", "home_sets", "away_sets"],
  },
  esports: {
    icon: "mdi:controller", accent: "violet", bg: "wall", keys: ["score", "home", "away", "home_color", "away_color"],
  },
};

// The pictures' own file, asked once a sport is shown: `draw(name)` is the scene's draw, null until it is there; `redraw`
// is then called once. `load(attempt)` gives the file's module, `args` what its default export is called with.
export const dhSportsPictures = (load, args) => {
  let scenes = null;
  let asked = false;
  const waiters = new Set();
  const ready = (factory) => {
    scenes = factory(...args);
    const redraws = [...waiters];
    waiters.clear();
    // A banner that fails to draw is not a file that failed to load: it neither stops the others nor asks for it again.
    for (const redraw of redraws) {
      try {
        redraw();
      } catch (err) {
        console.error("dashboard-header: a sport could not be drawn", err);
      }
    }
  };
  // Asked again after 2 s, then less and less often.
  const ask = (attempt) => {
    load(attempt).then((m) => ready(m.default)).catch((err) => {
      if (!attempt) console.warn(`dashboard-header: dashboard-header.sports.js could not be loaded or run (${err?.message ?? err}); it goes next to dashboard-header.js, in the same version`);
      setTimeout(() => ask(attempt + 1), DH_RETRY[Math.min(attempt, DH_RETRY.length - 1)] * 1000);
    });
  };
  return (name, redraw) => {
    if (!asked) {
      asked = true;
      // A page given the file beforehand (the tests, the captures) uses it at once.
      if (typeof window.__DH_SPORTS__ === "function") ready(window.__DH_SPORTS__);
      else ask(0);
    }
    if (!scenes && redraw) waiters.add(redraw);
    return scenes ? scenes[name].draw : null;
  };
};

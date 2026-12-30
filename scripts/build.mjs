// Bundles the ES modules of src/ (entry src/index.js, assembled by scripts/bundle.mjs) into the dashboard resource dist/dashboard-header.js,
// and the pictures of the sports into dist/dashboard-header.sports.js, loaded when one is shown.
// Usage: node scripts/build.mjs  (dist/ is not committed: CI and the release workflow build it)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle, sportsFactory } from "./bundle.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(`${root}package.json`, "utf8"));
// (the first line tells the version of the file on the server: see `served` in src/core.js)
const out = `/*! ha-dashboard-header v${pkg.version} — https://github.com/juju35/ha-dashboard-header */\n${bundle("src/index.js").replaceAll("__VERSION__", pkg.version)}`;
const sports = `/*! ha-dashboard-header v${pkg.version} sports — https://github.com/juju35/ha-dashboard-header */\nexport default ${sportsFactory()};\n`;

mkdirSync(`${root}dist`, { recursive: true });
writeFileSync(`${root}dist/dashboard-header.js`, out);
writeFileSync(`${root}dist/dashboard-header.sports.js`, sports);
console.log(`Built dist/dashboard-header.js (${(out.length / 1024).toFixed(1)} KB) and dashboard-header.sports.js (${(sports.length / 1024).toFixed(1)} KB)`);

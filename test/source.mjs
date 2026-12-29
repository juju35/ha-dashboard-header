// The card source the tests evaluate: src/ assembled into one classic script as scripts/build.mjs does
// (scripts/bundle.mjs), placeholders (__VERSION__ and the like) left as they are.
import { bundle, sportsFactory } from "../scripts/bundle.mjs";

export const source = bundle("src/index.js");
// by former file name, for loaders that took one
export const sources = { "dashboard-header.js": source };
// The pictures of the sports, a file of their own: the function it exports.
export const sports = sportsFactory();

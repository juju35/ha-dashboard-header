// Evaluates the bundled card source (test/source.mjs) (a classic script, bundled as is by scripts/build.mjs) in a sandbox with minimal
// DOM stand-ins and returns its test hooks (window.dashboardHeader). No dependency, no browser.
import vm from "node:vm";
import { source } from "./source.mjs";


export const load = ({ filename, extra = {} } = {}) => {
  const registry = new Map();
  class HTMLElement {
    attachShadow() {
      this.shadowRoot = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
      return this.shadowRoot;
    }
  }
  const sandbox = {
    HTMLElement,
    CustomEvent: class {},
    Event: class {
      constructor(type) {
        this.type = type;
      }
    },
    dispatched: [],
    dispatchEvent(ev) {
      sandbox.dispatched.push(ev.type);
    },
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    console: { info() {}, warn() {} },
    customElements: { get: (t) => registry.get(t), define: (t, c) => registry.set(t, c) },
    document: { querySelector: () => null, createElement: () => ({}), visibilityState: "hidden" },
    location: { pathname: "/dashboard-home/0", search: "" },
    history: { pushState() {} },
    requestAnimationFrame: () => 0,
    addEventListener() {},
    scrollY: 0,
    URL,
    ...extra,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, filename ? { filename } : undefined);
  return { ...sandbox.dashboardHeader, sandbox, dispatched: sandbox.dispatched, Banner: registry.get("dashboard-header-banner") };
};

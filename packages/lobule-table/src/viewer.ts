/**
 * The element slidesim draws with, and what this table is allowed to say to it.
 *
 * `<slidesim-viewer>` is a custom element built by slidesim and taken from one of its releases.
 * It is not a package of this repository and it is not on the registry: it arrives as a script
 * beside the wasm it drives, which is why everything here goes through one narrow door. A table
 * sets a handful of attributes and reads a handful of events, and nothing else of that element's
 * surface is used, so an upgrade of slidesim is a change in one file.
 */

/** Where the files of a slidesim release are served from, under the public folder. */
export const SLIDESIM_PATH = "slidesim/";

/** The attributes this table sets. The element has many more; these are the ones on the glass. */
export interface ViewerState {
  /** What the colours of the mesh stand for. */
  readonly vars: string;
  /** Where the cut through the slab is, as the element writes it: `z:150`. */
  readonly slice: string | undefined;
  /** How far into the run, in the element's own units. */
  readonly time: string;
  /** A slab, rather than a flat sheet. */
  readonly solid: boolean;
  /** The light of the room: a table is a bright screen in a bright hall. */
  readonly theme: "light" | "dark";
}

export interface Viewer {
  readonly element: HTMLElement;
  /** Put the state of the objects on the element. Setting an attribute it already has is free. */
  update(state: ViewerState): void;
  /** The variables this run actually holds, once it has opened. Empty until then. */
  variables(): readonly string[];
  /** Runs `listener` whenever the element says something changed under a visitor's own hand. */
  listen(listener: (what: string, value: string) => void): void;
}

/** What the element dispatches, each with one string in `detail[0]`. */
const EVENTS = ["open", "vars", "pins", "slice", "time", "view", "mode"] as const;

/**
 * Load the element of a release, once.
 *
 * The script defines the custom element when it runs, so this waits for the name to be defined
 * rather than for the script tag's `load`: a second table on the same page then costs nothing,
 * and a page which already carries the element does not load it twice.
 */
export async function loadViewer(assets: URL): Promise<void> {
  if (customElements.get("slidesim-viewer") !== undefined) return;
  const source = new URL(`${SLIDESIM_PATH}viewer/slidesim-viewer.js`, assets);
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = source.href;
    script.addEventListener("error", () => {
      reject(new Error(`the viewer of slidesim is not at ${source.href}`));
    });
    document.head.append(script);
    // The element is defined by the module, which resolves after the tag has loaded.
    void customElements.whenDefined("slidesim-viewer").then(() => resolve());
  });
}

/**
 * True while this machine can draw a mesh at all.
 *
 * `navigator.gpu` is the API, not an answer: a browser carries it and still has no adapter to
 * give, which is what a machine with no GPU, a driver the browser refuses, or a headless Chrome
 * does. Asking for the adapter is the only question with a true answer, and it is the question
 * the viewer itself will ask a moment later.
 *
 * Reading the API alone is worse than not checking: the table decides it can draw, says it is
 * meshing the lobule, and then waits on a viewer which never gets a canvas. Nobody is told
 * anything, and a surface which says "one moment" for an hour is the empty table this
 * application exists to avoid.
 */
export async function hasWebgpu(): Promise<boolean> {
  const gpu = (navigator as {gpu?: {requestAdapter: () => Promise<unknown>}}).gpu;
  if (gpu === undefined) return false;
  try {
    return (await gpu.requestAdapter()) !== null;
  } catch {
    // A browser which throws here is a browser which cannot draw either.
    return false;
  }
}

/**
 * True while this page may use the shared memory the kernels need.
 *
 * The solve runs in workers over one buffer they all see. A browser only hands that out to a
 * page served with `Cross-Origin-Opener-Policy: same-origin` and
 * `Cross-Origin-Embedder-Policy: require-corp`, so a table served without them can show a
 * finished run but cannot compute one.
 */
export function isIsolated(): boolean {
  return globalThis.crossOriginIsolated === true;
}

/**
 * What the viewer is told to leave out, injected into its shadow root.
 *
 * `<slidesim-viewer>` is the element of a demo page as well as of this table. In `live` mode it
 * draws its own controls beside the mesh: a 280 pixel column of form fields, in English only,
 * which is how somebody drives it with a mouse. On a table that column is wrong twice. It lies
 * across the left edge of the surface, where the furniture of the table already is, so what a
 * visitor presses there is a form nobody translated and nothing can read aloud. And a table is
 * driven by the objects on it: a second set of controls on the glass says the objects are not
 * the way to drive it.
 *
 * So the mesh is kept and the controls are not. Its layout is a grid of a fixed column and the
 * rest; taking the column out of the grid is the whole change, and the mesh keeps the sizing it
 * was written with. Nothing is repositioned: the mesh reads its own width through a container
 * query, and an element moved out from under that would lay itself out against the wrong box.
 *
 * Two elements of the viewer carry `live`, its own root and the grid inside it. The rule below
 * matches both, which costs nothing: a grid template on the root, which is not a grid, does not
 * apply. Matching both is also what keeps this working if the two ever swap places.
 *
 * This reaches into another project's element, which is why it is here, in the one file that
 * talks to it: an upgrade of slidesim is read in one place rather than hunted through the tree.
 */
const WITHOUT_ITS_OWN_CONTROLS = `
  .panel { display: none !important; }
  .live { grid-template-columns: minmax(0, 1fr) !important; }
`;

/**
 * Take the viewer's own controls off the glass.
 *
 * The shadow root is open, so a style of ours goes in beside its own. It is applied as soon as
 * the root is there, and again when it appears: the element builds its root when it upgrades,
 * which can be after this call.
 */
function keepOnlyTheMesh(element: HTMLElement): void {
  const apply = (): boolean => {
    const root = element.shadowRoot;
    if (root === null) return false;
    if (root.querySelector("style[data-tui-lobule]") !== null) return true;
    const style = document.createElement("style");
    style.setAttribute("data-tui-lobule", "");
    style.textContent = WITHOUT_ITS_OWN_CONTROLS;
    root.appendChild(style);
    return true;
  };
  if (apply()) return;
  // The element has not upgraded yet. Ask again on the next frames rather than once: a style
  // which never arrives leaves a form on the table, and there is nothing to wait on.
  let tries = 0;
  const again = (): void => {
    if (apply() || (tries += 1) > 120) return;
    window.requestAnimationFrame(again);
  };
  window.requestAnimationFrame(again);
}

/**
 * Put the element on the page.
 *
 * `live` is the lobule meshed and solved here while somebody turns it; `result` is a run which
 * was finished elsewhere. A table prefers to compute, because that is what it is showing, and
 * falls back to the finished run on a machine which may not.
 */
export function createViewer(assets: URL, source: {live: boolean}): Viewer {
  const element = document.createElement("slidesim-viewer");
  const base = new URL(SLIDESIM_PATH, assets);
  if (source.live) element.setAttribute("live", base.href);
  else element.setAttribute("result", new URL("result.zarr", base).href);
  element.style.width = "100%";
  element.style.height = "100%";
  element.style.display = "block";
  keepOnlyTheMesh(element);

  let previous: Partial<Record<string, string>> = {};
  /** Set an attribute only where it changed: the element re-reads a mesh on every write. */
  const put = (name: string, value: string | undefined): void => {
    if (previous[name] === value) return;
    previous[name] = value;
    if (value === undefined) element.removeAttribute(name);
    else element.setAttribute(name, value);
  };

  let open: readonly string[] = [];
  const listeners: ((what: string, value: string) => void)[] = [];
  for (const name of EVENTS) {
    element.addEventListener(name, event => {
      const value = String((event as CustomEvent<unknown[]>).detail?.[0] ?? "");
      if (name === "open") open = value.split(",").filter(one => one !== "");
      for (const listener of listeners) listener(name, value);
    });
  }

  return {
    element,
    update(state) {
      put("theme", state.theme);
      put("vars", state.vars);
      put("time", state.time);
      put("view", state.solid ? "3d" : undefined);
      // A flat sheet has no depth, so the cut goes away with the slab rather than hanging on
      // at whatever value the object was last turned to.
      put("slice", state.solid ? state.slice : undefined);
    },
    variables: () => open,
    listen(listener) {
      listeners.push(listener);
    },
  };
}

import {defineConfig} from "vite";

/**
 * The two headers the lobule needs, on the development server and on the preview of the build.
 *
 * The kernels of slidesim solve in workers over one buffer they all see, and a browser hands
 * that buffer out only to a page which is cross-origin isolated. Without these the table can
 * still show a run which was finished elsewhere, but it cannot compute one, which is the thing
 * this table is for. Whatever serves the built application at a booth has to send them too,
 * and `docs/table.md` says so.
 */
const ISOLATION = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
};

export default defineConfig({
  base: "./",
  server: {headers: ISOLATION},
  preview: {headers: ISOLATION},
  build: {
    target: "es2022",
    // The viewer of slidesim is a script of its own, loaded at runtime from the assets of a
    // release. It is not bundled here and must not be: it is built by that repository, against
    // the wasm beside it, and a copy of it rolled into this bundle would be a second one.
    rollupOptions: {},
  },
});

# Agent instructions

Guidance for coding agents working in this repository. The human-facing documentation is the
site under `docs/`; this file is the short version plus the rules an agent cannot read off the
code.

`CLAUDE.md` is a symlink to this file.

## What this repository is

`tui-lobule` is the tangible table application of the liver lobule: the simulation and the
viewer of [slidesim](https://github.com/matthiaskoenig/slidesim) on a multitouch table. A
physical object on the glass is recognised by its marker, carries a value in its angle and acts
on what it lies next to. The input protocol is [TUIO](https://tuio.org/); a mouse implements the
same interface, so everything also runs on a laptop.

It is a sibling of [tui-pkpdsim](https://github.com/matthiaskoenig/tui-pkpdsim) and shares no
code with it. What they have in common is
[tui-core](https://github.com/matthiaskoenig/tui-core), which is published and versioned.

The repository is an npm workspace (`packages/*`, `apps/*`). Packages ship TypeScript source and
are consumed as source: one type check and one build for the whole tree. There is one
application, `apps/table`, and one table, `packages/lobule-table`.

## Commands

```bash
npm install            # and the slidesim release this application is pinned to
npm run dev            # table on 5173, TUIO simulator on 3344
npm run dev:app        # the table alone, on no tracker, which is the mouse
npm run table          # the table with the tracker and the markers of this exhibition
npm run simulator      # the simulator alone: tracker on 3333, control page on 3344
npm test               # vitest
npm run typecheck      # tsc --noEmit
npm run build          # the production bundle
npm run docs           # the documentation site, served
npm run docs:build     # the same, strict
```

One test file, one test:

```bash
npx vitest run test/release.test.ts
npx vitest run -t "the version of every workspace"
```

Flags go to the script, never to `npm run`, because npm keeps the flags of a command for
itself: `node scripts/dev.mjs --port 8080`. Every script of `package.json` is one such line with
its options written out, so nothing anybody types carries a `--`. `test/scripts.test.ts` keeps
that true.

What this table draws is not in the repository. The viewer, the wasm which meshes and solves a
lobule, and the cell model it steps are built by slidesim and travel as one archive of one of
its releases, which `npm install` takes. See [Development](docs/development.md).

## Architecture

Read `docs/development.md` for the full layout. The parts that take several files to see:

- **One input interface.** `@tui-core/input` reduces TUIO 2.0 and TUIO 1.1 to one `TableInput`:
  markers, positions as fractions of the sensor, and an angle that keeps counting past 2 pi
  (`turn`). `createMockTableInput` implements the same interface from mouse, touch and keyboard.
  An application never learns which input it is drawing. `openTableInput` decides.
- **One surface.** The table is drawn on 1920 by 1080 and scaled to the glass. The furniture of
  the page is in `rem`. A length in `px` in the page is a bug that only shows on other hardware.
- **The scene is a canvas, not an SVG.** Every table of `tui-pkpdsim` draws its own scene in
  SVG. This one does not: what a visitor looks at is `<slidesim-viewer>`, a WebGPU canvas of
  another project, lying under the scene so the cards of the objects draw over it. So this table
  uses the chrome of the kit (the band, the panel, the notes, the cards) and not its scene
  machinery.
- **Everything said to the viewer goes through one file.** `packages/lobule-table/src/viewer.ts`
  is the only place that knows the attributes and the events of `<slidesim-viewer>`. That
  element has many more of both than this table uses; an upgrade of slidesim is then a change in
  one file rather than a search.
- **The simulation is not built here.** It is pinned in `package.json` as a slidesim release and
  fetched by `scripts/assets.mjs`, checked against its `.sha256`. Nobody needs a Rust toolchain
  or wasi-sdk to run this application, and nothing in this tree can rebuild it.
- **The input layer, the kit and the simulator are not here.** They are
  [tui-core](https://github.com/matthiaskoenig/tui-core): `@tui-core/input`, `@tui-core/kit` and
  `@tui-core/simulator`, taken from the registry at a released version. That repository is the
  reference copy of the setup all three repositories share, so a workflow, a ruleset or the
  shape of this file changes there first. A change of the kit that type-checks there can still
  break a scene here, which is what the checks of this repository are for.
- **Dependency direction.** `packages/lobule-table` depends on `@tui-core/kit` and
  `@tui-core/input`. `apps/table` depends on the table.
- **The table and the simulator are two apps.** Neither carries the other: a table at an
  exhibition has no simulator in it. `npm run dev` starts one of each.
- **One version for the whole repository.** The root `package.json` and every workspace.
  `test/release.test.ts` fails when they disagree or when `release-notes/<version>.md` is
  missing.

## What the machine must give it

- **WebGPU.** Without it no mesh can be drawn at all. The table says so in the words of the
  visitor and keeps the rest of its furniture standing.
- **Cross-origin isolation.** The kernels solve in workers over one shared buffer, which a
  browser hands out only to a page served with `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: require-corp`. The development server and the preview send
  both; whatever serves the build at a booth has to as well. Without them a finished run can be
  shown but not computed, and the panel says why.

## Conventions

- Never use the em dash character. Use a plain dash.
- No attribution of agents anywhere: no `Co-Authored-By`, no "Generated with" line, badge or
  link in commit messages, pull requests, issues, code, comments, documentation or release
  notes.
- Never edit `CHANGELOG.md` or any generated file by hand.
- Our own libraries are used at their latest release. When `tui-core` or slidesim is released,
  bump it here right away rather than staying on an older one.
- A table application never shows a browser dialog. `alert`, `confirm` and `prompt` block the
  surface and there is no keyboard at a table to dismiss them.
- Every word a visitor reads comes from `text.ts`, in English, German and Spanish, at a child,
  adult and expert level. A string in the middle of a scene is a word that cannot be translated
  and cannot be read aloud.
- What is not needed at a glance is a note behind the element it belongs to, not another
  paragraph on the surface.
- The answer on the table stays until the next one arrives, and the reference state stays on
  screen when something fails. An empty table in front of an audience is the worst failure mode
  there is.
- Markdown carries no hard line wraps: a paragraph, a list item or a table row is one line.
- Everything runs on Linux, macOS and Windows. Start a command of a package as the script it is,
  with the running `node`, never through a shim of `node_modules/.bin`.

## Branches and releases

`develop` is the default branch and takes every change through a pull request; the rulesets in
`.github/rulesets/` reject a push straight to it. `main` tracks the latest release and is
fast-forwarded by the `sync-main` job of `ci.yml`, never by hand. The release procedure is
[Branches, the version and a release](docs/development.md#branches-the-version-and-a-release):
notes, version across every workspace, green checks, merge, then tag.

## Working style

- Reproduce a bug end to end, the way a visitor at the table would meet it, before fixing it.
- Lint, test failures and flakiness get fixed when seen, even when unrelated to the task.
- Prefer quality, simplicity, robustness and long-term maintainability over development cost.
- Be picky about the surface. If something looks off on the glass, fix it along the way.

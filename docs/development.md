# Development

The layout of the repository, how to run it on a laptop, and how a release is made.

## The layout

`tui-lobule` is an npm workspace. Packages ship TypeScript source and are consumed as source, so there is one type check and one build for the whole tree.

| Where | What |
| --- | --- |
| `apps/table` | The application a table runs: one page, one surface, the language and the level of the visitor, and the screen which says what is happening while the viewer loads |
| `packages/lobule-table` | The table itself: the objects, the words in three languages at three levels, and the one file which talks to the viewer |
| `scripts/` | `table.mjs` and `dev.mjs` start things, `assets.mjs` fetches the simulation, `bin.mjs` finds the script of a package's command |
| `test/` | What belongs to no package: the version of the repository, the shape of its commands, the archive of a release |
| `docs/` | This site |

The input layer, the kit and the simulator are not here. They are [tui-core](https://github.com/matthiaskoenig/tui-core) and come from the registry at a released version: `@tui-core/input`, `@tui-core/kit` and `@tui-core/simulator`. That repository is the reference copy of the setup this one, `tui-pkpdsim` and it share, so a workflow, a ruleset or the shape of `AGENTS.md` changes there first.

## The commands

```bash
npm install            # and the slidesim release this application is pinned to
npm run dev            # the table on 5173 and the TUIO simulator on 3344
npm run dev:app        # the table alone, on no tracker, which is the mouse
npm run table          # the table with the tracker and the markers of this exhibition
npm run simulator      # the simulator alone
npm test               # vitest
npm run typecheck      # tsc --noEmit
npm run build          # the production bundle
npm run docs           # this site, served
npm run docs:build     # the same, strict
```

Flags go to the script and never to `npm run`, because npm keeps the flags of a command for itself:

```bash
node scripts/dev.mjs --port 8080
```

Every script of `package.json` is one such line with its options written out, so nothing anybody types carries a `--`. `test/scripts.test.ts` keeps that true.

## The scene is a canvas

Every table of `tui-pkpdsim` draws its own scene in SVG. This one does not. What a visitor looks at is `<slidesim-viewer>`, a custom element of another project drawing a mesh with WebGPU. It lies **under** the scene, so the cards of the objects draw over the mesh rather than being hidden by it, and this table uses the chrome of the kit (the band of numbers, the panel, the notes, the cards) and not its scene machinery.

Everything said to that element goes through `packages/lobule-table/src/viewer.ts`. The element has many more attributes and events than this table uses; keeping the ones it does use in one file makes an upgrade of slidesim a change in one file rather than a search through the tree.

## The resources of a release

What this table draws is built by [slidesim](https://github.com/matthiaskoenig/slidesim): the viewer, the wasm which meshes and solves a lobule, the sbmlsim-core compiler, and the cell model it steps. Building that needs a Rust toolchain, wasi-sdk and the native dependencies of that project, which nobody at a booth is going to install, and a clone which carried the result would grow by all of it on every change.

So it travels as **one archive of one slidesim release**, named `slidesim-lobule-<version>.tar.gz`, checked against the `.sha256` beside it before anything is unpacked, and never committed. One archive rather than several, because the viewer and the wasm are built together and have to match.

The release is **pinned** in `package.json`:

```json
"slidesim": "v0.1.1"
```

Not the version of this repository: the two move for their own reasons, and the pin is what says which build of the viewer a given commit here was seen to work with. An application which followed the newest of somebody else's builds would change under the table with no commit saying so.

```bash
npm run assets           # take the archive of the pinned release
npm run assets:check     # say what is there and what is missing
npm run assets:released  # whether the pinned slidesim release carries the bundle at all
node scripts/assets.mjs --version v0.1.0   # try another release of slidesim
```

The `release` job runs `npm run assets:released` before it publishes anything, so a release of this application cannot be cut against a bundle which is not there. Without that check nothing would say so: the install of a clone falls back to writing the assets from a checkout, every check passes, and the surface at the booth comes up empty.

`npm install` runs it with `--if-missing`, so a second install costs nothing.

## Branches, the version and a release

`develop` is the default branch and takes every change through a pull request; the rulesets in `.github/rulesets/` reject a push straight to it. `main` tracks the latest release and is fast-forwarded by the `sync-main` job of `ci.yml`, never by hand.

A release, in order:

1. Write `release-notes/<version>.md`. The first line is `# Release notes for tui-lobule <version>`.
2. Set the version everywhere at once:

   ```bash
   npm version <version> --workspaces --include-workspace-root --no-git-tag-version
   ```

3. `npm run typecheck && npm test && npm run build && npm run docs:build`.
4. Open the pull request, let the checks go green, merge it.
5. Tag `develop` and push the tag. The `release` job builds the GitHub release from the notes and `sync-main` fast-forwards `main`.

`test/release.test.ts` fails when the root, a workspace and the notes disagree, so a half-done version bump does not reach a tag.

A tag can be neither moved nor deleted: a release which is wrong is followed by another release, not by a corrected tag.

# tui-lobule

A table you can touch, showing the liver lobule of [slidesim](https://github.com/matthiaskoenig/slidesim).

A lobule is the unit the liver is built from. Blood runs from the edge to the vein in the middle, and every cell along the way takes something out of it and puts something back. Put a physical object on a multitouch table and turn it: the lobule is meshed, the perfusion is solved on the mesh and a cell model is stepped at every node, in the browser, while your hand is on it. Nothing is precomputed, and no server computes anything.

The input is [TUIO](https://tuio.org/), the protocol of tangible surfaces. A mouse implements the same interface, so everything here runs on a laptop as well.

## What is on the table

[The liver lobule](lobule.md) is the one table of this application. Four objects drive it:

| Object | What it does |
| --- | --- |
| What is coloured | Which substance the colours of the mesh stand for: what the blood brings, what the cells make of it, and what leaves again |
| How deep to cut | Where the cut through the slab lies. A flat picture of a lobule is one slice out of many |
| When | How far into the hours of the run the picture is |
| Flat or solid | Whether the lobule lies flat as a sheet or stands up as a slab |

Each reads absolutely: the orientation of the object is the value, so an object put down the same way twice says the same thing, and the table between two visitors is the table the objects say it is rather than the one the last pair of hands left behind.

Every word is in English, German and Spanish, at a child, an adult and an expert level, and the table reads itself aloud. See [Languages and the voice](languages.md).

## Running it

- [Run on a table](table.md) at a booth, with a tracker and the markers of that exhibition.
- [Run the simulator](simulator.md) on a laptop, which is a tracker a table is developed against.
- [Development](development.md) for the layout of the repository and the release procedure.

## What the machine has to give it

The viewer needs **WebGPU**. The solve needs the shared memory a browser hands out only to a page which is **cross-origin isolated**, which means it was served with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. The development server and the preview of this repository send both; whatever serves the build at a booth has to as well.

A table which cannot have one of them says so plainly, in the language of the visitor, and keeps the rest of its furniture standing. An empty canvas in front of an audience is the worst failure mode there is.

## Where the simulation comes from

Not from this repository. The viewer, the wasm which meshes and solves, and the cell model are built by [slidesim](https://github.com/matthiaskoenig/slidesim) and travel as one archive of one of its releases, pinned in `package.json` and taken by `npm install`. Nobody needs a Rust toolchain or wasi-sdk to run this application.

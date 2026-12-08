# The liver lobule

The liver is built of pieces that all look much the same. One of them is a **lobule**: a small block of tissue with vessels at its corners and a vein down its middle. Blood arrives at the edge, runs inwards past the cells, and leaves through the vein. Every cell it passes takes something out of it and puts something back, and which cell does what depends on where it sits along that path.

That is what this table shows, and it shows it by computing it.

## What is actually running

The lobule is **meshed** from a handful of parameters, as a flat sheet or as a slab with depth. The **perfusion** is solved on that mesh: where the blood goes and how fast. At every node of the mesh a **cell model** is stepped through time, so each point of the tissue has its own chemistry, and the pattern across the lobule is the result rather than a picture of one.

All of it runs in the browser of the table, in WebAssembly, across as many workers as the machine has. There is no server. While somebody turns an object, the lobule is being computed under their hand.

## The four objects

| Object | What it does | What to try |
| --- | --- | --- |
| **What is coloured** | Chooses the substance the colours of the mesh stand for | Turn it and watch which parts of the lobule light up. Some substances are highest where the blood arrives, others where it leaves |
| **How deep to cut** | Moves the cut through the slab | Stand the lobule up first, then cut at another depth. The pattern is not the same all the way through |
| **When** | Walks through the hours of the run | Turn it from the beginning and watch the pattern settle |
| **Flat or solid** | Lays the lobule flat as a sheet, or stands it up as a slab | A sheet is one layer. A slab is the tissue as it is, and has somewhere to cut |

A finger resting on an object opens the note behind it, which says what that object is in the body rather than what it does on the glass.

## Reading the colours

The mesh is coloured by one substance at a time, and the band at the edge says which. The two ends of the path have names worth knowing:

- **Periportal** is where the blood arrives, at the edge of the lobule. It is the richest in oxygen.
- **Pericentral** is the vein in the middle, where the blood leaves. It has the least.

Many of the differences across a lobule follow that gradient, which is why the colours so often run from the edge inwards rather than in patches.

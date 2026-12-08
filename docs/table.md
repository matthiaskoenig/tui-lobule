# Run on a table

A table is a multitouch surface, a tracker which reads the objects on it, and a browser showing one page. This page is what to set up at a booth.

```bash
npm install
npm run build
npm run table
```

`npm run table` starts the application against the tracker and the marker ids of this exhibition. Both are written out in the script of `package.json`, so nothing anybody types carries a `--`:

```json
"table": "node scripts/table.mjs --tuio 10.0.0.20:3343 --ids 5,6,11,12"
```

To change either, edit that line or start the script yourself with its own options:

```bash
node scripts/table.mjs --tuio 10.0.0.20:3343 --ids 5,6,11,12 --preview
```

## The marker ids

A table reads its four objects from four markers, in the order the objects are listed: what is coloured, how deep to cut, when, and flat or solid. `--ids 5,6,11,12` says that the first object of the table is marker 5, the second is 6, and so on. Where no ids are given the table is numbered from 1, which is what the simulator and the mouse give.

## The two headers

The lobule is solved in workers which share one buffer, and a browser hands that buffer out only to a page which is **cross-origin isolated**. Whatever serves the built application has to send:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

`npm run preview` and the development server send them already. A plain static file server usually does not, and a table served without them will show a finished run rather than computing one, and will say so in the panel.

In nginx:

```nginx
add_header Cross-Origin-Opener-Policy same-origin;
add_header Cross-Origin-Embedder-Policy require-corp;
```

## WebGPU

The viewer draws the mesh with WebGPU. A browser without it cannot draw the lobule at all, and the table says so in the language of the visitor rather than showing an empty canvas. Any current Chrome on Linux, macOS or Windows has it; check `chrome://gpu` on the machine of the booth before the doors open.

## The screen

Everything is laid out on 1920 by 1080 and scaled to the glass, so the table looks the same on a 55 inch surface as on a laptop. Run the browser full screen with no toolbar; a table is not a window.

# tui-lobule
[![release](https://img.shields.io/github/v/release/matthiaskoenig/tui-lobule?color=2f6fd0)](https://github.com/matthiaskoenig/tui-lobule/releases)
[![ci](https://github.com/matthiaskoenig/tui-lobule/actions/workflows/ci.yml/badge.svg)](https://github.com/matthiaskoenig/tui-lobule/actions/workflows/ci.yml)
[![documentation](https://github.com/matthiaskoenig/tui-lobule/actions/workflows/docs.yml/badge.svg)](https://github.com/matthiaskoenig/tui-lobule/actions/workflows/docs.yml)
[![Documentation](https://img.shields.io/badge/docs-tui--lobule-3f51b5.svg)](https://matthiaskoenig.github.io/tui-lobule)
[![TUIO](https://img.shields.io/badge/TUIO-1.1%20%7C%202.0-00897b.svg)](https://tuio.org/)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](https://opensource.org/license/MIT)

## Overview

A table you can touch, showing the liver lobule of [slidesim](https://github.com/matthiaskoenig/slidesim). A lobule is the unit the liver is built from: blood runs from the edge to the vein in the middle, and every cell along the way takes something out of it and puts something back. Put a physical object on a multitouch table and turn it, and the lobule is meshed, the perfusion solved and a cell model stepped at every node, in the browser, while your hand is on it. Nothing is precomputed and no server computes anything.

The input is [TUIO](https://tuio.org/), the protocol of tangible surfaces. A mouse implements the same interface, so everything runs on a laptop as well.

Four objects: what is coloured on the mesh, how deep the cut through the slab goes, when in the run the picture is, and whether the lobule lies flat as a sheet or stands up as a slab. The table speaks English, German and Spanish, at three levels, and reads itself aloud.

**Documentation: [matthiaskoenig.github.io/tui-lobule](https://matthiaskoenig.github.io/tui-lobule)** - what the table is, how to run one at a booth or on a laptop, and how the repository is put together.

## How to cite

If you use `tui-lobule` please cite the repository:

> König, M. (2026). *tui-lobule: a tangible table application of the liver lobule* [Computer software]. https://github.com/matthiaskoenig/tui-lobule

```bibtex
@software{konig_tui_lobule,
  author    = {König, Matthias},
  title     = {tui-lobule: a tangible table application of the liver lobule},
  year      = {2026},
  publisher = {GitHub},
  url       = {https://github.com/matthiaskoenig/tui-lobule},
}
```

## License

* Source code: [MIT](https://opensource.org/license/MIT)
* Documentation: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
* The simulation, the viewer and the cell model: the license of [slidesim](https://github.com/matthiaskoenig/slidesim), which builds them

## Funding

Matthias König is supported by the German Research Foundation (DFG) within the Research Unit Programme FOR 5151 "QuaLiPerF (Quantifying Liver Perfusion-Function Relationship in Complex Resection - A Systems Medicine Approach)" by grant number 436883643 and by grant number 465194077 (Priority Programme SPP 2311, Subproject SimLivA).

Matthias König was supported by the Federal Ministry of Education and Research (BMBF, Germany) within the research network Systems Medicine of the Liver (**LiSyM**, grant number 031L0054).

© 2026 [Matthias König](https://livermetabolism.com)

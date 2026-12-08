/**
 * The archive of slidesim this application is built on.
 *
 * What a visitor sees here is built by another repository: the viewer, the wasm which meshes
 * and solves a lobule, and the cell model it steps. None of that is in this tree, and none of
 * it can be rebuilt without a Rust toolchain and wasi-sdk, so it travels as one archive of a
 * slidesim release which `npm install` takes. These are the rules that archive is asked for by,
 * and they are pure: nothing here reaches the network.
 */

import {describe, expect, it} from "vitest";

import {PARTS, archiveName, parseOptions} from "../scripts/assets.mjs";

describe("the archive of a slidesim release", () => {
  it("is named for the release it belongs to", () => {
    expect(archiveName("lobule", "v0.1.1")).toBe("slidesim-lobule-v0.1.1.tar.gz");
    expect(archiveName("lobule", "1.0.0")).toBe("slidesim-lobule-1.0.0.tar.gz");
  });

  // One archive and not several: everything this application needs out of slidesim is built by
  // the same job of that repository and has to match. A viewer taken from one release beside a
  // wasm taken from another is not a thing anybody should be able to assemble by accident.
  it("is one archive, because the viewer and the wasm have to match", () => {
    expect(PARTS.map(part => part.id)).toEqual(["lobule"]);
  });

  it("is unpacked into one folder of the application, and reaches above it nowhere", () => {
    for (const part of PARTS) {
      expect(part.folders).toEqual(["slidesim"]);
      for (const file of part.must) {
        expect(file.startsWith("slidesim/")).toBe(true);
        expect(file).not.toContain("..");
      }
    }
  });

  // One per thing that can be missing on its own, so a half-written build of slidesim is found
  // by `npm install` rather than by somebody standing at the glass.
  it("names the viewer, the kernels, the compiler and the cell model", () => {
    const must = PARTS.flatMap(part => part.must);
    expect(must).toContain("slidesim/viewer/slidesim-viewer.js");
    expect(must).toContain("slidesim/slidesim.wasm");
    expect(must).toContain("slidesim/pool.mjs");
    expect(must).toContain("slidesim/sbmlsim-core/compile.mjs");
    expect(must).toContain("slidesim/compiler.wasm");
    expect(must).toContain("slidesim/mathlib.wasm");
    expect(must).toContain("slidesim/spt_liver_cell.xml");
  });
});

describe("the options of the command", () => {
  it("fetch, unless told to pack or to check what is there", () => {
    expect(parseOptions([]).command).toBe("fetch");
    expect(parseOptions(["pack"]).command).toBe("pack");
    expect(parseOptions(["check"]).command).toBe("check");
  });

  // The pin lives in `package.json`, and this is how a person overrides it for one run while
  // trying a build of slidesim which is not the pinned one.
  it("read the release to take, and where to put it", () => {
    const options = parseOptions(["--version", "0.3.0", "--quiet"]);
    expect(options.release).toBe("0.3.0");
    expect(options.quiet).toBe(true);
  });

  // `npm install` runs this, and an install which fetched 30 MB again on every run would be a
  // clone nobody waits for twice.
  it("read the one an install uses", () => {
    expect(parseOptions(["--if-missing"]).ifMissing).toBe(true);
  });

  it("refuse what they cannot read", () => {
    expect(() => parseOptions(["--nonsense"])).toThrow();
  });
});

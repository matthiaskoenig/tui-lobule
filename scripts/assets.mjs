/**
 * The resources this application is built on, which are not in this repository.
 *
 * What a visitor looks at here is built by slidesim: the viewer, the wasm which meshes and
 * solves a lobule in the browser, and the cell model it steps. Building that needs a Rust
 * toolchain, wasi-sdk and the native dependencies of that project, and a clone which carried
 * the result would grow by all of it on every change. So it travels as one archive of a
 * slidesim release, pinned in `package.json`, checked against its `.sha256` before anything is
 * unpacked, and never committed.
 *
 * Usage:
 *   node scripts/assets.mjs [--version <v>] [--if-missing] [--quiet]
 *   node scripts/assets.mjs check
 *   node scripts/assets.mjs pack
 */

import {createHash} from "node:crypto";
import {execFile} from "node:child_process";
import {mkdir, mkdtemp, readFile, rm, stat, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";
import {promisify} from "node:util";

const run = promisify(execFile);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Where the application looks for them, which is what a release carries. */
// Where the application serves them from: `apps/table/public/assets/slidesim/...` is
// `assets/slidesim/...` to the page, which is what `apps/table/src/main.ts` hands the viewer and
// what `.gitignore` keeps out of the repository. The folder of a part is the folder inside this
// one, so an archive is unpacked with one `tar -x` and nothing is moved afterwards.
const PUBLIC = join(root, "apps", "table", "public", "assets");

/**
 * The repository the archive comes from, which is not this one.
 *
 * What this table draws is built by slidesim: the viewer, the wasm which meshes and solves a
 * lobule in the browser, and the cell model it steps. Building those needs a Rust toolchain,
 * wasi-sdk and the native dependencies of that project, which nobody at a booth is going to
 * install, so this repository takes them from a release of slidesim instead. The release is
 * pinned in `package.json`, because an application which followed the newest of somebody else's
 * builds would change under the table without a commit saying so.
 */
const REPOSITORY = "matthiaskoenig/slidesim";

/**
 * The two archives, and enough of what is in each to say whether it is there. A table reads
 * more files than these; what is listed is one per thing that can be missing on its own, so a
 * half-written export is found here rather than by a visitor.
 */
/**
 * The one archive, and enough of what is in it to say whether it is there.
 *
 * This application reads more files than these; what is listed is one per thing that can be
 * missing on its own, so a half-written build of slidesim is found here rather than by a
 * visitor standing at the glass.
 */
export const PARTS = [
  {
    id: "lobule",
    what: "the viewer, the wasm which solves a lobule, and the cell model it steps",
    folders: ["slidesim"],
    must: [
      // The viewer, which is the element this application puts on the surface.
      "slidesim/viewer/slidesim-viewer.js",
      // The glue and the kernels behind `live` mode, which is what meshes and solves.
      "slidesim/slidesim.mjs",
      "slidesim/pool.mjs",
      "slidesim/kernel-worker.mjs",
      "slidesim/slidesim.wasm",
      // sbmlsim-core, which compiles the cell model and steps it.
      "slidesim/sbmlsim-core/compile.mjs",
      "slidesim/sbmlsim-core/kernel.mjs",
      "slidesim/compiler.wasm",
      "slidesim/mathlib.wasm",
      // The cell model itself, which is the biology of the thing.
      "slidesim/spt_liver_cell.xml",
    ],
  },
];

/**
 * The release of slidesim this application is built against.
 *
 * Not the version of this repository: the two move for their own reasons, and the pin is what
 * says which build of the viewer and the wasm a given commit here was seen to work with.
 */
async function version() {
  const manifest = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  const pinned = manifest.slidesim;
  if (typeof pinned !== "string" || pinned === "") {
    throw new Error("package.json names no `slidesim` release for this application to take.");
  }
  return pinned;
}

/**
 * What the archive of a slidesim release is called.
 *
 * One archive, not two: everything this application needs out of slidesim is built by the same
 * job of that repository and travels together, and a viewer which does not match the wasm
 * beside it is not a thing anybody wants to assemble by hand.
 */
export function archiveName(id, release) {
  return `slidesim-${id}-${release}.tar.gz`;
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/** Which files of a part are not where the application looks for them. */
async function absent(part) {
  const missing = [];
  for (const file of part.must) {
    if (!(await exists(join(PUBLIC, ...file.split("/"))))) missing.push(file);
  }
  return missing;
}

export function parseOptions(argv) {
  const options = {command: "fetch", out: root, ifMissing: false, quiet: false};
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "pack" || flag === "check" || flag === "fetch" || flag === "released") {
      options.command = flag;
    }
    else if (flag === "--if-missing") options.ifMissing = true;
    else if (flag === "--quiet") options.quiet = true;
    else if (flag === "--version" || flag === "--out" || flag === "--url") {
      index += 1;
      const value = argv[index];
      if (value === undefined) throw new Error(`${flag} needs a value.`);
      if (flag === "--version") options.release = value;
      else if (flag === "--out") options.out = resolve(value);
      else options.url = value;
    } else if (flag === "--help" || flag === "-h") options.help = true;
    else throw new Error(`Unknown option "${flag}". Try --help.`);
  }
  return options;
}

function usage() {
  process.stdout.write([
    "What this table draws, which slidesim builds: the viewer, the wasm and the cell model.",
    "",
    "  npm run assets                       take them from the pinned slidesim release",
    "  npm run assets:pack                  pack what this checkout has, for a slidesim release",
    "  node scripts/assets.mjs <options>    the same with options, said to the script itself",
    "",
    "  --version <v>      the slidesim release to take them from (default: the pin)",
    "  --url <base>       where the archives are, for a release which is not on GitHub yet",
    "  --if-missing       do nothing where they are already there, which is what install does",
    "  --quiet            say nothing unless something is wrong",
    "  --out <dir>        where `pack` writes the archives (default: the root of the repository)",
    "  --help             this text",
    "",
  ].join("\n"));
}

/** The sha256 of a file, as a release says it beside the archive itself. */
async function digest(path) {
  return createHash("sha256").update(await readFile(path)).digest("hex");
}

async function pack(options) {
  const release = options.release ?? await version();
  await mkdir(options.out, {recursive: true});
  const written = [];
  for (const part of PARTS) {
    const missing = await absent(part);
    if (missing.length > 0) {
      throw new Error(
        `This checkout cannot pack ${part.what}: ${missing.length} of them are missing, `
        + `starting with ${missing[0]}.\n`
        + "  An archive of a release carries all of it, so it is packed where everything is "
        + "there: a slidesim checkout which has run its browser build, "
        + "see docs/development.md.");
    }
    const archive = join(options.out, archiveName(part.id, release));
    // The folders are packed as the application holds them, so unpacking is one `tar -x` into
    // the public folder and nothing has to be moved afterwards.
    await run("tar", ["-czf", archive, "-C", PUBLIC, ...part.folders]);
    const sum = await digest(archive);
    await writeFile(`${archive}.sha256`, `${sum}  ${archiveName(part.id, release)}\n`);
    const size = (await stat(archive)).size;
    written.push({archive, size});
    process.stdout.write(
      `  ${archiveName(part.id, release)}  ${(size / 1e6).toFixed(1)} MB  ${sum.slice(0, 12)}\n`);
  }
  process.stdout.write(
    `\n  Upload them to the release of ${release}, with their sha256 files beside them:\n`
    + `    gh release upload ${release} ${written.map(one => one.archive).join(" ")} `
    + `${written.map(one => `${one.archive}.sha256`).join(" ")}\n\n`);
}

/** Where the archives of a release are, which is the release of this repository by default. */
function baseUrl(options, release) {
  return options.url ?? `https://github.com/${REPOSITORY}/releases/download/${release}`;
}

async function download(url, to) {
  const answer = await fetch(url, {redirect: "follow"});
  if (!answer.ok) {
    const failed = new Error(`${url}: HTTP ${answer.status}`);
    failed.status = answer.status;
    throw failed;
  }
  await writeFile(to, Buffer.from(await answer.arrayBuffer()));
}

/** The sha256 a release says the archive has, or nothing where it says none. */
async function published(url) {
  try {
    const answer = await fetch(`${url}.sha256`, {redirect: "follow"});
    if (!answer.ok) return undefined;
    const [sum] = (await answer.text()).trim().split(/\s+/u);
    return /^[0-9a-f]{64}$/u.test(sum ?? "") ? sum : undefined;
  } catch {
    return undefined;
  }
}

async function take(part, options, release, say) {
  const url = `${baseUrl(options, release)}/${archiveName(part.id, release)}`;
  const folder = await mkdtemp(join(tmpdir(), "tui-lobule-"));
  const archive = join(folder, archiveName(part.id, release));
  try {
    say(`  taking ${part.what} of ${release}`);
    try {
      await download(url, archive);
    } catch (error) {
      // A release which carries none of this is one from before they travelled with a release,
      // or a version which was never released at all. Both are written from a checkout.
      if (error?.status === 404) {
        throw new Error(
          `The release of ${release} carries no archive of ${part.what}: ${url} is not there.\n`
          + "  They are built by slidesim and travel with one of its releases, which is what\n"
          + `  the "slidesim" line of package.json pins, see docs/development.md.`);
      }
      throw error;
    }
    const wanted = await published(url);
    if (wanted !== undefined) {
      const got = await digest(archive);
      if (got !== wanted) {
        throw new Error(
          `${url} is not what the release says it is: the sha256 of what arrived is ${got} and `
          + `the release says ${wanted}. Nothing was unpacked.`);
      }
    }
    await mkdir(PUBLIC, {recursive: true});
    try {
      await run("tar", ["-xzf", archive, "-C", PUBLIC]);
    } catch (error) {
      // Linux, macOS and Windows 10 and later all carry tar; a machine without it is told so
      // rather than left with "spawn tar ENOENT".
      if (error?.code === "ENOENT") {
        throw new Error(
          "tar is what unpacks an archive of the release, and this machine has none. Windows 10 "
          + "and later\n  carry it as tar.exe; a Linux without it installs it from its own "
          + "packages.");
      }
      throw error;
    }
    const missing = await absent(part);
    if (missing.length > 0) {
      throw new Error(
        `${archiveName(part.id, release)} does not carry ${part.what} of this version: `
        + `${missing[0]} is still missing after unpacking it.`);
    }
    say(`  ${part.what}: there`);
  } finally {
    await rm(folder, {recursive: true, force: true});
  }
}

async function fetchParts(options) {
  const release = options.release ?? await version();
  const say = options.quiet ? () => undefined : line => process.stdout.write(`${line}\n`);
  const wanted = [];
  for (const part of PARTS) {
    const missing = await absent(part);
    // An install which has them says nothing: it is run on every change of a dependency, and
    // what it would say is that nothing happened.
    if (options.ifMissing && missing.length === 0) continue;
    wanted.push(part);
  }
  if (wanted.length === 0) return;
  if (options.ifMissing) {
    process.stdout.write(
      `tui-lobule: taking ${wanted.map(part => part.what).join(" and ")} from the release of `
      + `${release}.\n  They are tens of megabytes and this is done once.\n`);
  }
  for (const part of wanted) await take(part, options, release, say);
}

async function check() {
  let whole = true;
  for (const part of PARTS) {
    const missing = await absent(part);
    whole = whole && missing.length === 0;
    process.stdout.write(missing.length === 0
      ? `  ${part.what}: there\n`
      : `  ${part.what}: ${missing.length} missing, starting with ${missing[0]}\n`);
  }
  if (!whole) {
    process.stdout.write("\n  Run \"npm run assets\" to take them from the release.\n");
    process.exitCode = 1;
  }
}

/**
 * Whether the slidesim release this application is pinned to carries what it needs.
 *
 * The resources of this table are not on its own releases: they are built by slidesim and
 * travel with one of its releases, which the `slidesim` line of `package.json` pins. So a
 * release of this application can be cut against a bundle which is not there, and nothing
 * would say so until somebody cloned the tag at a booth: the install falls back to a checkout
 * and the surface comes up empty.
 *
 * The release job asks this first, so that cannot be released.
 */
async function released(options) {
  const release = options.release ?? (await version());
  let bad = 0;
  for (const part of PARTS) {
    const url = `${baseUrl(options, release)}/${archiveName(part.id, release)}`;
    const answer = await fetch(url, {method: "HEAD", redirect: "follow"});
    const sum = await published(url);
    if (!answer.ok || sum === undefined) {
      bad += 1;
      process.stderr.write(
        `\nThe slidesim release ${release} does not carry ${part.what}.\n\n`
        + `${answer.ok ? "" : `  missing  ${archiveName(part.id, release)}\n`}`
        + `${sum === undefined ? `  missing  ${archiveName(part.id, release)}.sha256\n` : ""}`
        + `\n  ${url}\n\n`
        + "  An install of this application takes that archive and checks it against that sum.\n"
        + "  Without both, a clone of a release of this table is not a table: it installs, and\n"
        + "  it shows an empty surface. Release the bundle from slidesim, or pin a release\n"
        + "  which carries it, see docs/development.md.\n\n");
    } else {
      process.stdout.write(`the slidesim release ${release} carries ${part.what}\n`
        + `  ${archiveName(part.id, release)}\n`
        + `  ${archiveName(part.id, release)}.sha256  ${sum.slice(0, 12)}\n`);
    }
  }
  return bad === 0 ? 0 : 1;
}

export async function main(argv = process.argv.slice(2)) {
  const options = parseOptions(argv);
  if (options.help) {
    usage();
    return;
  }
  if (options.command === "pack") await pack(options);
  else if (options.command === "check") await check();
  else if (options.command === "released") return released(options);
  else await fetchParts(options);
  return 0;
}

/** Whether this is the install of a checkout rather than somebody asking for the resources. */
function installing(argv) {
  return argv.includes("--if-missing");
}

// Only as a command: the parts above are read by the tests of the repository.
if (process.argv[1] !== undefined
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  // The checks of the repository need none of this and run on every push, so an install there
  // does not pull 50 MB it will not open. A machine of a booth has no CI in its environment.
  if (installing(argv) && process.env["CI"] !== undefined && process.env["CI"] !== "") {
    process.stdout.write("tui-lobule: the resources of the release are not taken in CI.\n");
  } else {
    try {
      // The command says whether it found what it was looking for, and that is the answer the
      // release job of the workflow reads.
      process.exitCode = (await main(argv)) ?? 0;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      process.stderr.write(`assets: ${reason}\n`);
      // An install which cannot reach the release is not a broken install: it is a checkout
      // which has to be told once, so what went wrong is said and the install carries on.
      if (installing(argv)) {
        process.stderr.write(
          "  The table needs them to start. Run \"npm run assets\" once the machine is on the "
          + "network,\n  or build them from a slidesim checkout: see docs/development.md.\n");
      } else {
        process.exitCode = 1;
      }
    }
  }
}

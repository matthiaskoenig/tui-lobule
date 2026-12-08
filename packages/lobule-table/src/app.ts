/**
 * The lobule on the glass.
 *
 * Every other table of this collection draws its own scene in SVG. This one does not: what a
 * visitor is looking at is a WebGPU canvas belonging to slidesim, meshed and solved in this
 * page, and the table's work is to put the objects of the surface onto that element and the
 * furniture of the kit around it. So the scene machinery of the kit is unused here and its
 * chrome is not: the band of numbers, the panel, the notes and the cards of the objects are the
 * same as on any other table, which is the point of having a kit at all.
 *
 * The canvas lies under the scene, so the cards of the objects draw over the mesh rather than
 * being hidden by it.
 */

import {
  createChrome, createInfo, createReadout, createTokenLayer, driveHint, formatNumber,
  languageOptions, LEVELS, pointerPoints, surfaceViewport, words,
} from "@tui-core/kit";
import type {ChoiceGroup, TableApp, TableHost, TokenCard, Voice} from "@tui-core/kit";
import {
  markersOn, openTableInput, rolesOn, unassignedMarkers, valuesFromTokens,
} from "@tui-core/input";
import type {TableSnapshot, TableToken, TokenRole} from "@tui-core/input";

import {DEPTH_MAX, HOURS, LOBULE_MARKERS, lobuleRoles} from "./roles.ts";
import {LOBULE_TEXT} from "./text.ts";
import type {LobuleCopy, LobuleFacts} from "./text.ts";
import {createViewer, hasWebgpu, isIsolated, loadViewer} from "./viewer.ts";

/**
 * What the band of the edge shows.
 *
 * Numbers only, which is what the band is for. What is being coloured is a name rather than a
 * number, so it is said in the sentence of the panel and on the card of its own object.
 */
interface LobuleReadout {
  /** Where the cut is, in micrometres, and zero while the lobule lies flat. */
  readonly depth: number;
  readonly time: number;
}

/** The variable of a run which is shown before anybody has turned anything. */
const FIRST_VARIABLE = "";

export const lobuleTable: TableApp = async (host: TableHost): Promise<void> => {
  const voice = host.voice;
  const copy = voice.pick(LOBULE_TEXT);

  // Why this is checked before anything is loaded: a machine with no WebGPU cannot draw a mesh
  // at all, and 6 MB of viewer and 30 MB of wasm fetched to say so is 30 MB wasted in front of
  // somebody waiting. An empty canvas is the worst thing a table can show, so it says what is
  // wrong in the words of the visitor and leaves the rest of the furniture standing.
  if (!(await hasWebgpu())) {
    showTrouble(host, voice.say(copy.trouble.noWebgpu));
    return;
  }

  host.progress(copy.trouble.starting);
  try {
    await loadViewer(host.assets);
  } catch {
    showTrouble(host, voice.say(copy.trouble.noArtifacts));
    return;
  }

  // A table computes the lobule while somebody turns it, which is what it is showing. Where the
  // page was not served with the two headers its shared memory needs, the kernels cannot run,
  // so a finished run is shown instead and the panel says why rather than leaving a visitor to
  // wonder why nothing moves.
  const live = isIsolated();
  const viewer = createViewer(host.assets, {live});
  const surface = host.surface;
  surface.insertBefore(viewer.element, surface.firstChild);

  const roles = rolesOn(host.markerIds, lobuleRoles(1, voice));
  const root = host.scene;
  const viewport = surfaceViewport();
  const tokenLayer = createTokenLayer(root);
  const readout = createReadout<LobuleReadout>(root, [
    {
      id: "depth", label: voice.say(copy.stats.depth.label), unit: "um", digits: 0,
      of: value => value.depth, info: voice.say(copy.stats.depth.info),
    },
    {
      id: "time", label: voice.say(copy.stats.time.label), unit: "h", digits: 1,
      of: value => value.time, info: voice.say(copy.stats.time.info),
    },
  ]);
  const chrome = createChrome(host.chrome, {
    mark: host.mark,
    voice,
    onBack: () => host.back(),
    onReset: () => host.reset(),
    onChoose: (group, option) => host.choose(group, option),
  });

  const {input, tracker} = await openTableInput({
    parameters: host.parameters, element: surface,
    markers: markersOn(host.markerIds, LOBULE_MARKERS),
  });

  let snapshot: TableSnapshot = input.snapshot;
  // After the input, and after `snapshot`, because the notes follow the fingers and ask for the
  // snapshot every frame. Built before either, the callback closes over a `snapshot` which is
  // not initialised yet, and the first finger on the glass while the input is still opening
  // throws instead of opening a note. A table does that 88 times a second and shows nothing.
  const info = createInfo(surface, () => pointerPoints(snapshot), voice);
  const origins = new Map<number, number>();
  let frame = 0;
  let notice = live ? "" : voice.say(copy.trouble.noIsolation);

  const render = (): void => {
    frame = 0;
    for (const [sessionId, token] of snapshot.tokens) {
      if (!origins.has(sessionId)) origins.set(sessionId, token.turn);
    }
    for (const sessionId of [...origins.keys()]) {
      if (!snapshot.tokens.has(sessionId)) origins.delete(sessionId);
    }

    // The list of variables is whatever this run holds, and it is empty until the element has
    // opened its store. The dial is rebuilt on the list rather than on a list written here, so
    // a run of slidesim with other variables in it needs no change to this table.
    const names = viewer.variables();
    const live2 = rolesOn(host.markerIds, lobuleRoles(names.length, voice));
    const values = valuesFromTokens(live2, snapshot.tokens, origins);

    const solid = (values.get("view") ?? 0) >= 0.5;
    const depth = values.get("depth") ?? DEPTH_MAX / 2;
    const hour = values.get("time") ?? 0;
    const index = Math.min(Math.round(values.get("variable") ?? 0), Math.max(names.length - 1, 0));
    const variable = names[index] ?? FIRST_VARIABLE;

    viewer.update({
      vars: variable,
      slice: `z:${Math.round(depth)}`,
      time: formatNumber(hour, 2),
      solid,
      theme: "light",
    });

    const facts: LobuleFacts = {
      variable: nameOf(voice, copy, variable),
      depth: solid ? `${formatNumber(depth, 0)} um` : undefined,
      time: formatNumber(hour, 1),
      solid,
    };
    // There is no reference run to compare against: a lobule is what the objects say it is,
    // and a second one beside it would be a second simulation nobody asked for. So the baseline
    // is the picture itself and every number of the band reads as unchanged.
    const numbers: LobuleReadout = {depth: solid ? depth : 0, time: hour};
    readout.update(numbers, numbers);
    tokenLayer.update({
      snapshot, roles: live2, viewport,
      card: (token, role) => cardFor(copy, token, role, facts, depth),
    });
    chrome.update({
      title: host.title, about: voice.say(copy.about),
      tries: copy.tries.map(entry => voice.say(entry)),
      reading: copy.notes.reading(facts),
      // There is no body to go back to: this application is one table, and `back` on its host
      // does nothing. A button which is pressed and does nothing is worse than no button.
      back: false,
      status: input.status, roles: live2, notice,
      value: role => valueOf(role.id, copy, facts, depth),
      live: new Set(values.keys()),
      unassigned: unassignedMarkers(live2, snapshot.tokens),
      hint: driveHint(voice, {...tracker, connected: input.status.state === "connected"}, live2),
      credit: "",
      choices: switchesFor(voice),
    });
    info.follow(pointerPoints(snapshot), performance.now());
  };

  const schedule = (): void => {
    if (frame !== 0) return;
    frame = window.requestAnimationFrame(render);
  };

  input.subscribe(next => {
    snapshot = next;
    schedule();
  });
  // A visitor who reaches into the canvas itself moves the camera, and the panel has to follow.
  viewer.listen(() => schedule());
  schedule();
};

/** What one object says on its own card, which is the only place its name is written. */
function cardFor(
  copy: LobuleCopy, token: TableToken, role: TokenRole | undefined,
  facts: LobuleFacts, depth: number,
): TokenCard {
  if (role === undefined) {
    return {kind: "unassigned", title: "", value: String(token.marker), note: "", info: ""};
  }
  // `namedRole` has already said the label and the note of this role in the language and at the
  // level of the visitor, so the card reads them off the role rather than reaching back into
  // the words to say them a second time.
  return {
    kind: "dial",
    title: role.label,
    value: valueOf(role.id, copy, facts, depth),
    note: "",
    info: role.description,
  };
}

/** What one object says it is set to, in the words of the band beside it. */
function valueOf(id: string, copy: LobuleCopy, facts: LobuleFacts, depth: number): string {
  if (id === "variable") return facts.variable;
  if (id === "depth") return facts.depth ?? "-";
  if (id === "time") return `${facts.time} h`;
  if (id === "view") return facts.solid ? copy.views.solid : copy.views.flat;
  return String(depth);
}

/**
 * A variable of the run, in the words of the visitor.
 *
 * slidesim names its variables for the people who write the models, and most of them are
 * already readable. Where this table has a word of its own for one, it uses it; where it has
 * none, the name of the run is better than a blank, because a visitor can at least read it
 * back to somebody standing next to them.
 */
function nameOf(voice: Voice, copy: LobuleCopy, variable: string): string {
  const named = copy.variables[variable];
  return named === undefined ? variable : voice.say(named.label);
}

/**
 * What a table shows when it cannot show the lobule.
 *
 * Not a dialog: there is no keyboard at a table to dismiss one, and a dialog over the glass is
 * a table nobody can use. The panel keeps its title, its words and its way back to the body,
 * and the place the mesh would have been says what is missing.
 */
/**
 * The switches of the panel: the language a visitor reads in, and how much the table says.
 *
 * Every table of this family carries them. The others reach them from the page a visitor lands
 * on, which asks both before any table opens; this application is one table and has no landing
 * page, so without these a visitor who is not handed the address has no way to that table in
 * their own language at all. They are the kit's own words, so a switch says each language in
 * that language and each level in the language of the panel.
 *
 * The id of a group is the name it carries in the address: choosing one opens the same page
 * with that choice in its query, which is also the link somebody is handed.
 */
function switchesFor(voice: Voice): ChoiceGroup[] {
  const copy = words(voice);
  return [
    {
      id: "lang",
      label: copy.languageSwitch,
      selected: voice.locale,
      options: languageOptions().map(option => ({id: option.id, label: option.label})),
    },
    {
      id: "level",
      label: copy.levelSwitch,
      selected: voice.level,
      options: LEVELS.map(level => ({
        id: level,
        label: copy.levelNames[level],
        info: copy.levelInfo[level],
      })),
    },
  ];
}

function showTrouble(host: TableHost, message: string): void {
  const voice = host.voice;
  const copy = voice.pick(LOBULE_TEXT);
  const chrome = createChrome(host.chrome, {
    mark: host.mark,
    voice,
    onBack: () => host.back(),
    onReset: () => host.reset(),
    onChoose: (group, option) => host.choose(group, option),
  });
  chrome.update({
    // The message is the notice and nothing else. Given to `reading` as well it is printed
    // twice, one under the other, which reads as two different things having gone wrong.
    title: host.title, about: voice.say(copy.about),
    tries: [], reading: "", back: false,
    status: {state: "idle", source: "", detail: ""}, roles: [], notice: message,
    value: () => "", live: new Set(), unassigned: [], hint: "", credit: "",
    // A screen which cannot draw can still be read, and reading it is the whole of what is
    // left, so the language and the level matter more here than anywhere.
    choices: switchesFor(voice),
  });
}

export default lobuleTable;

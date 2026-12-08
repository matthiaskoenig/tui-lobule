/**
 * The objects of the lobule table.
 *
 * Four, which is what fits on a table without a visitor having to be told which is which: what
 * is coloured, how deep the cut goes, when in the run the picture is, and whether the lobule is
 * lying flat or standing up as a slab.
 *
 * Every one reads absolutely, so the orientation of the object is the value and an object put
 * down the same way twice says the same thing. A table between two visitors is then the table
 * the objects say it is, and not the table the last pair of hands left behind.
 */

import {namedRole} from "@tui-core/kit";
import type {Voice} from "@tui-core/kit";
import type {TokenRole} from "@tui-core/input";

import {LOBULE_TEXT} from "./text.ts";

/** The deepest the cut goes into the slab, in micrometres: the slab slidesim meshes is 150. */
export const DEPTH_MAX = 150;

/** How many hours of the run the time object walks through. */
export const HOURS = 24;

export const MARKERS = {variable: 1, depth: 2, time: 3, view: 4} as const;

export function lobuleRoles(variables: number, voice: Voice): readonly TokenRole[] {
  const copy = voice.pick(LOBULE_TEXT);
  return [
    // The variables of a run are whatever that run holds, so this dial is as long as the list
    // the viewer reported when it opened, and never longer.
    namedRole(copy.roles.variable, voice, {
      id: "variable", unit: "", min: 0, max: Math.max(variables - 1, 0), reference: 0,
      markers: [MARKERS.variable],
    }),
    namedRole(copy.roles.depth, voice, {
      id: "depth", unit: "um", min: 0, max: DEPTH_MAX, reference: DEPTH_MAX / 2,
      markers: [MARKERS.depth],
    }),
    namedRole(copy.roles.time, voice, {
      id: "time", unit: "h", min: 0, max: HOURS, reference: 0, markers: [MARKERS.time],
    }),
    // Two positions rather than a range: the lobule is lying down or standing up.
    namedRole(copy.roles.view, voice, {
      id: "view", unit: "", min: 0, max: 1, reference: 0, markers: [MARKERS.view],
    }),
  ];
}

/** The markers this table reads, which the input layer needs before a word is said. */
export const LOBULE_MARKERS: readonly number[] = Object.values(MARKERS);

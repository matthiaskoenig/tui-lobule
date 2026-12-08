/** The lobule table: what it draws, what it says, and the objects it reads. */

export {lobuleTable} from "./app.ts";
export {DEPTH_MAX, HOURS, LOBULE_MARKERS, lobuleRoles, MARKERS} from "./roles.ts";
export {LOBULE_TEXT} from "./text.ts";
export type {LobuleCopy, LobuleFacts} from "./text.ts";
export {createViewer, hasWebgpu, isIsolated, loadViewer, SLIDESIM_PATH} from "./viewer.ts";
export type {Viewer, ViewerState} from "./viewer.ts";

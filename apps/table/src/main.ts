/**
 * The application a table runs.
 *
 * One page, one surface, one table on it. This repository has a single table, so there is no
 * body to open it from and no card to press: the page is the lobule. What it still does is
 * everything around the table which is not the table's own business - the language and the
 * level of the visitor, the tracker of the address, the stylesheet of the kit, and the screen
 * which says what is happening while the viewer and its wasm are fetched.
 */

import {lobuleTable, LOBULE_TEXT} from "@tui-lobule/lobule-table";
import {createVoice, isLevel, isLocale, chooseQuery} from "@tui-core/kit";
import type {Level, Locale} from "@tui-core/kit";

import "@tui-core/kit/table.css";

/** The language of the room, which a visitor who says nothing gets. */
const ROOM: Locale = "de";
const GROWN: Level = "adult";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) throw new Error(`the page has no #${id}`);
  return found as T;
}

async function main(): Promise<void> {
  const parameters = new URLSearchParams(window.location.search);
  const locale = parameters.get("lang");
  const level = parameters.get("level");
  const voice = createVoice(
    locale !== null && isLocale(locale) ? locale : ROOM,
    level !== null && isLevel(level) ? level : GROWN);

  const copy = voice.pick(LOBULE_TEXT);
  // The page says which language it is in from the first moment, not once something has loaded:
  // a browser hyphenates a long word only in the language the page declares, and a screen
  // reader pronounces the words in it.
  document.documentElement.lang = voice.locale;
  document.documentElement.dataset["level"] = voice.level;
  document.title = `${copy.title} | tui-lobule`;
  const boot = element<HTMLElement>("boot");
  const bootHeading = boot.querySelector("h1");
  if (bootHeading !== null) bootHeading.textContent = copy.title;
  const bootMessage = element<HTMLElement>("boot-message");

  const ids = (parameters.get("ids") ?? "")
    .split(",").map(one => Number.parseInt(one, 10)).filter(one => Number.isFinite(one));

  await lobuleTable({
    surface: element<HTMLElement>("surface"),
    scene: element<HTMLElement>("scene") as unknown as SVGSVGElement,
    chrome: element<HTMLElement>("chrome"),
    parameters,
    markerIds: ids,
    voice,
    title: copy.title,
    individual: {age: 35, sex: "female", weight: 60, height: 163},
    assets: new URL("assets/", document.baseURI),
    progress: message => {
      bootMessage.textContent = message;
    },
    // One table, so there is nothing to choose between and nowhere to go back to. The language
    // and the level are still switches of the panel, and they live in the address like they do
    // everywhere else, so a table is handed over as a link which says them.
    choose: (group, option) => chooseQuery(group, option, ""),
    back: () => undefined,
    reset: () => window.location.reload(),
  });
  boot.hidden = true;
}

void main().catch((error: unknown) => {
  // Never a dialog: there is no keyboard at a table to dismiss one. The boot screen stays up
  // and says what went wrong, which is the only thing left that can still be read.
  const message = error instanceof Error ? error.message : String(error);
  const target = document.getElementById("boot-message");
  if (target !== null) target.textContent = message;
});

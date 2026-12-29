import { isDeepStrictEqual } from "node:util";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { FileText } from "dalbo-limits";
import type { ListFile, RowRead } from "#src/counts/held/listsHeld.contract.ts";
import { asItIs, type HeldList, rowsIn } from "#src/counts/held/reading.ts";

/** What moved in a list, from the text it had to the one it's to have (slice-047d, Design 7). */

const listName = (list: ListFile): ShownWords => shownWords(list.replace(".approved.json", ""));

const rowsOf = (one: HeldList, text: FileText | null): readonly RowRead[] => {
  const read =
    text === null ? null : rowsIn(one, text, { where: shownWords("as it was"), form: asItIs });
  return read?.is === "read" ? read.value : [];
};

/** How many rows rose, fell and went, in a few words. */
export const movedIn = (one: HeldList, was: FileText | null, is: FileText): ShownWords => {
  const [before, after] = [rowsOf(one, was), rowsOf(one, is)];
  const mostWas = new Map(before.map(({ name, says }) => [name, says ?? 0]));
  const names = new Set(after.map(({ name }) => name));
  const more = after.map(({ name, says }) => (says ?? 0) - (mostWas.get(name) ?? 0));
  const isNew = after.filter(({ name }) => !mostWas.has(name)).length;
  const said = [
    { what: "new", many: isNew },
    { what: "higher", many: more.filter((by) => by > 0).length - isNew },
    { what: "lower", many: more.filter((by) => by < 0).length },
    { what: "gone", many: before.filter(({ name }) => !names.has(name)).length },
  ]
    .filter(({ many }) => many > 0)
    .map(({ what, many }) => `${String(many)} ${what}`);
  const how = said.length === 0 ? "changed beside its rows" : said.join(", ");
  return shownWords(`${listName(one.list)}: ${how}`);
};

/** Whether two texts say the same, however each is laid out. */
export const isSame = (was: FileText | null, is: FileText): boolean =>
  was !== null && isDeepStrictEqual(JSON.parse(was), JSON.parse(is));

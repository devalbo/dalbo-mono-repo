import { type ShownWords, shownWords } from "dalbo-brands";
import type { CommandError } from "../commands/result.ts";
import type { Signed } from "../commands/signing.ts";
import { depthOf } from "../commands/sliceIds.ts";
import type { SliceView } from "../commands/sliceView.ts";

/** An error as dalbo prints it: `dalbo: <CODE>: <message>`. */
export const renderError = (error: CommandError): ShownWords =>
  shownWords(`dalbo: ${error.code}: ${error.message}`);

/** Which stores had a fact already, said after it: none, one, or both. */
const alreadyIn = (written: Signed["written"]): ShownWords => {
  if (written.sqlite && written.evolu) {
    return shownWords("");
  }
  if (!written.sqlite && !written.evolu) {
    return shownWords(" (already in both)");
  }
  return shownWords(written.sqlite ? " (already in evolu)" : " (already in sqlite)");
};

/** A write: `dalbo: slice-001 added 3m9drLmV to sqlite and evolu`, and where it was already. */
export const renderSigned = (what: ShownWords, signed: Signed): ShownWords =>
  shownWords(
    `dalbo: ${what} ${signed.id.slice(0, 8)} to sqlite and evolu${alreadyIn(signed.written)}`,
  );

/** One slice: id (indented by depth), state, owner, name, then its parent, plan and note. */
const sliceLine = (view: SliceView): ShownWords =>
  shownWords(
    [
      `${"  ".repeat(depthOf(view.slice))}${view.slice}`,
      view.state ?? "-",
      view.owner ?? "-",
      view.name ?? "(not added)",
      ...(view.parent === null ? [] : [`part of ${view.parent}`]),
      ...(view.plan === null ? [] : [`plan ${view.plan}`]),
      ...(view.note === null ? [] : [`note: ${view.note}`]),
    ].join("  "),
  );

/** `dalbo slices`: a line a slice, or that there are none. */
export const renderSlices = (views: readonly SliceView[]): ShownWords =>
  shownWords(
    views.length === 0 ? "dalbo: no slices" : views.map((view) => sliceLine(view)).join("\n"),
  );

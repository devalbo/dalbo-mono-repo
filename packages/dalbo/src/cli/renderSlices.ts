import { type ShownWords, shownWords } from "dalbo-brands";
import type { CommandError } from "../commands/result.ts";
import type { Signed } from "../commands/signing.ts";
import { depthOf } from "../commands/sliceIds.ts";
import type { BranchSeen, SliceView } from "../commands/sliceView.ts";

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

/** What a started slice's branch holds, when it isn't as it should be: what to do about it. */
const branchWords = (seen: BranchSeen | null): readonly ShownWords[] => {
  if (seen === null || seen.kind === "made") {
    return [];
  }
  if (seen.kind === "not-made") {
    return [shownWords("started, branch not made: run the git commands slice start printed")];
  }
  if (seen.kind === "no-commit") {
    return [
      shownWords(
        "started, branch has no commit of its own: run the rest of slice start's git commands",
      ),
    ];
  }
  if (seen.kind === "onto-missing") {
    return [
      shownWords(
        "started, but the branch it starts on isn't there, so its first commit can't be told",
      ),
    ];
  }
  const adds = seen.added.length === 0 ? "nothing" : seen.added.map((file) => file.path).join(", ");
  return [
    shownWords(
      `started, branch holds another plan: its first commit ${seen.commit.slice(0, 7)} adds ${adds}`,
    ),
  ];
};

/** One slice: id (indented by depth), state, owner, name, then its parent, plan, branch and note. */
const sliceLine = (view: SliceView): ShownWords =>
  shownWords(
    [
      `${"  ".repeat(depthOf(view.slice))}${view.slice}`,
      view.state ?? "-",
      view.owner ?? "-",
      view.name ?? "(not added)",
      ...(view.parent === null ? [] : [`part of ${view.parent}`]),
      ...(view.plan === null ? [] : [`plan ${view.plan}`]),
      ...branchWords(view.branch),
      ...(view.note === null ? [] : [`note: ${view.note}`]),
    ].join("  "),
  );

/** `dalbo slices`: a line a slice, or that there are none. */
export const renderSlices = (views: readonly SliceView[]): ShownWords =>
  shownWords(
    views.length === 0 ? "dalbo: no slices" : views.map((view) => sliceLine(view)).join("\n"),
  );

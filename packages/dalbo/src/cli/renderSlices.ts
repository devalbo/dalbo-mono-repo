import { type ShownWords, shownWords } from "dalbo-brands";
import type { Paint, Say, Style } from "../adapters/ports.ts";
import type { CommandError } from "../commands/result.ts";
import type { Signed } from "../commands/signing.ts";
import { depthOf } from "../commands/sliceIds.ts";
import type { BranchSeen, SliceStart, SliceView } from "../commands/sliceView.ts";

/** An error as dalbo prints it: `dalbo: <CODE>: <message>`. */
export const renderError = (error: CommandError, say: Say): ShownWords => {
  const lead = `dalbo: ${error.code}: `;
  return shownWords(`${lead}${say(error.message, { initialWidth: lead.length })}`);
};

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

/**
 * What a started slice's branch holds, when it isn't as it should be (slice-002a1's plan, Design
 * 4): the branch named, what was expected and what was found, and what to do, in plain words.
 */
const branchWords = (
  started: SliceStart | null,
  seen: BranchSeen | null,
): readonly ShownWords[] => {
  if (started === null || seen === null || seen.kind === "made") {
    return [];
  }
  const { branch, onto, plan } = started;
  if (seen.kind === "not-made") {
    return [shownWords(`started, but branch ${branch} isn't made: run the git commands below`)];
  }
  if (seen.kind === "no-commit") {
    return [
      shownWords(
        `started, but branch ${branch} has no commit of its own on ${onto}: commit its plan ${plan}, as the git commands below do`,
      ),
    ];
  }
  if (seen.kind === "onto-missing") {
    return [
      shownWords(
        `started on ${onto}, but there's no branch ${onto} now, so the first commit on ${branch} can't be told: bring ${onto} back`,
      ),
    ];
  }
  const adds = seen.added.length === 0 ? "nothing" : seen.added.map((file) => file.path).join(", ");
  return [
    shownWords(
      `started, but the first commit on ${branch} (${seen.commit.slice(0, 7)}) adds ${adds}, not its plan ${plan}`,
    ),
  ];
};

/** Words of a line, styled as `style` says (Design 3). */
const painted = (paint: Paint, style: Style, text: string): ShownWords =>
  paint(style, shownWords(text));

/**
 * One slice: id (indented by depth), state, owner, name, then its parent, plan, branch and note;
 * the id, the state, the name and note (people's words) and what's wrong with its branch styled.
 */
const sliceLine = (view: SliceView, paint: Paint): ShownWords =>
  shownWords(
    [
      `${"  ".repeat(depthOf(view.slice))}${painted(paint, "id", view.slice)}`,
      view.state === null ? "-" : painted(paint, view.state, view.state),
      view.owner ?? "-",
      view.name === null ? "(not added)" : painted(paint, "free", view.name),
      ...(view.parent === null ? [] : [`part of ${view.parent}`]),
      ...(view.plan === null ? [] : [`plan ${view.plan}`]),
      ...branchWords(view.started, view.branch).map((words) => paint("trouble", words)),
      ...(view.note === null ? [] : [`note: ${painted(paint, "free", view.note)}`]),
    ].join("  "),
  );

/** `dalbo slices`: a line a slice, or that there are none. */
export const renderSlices = (views: readonly SliceView[], paint: Paint): ShownWords =>
  shownWords(
    views.length === 0
      ? "dalbo: no slices"
      : views.map((view) => sliceLine(view, paint)).join("\n"),
  );

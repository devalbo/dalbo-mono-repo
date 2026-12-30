import {
  commandLine,
  lineBreak,
  type Message,
  message,
  value,
  values,
} from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Paint, Say, Style } from "#src/adapters/ports.ts";
import type { CommandError } from "#src/commands/result.ts";
import type { Signed } from "#src/commands/signing.ts";
import { storesSaid } from "#src/facts/storesSaid.ts";
import { depthOf, type SliceId } from "dalbo-facts";
import type { SliceView } from "#src/commands/sliceView.ts";
import { told } from "./told.ts";
import { suggested } from "#src/catalog/said.ts";

/**
 * A refusal: `dalbo: <CODE>: ` and its message, what to do on the lines after it, indented, so
 * they read as the refusal's and not as more output (Design 13).
 */
export const renderError = (error: CommandError, say: Say): ShownWords =>
  told(say, error.message, { lead: `dalbo: ${error.code}: `, base: "" });

/** A write: `dalbo: slice-001 added 3m9drLmV to sqlite and evolu`, and where it was already. */
export const renderSigned = (what: ShownWords, signed: Signed): ShownWords =>
  shownWords(
    `dalbo: ${what} ${signed.id.slice(0, 8)} to ${storesSaid(signed.into.stores.map(({ shown }) => shown))}${signed.written ? "" : " (already there)"}`,
  );

/**
 * What a started slice's branch holds, when it isn't as it should be (slice-002a1's plan, Design
 * 4): the branch named, what was expected and what was found, then what to do on a line of its
 * own (devalbo, at validation: "wrapping - yes, use line breaks to help with clarity"); as an
 * Optique message (Design 13), its branches, plans and commits as values. A slice merged into the
 * branch it started on is said so, with the state to set (Design 12), as a whole command ("yes, include complete command suggestions"), run as `slices`
 * ran: `asMe`, `--author` when it was given, nothing when `DALBO_AUTHOR` named it (slice-002a2,
 * Design 2).
 */
const branchNote = (view: SliceView, asMe: ShownWords): Message | null => {
  const { slice, parent, started, branch: seen } = view;
  if (started === null || started.plan === null || seen === null || seen.kind === "made") {
    return null;
  }
  const { branch, onto } = started;
  const plan = started.plan.path;
  // Nit (P29), riding to this file's next change: cl-rv1's F3 in slice-002a's validation. When the
  // branch it starts on is gone too, `printStartsAgain` gives no commands, but this still says "run
  // the git commands below"; it should say to bring that branch back instead.
  if (seen.kind === "not-made") {
    return message`started, but branch ${value(branch)} isn't made${lineBreak()}run the git commands below`;
  }
  if (seen.kind === "no-commit") {
    return message`started, but branch ${value(branch)} has no commit of its own on ${value(onto)}${lineBreak()}switch to it and commit its plan ${value(plan)}, as the git commands below do`;
  }
  if (seen.kind === "merged") {
    const state = parent === null ? "landed-on-main" : "landed-on-parent";
    return message`merged into ${value(onto)}${lineBreak()}set its state to ${value(state)}: ${commandLine(suggested("slice set", [slice, ["state", state]], asMe))}`;
  }
  if (seen.kind === "onto-missing") {
    return message`started on ${value(onto)}, but there's no branch ${value(onto)} now, so the first commit on ${value(branch)} can't be told${lineBreak()}bring ${value(onto)} back`;
  }
  const adds =
    seen.added.length === 0
      ? message`nothing`
      : message`${values(seen.added.map((file) => file.path))}`;
  return message`started, but the first commit on ${value(branch)} (${value(seen.commit.slice(0, 7))}) adds ${adds}${lineBreak()}not its plan ${value(plan)}`;
};

/**
 * A plan changed since its start: normal, so said as information, not trouble (Design 8; devalbo:
 * "yes, changing a plan is OK and should be recognized as a normal possible path").
 */
const planNote = ({ branch }: SliceView): Message | null =>
  branch?.kind === "made" && branch.changed ? message`plan changed since its start` : null;

/** A note said under its slice's line, indented one step past the slice's id (Design 17). */
const noteLines = (say: Say, slice: SliceId, note: Message, within: Style | null): ShownWords => {
  const indent = "  ".repeat(depthOf(slice) + 1);
  return told(say, note, { lead: indent, base: indent, within });
};

/** What of a slice's line is styled: its id, its state, and people's words. */
type Painted = NonNullable<SliceView["slice" | "state" | "name" | "note"]>;

/** Words of a line, styled as `style` says (Design 3). */
const painted = (paint: Paint, style: Style, text: Painted): ShownWords =>
  paint(style, shownWords(text));

/** How a slice's line is styled and said, and what a suggested command takes to run as whoever asked. */
interface SaidBy {
  readonly paint: Paint;
  readonly say: Say;
  readonly asMe: ShownWords;
}

/**
 * One slice: id (indented by depth), state, owner, name, then its parent, plan and note; under it,
 * what's wrong with its branch, and a changed plan, each on lines of its own. The id, the state,
 * the name and note (people's words) and what's wrong with its branch styled.
 */
const sliceLine = (view: SliceView, { paint, say, asMe }: SaidBy): ShownWords => {
  const trouble = branchNote(view, asMe);
  const changed = planNote(view);
  return shownWords(
    [
      [
        `${"  ".repeat(depthOf(view.slice))}${painted(paint, "id", view.slice)}`,
        view.state === null ? "-" : painted(paint, view.state, view.state),
        view.owner ?? "-",
        view.name === null ? "(not added)" : painted(paint, "free", view.name),
        ...(view.parent === null ? [] : [`part of ${view.parent}`]),
        ...(view.plan === null ? [] : [`plan ${view.plan}`]),
        ...(view.note === null ? [] : [`note: ${painted(paint, "free", view.note)}`]),
      ].join("  "),
      ...(trouble === null ? [] : [noteLines(say, view.slice, trouble, "trouble")]),
      ...(changed === null ? [] : [noteLines(say, view.slice, changed, null)]),
    ].join("\n"),
  );
};

/** `dalbo slices`: a line a slice, or that there are none. */
export const renderSlices = (
  views: readonly SliceView[],
  paint: Paint,
  say: Say,
  asMe: ShownWords = shownWords(""),
): ShownWords =>
  shownWords(
    views.length === 0
      ? "dalbo: no slices"
      : views.map((view) => sliceLine(view, { paint, say, asMe })).join("\n"),
  );

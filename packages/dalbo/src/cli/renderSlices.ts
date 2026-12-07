import { commandLine, type Message, message, value, values } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Paint, Say, Style } from "../adapters/ports.ts";
import type { CommandError } from "../commands/result.ts";
import type { Signed } from "../commands/signing.ts";
import { depthOf } from "../commands/sliceIds.ts";
import type { SliceView } from "../commands/sliceView.ts";

/**
 * A refusal: `dalbo: <CODE>: ` and its message, what to do on the lines after it, indented, so
 * they read as the refusal's and not as more output (Design 13).
 */
export const renderError = (error: CommandError, say: Say): ShownWords => {
  const lead = `dalbo: ${error.code}: `;
  const said = say(error.message, { initialWidth: lead.length });
  return shownWords(`${lead}${said.replaceAll("\n", "\n  ")}`);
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
 * 4): the branch named, what was expected and what was found, and what to do, in plain words; as
 * an Optique message (Design 13), its branches, plans and commits as values. A part merged into
 * the branch it started on is said so, with the state to set (Design 12).
 */
const branchNote = ({ slice, parent, started, branch: seen }: SliceView): Message | null => {
  if (started === null || seen === null || seen.kind === "made") {
    return null;
  }
  const { branch, onto, plan } = started;
  if (seen.kind === "not-made") {
    return message`started, but branch ${value(branch)} isn't made: run the git commands below`;
  }
  if (seen.kind === "no-commit") {
    return message`started, but branch ${value(branch)} has no commit of its own on ${value(onto)}: commit its plan ${value(plan)}, as the git commands below do`;
  }
  if (seen.kind === "merged") {
    const state = parent === null ? "landed-on-main" : "landed-on-parent";
    return message`merged into ${value(onto)}: set its state to ${value(state)}, ${commandLine(`dalbo slice set ${slice} --state ${state}`)}`;
  }
  if (seen.kind === "onto-missing") {
    return message`started on ${value(onto)}, but there's no branch ${value(onto)} now, so the first commit on ${value(branch)} can't be told: bring ${value(onto)} back`;
  }
  const adds =
    seen.added.length === 0
      ? message`nothing`
      : message`${values(seen.added.map((file) => file.path))}`;
  return message`started, but the first commit on ${value(branch)} (${value(seen.commit.slice(0, 7))}) adds ${adds}, not its plan ${value(plan)}`;
};

/**
 * A plan changed since its start: normal, so said as information, not trouble (Design 8; devalbo:
 * "yes, changing a plan is OK and should be recognized as a normal possible path").
 */
const planNote = ({ branch }: SliceView): Message | null =>
  branch?.kind === "made" && branch.changed ? message`plan changed since its start` : null;

/** Words of a line, styled as `style` says (Design 3). */
const painted = (paint: Paint, style: Style, text: string): ShownWords =>
  paint(style, shownWords(text));

/**
 * One slice: id (indented by depth), state, owner, name, then its parent, plan, branch and note;
 * the id, the state, the name and note (people's words) and what's wrong with its branch styled.
 */
const sliceLine = (view: SliceView, paint: Paint, say: Say): ShownWords => {
  const note = branchNote(view);
  const changed = planNote(view);
  return shownWords(
    [
      `${"  ".repeat(depthOf(view.slice))}${painted(paint, "id", view.slice)}`,
      view.state === null ? "-" : painted(paint, view.state, view.state),
      view.owner ?? "-",
      view.name === null ? "(not added)" : painted(paint, "free", view.name),
      ...(view.parent === null ? [] : [`part of ${view.parent}`]),
      ...(view.plan === null ? [] : [`plan ${view.plan}`]),
      ...(note === null ? [] : [say(note, { within: "trouble" })]),
      ...(changed === null ? [] : [say(changed)]),
      ...(view.note === null ? [] : [`note: ${painted(paint, "free", view.note)}`]),
    ].join("  "),
  );
};

/** `dalbo slices`: a line a slice, or that there are none. */
export const renderSlices = (views: readonly SliceView[], paint: Paint, say: Say): ShownWords =>
  shownWords(
    views.length === 0
      ? "dalbo: no slices"
      : views.map((view) => sliceLine(view, paint, say)).join("\n"),
  );

import { lineBreak, type Message, message } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Agent, DalboFacts, FactId, FactOf, HeldStore } from "dalbo-facts";
import type { Met, Note } from "dalbo-store-interface";
import { suggested } from "#src/catalog/said.ts";
import { rowWords } from "#src/commands/signed/faultsFound.ts";
import { notedIn } from "./rowsNoted.ts";

/** What's said of a write that was stopped (slice-062g, Design 9): whose, when, its rows as `facts copy` names them, and its author's runs counted. */

/** Whose it is to `me`: their own, or somebody else's. */
export interface SaidTo {
  readonly me: Agent;
  /** Each row read back, by its id: one that couldn't be is named by its kind and id. */
  readonly rows: ReadonlyMap<FactId, FactOf<DalboFacts>>;
}

/** The hour and minute it was, of its time in UTC. */
export const hourOf = ({ at }: Pick<Note, "at">): ShownWords => shownWords(at.slice(11, 16));

const rowsSaid = (note: Note, rows: SaidTo["rows"]): ShownWords => {
  const { own, runs } = notedIn(note);
  const named = own.map(({ type, id }) => rowWords(type, rows.get(id) ?? {}, id)).join(", ");
  const counted = `${String(runs.length)} of its runs`;
  if (own.length === 0) return shownWords(counted);
  return shownWords(runs.length === 0 ? named : `${named} and ${counted}`);
};

const theirs = ({ by, command, at }: Note): ShownWords =>
  shownWords(`${by}'s ${command}, stopped at ${hourOf({ at })},`);

/** Its author's own: `your slice add of 16:21 is in every store: sliceAdded slice-014 q1ZhQ92x`. */
const yoursSaid = (note: Note, rows: SaidTo["rows"]): ShownWords =>
  shownWords(`your ${note.command} of ${hourOf(note)} is in every store: ${rowsSaid(note, rows)}`);

const lackingIn = (note: Note): ShownWords => {
  const stores =
    note.is === "ended" ? new Set<HeldStore>(note.lacking.map(({ notIn }) => notIn)) : note.into;
  return shownWords([...stores].join(" and "));
};

/** The line for one that lets the command go on; null for one the refusal says, `WRITE_FINISHED`. */
export const metLine = ({ is, note }: Met, { me, rows }: SaidTo): Message | null => {
  const isMine = note.by === me;
  switch (is) {
    case "finished-its-own":
      return null;
    case "finished":
    case "was-finished":
      return isMine
        ? message`dalbo: ${yoursSaid(note, rows)}`
        : message`dalbo: ${theirs(note)} is finished: ${rowsSaid(note, rows)}`;
    case "waits-for-its-author":
      return message`dalbo: ${theirs(note)} isn't in ${lackingIn(note)} yet: ${note.by}'s next write finishes it, or: ${suggested("facts copy", [["author", note.by]], "")}`;
    case "next-write-finishes":
      return message`dalbo: ${theirs(note)} isn't in every store yet: the next write finishes it`;
  }
};

/** What's said in the place of writing the same thing twice. */
export const finishedAlready = (notes: readonly Note[], rows: SaidTo["rows"]): Message =>
  message`${notes.map((note) => yoursSaid(note, rows)).join("; ")}${lineBreak()}nothing more was written: run it again if you want another`;

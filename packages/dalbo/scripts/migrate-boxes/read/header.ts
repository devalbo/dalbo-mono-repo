import { type FileText, fileTextSchema } from "../../../src/adapters/ports.ts";
import { type SlikNumber, slikNumberSchema } from "../../../src/facts/kinds/brands.ts";
import type { SLIK_RELATIONS } from "../../../src/facts/kinds/sliks.ts";
import { shownWords, type ShownWords } from "dalbo-brands";
import { headerTime } from "./year.ts";
import type { Timestamp } from "../../../src/facts/kinds/brands.ts";
import {
  groupOf,
  NAME,
  type NameWritten,
  nameWrittenSchema,
  numberList,
  spelledOut,
  type TargetWritten,
  targetsOf,
} from "./targets.ts";

/**
 * A message file's header, read (slice-012f's plan, Design 1's grammar; the contract's answers 41, 45, 53 to 55): its
 * writer, addressees, time, number and relations, a relation a target each; the text after it the message's. Pure.
 */

type SlikRelation = (typeof SLIK_RELATIONS)[number];

/** A relation its header names, the word stored as slice-012c's, a target each. */
export interface RelationRead {
  readonly relation: SlikRelation;
  readonly targets: readonly TargetWritten[];
}

/** A header read: what the rows take, and what the round trip's reasons are said by (answer 41). */
export interface HeaderRead {
  readonly kind: "read";
  readonly writer: NameWritten;
  /** As written; `nobody` for a message to another repo's clanker (answer 55). */
  readonly to: readonly NameWritten[];
  readonly time: Timestamp;
  readonly number: SlikNumber;
  readonly relations: readonly RelationRead[];
  /**
   * A `;` note, `from`, a clause naming no message, words around a target, or a repo named: kept in the report alone
   * (53 to 55).
   */
  readonly noted: boolean;
  /** A list, a range, or a target with no writer, written a target a tag (41). */
  readonly spelled: boolean;
  /** `follows`, `replaces` or `adds to`, stored as `after`, `supersedes` or `adds` (18). */
  readonly wordStored: boolean;
  /** A relation read from a `;` clause, rendered after a `,`: `header-rewrapped` (answer 74). */
  readonly rewrapped: boolean;
  /** The header as written, to its `]:`. */
  readonly whole: FileText;
  /** What follows it: the message. */
  readonly text: FileText;
}

/** A file with no `[msg N … ]:`: listed `header-unread` (answer 45). */
export interface HeaderUnread {
  readonly kind: "unread";
}

/** A header the grammar can't read in a word, a target or its parts, saying why (answer 45): `unmapped` in its box's run (67). */
export interface HeaderUnknown {
  readonly kind: "unknown";
  readonly why: ShownWords;
}

/** The relations after `[msg N`, and what the round trip's reasons are said by. */
interface RelationsRead extends Pick<
  HeaderRead,
  "relations" | "noted" | "spelled" | "wordStored" | "rewrapped"
> {
  readonly kind: "relations";
}

const unknown = (why: string): HeaderUnknown => ({ kind: "unknown", why: shownWords(why) });

export type HeaderOf = HeaderRead | HeaderUnread | HeaderUnknown;

/** Each relation word the boxes write, the longer first, and what it's stored as; `from` and `amends` are notes. */
const WORDS: readonly (readonly [string, SlikRelation | null])[] = [
  ["adds to", "adds"],
  ["adds", "adds"],
  ["re", "re"],
  ["after", "after"],
  ["follows", "after"],
  ["corrects", "corrects"],
  ["replaces", "supersedes"],
  ["supersedes", "supersedes"],
  ["from", null],
  ["amends", null],
];
const WORD = WORDS.map(([word]) => word).join("|");
const CLAUSES = new RegExp(String.raw`,\s*(?=(?:${WORD})\s)`, "u");
const TARGET = new RegExp(String.raw`(?:\b(${NAME})\s+)?\bmsgs?\s+(${numberList(false)})`, "gu");
const HEADER = new RegExp(
  String.raw`^(?<writer>${NAME})(?: \((?<repo>[^)]*)\))?\s+→\s+(?<to>[^@]+?)\s+@\s+(?<time>[A-Z][a-z]{2} \d{1,2} \d\d:\d\d:\d\d) UTC\s+\[msg (?<number>\d+)(?<rest>[^\]]*)\]:`,
  "u",
);
const THIS_REPO = "dalbo-mono-repo";

/**
 * A clause's targets, and whether words stand around them (54). Its first target with no writer is the header's own
 * writer's; a later one takes the writer of the target before it in the clause (answer 78).
 */
const clauseTargets = (clause: string, own: NameWritten) => {
  let writer = own;
  const targets: TargetWritten[] = [];
  let spelled = false;
  for (const found of clause.matchAll(TARGET)) {
    const list = groupOf(found, 2);
    spelled ||= found[1] === undefined || spelledOut(list);
    writer = found[1] === undefined ? writer : nameWrittenSchema.parse(found[1]);
    targets.push(...targetsOf(writer, list));
  }
  const around = clause.replaceAll(TARGET, "").replaceAll(/[\s,]|\band\b/gu, "") !== "";
  // two targets under one word are written a tag each: `re a msg 1, b msg 2` as `re a msg 1, re b msg 2`
  return { targets, spelled: spelled || targets.length > 1, around };
};

/** What reading a header's clauses has found so far. */
interface ClausesState {
  readonly noted: boolean;
  readonly spelled: boolean;
  readonly wordStored: boolean;
  /** The header's own writer, each clause's first target with no writer taking it (answer 78). */
  readonly writer: NameWritten;
}

/** A part's clauses, each a word and its targets, read on from `state`; or why one can't be read. */
const clausesOf = (
  part: string,
  start: ClausesState,
): { relations: RelationRead[]; state: ClausesState } | HeaderUnknown => {
  const relations: RelationRead[] = [];
  let state = start;
  for (const clause of part.trim() === "" ? [] : part.trim().split(CLAUSES)) {
    const word = WORDS.find(([each]) => clause.startsWith(`${each} `));
    if (word === undefined)
      return unknown(`"${clause}" begins with no relation word the grammar reads`);
    const read = clauseTargets(clause.slice(word[0].length), state.writer);
    if (word[0] === "amends" && read.targets.length > 0) {
      return unknown(`"${clause}": amends naming a message is no relation the grammar reads`);
    }
    const kept = word[1] !== null && read.targets.length > 0;
    if (kept) relations.push({ relation: word[1], targets: read.targets });
    state = {
      noted: state.noted || !kept || read.around,
      spelled: state.spelled || read.spelled,
      wordStored: state.wordStored || (kept && word[1] !== word[0]),
      writer: state.writer,
    };
  }
  return { relations, state };
};

/**
 * A `;` clause read as a relation (answer 74): it begins with a relation word stored as one and names a message, and
 * reads whole; else null, and it's a note.
 */
const relationAfterSemicolon = (clause: string, state: ClausesState) => {
  const trimmed = clause.trim();
  const word = WORDS.find(([each, stored]) => stored !== null && trimmed.startsWith(`${each} `));
  if (word === undefined) return null;
  const read = clausesOf(trimmed, state);
  return "kind" in read || read.relations.length === 0 ? null : read;
};

/**
 * The relations after `[msg N`: each clause a word and its targets, or why it can't be read. A clause after a `;` is a
 * relation where it begins with a relation word and names a message (answer 74); any other is a note.
 */
const relationsOf = (rest: string, writer: NameWritten): RelationsRead | HeaderUnknown => {
  const [said = "", ...after] = rest.replace(/^,\s*/u, "").split(";");
  const first = clausesOf(said, { noted: false, spelled: false, wordStored: false, writer });
  if ("kind" in first) return first;
  const relations = [...first.relations];
  let { state } = first;
  let rewrapped = false;
  for (const clause of after) {
    const read = relationAfterSemicolon(clause, state);
    if (read === null) state = { ...state, noted: true };
    else {
      relations.push(...read.relations);
      ({ state } = read);
      rewrapped = true;
    }
  }
  const { noted, spelled, wordStored } = state;
  return { kind: "relations", relations, noted, spelled, wordStored, rewrapped };
};

/** The header of a message file's `text`, read with the year it was written in (answer 12). */
export const readHeader = (text: string, year: number): HeaderOf => {
  if (!/\[msg \d+[^\]]*\]:/u.test(text)) return { kind: "unread" };
  const found = HEADER.exec(text)?.groups;
  if (found === undefined) return unknown("its writer, addressees or time can't be read");
  const { writer: by = "", repo, to = "", time = "", number = "", rest = "" } = found;
  if (repo !== undefined && repo !== THIS_REPO) {
    return unknown(`(${repo}): a header from another repo`);
  }
  const writer = nameWrittenSchema.parse(by);
  const relations = relationsOf(rest, writer);
  if (relations.kind === "unknown") return relations;
  const at = headerTime(time, year);
  if (at === null) return unknown(`${time} isn't a time`);
  const whole = text.slice(0, text.indexOf("]:") + 2);
  return {
    kind: "read",
    writer,
    to: repo === undefined ? namesOf(to) : [nameWrittenSchema.parse("nobody")],
    time: at,
    number: slikNumberSchema.parse(Number(number)),
    relations: relations.relations,
    // a repo named, `(dalbo-mono-repo)`, is kept with the header whole, whom it went to with it (answer 55)
    noted: relations.noted || repo !== undefined,
    spelled: relations.spelled,
    wordStored: relations.wordStored,
    rewrapped: relations.rewrapped,
    whole: fileTextSchema.parse(whole),
    text: fileTextSchema.parse(text.slice(whole.length).replace(/^ /u, "")),
  };
};

/** The addressees, as written: `a, b and c`. */
const namesOf = (to: string): readonly NameWritten[] =>
  to.split(/\s*,\s*|\s+and\s+/u).map((name) => nameWrittenSchema.parse(name));

import type { AgentName, SlikNumber, Timestamp } from "../../../src/facts/kinds/brands.ts";
import type { FactId } from "../../../src/facts/schema.ts";
import {
  type MIGRATION_LISTED_WHY,
  type ReportedLine,
  reportedLineSchema,
} from "../migrate.contract.ts";
import type { Placed } from "../read/placing.ts";
import type { NameWritten } from "../read/targets.ts";
import type { InboxLineAt } from "./inbox.ts";
import { keyOf } from "./messages.ts";
import { type Lookup, type ReadOutcome, readOutcomeOf } from "./outcomes.ts";

/**
 * What the author's inbox lines read (the contract's answers 10, 56, 57 and 59): each line counted once, by its fate,
 * `linesSeen` if any message it names is seen or waits, else listed under its first reason, or `reads-nothing`; what's
 * said of a message beside a seen, and an aside, listed for the record alone. A seen is a (message, reader) pair, the
 * first line's standing. `Read up to` reads each of its writer's messages to the author up to its floor that no
 * other line read. Pure.
 */

/** A message read: which, its row's id, and when: placed from the line, or at devalbo's run's time. */
export interface SeenAt {
  readonly writer: NameWritten;
  readonly number: SlikNumber;
  readonly id: FactId;
  readonly at: Timestamp;
  readonly placed: Placed | null;
  /** The inbox line, from 1, that first read it; 0 for devalbo's, read from no line (answer 70). */
  readonly lineAt: number;
}

/** A read that waits on a box not yet migrated. */
export interface WaitingRead {
  readonly on: AgentName;
  readonly writer: NameWritten;
  readonly number: SlikNumber;
}

type ListedWhy = (typeof MIGRATION_LISTED_WHY)[number];

/** A line listed: its reason, and whether it's for the record alone, counted in neither total (answers 57, 60 Q8). */
export interface InboxListed {
  readonly why: ListedWhy;
  readonly line: ReportedLine;
  readonly forTheRecord: boolean;
}

/** The inbox's reads, its lines counted by fate. */
export interface InboxFated {
  readonly seens: readonly SeenAt[];
  readonly waiting: readonly WaitingRead[];
  readonly listed: readonly InboxListed[];
  readonly linesSeen: number;
  readonly linesListed: number;
}

/** A message a line names, and how its read ends. */
interface Picked {
  readonly writer: NameWritten;
  readonly number: SlikNumber;
  readonly outcome: ReadOutcome;
}

/** Where a read is from: its line, where it is, and its time. */
interface ReadFrom {
  readonly line: ReportedLine;
  readonly lineAt: number;
  readonly at: Timestamp;
  readonly placed: Placed | null;
}

type Naming = Extract<InboxLineAt, { readonly kind: "naming" }>;

const isRead = ({ outcome }: Picked): boolean =>
  outcome.kind === "row" || outcome.kind === "waiting";

const picked = (lookup: Lookup, reader: AgentName, writer: NameWritten, number: SlikNumber) => ({
  writer,
  number,
  outcome: readOutcomeOf(lookup, reader, writer, number),
});

/** Each message of `writer`'s box up to `floor`, to the reader, that no line before read: `Read up to`'s. */
const floorPicks = (lookup: Lookup, reader: AgentName, line: Naming, read: ReadonlySet<string>) =>
  line.floors.flatMap(({ writer, number: floor }) =>
    [...lookup.messages.values()]
      .filter(({ box, file }) => box === writer && file.number <= floor)
      .map(({ file }) => picked(lookup, reader, writer, file.number))
      .filter((each) => isRead(each) && !read.has(keyOf(writer, each.number))),
  );

/** What a line names, each read's end; `Read up to`'s floors expanded. */
const picksOf = (
  lookup: Lookup,
  reader: AgentName,
  line: Naming,
  read: ReadonlySet<string>,
): readonly Picked[] => [
  ...line.named
    .filter(({ aside }) => !aside)
    .map(({ writer, number }) => picked(lookup, reader, writer, number)),
  ...floorPicks(lookup, reader, line, read),
];

/** Gathers the inbox's reads, a line at a time. */
class Fating {
  readonly seens = new Map<string, SeenAt>();
  readonly waits = new Map<string, WaitingRead>();
  readonly listed: InboxListed[] = [];
  /** What the line being read lists, before its fate is known. */
  private listing: { why: ListedWhy; line: ReportedLine }[] = [];
  linesSeen = 0;
  linesListed = 0;

  list(why: ListedWhy, line: ReportedLine): void {
    if (!this.listing.some((each) => each.why === why && each.line === line))
      this.listing.push({ why, line });
  }

  /** What's been listed, kept: a line listed for its fate its first reason; any other listing for the record. */
  private kept(fated: boolean): void {
    this.listed.push(
      ...this.listing.map((each, at) => ({ ...each, forTheRecord: !fated || at > 0 })),
    );
    this.listing = [];
  }

  /** A picked read taken: a seen, a wait, or what's said of it listed; a message seen before keeps its first. */
  take({ writer, number, outcome }: Picked, { line, lineAt, at, placed }: ReadFrom): void {
    const key = keyOf(writer, number);
    if (outcome.kind === "row") {
      if (!this.seens.has(key))
        this.seens.set(key, { writer, number, id: outcome.id, at, placed, lineAt });
    } else if (outcome.kind === "waiting") {
      this.waits.set(key, { on: outcome.on, writer, number });
    } else this.list(outcome.why, line);
  }

  /** A line, counted by its fate, its picks taken. */
  line(line: InboxLineAt, picks: readonly Picked[]): void {
    const asides = line.kind === "naming" && line.named.some(({ aside }) => aside);
    const seen = picks.some((each) => isRead(each));
    if (seen) this.linesSeen += 1;
    else {
      this.linesListed += 1;
      if (picks.length === 0 && !asides) this.list("reads-nothing", line.line);
    }
    if (line.kind === "naming") {
      const from = {
        line: line.line,
        lineAt: line.lineAt,
        at: line.placed.at,
        placed: line.placed,
      };
      for (const each of picks) this.take(each, from);
    }
    if (asides) this.list("not-to-me", line.line);
    this.kept(!seen);
  }

  fated(): InboxFated {
    // what's listed outside a line (devalbo's reads, no inbox) is never a line's fate
    this.kept(false);
    const { seens, waits, listed, linesSeen, linesListed } = this;
    return {
      seens: [...seens.values()],
      waiting: [...waits.values()],
      listed,
      linesSeen,
      linesListed,
    };
  }
}

const floorsLast = (line: InboxLineAt): number =>
  line.kind === "naming" && line.floors.length > 0 ? 1 : 0;

/** The inbox's reads by `reader`: the lines naming messages first, then `Read up to`'s, so none comes sooner. */
export const inboxFated = (
  lookup: Lookup,
  reader: AgentName,
  lines: readonly InboxLineAt[],
): InboxFated => {
  const fating = new Fating();
  for (const line of lines.toSorted((a, b) => floorsLast(a) - floorsLast(b))) {
    const read = new Set(fating.seens.keys());
    fating.line(line, line.kind === "naming" ? picksOf(lookup, reader, line, read) : []);
  }
  return fating.fated();
};

/** devalbo's reads (answer 4): every message to devalbo at the commit, seen at the run's time; no inbox, no lines. */
export const devalboFated = (lookup: Lookup, reader: AgentName, at: Timestamp): InboxFated => {
  const fating = new Fating();
  const from: ReadFrom = { line: reportedLineSchema.parse(""), lineAt: 0, at, placed: null };
  for (const { box, file, header } of lookup.messages.values()) {
    const toReader = header.kind === "read" && header.to.some((name) => name === String(reader));
    if (toReader) fating.take(picked(lookup, reader, box, file.number), from);
  }
  return fating.fated();
};

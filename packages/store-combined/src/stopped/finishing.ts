import {
  type FactId,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type HeldStore,
  type KeptOf,
  type LockHold,
} from "dalbo-facts";
import type {
  EndedNote,
  FinishedNote,
  Met,
  Note,
  NoteName,
  ParityGap,
} from "dalbo-store-interface";
import { finishingRefused, type IsNotTheStores, refusedAs } from "#src/blamed.ts";
import { gapsIn } from "#src/gaps.ts";
import type { Noting } from "#src/stopped/noted.ts";
import { ANYBODY, type ParityParts } from "#src/parts.ts";
import { type Side, sidesOf } from "#src/stopped/sides.ts";

/**
 * A write that was stopped between two stores, finished by whoever next has the folder's lock to write (slice-062g, Design 3): each row it
 * noted is asked for by its id in every store, and whichever lack it are given it.
 */

/**
 * What the stores have of a note's rows: how they differ, and which have every one. A store takes a write whole or not at all, so where
 * none has it all the write reached none: a row that's somewhere was there before, as a run of the command's that was still waiting.
 */
interface Had {
  readonly gaps: readonly ParityGap[];
  readonly had: readonly HeldStore[];
}

/** A gap that one store can be given the row of. */
interface Lacked extends ParityGap {
  readonly missingFrom: HeldStore;
}
/** The gap, where a store lacks the row; none where two hold it as two authors'. */
const lackedIn = ({ missingFrom, ...gap }: ParityGap): readonly Lacked[] =>
  missingFrom === "neither" ? [] : [{ ...gap, missingFrom }];

const hasEvery = (rows: readonly Pick<ParityGap, "id">[], ids: ReadonlySet<FactId>): boolean => {
  const there = new Set<FactId>(rows.map(({ id }) => id));
  return [...ids].every((id) => there.has(id));
};

const nothing = (): void => {
  // what it's a note of is as it is: the next to have the lock finds it the same
};

/** What a note says of its write, whatever came of it. */
const headOf = ({ format, name, command, by, at, process, dalbo, rows, into }: Note) => ({
  format,
  name,
  command,
  by,
  at,
  process,
  dalbo,
  rows,
  into,
});

/** How it's noted, and what a throw is that's no store's. */
export interface FinishedBy<S extends FactSchemas<S>> {
  readonly noting: Noting<S>;
  readonly isNotTheStores: IsNotTheStores;
}

class Finishing<S extends FactSchemas<S>> {
  readonly #sides: readonly Side<S>[];
  readonly #noting: Noting<S>;
  readonly #isNotTheStores: IsNotTheStores;
  readonly #kinds: ReadonlyMap<FactTypeName, FactType<S>>;

  constructor(parts: ParityParts<S>, { noting, isNotTheStores }: FinishedBy<S>) {
    this.#isNotTheStores = isNotTheStores;
    this.#sides = sidesOf(parts);
    this.#noting = noting;
    this.#kinds = new Map<FactTypeName, FactType<S>>(
      noting.kinds.map((kind) => [factTypeNameSchema.parse(kind), kind]),
    );
  }

  /** What came of one note; null where there's nothing to tell. */
  async finish(note: Note, hold: LockHold): Promise<Met | null> {
    if (note.is !== "finished") return this.#finishStopped(note, hold);
    if (!this.#isMine(note)) return null;
    await this.#takeAway(note.name);
    return { is: "was-finished", note };
  }

  async #finishStopped(note: Note, hold: LockHold): Promise<Met | null> {
    // A kind that's not known here is a later dalbo's, and its to finish.
    if (!note.rows.every(({ type }) => this.#kinds.has(type))) return null;
    const { gaps, had } = await this.#hadOf(note);
    if (had.length === 0) return this.#reachedNone(note);
    // Two stores that hold it as two authors' is no stopped write: it's refused as any such gap is.
    const lacked = gaps.flatMap((gap) => lackedIn(gap));
    if (lacked.length < gaps.length) return null;
    const lacking = await this.#fill(note, lacked, hold);
    // One that waits for its author was told of as it was first looked at.
    if (note.is === "going") await this.#noting.settled(note, had);
    if (lacking.length > 0) return this.#waits(note, lacking);
    return this.#isIn(note, gaps.length > 0);
  }

  /** All is as it was before the write, so there's nothing to finish or tell. */
  async #reachedNone(note: Note): Promise<null> {
    await this.#noting.settled(note, []);
    await this.#takeAway(note.name);
    return null;
  }

  #isMine({ by }: Note): boolean {
    return by === this.#noting.by;
  }

  /** Every store has it: whoever's it is, told by this command or by their next. */
  async #isIn(note: Note, isFilledNow: boolean): Promise<Met | null> {
    if (this.#isMine(note)) {
      await this.#takeAway(note.name);
      return { is: "finished", note };
    }
    await this.#lookedAt({ ...headOf(note), is: "finished" });
    return isFilledNow ? { is: "finished", note } : null;
  }

  async #hadOf(note: Note): Promise<Had> {
    const kinds = [...this.#kinds].filter(([type]) => note.rows.some((row) => row.type === type));
    const each = await Promise.all(
      kinds.map(([type, kind]) => {
        const rows = note.rows.filter((row) => row.type === type);
        return this.#hadOfKind(type, kind, new Set<FactId>(rows.map(({ id }) => id)));
      }),
    );
    return {
      gaps: each.flatMap(({ gaps }) => gaps),
      had: this.#sides
        .map(({ store }) => store)
        .filter((store) => each.every(({ had }) => had.includes(store))),
    };
  }

  async #hadOfKind(type: FactTypeName, kind: FactType<S>, ids: ReadonlySet<FactId>): Promise<Had> {
    const lists = await Promise.all(
      this.#sides.map(({ store, copiedBy, everyRowOf }) =>
        everyRowOf(kind, ids).then((rows) => ({ store, copiedBy, rows })),
      ),
    );
    return {
      gaps: gapsIn(type, lists),
      had: lists.filter(({ rows }) => hasEvery(rows, ids)).map(({ store }) => store),
    };
  }

  /** Each store given what it lacks, in turn, and what's left for a row's own author. */
  async #fill({ name }: Note, gaps: readonly Lacked[], hold: LockHold): Promise<readonly Lacked[]> {
    for (const { store, keep } of this.#sides) {
      const rows = gaps
        .filter((gap) => gap.missingFrom === store)
        .flatMap((gap) => this.#keptOf(gap));
      if (rows.length > 0) {
        const file = this.#noting.fileOf(name);
        const blame = { store, isNotTheStores: this.#isNotTheStores };
        await keep(rows, hold).catch(refusedAs((error) => finishingRefused(error, file, blame)));
      }
    }
    return gaps.filter((gap) => this.#keptOf(gap).length === 0);
  }

  /** The row to keep where it's missing; none where only its author can. */
  #keptOf(gap: ParityGap): readonly KeptOf<S>[] {
    const { id, author, copiedBy } = gap;
    if (author === null || (copiedBy !== ANYBODY && author !== this.#noting.by)) return [];
    return [{ id, author, fact: this.#noting.factIn(gap) }];
  }

  async #waits(note: Note, gaps: readonly Lacked[]): Promise<Met> {
    const lacking: EndedNote["lacking"] = gaps.map(({ type, id, author, missingFrom }) => ({
      row: { type, id, author },
      notIn: missingFrom,
    }));
    const ended: EndedNote = { ...headOf(note), is: "ended", lacking };
    await this.#lookedAt(ended);
    return { is: "waits-for-its-author", note: ended };
  }

  #lookedAt(note: EndedNote | FinishedNote): Promise<void> {
    return this.#noting.notes.lookedAt(note).catch(nothing);
  }

  #takeAway(name: NoteName): Promise<void> {
    return this.#noting.notes.takeAway(name).catch(nothing);
  }
}

/** Every write that was stopped, finished: the oldest first, one at a time, each told. */
export const finishingBy =
  <S extends FactSchemas<S>>(parts: ParityParts<S>, by: FinishedBy<S>) =>
  async (hold: LockHold): Promise<void> => {
    const finishing = new Finishing<S>(parts, by);
    const { noting } = by;
    const all = await noting.notes.all();
    for (const found of all) {
      if (found.is === "note") {
        const met = await finishing.finish(found.note, hold);
        if (met !== null) noting.met(met);
      }
    }
  };

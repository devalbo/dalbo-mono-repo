import {
  type Agent,
  type FactSchemas,
  type FactStore,
  type FactType,
  factTypeNameSchema,
  type FactTypeName,
  type HeldStore,
} from "dalbo-facts";
import type { CopiedWhole, Note, SeveralKeptWhole } from "dalbo-store-interface";
import { type FactIn, filledBy, heldIn, type Lacking, lackedBy, type Lists } from "./filled.ts";
import { type Reached, reachedNothing, stoppingAt } from "./copyStopped.ts";
import { type NotesSeen, notesSeenTo } from "./notesSeenTo.ts";
import type { IsNotTheStores } from "#src/writing/blamed.ts";

/** Stores made whole, each given what the others have and it hasn't, a lost one made again (slice-062h, Design 2; it was `facts copy`'s alone). */

/** A lost store as it's made again. */
export interface MadeAgain<S extends FactSchemas<S>> {
  readonly opened: () => Promise<FactStore<S>>;
  /** Put where it's to be, once it's filled and closed. */
  readonly placed: () => Promise<void>;
  /** Whether it's filled somewhere else till then, and so is still lost if this stops. */
  readonly isApart: boolean;
}

/** One of the stores, as it's filled. */
export interface ToFill<S extends FactSchemas<S>> extends Pick<Lists, "copiedBy" | "neverTakes"> {
  readonly store: HeldStore;
  readonly opened: () => Promise<FactStore<S>>;
  /** How it's made again; null for one that's there. */
  readonly lost: ((runner: Agent) => Promise<MadeAgain<S>>) | null;
}

/** What they're filled by: the kinds there are, a row's fact made again, and the notes of stopped writes. */
export interface FilledWith<S extends FactSchemas<S>> {
  readonly kinds: readonly FactType<S>[];
  readonly factIn: FactIn<S>;
  readonly notes: NotesSeen;
  /** Of what's thrown: whether it's no store's fault, and is thrown on as it is. */
  readonly isNotTheStores: IsNotTheStores;
}

/** One that's open, with all it had. */
interface Side<S extends FactSchemas<S>> extends Lists {
  readonly from: FactStore<S>;
  /** Closes it: once, however often it's asked. */
  readonly closing: AsyncDisposableStack;
  readonly again: MadeAgain<S> | null;
}

class Whole<S extends FactSchemas<S>> {
  readonly #with: FilledWith<S>;
  readonly #reached: Reached = reachedNothing();

  constructor(filledWith: FilledWith<S>) {
    this.#with = filledWith;
  }

  async made(stores: readonly ToFill<S>[], runner: Agent): Promise<CopiedWhole> {
    // One that fails to open, or to take its rows, closes the others.
    await using open = new AsyncDisposableStack();
    const sides = await this.#read(stores, runner, open);
    const lacking = lackedBy(sides, runner);
    const filled = filledBy(lacking);
    const apart = sides.flatMap(({ store, again }) => (again?.isApart === true ? [store] : []));
    this.#reached.add({ is: "compared", copied: filled.copied, apart });
    for (const each of lacking) await this.#fill(each);
    await this.#place(sides);
    await notesSeenTo(this.#with.notes, filled.left, (note) => this.#knows(note));
    const made = sides.flatMap(({ store, again }) => (again === null ? [] : [store]));
    return { is: "several", made, ...filled };
  }

  /** Each open and read, before any is written. */
  async #read(
    stores: readonly ToFill<S>[],
    runner: Agent,
    open: AsyncDisposableStack,
  ): Promise<readonly Side<S>[]> {
    const sides = new Set<Side<S>>();
    for (const each of stores) {
      const { store, copiedBy, neverTakes, lost } = each;
      const again = await this.#stoppingAt(store, () => lost?.(runner) ?? Promise.resolve(null));
      const from = await (again ?? each).opened();
      const closing = open.use(new AsyncDisposableStack());
      closing.use(from);
      const rows = await heldIn(from.list, this.#with.kinds);
      sides.add({ store, copiedBy, neverTakes, from, closing, again, rows });
    }
    return [...sides];
  }

  /** One given what it takes and closed, so one that fails as it closes is said to have them. */
  async #fill({ side, takes }: Lacking<Side<S>>): Promise<void> {
    const { store, from, closing } = side;
    if (takes.length > 0) {
      await this.#stoppingAt(store, async () => {
        await from.keep(
          takes.map((held) => ({
            id: held.id,
            author: held.author,
            fact: this.#with.factIn(held),
          })),
        );
        this.#reached.add({ is: "filled", store });
        await closing.disposeAsync();
      });
    }
    await closing.disposeAsync();
  }

  /** Those made again put in their place, once all are filled. */
  async #place(sides: readonly Side<S>[]): Promise<void> {
    for (const { store, again } of sides) {
      if (again !== null) {
        await this.#stoppingAt(store, again.placed);
        this.#reached.add({ is: "in-place", store });
      }
    }
  }

  #stoppingAt<T>(store: HeldStore, run: () => Promise<T>): Promise<T> {
    const { isNotTheStores } = this.#with;
    return stoppingAt({ store, reached: this.#reached, isNotTheStores }, run);
  }

  #knows({ rows }: Note): boolean {
    const known = new Set<FactTypeName>(
      this.#with.kinds.map((kind) => factTypeNameSchema.parse(kind)),
    );
    return rows.every(({ type }) => known.has(type));
  }
}

/** Two stores or more, kept whole: asked under the folder's lock. */
export const severalWhole = <S extends FactSchemas<S>>(
  stores: readonly ToFill<S>[],
  filledWith: FilledWith<S>,
): SeveralKeptWhole => ({
  missing: () => stores.flatMap(({ store, lost }) => (lost === null ? [] : [store])),
  madeWhole: (runner) => new Whole<S>(filledWith).made(stores, runner),
});

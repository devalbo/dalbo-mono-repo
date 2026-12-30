import { lineBreak, message, type Message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type HeldStore, heldStoreSchema, type OldRow, rowAt, type StoreFolder } from "dalbo-facts";
import {
  type CommandError,
  type CommandResult,
  failed,
  type Refused,
  succeeded,
} from "#src/commands/result.ts";
import { firstOfThem, oldRowWords } from "#src/commands/store/migrating/whole/filledWords.ts";
import type { Stuck } from "#src/facts/migrating/workedOut/eachGets.ts";
import type { RowNotRewritten } from "#src/facts/migrating/rewrite.ts";
import type { NoPlan, StorePlan, TwoAuthors } from "#src/facts/migrating/workedOut/migratePlan.ts";
import { storeProblemSchema } from "dalbo-store-interface";

/** What `facts migrate` can't work out a way through: each refused with nothing changed, exit 2 (slice-062h, Design 9). */

const linesOf = (lines: readonly ShownWords[]): Message =>
  firstOfThem(lines).flatMap((line, at) =>
    at === 0 ? message`${line}` : message`${lineBreak()}${line}`,
  );

const twoSaid = ({ row, whose }: TwoAuthors): ShownWords => {
  const each = whose.map(({ store, author }) => `${author ?? "no one"}'s in ${store}`);
  return shownWords(`${oldRowWords(row)} is ${each.join(" and ")}, so one of them has gone wrong`);
};

/** The first of them that a report can place. */
const firstOf = (rows: readonly TwoAuthors[]): Pick<CommandError, "row"> => {
  const [row] = rows.flatMap(({ row: { type, fields, author } }) => {
    const at = rowAt({ ...fields, type }, author);
    return at === null ? [] : [at];
  });
  return row === undefined ? {} : { row };
};

/** Rows that two stores have as two authors'. */
export const twoAuthorsRefused = ({ rows }: Pick<NoPlan, "rows">, folder: StoreFolder): Refused => {
  const found = new Set(rows.flatMap(({ whose }) => whose.map(({ store }) => store)));
  const advice = message`nothing was changed: find which is right, move the other's file out of ${value(folder)}, and run this again: it's made anew from the rest${lineBreak()}how to find which: docs/guide/stores.md, "When a store goes wrong"`;
  return {
    success: false,
    error: {
      code: "STORE_PARITY",
      message: message`${linesOf(rows.map((each) => twoSaid(each)))}${lineBreak()}${advice}`,
      fault: {
        stores: heldStoreSchema.options.filter((store) => found.has(store)),
        problem: storeProblemSchema.parse({ is: "differ", facts: Math.max(1, rows.length) }),
        where: null,
        writing: null,
      },
      ...firstOf(rows),
    },
  };
};

/** Why one can't be written anew, by what the store said of it. */
const STUCK: Readonly<Record<Stuck["why"], (store: HeldStore, row: OldRow) => ShownWords>> = {
  "its-author-isnt-here": (_store, { author }) =>
    shownWords(`it's ${String(author)}'s, who has no database on this computer`),
  "too-big": (store) => shownWords(`written anew it's over the size ${store} takes`),
};

const stuckSaid = (store: HeldStore, { row, why }: Stuck): ShownWords =>
  shownWords(
    `${store} holds ${oldRowWords(row)} as an older dalbo wrote it, and ${STUCK[why](store, row)}`,
  );

const NO_WAY_ON = message`${lineBreak()}nothing was changed, and dalbo has no way on for this yet`;

/** A row in its old form that nobody signed. */
export const nobodysRefused = ({ row }: Pick<RowNotRewritten, "row">): Refused => {
  const why = "and it has no author, so it can't be written anew as anyone's";
  const said = shownWords(`${oldRowWords(row)} is as an older dalbo wrote it, ${why}`);
  return failed("MIGRATE_FAILED", message`${said}${NO_WAY_ON}`);
};

/** Rows that a store holds in their old form and can't take anew, if there are any. */
export const stuckRefused = (each: readonly StorePlan[]): CommandResult<null> => {
  const lines = each.flatMap(({ of, stuck }) => stuck.map((row) => stuckSaid(of.store, row)));
  return lines.length === 0
    ? succeeded(null)
    : failed("MIGRATE_FAILED", message`${linesOf(lines)}${NO_WAY_ON}`);
};

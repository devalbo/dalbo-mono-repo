import { createQueryBuilder } from "@evolu/common";
import {
  type Agent,
  factIdSchema,
  type FactSchemas,
  factTypeNameSchema,
  type KeptOf,
  type Running,
} from "dalbo-facts";
import type { GoneRow, Rewriting, SaysWhatItCantTake } from "dalbo-store-interface";
import { type AnyTables, askedInParts } from "#src/evoluTables.ts";
import { overSizeOf, rewriterOver } from "#src/evoluWriter.ts";
import { evoluAuthorsIn, type EvoluFolder } from "#src/node/files.ts";
import { madeApart } from "#src/node/madeApart.ts";
import { madeWhole } from "#src/node/madeWhole.ts";
import { inDatabase } from "./inDatabase.ts";

/** An older dalbo's rows written again in Evolu's store (slice-062b, Design 6): all or none in each author's database, one after another. */

/** What a store's rows are rewritten in: its tables, its folder, and which processes run. */
export interface RewrittenIn {
  readonly tables: AnyTables;
  readonly folder: EvoluFolder;
  readonly running: Running;
}

type App = Parameters<Parameters<typeof inDatabase>[2]>[0];

/** Those of `gone` this database holds, and hasn't marked already: one it never held isn't given a mark. */
const heldHere = async (
  { evolu, group }: App,
  tables: AnyTables,
  gone: readonly GoneRow[],
): Promise<readonly GoneRow[]> => {
  const kinds = Map.groupBy(gone, ({ type }) => type);
  const held = await Promise.all(
    [...kinds].map(([type, rows]) => {
      const asked = rows.map(({ id }) => id);
      return askedInParts(asked, (part) => {
        const query = createQueryBuilder(tables)((db) =>
          db
            .selectFrom(type)
            .select("id")
            .where("ownerId", "=", group.id)
            .where("isDeleted", "is not", 1)
            .where("id", "in", part),
        );
        return evolu.loadQuery(query, { cache: false });
      });
    }),
  );
  const ids = new Set(held.flat().map(({ id }) => factIdSchema.parse(id)));
  return gone.filter(({ id }) => ids.has(id));
};

/** A row's author must have a database here, the runner apart: their rows go in their own alone. */
const awayFrom = <S extends FactSchemas<S>>(
  here: readonly Agent[],
  { runner, rows }: Rewriting<S>,
): Error | null => {
  const away = rows.find(({ author }) => author !== runner && !here.includes(author));
  return away === undefined
    ? null
    : new Error(
        `${away.fact.type} ${away.id} is ${away.author}'s, whose Evolu database isn't here to write it in`,
      );
};

const rewrittenBy = async <S extends FactSchemas<S>>(
  here: readonly Agent[],
  { tables, folder, running }: RewrittenIn,
  { runner, gone, rows }: Rewriting<S>,
): Promise<readonly Agent[]> => {
  const made =
    here.includes(runner) || rows.every(({ author }) => author !== runner) ? [] : [runner];
  for (const author of made) await madeWhole(tables, { folder, author }, running);
  for (const author of [...here, ...made]) {
    const own = new Map(
      rows.filter((row) => row.author === author).map(({ id, fact }) => [id, fact]),
    );
    await inDatabase(tables, { folder, author }, async (app) => {
      const goneHere = await heldHere(app, tables, gone);
      await rewriterOver<S>(app.evolu, tables, app.group, author)(goneHere, own);
    });
  }
  return made;
};

/** Whose database was made for it: the runner's, or nobody's. */
export const evoluRewritten = async <S extends FactSchemas<S>>(
  into: RewrittenIn,
  rewriting: Rewriting<S>,
): Promise<readonly Agent[]> => {
  const here = await evoluAuthorsIn(into.folder);
  const away = awayFrom(here, rewriting);
  const asked = away === null ? rewrittenBy(here, into, rewriting) : Promise.reject(away);
  const made = await asked;
  return made;
};

type CantTake<S extends FactSchemas<S>> = Awaited<ReturnType<SaysWhatItCantTake<S>["cantTake"]>>;

/**
 * Which rows it can't take, said before any is given to it (slice-062h, Design 3). One over Evolu's size is too big whoever copies it, so that's said first of a row that's another's too. Each is measured by a database made
 * apart, which measures as any author's does: so none of the store's is opened, and nothing of it is changed.
 */
export const evoluCantTake = async <S extends FactSchemas<S>>(
  { tables, folder }: Omit<RewrittenIn, "running">,
  runner: Agent,
  rows: readonly KeptOf<S>[],
): Promise<CantTake<S>> => {
  if (rows.length === 0) return [];
  const authors = await evoluAuthorsIn(folder);
  const here = new Set([runner, ...authors]);
  const large = await madeApart(tables, runner, (evolu) => overSizeOf(evolu, rows));
  const tooBig = new Set(large.map(({ id }) => id));
  return rows.flatMap(({ id, author, fact }): CantTake<S> => {
    const row = { type: factTypeNameSchema.parse(fact.type), id, author };
    if (tooBig.has(id)) return [{ row, why: "too-big" }];
    return here.has(author) ? [] : [{ row, why: "its-author-isnt-here" }];
  });
};

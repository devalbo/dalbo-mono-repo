import type { FilePath, Context } from "../adapters/ports.ts";
import type { DalboFacts, FactId, FactOf } from "../facts/schema.ts";
import { type Agent, atSchema, type FactTime, type Repo } from "../facts/sliceSchema.ts";
import { factId } from "../facts/store.ts";
import { type CommandResult, succeeded } from "./result.ts";
import { type WriteArgs, type WriteStores, withWriteStores, writeBoth } from "./storeAccess.ts";

/** A fact as written: the fact, its id, and whether each store took it new (the same again isn't). */
export interface Signed {
  readonly fact: FactOf<DalboFacts>;
  readonly id: FactId;
  readonly written: { readonly sqlite: boolean; readonly evolu: boolean };
}

/** Who writes and when, in which repo, and the stores, for a fact being made. */
export interface Signing {
  readonly me: Agent;
  readonly at: FactTime;
  readonly repo: Repo;
  readonly stores: WriteStores;
}

/** Makes a fact (or says why it can't), from who writes it, when, and what the stores hold. */
export type Maker = (signing: Signing) => Promise<CommandResult<FactOf<DalboFacts>>>;

/**
 * Writes one fact as `--author`, at the clock's time, to both stores: the one way every command
 * writes, so each is signed and timed alike. The fact is made and written with every other writer
 * held off (SQLite's lock: Evolu can't lock across authors), so what `make` read, such as the
 * highest slice id, is still so when it writes.
 */
export const signAndWrite = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  make: Maker,
): Promise<CommandResult<Signed>> =>
  withWriteStores(ctx, from, args, (stores, { me, repo }) =>
    stores.sqlite.exclusive(async () => {
      const at = atSchema.parse(new Date(ctx.now()).toISOString());
      const fact = await make({ me, at, repo, stores });
      if (!fact.success) {
        return fact;
      }
      const written = await writeBoth(stores, [fact.data]);
      return written.success
        ? succeeded({
            fact: fact.data,
            id: factId(fact.data),
            written: {
              sqlite: written.data.sqlite.written > 0,
              evolu: written.data.evolu.written > 0,
            },
          })
        : written;
    }),
  );

import { lineBreak, message, value } from "@optique/core/message";
import type { Context, FilePath } from "../../src/adapters/ports.ts";
import { type CommandResult, failed } from "../../src/commands/result.ts";
import { storeFolderOf } from "../../src/commands/storeAccess.ts";
import type { JsonRoot } from "../../src/facts/json/jsonFiles.ts";
import { jsonRootIn } from "../../src/facts/layout/configRead.ts";
import type { RelayAddress } from "../../src/facts/relayAddress.ts";

/**
 * The migration's guard, `MIGRATION_STORE_UNSAFE` (the contract's answers 39, 40, 57 and 58), asked after the author
 * and before anything is read: a relay answering at the address the store would sync to refuses always, since a copy
 * of the shared store would sync into it; and where `TEST_DALBO_STORE_DIR` or `DALBO_STORE_DIR` chose the store's
 * folder, a `jsonl-fs` root outside the folder named from it (the test folder's parent, or `DALBO_STORE_DIR`
 * itself) refuses. The shared store has no path rule. Read through dalbo's store-config read; no secret printed.
 */

/** A folder without its trailing slashes, so two spellings of one compare alike. */
const bare = (folder: string): string => folder.replace(/\/+$/u, "");

/** The folder a scratch store's JSON root must be inside, named from what chose it; null for the shared store. */
const scratchFolderOf = (ctx: Context): string | null => {
  const { testStoreDir, storeDir } = ctx.env;
  if (testStoreDir !== null) {
    const folder = bare(testStoreDir);
    return folder.slice(0, Math.max(folder.lastIndexOf("/"), 0));
  }
  return storeDir === null ? null : bare(storeDir);
};

const unsafe = (why: ReturnType<typeof message>): CommandResult<never> =>
  failed(
    "MIGRATION_STORE_UNSAFE",
    message`${why}${lineBreak()}nothing was read or written: the migration runs on a store that can't reach the shared one`,
  );

/** The root of the store's `jsonl-fs` part, or null where it has none: where the guard looks, and the report goes. */
export const jsonRootAt = async (ctx: Context, root: FilePath): Promise<JsonRoot | null> =>
  jsonRootIn((await ctx.facts.look(await storeFolderOf(ctx, root))).config);

/** The guard's refusal, or null where the store is safe to migrate into. */
export const guardRefusal = async (
  ctx: Context,
  root: FilePath,
  relay: RelayAddress,
): Promise<CommandResult<never> | null> => {
  if (await ctx.facts.relayAnswers(relay)) {
    return unsafe(
      message`a relay answers at ${value(relay)}, so this store would sync: stop it, or give ${value("--relay")} an address nothing serves`,
    );
  }
  const scratch = scratchFolderOf(ctx);
  if (scratch === null) return null;
  const jsonRoot = await jsonRootAt(ctx, root);
  if (jsonRoot === null) return null;
  const inside = bare(jsonRoot) === scratch || jsonRoot.startsWith(`${scratch}/`);
  return inside
    ? null
    : unsafe(
        message`the store's ${value("jsonl-fs")} root is ${value(jsonRoot)}, outside ${value(scratch)}, the folder its store was chosen from`,
      );
};

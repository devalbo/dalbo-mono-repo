import type { FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { configIn } from "#src/commands/store/judged.ts";
import { rootOf, storeWhereOf } from "#src/commands/storeAccess.ts";
import { jsonRootOf } from "#src/facts/layout/config.ts";
import type { ConfigPlace, WorkspaceConfig } from "./configPorts.ts";
import { ConfigInvalid } from "./workspaceConfig.ts";

/**
 * Where a command's workspace keeps its config, from the folder it runs in: the store's own config says where its JSON
 * store is, read alone, with no store opened. Null with no store, or none that's a JSON store: all is as shipped there.
 */
export const jsonPlaceFrom = async (
  ctx: Context,
  from: FilePath,
): Promise<CommandResult<ConfigPlace | null>> => {
  const root = await rootOf(ctx, from);
  if (!root.success) return root;
  const { folder, repoId } = await storeWhereOf(ctx, root.data);
  const config = configIn(await ctx.facts.configOf(folder), folder, repoId);
  if (!config.success) return config;
  const jsonRoot = config.data === null ? null : jsonRootOf(config.data);
  return succeeded(jsonRoot === null ? null : { root: jsonRoot, folder });
};

/** A command's config: nothing's looked for till it's asked, so one that reads no setting pays nothing. */
export const workspaceConfigFrom = (ctx: Context, from: FilePath): WorkspaceConfig => {
  const placed = async (): Promise<WorkspaceConfig> => {
    const place = await jsonPlaceFrom(ctx, from);
    if (!place.success) throw new ConfigInvalid(place.error);
    return ctx.facts.configAt(place.data);
  };
  return {
    read: async (section) => (await placed()).read(section),
    judged: async () => (await placed()).judged(),
  };
};

import type { FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { configIn } from "#src/commands/store/judged.ts";
import { rootOf, storeWhereOf } from "#src/commands/storeAccess.ts";
import { recordsFolderOf } from "#src/facts/layout/recordsFolder.ts";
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
  const workspace = await rootOf(ctx, from);
  if (!workspace.success) return workspace;
  const { folder, repoId } = await storeWhereOf(ctx, workspace.data);
  const found = await ctx.facts.configOf(folder);
  const config = configIn(found, folder, repoId);
  if (!config.success) return config;
  const root = recordsFolderOf(config.data);
  return succeeded(root === null ? null : { root, folder });
};

/** A command's config: nothing's looked for till it's asked, so one that reads no setting pays nothing. */
export const workspaceConfigFrom = (ctx: Context, from: FilePath): WorkspaceConfig => {
  const placed = async (): Promise<WorkspaceConfig> => {
    const place = await jsonPlaceFrom(ctx, from);
    if (!place.success) throw new ConfigInvalid(place.error);
    return ctx.facts.configAt(place.data);
  };
  return {
    read: async (section) => {
      const config = await placed();
      return config.read(section);
    },
    judged: async () => {
      const config = await placed();
      return config.judged();
    },
  };
};

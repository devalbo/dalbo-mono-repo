import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type Context } from "#src/adapters/ports.ts";
import { type FilePath, filePathSchema, type FileText } from "dalbo-facts";
import { findRoot } from "./repoRoot.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

/**
 * dalbo refuses a Node older than the repo's `.nvmrc` asks for (slice-002a1's plan, Design 6;
 * devalbo, 2026-12-06: "i'm ok with dalbo refusing an older node..."), before it opens a store:
 * 002a's validation ran on Node 24 twice, with only pnpm's warning to say so. The whole version is
 * compared since slice-029 (item 170; devalbo: "compare whole"), so a shell below a pinned
 * security release is refused too.
 */

/** A Node version as Node gives it, without the `v`: `26.14.0`. */
export const nodeVersionSchema = defaultBranded(
  "NodeVersion",
  z.string().regex(/^\d+\.\d+\.\d+/u),
).schema();
export type NodeVersion = Inferred<typeof nodeVersionSchema>;

/** The version an `.nvmrc` asks for, as written (`26`, `26.15`, `26.15.1`), without its `v`. */
const askedVersionSchema = defaultBranded(
  "AskedNodeVersion",
  z.string().regex(/^\d+(?:\.\d+){0,2}$/u),
).schema();
type AskedVersion = Inferred<typeof askedVersionSchema>;

/** Null for one that isn't a version. */
const versionAsked = (nvmrc: FileText): AskedVersion | null =>
  askedVersionSchema.safeParse(nvmrc.trim().replace(/^v/u, "")).data ?? null;

/**
 * A version as one number, compared whole (slice-029, Design 4): its major, minor and patch, a part
 * left out read as 0 and a pre-release's tag left off, so `.nvmrc`'s `26` asks for 26.0.0, any 26 at all, as before.
 */
const ordinal = (version: NodeVersion | AskedVersion) =>
  `${version}.0.0`
    .split(/[.-]/u)
    .slice(0, 3)
    .reduce((sum, part) => sum * 1000 + Number(part), 0);

/** Node is new enough for the repo dalbo runs in; or why not. Outside a repo, or no `.nvmrc`: yes. */
export const nodeFits = async (ctx: Context, from: FilePath): Promise<CommandResult<null>> => {
  const root = await findRoot(ctx, from);
  const nvmrc = root === null ? null : filePathSchema.parse(join(root, ".nvmrc"));
  if (nvmrc === null) return succeeded(null);
  const exists = await ctx.files.exists(nvmrc);
  if (!exists) return succeeded(null);
  const text = await ctx.files.readText(nvmrc);
  const asked = versionAsked(text);
  return asked === null || ordinal(ctx.env.node) >= ordinal(asked)
    ? succeeded(null)
    : failed(
        "NODE_TOO_OLD",
        message`this is Node ${value(ctx.env.node)}, and the repo's .nvmrc asks for ${value(asked)}${lineBreak()}run ${commandLine("nvm use")}, then dalbo again`,
      );
};

import { lineBreak, message, value } from "@optique/core/message";
import type { Inferred } from "dalbo-brands";
import { type Context, type FilePath, filePathSchema } from "../../adapters/ports.ts";
import { failed } from "../../commands/result.ts";
import { storeFolderOf } from "../../commands/storeAccess.ts";
import { jsonRootIn } from "../../facts/layout/configRead.ts";
import { type Agent, agentSchema } from "../../facts/sliceSchema.ts";
import { BOXES_FOLDER } from "../../pages/paths.ts";
import { type SlikRows, slikNamedSchema } from "../../pages/sliks.ts";
import type { BoxesRefusal } from "../queries/views.contract.ts";

type SlikNamed = Inferred<typeof slikNamedSchema>;

/**
 * Whether every box is imported (slice-012e, Design 0; answers 9 and 15): no `msg-<N>.md` under
 * the JSON store's root with no row for it, in any agent's box. The reads and `tx` refuse, as
 * `tx` did for its writer's box alone, so nothing is shown from a store that doesn't hold them.
 */

/** A box found: its agent, and its folder. */
interface Box {
  readonly agent: Agent;
  readonly folder: FilePath;
}

/** The last part of a path. */
const nameOf = (path: FilePath): string => path.slice(path.lastIndexOf("/") + 1);

/** Each `by-<agent>` folder in the boxes' folder, by agent in byte order. */
const boxesIn = async (ctx: Context, folder: FilePath): Promise<readonly Box[]> =>
  (await ctx.files.list(folder))
    .flatMap((path) => {
      const agent = agentSchema.safeParse(
        /^by-(?<agent>.+)$/u.exec(nameOf(path))?.groups?.["agent"],
      );
      return agent.success ? [{ agent: agent.data, folder: path }] : [];
    })
    // two boxes never share an agent, so never equal
    .toSorted((a, b) => (a.agent < b.agent ? -1 : 1));

/** The numbers of a box's `msg-<N>.md`, lowest first; nothing else in it counts. */
const numbersIn = async (ctx: Context, box: Box): Promise<readonly number[]> =>
  (await ctx.files.list(box.folder))
    .flatMap((path) => {
      const found = /^msg-(?<n>\d+)\.md$/u.exec(nameOf(path))?.groups?.["n"];
      return found === undefined ? [] : [Number(found)];
    })
    .toSorted((a, b) => a - b);

export const boxesRefusal: BoxesRefusal = async (ctx, root, held) => {
  const jsonRoot = jsonRootIn((await ctx.facts.look(await storeFolderOf(ctx, root))).config);
  if (jsonRoot === null) return null;
  for (const box of await boxesIn(ctx, filePathSchema.parse(`${jsonRoot}/${BOXES_FOLDER}`))) {
    const missing = (await numbersIn(ctx, box)).find(
      (n) => !held.some(({ writer, number }) => writer === box.agent && number === n),
    );
    if (missing !== undefined)
      return failed(
        "BOX_NOT_IMPORTED",
        message`${value(box.agent)}'s box holds msg-${String(missing)}.md, and the store has no row for it${lineBreak()}its messages are imported first (slice-012f)`,
      );
  }
  return null;
};

/** What the rows hold, as `boxesRefusal` takes it: each message's writer and number. */
export const heldIn = (rows: SlikRows): readonly SlikNamed[] =>
  rows.sliks.map(({ writer, number }) => slikNamedSchema.parse({ writer, number }));

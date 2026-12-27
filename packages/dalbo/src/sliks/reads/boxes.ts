import { lineBreak, message, value } from "@optique/core/message";
import { type Context } from "../../adapters/ports.ts";
import {
  type FilePath,
  filePathSchema,
  type SlikNumber,
  slikNumberSchema,
  type Agent,
  agentSchema,
} from "dalbo-facts";
import { failed } from "../../commands/result.ts";
import { storeFolderOf } from "../../commands/storeAccess.ts";
import { jsonRootIn } from "../../facts/layout/configRead.ts";
import type { BoxFiles, BoxFilesRefusal } from "../../facts/storeHolding.contract.ts";
import { BOXES_FOLDER } from "../../pages/paths.ts";
import { slikNamedSchema } from "../../pages/sliks.ts";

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
const nameOf = (path: FilePath) => path.slice(path.lastIndexOf("/") + 1);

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
const numbersIn = async (ctx: Context, box: Box): Promise<readonly SlikNumber[]> =>
  (await ctx.files.list(box.folder))
    .flatMap((path) => {
      const found = /^msg-(?<n>\d+)\.md$/u.exec(nameOf(path))?.groups?.["n"];
      const number = slikNumberSchema.safeParse(Number(found));
      return number.success ? [number.data] : [];
    })
    .toSorted((a, b) => a - b);

/** The messages with a file in a box: asked before the rows, never after (slice-033, C20). */
export const boxFiles: BoxFiles = async (ctx, root) => {
  const jsonRoot = jsonRootIn((await ctx.facts.look(await storeFolderOf(ctx, root))).config);
  if (jsonRoot === null) return [];
  const boxes = await boxesIn(ctx, filePathSchema.parse(`${jsonRoot}/${BOXES_FOLDER}`));
  const files = await Promise.all(
    boxes.map(async (box) =>
      (await numbersIn(ctx, box)).map((number) =>
        slikNamedSchema.parse({ writer: box.agent, number }),
      ),
    ),
  );
  return files.flat();
};

/** Each writer's numbers: `held` gone through once, however many files there are, since a send asks this with the store in its hand. */
const numbersBy = (
  held: Parameters<BoxFilesRefusal>[1],
): ReadonlyMap<Agent, ReadonlySet<SlikNumber>> =>
  new Map(
    [...Map.groupBy(held, ({ writer }) => writer)].map(([writer, theirs]) => [
      writer,
      new Set(theirs.map(({ number }) => number)),
    ]),
  );

export const boxFilesRefusal: BoxFilesRefusal = (files, held) => {
  const by = numbersBy(held);
  const missing = files.find(({ writer, number }) => by.get(writer)?.has(number) !== true);
  return missing === undefined
    ? null
    : failed(
        "BOX_NOT_IMPORTED",
        message`${value(missing.writer)}'s box holds msg-${String(missing.number)}.md, and the store has no row for it${lineBreak()}its messages are imported first (slice-012f)`,
      );
};

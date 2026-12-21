import { merge, object, withDefault } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { nameOf, optionOf } from "../../catalog/parsers.ts";
import { PASSED, refuse } from "../../cli/args.ts";
import { author, relay, writeOf } from "../../cli/sliceCli.ts";
import { succeeded } from "../../commands/result.ts";
import { withStore } from "../../commands/storeAccess.ts";
import { type Agent, agentSchema } from "../../facts/sliceSchema.ts";
import { recorded } from "../../recording/recorded.ts";
import { WHY } from "../../recording/why.ts";
import type { Standing } from "../queries/views.contract.ts";
import { namedSchema, standing } from "../queries/views.ts";
import { slikRowsIn } from "../rx.ts";
import { boxesRefusal, heldIn } from "./boxes.ts";
import { sliceRowsIn } from "./changedCli.ts";

/**
 * `dalbo status [--agent <agent>]` (slice-012e, Design 3): a line each agent the rows name, its
 * messages unseen and owed, and its slices part a stub till item 101's view fills it. A read.
 */

/** The slices part's words till item 101's view: the same on every line, so never taken for a result. */
export const SLICES_STUB = "slices: in item 101's view, not yet";

/** What `status` shows: a line each agent, two spaces after the name (answer 12), or `no agents yet`. */
export const statusShown = (lines: Standing): string =>
  lines.length === 0
    ? "no agents yet"
    : lines
        .map(
          ({ agent, unseen, owed }) =>
            `  ${agent}  messages: ${String(unseen)} unseen, ${String(owed)} owed  ${SLICES_STUB}`,
        )
        .join("\n");

/** `--agent`'s line alone (answers 7 and 16): its own, or at nought for one the rows don't name. */
const onlyOf = (lines: Standing, agent: Agent | null): Standing =>
  agent === null
    ? lines
    : [lines.find((line) => line.agent === agent) ?? { agent, unseen: 0, owed: 0 }];

export const statusWords = merge(
  object({
    agent: withDefault(optionOf("agent", namedSchema, "AGENT", agentSchema.parse("cl-vk7")), null),
    author,
    relay,
  }),
  WHY,
);

/** `dalbo status`: each agent's standing, or the one `--agent` names. */
export const STATUS = recorded(nameOf("status"), statusWords, async (ctx, asked, cwd) => {
  const read = await withStore(ctx, cwd, writeOf(asked), async (store, { root, repoId }) => {
    const rows = await slikRowsIn(store);
    const box = await boxesRefusal(ctx, root, heldIn(rows));
    return box ?? succeeded(standing(rows, await sliceRowsIn(store, repoId)));
  });
  if (!read.success) return refuse(ctx, read.error);
  ctx.print(shownWords(statusShown(onlyOf(read.data, asked.agent))));
  return PASSED;
});

import { merge, object } from "@optique/core";
import { type ShownWords, shownWords } from "dalbo-brands";
import { nameOf } from "#src/catalog/parsers.ts";
import { PASSED, refuse } from "#src/cli/args.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { succeeded } from "#src/commands/result.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { timeSaid } from "#src/pages/templates/sliks.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { agentAsked, selfNotYou, whoWords } from "#src/sliks/agentAsked.ts";
import { receipts, type Receipts } from "#src/sliks/queries/sliks.ts";
import { importedOf, SLIK_KINDS } from "./imported.ts";
import { boxFiles } from "./boxes.ts";
import { POLL_LOOKS } from "#src/poll/pollWords.ts";
import { anyOf, lookedForBy, runsOf, runsWaiting, toldTo } from "./looks.ts";
import { responseSaid } from "./owedCli.ts";

/**
 * `dalbo sliks receipts <agent>|--self` (slice-012d, Design 4): what's happened to the agent's
 * messages since its last look, a `sliks receipts` or `poll` of its own, done.
 */

/** One receipt as the contract words it. */
const receiptSaid = (line: Receipts[number]) => {
  if (line.kind === "superseded")
    return `  your ${String(line.number)} superseded by your ${String(line.by)}`;
  const { reader, number, seen, response, answeredBy } = line;
  const head =
    seen === null
      ? `  ${reader} hasn't seen your ${String(number)}`
      : `  ${reader} saw your ${String(number)} at ${timeSaid(seen, true)} UTC`;
  const answers = answeredBy.map((one) => `msg ${String(one.number)}`).join(", ");
  return `${head}${responseSaid(response)}${answers === "" ? "" : `; answered by ${answers}`}`;
};

/** What `receipts` shows: a line a receipt, or `no news on what you sent`. */
export const receiptsShown = (lines: Receipts): ShownWords =>
  shownWords(
    lines.length === 0
      ? "no news on what you sent"
      : lines.map((line) => receiptSaid(line)).join("\n"),
  );

export const receiptsWords = merge(object({ who: whoWords("sliks receipts"), author, relay }), WHY);

/** Its looks (Design 6, answer 29): its own runs, and `poll`'s, never a `--check`. */
export const RECEIPTS_LOOKS = anyOf(
  lookedForBy("sliks receipts", receiptsWords, () => false),
  POLL_LOOKS,
);

/** `dalbo sliks receipts <agent>|--self`: `--self` said back first, then what's new. */
export const RECEIPTS = recorded(
  nameOf("sliks receipts"),
  receiptsWords,
  async (ctx, asked, cwd) => {
    const who = agentAsked(ctx, "sliks receipts", asked.who);
    if (!who.success) return refuse(ctx, who.error);
    const { agent, said } = who.data;
    if (said !== null) ctx.print(shownWords(said));
    const read = await withStore(ctx, cwd, writeOf(asked), async (store, { me, repoId, root }) => {
      const mismatch = selfNotYou("sliks receipts", who.data, me);
      if (mismatch !== null) return mismatch;
      const { rows, first } = await store.readOnly({
        begins: "after-the-write-under-way",
        first: async () => {
          const files = await boxFiles(ctx, root);
          const waiting = await runsWaiting(ctx, repoId);
          return {
            files,
            waiting,
          };
        },
        kinds: [...SLIK_KINDS, "commandRan"],
      });
      const imported = importedOf(rows, first.files);
      if (!imported.success) return imported;
      const told = toldTo(ctx, runsOf(rows, first.waiting, repoId))(agent, RECEIPTS_LOOKS);
      return succeeded(receipts(imported.data, agent, told));
    });
    if (!read.success) return refuse(ctx, read.error);
    ctx.print(shownWords(`${said === null ? "" : "\n"}${receiptsShown(read.data)}`));
    return PASSED;
  },
);

import type { Context } from "../adapters/ports.ts";
import type { FilePath } from "../facts/basics/paths.ts";
import { type CommandResult, succeeded } from "../commands/result.ts";
import { type MaybeSigned, signAndMaybeWrite } from "../commands/signing.ts";
import type { WriteArgs } from "../commands/storeAccess.ts";
import type { FactStore } from "../facts/store.ts";
import { type DalboFacts, factOfSchema, FACTS } from "../facts/schema.ts";
import type { Agent } from "../facts/sliceSchema.ts";
import { slikNamedSchema, slikRowsOf, type SlikRows } from "../pages/sliks.ts";
import { notYou } from "./agentAsked.ts";
import { boxFiles, boxFilesRefusal } from "./reads/boxes.ts";
import { newSliks, type NewSliks } from "./queries/sliks.ts";

/**
 * `dalbo sliks rx` (slice-012d, Design 2): the agent's new messages shown, then marked seen, by
 * id, those shown and no other, in one write. Shown first: a run stopped while showing them marks
 * nothing (RX-03), and a message written after the read is left for the next run (RX-06).
 */

const FACT = factOfSchema(FACTS);

/** The rows a message's page is read from, each with its kind, as the pages take them. */
const slikRowsIn = async (store: FactStore<DalboFacts>): Promise<SlikRows> => {
  const [written, to, seen, relates, labelled] = await Promise.all([
    store.list("slikWritten"),
    store.list("slikAddressedTo"),
    store.list("slikSeen"),
    store.list("slikRelatesTo"),
    store.list("rowLabelled"),
  ]);
  return slikRowsOf([
    ...written.map((row) => ({ type: "slikWritten", ...row })),
    ...to.map((row) => ({ type: "slikAddressedTo", ...row })),
    ...seen.map((row) => ({ type: "slikSeen", ...row })),
    ...relates.map((row) => ({ type: "slikRelatesTo", ...row })),
    ...labelled.map((row) => ({ type: "rowLabelled", ...row })),
  ]);
};

/**
 * The messages' rows, once every box is found imported; or the refusal. The boxes' files are listed
 * first: a file is written after its row, so one listed has its row by the time the rows are read, and
 * a message sent in between is no box left unimported (slice-033, C20). Every read goes through here.
 */
export const importedRowsIn = async (
  ctx: Context,
  root: FilePath,
  store: FactStore<DalboFacts>,
): Promise<CommandResult<SlikRows>> => {
  const files = await boxFiles(ctx, root);
  const rows = await slikRowsIn(store);
  const held = rows.sliks.map(({ writer, number }) => slikNamedSchema.parse({ writer, number }));
  return boxFilesRefusal(files, held) ?? succeeded(rows);
};

/**
 * Takes in `agent`'s new messages: `show` given them, then a `slikSeen` for each it was given; with
 * none, nothing written. Refused, `AGENT_NOT_YOU`, for an agent not the runner.
 */
export const takeSliks = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  agent: Agent,
  show: (taken: NewSliks) => void,
): Promise<CommandResult<MaybeSigned<NewSliks>>> =>
  signAndMaybeWrite(ctx, from, args, async ({ me, at, store, root }) => {
    if (agent !== me) return notYou("sliks rx", agent, me);
    const read = await importedRowsIn(ctx, root, store);
    if (!read.success) return read;
    const rows = read.data;
    const taken = newSliks(rows, agent);
    show(taken);
    const [first, ...rest] = taken.map(({ id }) =>
      FACT.parse({ type: "slikSeen", atTime: at, slikId: id, seenByAgent: agent }),
    );
    return succeeded(
      first === undefined
        ? { facts: null, extra: taken }
        : { facts: [first, ...rest], extra: taken },
    );
  });

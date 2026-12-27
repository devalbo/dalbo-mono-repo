import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  factIdSchema,
  marksOf,
  type RowsRead,
  type Timestamp,
  type DalboFacts,
  factOfSchema,
  FACTS,
  type Agent,
} from "dalbo-facts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { runSigned } from "#src/commands/signed/signedCommand.ts";
import type { MaybeSigned, SomeFacts } from "#src/commands/signing.ts";
import { shownNotMarked } from "#src/sliks/shownNotMarked.ts";
import type { CommandStore } from "#src/commands/signed/commandStore.ts";
import type { WriteArgs } from "#src/commands/storeAccess.ts";
import { slikNamedSchema, slikRowsOf, type SlikRows } from "#src/pages/sliks.ts";
import { notYou } from "./agentAsked.ts";
import { boxFiles, boxFilesRefusal } from "./reads/boxes.ts";
import { newSliks, type NewSliks } from "./queries/sliks.ts";

/**
 * `dalbo sliks rx` (slice-012d, Design 2): the agent's new messages shown, then marked seen, by
 * id, those shown and no other, in one write. Shown first: a run stopped while showing them marks
 * nothing (RX-03), and a message written after the read is left for the next run (RX-06).
 */

const FACT = factOfSchema(FACTS);

const slikKindSchema = z.enum([
  "slikWritten",
  "slikAddressedTo",
  "slikSeen",
  "slikRelatesTo",
  "rowLabelled",
]);
type SlikKind = Inferred<typeof slikKindSchema>;
/** The kinds a message's page is read from. */
export const SLIK_KINDS: readonly SlikKind[] = slikKindSchema.options;

/**
 * The messages' rows, once every box is found imported; or the refusal. The boxes' files are listed
 * first: a file is written after its row, so one listed has its row by the time the rows are read, and
 * a message sent in between is no box left unimported (slice-033, C20). Every read goes through here.
 */
export const importedOf = (
  rows: RowsRead<DalboFacts, SlikKind>,
  files: Awaited<ReturnType<typeof boxFiles>>,
): CommandResult<SlikRows> => {
  const read = slikRowsOf(
    SLIK_KINDS.flatMap((type) => rows.list(type).map((row) => ({ type, ...row }))),
  );
  const held = read.sliks.map(({ writer, number }) => slikNamedSchema.parse({ writer, number }));
  return boxFilesRefusal(files, held) ?? succeeded(read);
};

/** `importedOf`, for a command that only reads. */
export const importedRowsIn = async (
  ctx: Context,
  root: FilePath,
  store: Pick<CommandStore, "readOnly">,
): Promise<CommandResult<SlikRows>> => {
  const { rows, first } = await store.readOnly({
    begins: "now",
    first: () => boxFiles(ctx, root),
    kinds: SLIK_KINDS,
  });
  return importedOf(rows, first);
};

/** A `slikSeen` for each message shown that's still there, and that no other poll of the agent's has marked since (slice-033c, Design 8); null for none. */
export const marksFor = (
  agent: Agent,
  shown: NewSliks,
  rows: RowsRead<DalboFacts, "slikWritten" | "slikSeen">,
  at: Timestamp,
): SomeFacts | null => {
  const [first, ...rest] = marksOf(
    shown.map(({ id }) => id),
    new Set(rows.list("slikWritten").map(({ id }) => id)),
    new Set(
      rows
        .list("slikSeen")
        .flatMap(({ seenByAgent, slikId }) =>
          String(seenByAgent) === agent ? [factIdSchema.parse(slikId)] : [],
        ),
    ),
  ).map((id) => FACT.parse({ type: "slikSeen", atTime: at, slikId: id, seenByAgent: agent }));
  return first === undefined ? null : [first, ...rest];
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
  runSigned(ctx, from, args, {
    begins: "now",
    kinds: SLIK_KINDS,
    first: ({ root }) => boxFiles(ctx, root),
    before: ({ who, rows, first }) => {
      if (agent !== who.me) return Promise.resolve(notYou("sliks rx", agent, who.me));
      const read = importedOf(rows, first);
      if (!read.success) return Promise.resolve(read);
      const taken = newSliks(read.data, agent);
      show(taken);
      return Promise.resolve(
        succeeded(
          taken.length === 0
            ? { next: "done", answer: { facts: null, extra: taken } }
            : { next: "hold", found: taken },
        ),
      );
    },
    decide: ({ rows, at, found }) =>
      Promise.resolve(succeeded({ facts: marksFor(agent, found, rows, at), extra: found })),
    heldOff: (locked, found) =>
      shownNotMarked(
        locked,
        found.map(({ id }) => id),
      ),
  });

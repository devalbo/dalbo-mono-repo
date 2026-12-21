import { describe, expect, it } from "vitest";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import type { FilePath } from "../../src/adapters/ports.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import { rootOf } from "../helpers/jsonStoreHeld.ts";
import { dalbo, freshWorkspace } from "../helpers/realDalbo.ts";

/**
 * TX-05 (slice-012d, Design 1; the contract's answer 8; cl-rv1's verification): `sliks tx` numbers each message its
 * writer's highest plus one, under the store's lock. Sent at once from several processes of the binary on one
 * scratch store, from one writer or several, every writer's numbers are 1 to its count: none twice, none skipped.
 * Generated from seeds, 2 to 4 processes of 1 to 5 sends; on SQLite and the JSON store, and once on the trio, the
 * shared store's form, where one lock holds three stores (cl-rp1 msg 155, 2).
 */

const pick = <T>(random: Random, from: readonly T[]): T => {
  const chosen = from[random.below(from.length)];
  if (chosen === undefined) throw new Error("picked from nothing");
  return chosen;
};

/** Writers, none of them the reader: `tx` refuses a message to its own writer. */
const WRITERS: readonly Agent[] = ["cl-vk7", "cl-albo1", "cl-ops1"].map((raw) =>
  agentSchema.parse(raw),
);
const READER = agentSchema.parse("cl-rv1");
const ONE_WRITER = agentSchema.parse("cl-vk7");

/** A store kind as `init` names it, with the JSON store's root where it has one. */
const initArgs = (workspace: FilePath, kind: string): readonly string[] => [
  "init",
  "--store",
  kind,
  ...(kind === "sqlite" ? [] : ["--root", rootOf(workspace)]),
  "--author",
  "devalbo",
];

interface Sent {
  readonly process: number;
  readonly writer: Agent;
  /** null where the process was stopped by a signal. */
  readonly code: number | null;
  readonly said: string;
}

/** One process's sends, in turn; the processes run at once. */
const sendsOf = async (
  workspace: FilePath,
  process: number,
  writer: Agent,
  sends: number,
): Promise<readonly Sent[]> => {
  const sent: Sent[] = [];
  for (let each = 0; each < sends; each += 1) {
    const run = await dalbo(
      workspace,
      ["sliks", "tx", `process ${String(process)}, send ${String(each)}`, "--to", READER],
      { DALBO_AUTHOR: writer, DALBO_CLANKER: writer },
    );
    sent.push({ process, writer, code: run.code, said: `${run.stdout}${run.stderr}` });
  }
  return sent;
};

/** Each writer's numbers, from the header each send printed: `<writer> → cl-rv1 @ … [msg <N>…]`. */
const numbersOf = (sent: readonly Sent[]): Record<string, readonly number[]> => {
  const by: Record<string, number[]> = {};
  for (const { writer, said } of sent) {
    const number = /\[msg (\d+)/u.exec(said)?.[1];
    (by[writer] ??= []).push(Number(number));
  }
  return Object.fromEntries(
    Object.entries(by).map(([writer, numbers]) => [writer, numbers.toSorted((a, b) => a - b)]),
  );
};

/** What each writer's numbers must be: 1 to as many as it sent. */
const expectedOf = (sent: readonly Sent[]): Record<string, readonly number[]> => {
  const counts: Record<string, number> = {};
  for (const { writer } of sent) counts[writer] = (counts[writer] ?? 0) + 1;
  return Object.fromEntries(
    Object.entries(counts).map(([writer, count]) => [
      writer,
      Array.from({ length: count }, (_, at) => at + 1),
    ]),
  );
};

/** Sends at once into a fresh store of `kind`; every send taken, each writer's numbers 1 to its count. */
const sentAtOnce = async (random: Random, kind: string): Promise<void> => {
  const workspace = await freshWorkspace();
  const made = await dalbo(workspace, initArgs(workspace, kind));
  expect(made.code, made.stdout + made.stderr).toBe(0);
  const oneWriter = random.below(2) === 0;
  const processes = Array.from({ length: 2 + random.below(3) }, (_, process) => ({
    process,
    writer: oneWriter ? ONE_WRITER : pick(random, WRITERS),
    sends: 1 + random.below(5),
  }));
  const sent = (
    await Promise.all(
      processes.map(({ process, writer, sends }) => sendsOf(workspace, process, writer, sends)),
    )
  ).flat();
  // What every process did, its writer, exit and output, when it fails (the style guide, 3).
  const story = sent
    .map(
      (each) =>
        `process ${String(each.process)} as ${each.writer}: exit ${String(each.code)}\n${each.said}`,
    )
    .join("\n");
  expect(
    sent.filter(({ code }) => code !== 0),
    story,
  ).toEqual([]);
  expect(numbersOf(sent), story).toEqual(expectedOf(sent));
};

/** Processes of the binary, each spawned many times, on a machine as loaded as the full check leaves it. */
const AT_ONCE_MS = 900_000;

// `it.fails` until the build is merged, as the scenarios are `@fails`: `sliks tx` isn't built on this branch.
describe("TX-05: sliks tx's numbers under sends at once (slice-012d)", () => {
  it.fails(
    "on SQLite and the JSON store: each writer's numbers 1 to its count",
    async () => {
      await generatedAsync(6, async (random) => {
        await sentAtOnce(random, pick(random, ["sqlite", "jsonl-fs"] as const));
      });
    },
    AT_ONCE_MS,
  );

  it.fails(
    "on the trio, once: each writer's numbers 1 to its count",
    async () => {
      await generatedAsync(1, async (random) => {
        await sentAtOnce(random, "trio");
      });
    },
    AT_ONCE_MS,
  );
});

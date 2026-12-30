import { describe, expect, it } from "vitest";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type FilePath, type Agent, agentSchema } from "dalbo-facts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { dalbo, freshWorkspace, type RealRun } from "#tests/helpers/realDalbo.ts";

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

type StoreKind = "sqlite" | "jsonl-fs" | "trio";

/** A store kind as `init` names it, with the JSON store's root where it has one. */
const initArgs = (workspace: FilePath, kind: StoreKind) => [
  "init",
  "--store",
  kind,
  ...(kind === "sqlite" ? [] : ["--root", rootOf(workspace)]),
  "--author",
  "devalbo",
];

const nthSchema = counted("which process, how many it sends, or a message's number", z.number());
type Nth = Inferred<typeof nthSchema>;

interface Sending {
  readonly process: Nth;
  readonly writer: Agent;
}
interface Sent extends Sending {
  readonly run: RealRun;
}

/** One process's sends, in turn; the processes run at once. */
const sendsOf = async (
  workspace: FilePath,
  { process, writer }: Sending,
  sends: Nth,
): Promise<readonly Sent[]> => {
  const sent: Sent[] = [];
  for (const each of Array.from({ length: sends }).keys()) {
    const run = await dalbo(
      workspace,
      ["sliks", "tx", `process ${String(process)}, send ${String(each)}`, "--to", READER],
      { DALBO_AUTHOR: writer, DALBO_CLANKER: writer },
    );
    sent.push({ process, writer, run });
  }
  return sent;
};

const saidIn = ({ run }: Sent) => `${run.stdout}${run.stderr}`;
const byWriter = (sent: readonly Sent[]) => [...Map.groupBy(sent, ({ writer }) => writer)];

/** Each writer's numbers, from the header each send printed: `<writer> → cl-rv1 @ … [msg <N>…]`. */
const numbersOf = (sent: readonly Sent[]) =>
  Object.fromEntries(
    byWriter(sent).map(([writer, its]) => [
      writer,
      its
        .map((each) => Number(/\[msg (?<number>\d+)/u.exec(saidIn(each))?.groups?.["number"]))
        .toSorted((a, b) => a - b),
    ]),
  );

/** What each writer's numbers must be: 1 to as many as it sent. */
const expectedOf = (sent: readonly Sent[]) =>
  Object.fromEntries(byWriter(sent).map(([writer, its]) => [writer, its.map((_, at) => at + 1)]));

/** Sends at once into a fresh store of `kind`; every send taken, each writer's numbers 1 to its count. */
const sentAtOnce = async (random: Random, kind: StoreKind): Promise<void> => {
  const workspace = await freshWorkspace();
  const made = await dalbo(workspace, initArgs(workspace, kind), {});
  expect(made.code, made.stdout + made.stderr).toBe(0);
  const oneWriter = random.below(2) === 0;
  const processes = Array.from({ length: 2 + random.below(2) }, (_, process) => ({
    process,
    writer: oneWriter ? ONE_WRITER : pick(random, WRITERS),
    sends: 1 + random.below(5),
  }));
  const all = await Promise.all(
    processes.map(({ process, writer, sends }) => sendsOf(workspace, { process, writer }, sends)),
  );
  const sent = all.flat();
  // What every process did, its writer, exit and output, when it fails (the style guide, 3).
  const story = sent
    .map(
      (each) =>
        `process ${String(each.process)} as ${each.writer}: exit ${String(each.run.code)}\n${saidIn(each)}`,
    )
    .join("\n");
  expect(
    sent.filter(({ run }) => run.code !== 0),
    story,
  ).toStrictEqual([]);
  expect(numbersOf(sent), story).toStrictEqual(expectedOf(sent));
};

/** Processes of the binary, each spawned many times, on a machine as loaded as the full check leaves it. */
const AT_ONCE_MS = 120_000;

describe("TX-05: sliks tx's numbers under sends at once (slice-012d)", () => {
  it(
    "on SQLite and the JSON store: each writer's numbers 1 to its count",
    async ({ annotate }) => {
      // Act, Assert
      expect.hasAssertions();
      await generatedAsync(3, async (random) => {
        await sentAtOnce(random, pick<StoreKind>(random, ["sqlite", "jsonl-fs"]));
        await annotate("one more store");
      });
    },
    AT_ONCE_MS,
  );

  it(
    "on the trio, once: each writer's numbers 1 to its count",
    async ({ annotate }) => {
      // Act, Assert
      expect.hasAssertions();
      await generatedAsync(1, async (random) => {
        await sentAtOnce(random, "trio");
        await annotate("the trio");
      });
    },
    AT_ONCE_MS,
  );
});

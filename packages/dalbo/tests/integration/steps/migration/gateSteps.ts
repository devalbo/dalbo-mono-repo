import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { freshFolder, storeOf } from "../../../helpers/realDalbo.ts";
import { MESSAGES, reportPathOf, stateOf } from "./migrationWorld.ts";

/** A report line as the steps edit it: any fields, kept whole. */
const reportLineSchema = z.record(z.string(), z.unknown());

/** The store's config as the guard's path rule edits it: its stores' roots, every other field kept. */
const storeConfigSchema = z.looseObject({
  stores: z.array(z.looseObject({ type: z.string(), config: z.record(z.string(), z.unknown()) })),
});

/**
 * slice-012f's gate and guard, as cl-rv1's G1 to G7 and R3 to R5 hold them (answers 37, 39, 40): the gate's answer
 * read from its output, a report edited only where a hand alone could make the gate fail, and the store's JSON root
 * moved outside the folder the guard allows.
 */

// The gate (answer 37): exit 2, `MIGRATION_GATE_FAILED`, a line naming the condition and the author; the others held.
Then(/^the gate fails (\S+) for (\S+)$/u, (world: Scenario, condition: string, author: string) => {
  const lines = world.ran.stdout.split("\n");
  expect({
    code: world.ran.code,
    refused: lines.some((line) => line.includes("MIGRATION_GATE_FAILED")),
  }).toEqual({
    code: 2,
    refused: true,
  });
  const failed = lines.filter((line) => line.includes(condition) && line.includes(author));
  expect(failed, world.ran.stdout).not.toEqual([]);
});

Then("the gate holds every condition", (world: Scenario) => {
  expect(world.ran.code, world.ran.stdout).toBe(0);
  for (const condition of [
    "every-author-reported",
    "one-commit",
    "counts-hold",
    "nothing-waiting",
    "differences-allowed",
    "every-header-read",
    "unmapped-accepted",
    // over a staging, the eighth (answer 68)
    ...(stateOf(world).staged ? ["rows-as-staged"] : []),
  ]) {
    expect(world.ran.stdout).toContain(condition);
  }
});

/** An author's report, its lines rewritten by `edit`: what only a hand could do, for the gate's own checks. */
const editReport = async (
  world: Scenario,
  author: string,
  edit: (lines: readonly Record<string, unknown>[]) => readonly Record<string, unknown>[],
): Promise<void> => {
  const lines = (await readFile(reportPathOf(world, author, "jsonl"), "utf8"))
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => reportLineSchema.parse(JSON.parse(line)));
  await writeFile(
    reportPathOf(world, author, "jsonl"),
    `${edit(lines)
      .map((l) => JSON.stringify(l))
      .join("\n")}\n`,
  );
};

Given(
  /^(\S+)'s report's last counts line says (\d+) files$/u,
  async (world: Scenario, agent: string, n: string) => {
    await editReport(world, agent, (lines) => {
      const at = lines.findLastIndex((line) => line["kind"] === "counts");
      return lines.map((line, i) => (i === at ? { ...line, files: Number(n) } : line));
    });
  },
);

Given(
  /^(\S+)'s report gains a difference whose why is (\S+)$/u,
  async (world: Scenario, agent: string, why: string) => {
    const hash = "0".repeat(40);
    const path = `${MESSAGES}/by-${agent}/msg-1.md`;
    await editReport(world, agent, (lines) => [
      ...lines,
      { kind: "difference", why, path, was: hash, rendered: hash },
    ]);
  },
);

// The guard's path rule (answer 40): a JSON root outside the folder TEST_DALBO_STORE_DIR names, its parent.
Given("the store's JSON root is outside the scratch folder", async (world: Scenario) => {
  const file = join(storeOf(world.folder), "dalbo-store.json");
  const config = storeConfigSchema.parse(JSON.parse(await readFile(file, "utf8")));
  const outside = await freshFolder();
  for (const store of config.stores) if (store.type === JSONL_FS) store.config["root"] = outside;
  await writeFile(file, `${JSON.stringify(config, null, 2)}\n`);
});

// R3 (answers 57, 58): the tests' relay, running, given to the run as `--relay`, which the guard probes.
Given("a relay answers at the tests' address", (world: Scenario) => {
  stateOf(world).relay = world.relay;
});

Then("the refusal names the tests' relay", (world: Scenario) => {
  expect(world.ran.stdout).toContain(world.relay);
});

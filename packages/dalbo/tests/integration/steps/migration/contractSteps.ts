import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type DataTable, type DocString, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { filePathSchema } from "../../../../src/adapters/ports.ts";
import {
  agentNameSchema,
  commitSchema,
  slikNumberSchema,
  timestampSchema,
} from "../../../../src/facts/kinds/brands.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";
import {
  migrationReportLineSchema,
  timePlacingRuleSchema,
} from "../../../../scripts/migrate-boxes/migrate.contract.ts";
import { expectRoundTrip } from "./roundTrip.ts";
import {
  boxFilesOf,
  expectNothingWritten,
  keyOf,
  lastRunOf,
  MESSAGES,
  rowsOfSlik,
  runMigration,
  serve,
  servedAt,
  slikRows,
  stateOf,
} from "./migrationWorld.ts";

/**
 * slice-012f's step sentences (its contract, "The step sentences"): the contract's meaning, cl-rv1's bodies. Every
 * count and row is read back through `facts export`, never taken from the report (answer 15).
 */

Given(
  /^the boxes at commit (\S+) hold:$/u,
  async (world: Scenario, commit: string, files: DataTable) => {
    const at = commitSchema.parse(commit);
    for (const { path, text } of files.hashes()) {
      await serve(world, at, filePathSchema.parse(path), `${text ?? ""}\n`);
    }
  },
);

Given(
  /^the box file (\S+) at commit (\S+) holds:$/u,
  async (world: Scenario, path: string, commit: string, text: DocString) => {
    await serve(
      world,
      commitSchema.parse(commit),
      filePathSchema.parse(path),
      `${text.toString()}\n`,
    );
  },
);

// The adapter's file, written as devalbo's block writes it (answer 25): the port only reads it.
Given(/^the slik pages are (on|off)$/u, async (world: Scenario, onOff: string) => {
  const folder = join(rootOf(world.folder), "config");
  await mkdir(folder, { recursive: true });
  await writeFile(
    join(folder, "feature-flags.json"),
    `${JSON.stringify({ sliksPages: onOff === "on" })}\n`,
  );
});

// devalbo's run sets no DALBO_CLANKER (answer 4).
When(
  /^(\S+) runs the migration at (\S+)$/u,
  async (world: Scenario, agent: string, commit: string) => {
    const author = agentNameSchema.parse(agent);
    const at = commitSchema.parse(commit);
    stateOf(world).author = author;
    stateOf(world).commit = at;
    await runMigration(
      world,
      ["--commit", at, "--author", author],
      author === "devalbo" ? null : author,
    );
  },
);

/**
 * Each of `agent`'s files accounted for (answer 16): a `msg-<N>.md` a slikWritten row of its writer and number, or
 * listed, or kept `unmapped` (answer 67); any other file listed `not-a-message`. No row twice.
 */
const expectBoxAccounted = async (
  world: Scenario,
  agent: string,
  commit: string,
): Promise<void> => {
  const rows = await slikRows(world);
  const listed = new Map(
    (await lastRunOf(world, agent)).flatMap((line) =>
      line.kind === "listed" ? [[String(line.path), line.why]] : [],
    ),
  );
  const unmapped = new Set(
    (await lastRunOf(world, agent)).flatMap((line) =>
      line.kind === "unmapped" ? [String(line.path)] : [],
    ),
  );
  const unaccounted = boxFilesOf(world, commit, agent).filter((path) => {
    const why = listed.get(`${MESSAGES}/${path}`);
    const n = /^msg-(\d+)\.md$/u.exec(path.split("/")[1] ?? "")?.[1];
    if (n === undefined) return why !== "not-a-message";
    const kept = why !== undefined || unmapped.has(`${MESSAGES}/${path}`);
    return rowsOfSlik(rows, "slikWritten", keyOf(agent, n)).length !== 1 && !kept;
  });
  expect(unaccounted, `${agent}'s files with neither one row nor a listed line`).toEqual([]);
  // by its key, writer and number (answer 47): ids are each a row's own, so never alike
  const keys = rows
    .filter((row) => row.type === "slikWritten")
    .map((row) => keyOf(String(row.writtenByAgent), String(row.slikNumber)));
  expect(keys.length, "a slikWritten twice").toBe(new Set(keys).size);
};

Then(/^(\S+)'s box is all rows, or listed$/u, async (world: Scenario, agent: string) => {
  const commit = stateOf(world).commit;
  if (commit === null) throw new Error("no migration has run in the scenario");
  await expectBoxAccounted(world, agentNameSchema.parse(agent), commit);
});

// After the run order: every box accounted for, and no author's last run waiting (answer 16).
Then("every box is all rows, or listed", async (world: Scenario) => {
  const commit = stateOf(world).commit;
  if (commit === null) throw new Error("no migration has run in the scenario");
  const agents = new Set(
    [...servedAt(world, commit).keys()].map((path) =>
      (path.split("/")[0] ?? "").replace(/^by-/u, ""),
    ),
  );
  for (const agent of agents) {
    await expectBoxAccounted(world, agent, commit);
    const waiting = (await lastRunOf(world, agent)).filter((line) => line.kind === "waiting");
    expect(waiting, `${agent}'s last run`).toEqual([]);
  }
});

Then(
  "each message rendered from the rows equals its file but for the differences listed",
  async (world: Scenario) => {
    await expectRoundTrip(world);
  },
);

/** Whether a report line names the message: by its key, or by its file's path. */
const names = (line: Readonly<Record<string, unknown>>, writer: string, n: number): boolean => {
  const message = line["message"];
  if (typeof message === "object" && message !== null) {
    return Reflect.get(message, "writer") === writer && Reflect.get(message, "number") === n;
  }
  return line["path"] === `${MESSAGES}/by-${writer}/msg-${String(n)}.md`;
};

// The last run's lines (answer 9), of the author whose run the scenario ran last.
Then(
  /^the report has an? (\S+) line for (\S+) msg (\d+)$/u,
  async (world: Scenario, kind: string, writer: string, n: string) => {
    const author = stateOf(world).author;
    if (author === null) throw new Error("no migration has run in the scenario");
    const wanted = migrationReportLineSchema.options.find((each) => each.shape.kind.value === kind);
    if (wanted === undefined) throw new Error(`${kind} isn't a kind of report line`);
    const number = slikNumberSchema.parse(Number(n));
    const lines = (await lastRunOf(world, author)).filter((line) => line.kind === kind);
    expect(
      lines.some((line) => names(line, agentNameSchema.parse(writer), number)),
      `${author}'s last run: ${JSON.stringify(lines)}`,
    ).toBe(true);
  },
);

// Answer 74's 9: a waiting line names what waits, a relation or a seen, and the file it came from.
Then(
  /^the report has a waiting line of a (relation|seen) for (\S+) msg (\d+), from (\S+)$/u,
  async (world: Scenario, of: string, writer: string, n: string, path: string) => {
    const author = stateOf(world).author;
    if (author === null) throw new Error("no migration has run in the scenario");
    const number = slikNumberSchema.parse(Number(n));
    const lines = (await lastRunOf(world, author)).filter(
      (line) =>
        line.kind === "waiting" &&
        line.of === of &&
        line.from.path === `${MESSAGES}/${path}` &&
        names(line, agentNameSchema.parse(writer), number),
    );
    expect(lines.length, `${author}'s last run`).toBe(1);
  },
);

// A seen row at the time, and the reader's `placed` line with its rule (C2).
Then(
  /^(\S+) has seen (\S+) msg (\d+) at (\S+) by (\S+)$/u,
  async (world: Scenario, agent: string, writer: string, n: string, time: string, rule: string) => {
    const reader = agentNameSchema.parse(agent);
    const key = keyOf(agentNameSchema.parse(writer), slikNumberSchema.parse(Number(n)));
    const at = timestampSchema.parse(time);
    const seens = rowsOfSlik(await slikRows(world), "slikSeen", key).filter(
      (row) => row.seenByAgent === reader,
    );
    expect(seens.map((row) => row.atTime)).toEqual([at]);
    const placed = (await lastRunOf(world, reader)).filter(
      (line) => line.kind === "placed" && keyOf(line.message.writer, line.message.number) === key,
    );
    expect(placed).toMatchObject([{ reader, at, rule: timePlacingRuleSchema.parse(rule) }]);
  },
);

Then("nothing is written", async (world: Scenario) => {
  await expectNothingWritten(world);
});

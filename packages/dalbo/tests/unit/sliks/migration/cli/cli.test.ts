import { describe, expect, it } from "vitest";
import { type Fake, path } from "../../../../helpers/fakeContext.ts";
import { envValueSchema } from "../../../../../src/adapters/ports.ts";
import { migrationCli, reportSaid } from "../../../../../scripts/migrate-boxes/cli.ts";
import { agentNameSchema } from "../../../../../src/facts/kinds/brands.ts";
import { DALBO_RELAY } from "../../../../../src/facts/relayAddress.ts";
import { AGENTS, COMMIT, RELAY, rowsOf } from "../rows/world.ts";
import { EVERY, gateWorld, reportAt, ROOT } from "../gate/gateWorld.ts";

/**
 * The script's words (slice-012f, part 10; answers 28, 34, 58): a run, a line a box then where its report went; the
 * gate, a line a condition held; a refusal, exit 2; words it can't read, its usage; the run recorded as `scripts migrate-boxes` (answer 63).
 */

const AGENTS_AT = "/scripts/agents.json";

/** The script run with `words`, as `clanker`; its exit code, and what it printed. */
const cli = async (fake: Fake, words: readonly string[], clanker: string | null = "cl-vk7") => {
  fake.files.set(AGENTS_AT, JSON.stringify(AGENTS));
  const ctx = {
    ...fake.ctx,
    env: { ...fake.ctx.env, clanker: clanker === null ? null : envValueSchema.parse(clanker) },
  };
  const printedFrom = fake.printed.length;
  const code = await migrationCli(ctx, words, path("/repo"), path(AGENTS_AT));
  return { code, said: fake.printed.slice(printedFrom).map(String) };
};

const RUN = ["--commit", COMMIT, "--author", "cl-vk7", "--relay", RELAY];

describe("a run", () => {
  it("says a line a box, then where its report went", async () => {
    const { code, said } = await cli(await gateWorld(EVERY), RUN);
    expect(code).toBe(0);
    expect(said).toEqual([
      "cl-vk7: files 1, rows 1, written 1, listed 1, relations named 0, relation rows 0, waiting 0, inbox lines 1, lines seen 0, seens 0",
      `report: ${reportAt("cl-vk7")}, its page ${ROOT}/sliks/migration/cl-vk7.md`,
    ]);
  });

  it("says its report went nowhere on a store with no jsonl-fs part", async () => {
    const { said } = await cli(await gateWorld(EVERY, { store: "sqlite" }), RUN);
    expect(said.at(-1)).toBe("report: not written, the store has no jsonl-fs part");
  });

  it("is recorded as scripts migrate-boxes, handled by dalbo, its words as typed (answers 60, 63)", async () => {
    const fake = await gateWorld(EVERY);
    await cli(fake, RUN);
    const row = rowsOf(fake, "commandRan").find((each) => each["commandName"] !== "init");
    expect([row?.["commandName"], row?.["handledBy"], row?.["commandOutcome"]]).toEqual([
      "scripts migrate-boxes",
      "dalbo",
      "done",
    ]);
    expect(String(row?.["commandTyped"])).toContain(
      `node packages/dalbo/scripts/migrate-boxes/bin.ts --commit ${COMMIT} --author cl-vk7 --relay "<withheld: a relay address>"`,
    );
  });

  it("refused is exit 2, the refusal said", async () => {
    const { code, said } = await cli(await gateWorld(EVERY), RUN, "cl-rv1");
    expect(code).toBe(2);
    expect(said.join("\n")).toContain("DALBO_CLANKER is cl-rv1");
  });
});

describe("the gate", () => {
  it("says a line a condition held", async () => {
    const { code, said } = await cli(await gateWorld(), [
      "--gate",
      "--author",
      "cl-vk7",
      "--relay",
      RELAY,
    ]);
    expect([code, said[0], said.length]).toEqual([0, "held: every-author-reported", 7]);
  });

  it("failing is exit 2, MIGRATION_GATE_FAILED", async () => {
    const { code, said } = await cli(await gateWorld(["devalbo"]), [
      "--gate",
      "--author",
      "cl-vk7",
      "--relay",
      RELAY,
    ]);
    expect(code).toBe(2);
    expect(said.join("\n")).toContain("every-author-reported");
  });
});

describe("where a report went", () => {
  it("nowhere, outside a repo", async () => {
    const fake = await gateWorld(EVERY);
    expect(await reportSaid(fake.ctx, path("/elsewhere"), agentNameSchema.parse("cl-vk7"))).toBe(
      "report: not written, the store has no jsonl-fs part",
    );
  });
});

describe("the relay", () => {
  it("is --relay's when given: one answering there refuses the run", async () => {
    const { code, said } = await cli(await gateWorld(EVERY, { relaysAnswering: [RELAY] }), RUN);
    expect([code, said.join("\n").includes(RELAY)]).toEqual([2, true]);
  });

  it("is DALBO_RELAY's when --relay is left out", async () => {
    const { said } = await cli(await gateWorld(EVERY, { relaysAnswering: [DALBO_RELAY] }), [
      "--commit",
      COMMIT,
      "--author",
      "cl-vk7",
    ]);
    expect(said.join("\n")).toContain(DALBO_RELAY);
  });
});

describe("words it can't read", () => {
  it.each([
    ["no --author", ["--commit", COMMIT]],
    ["neither --commit nor --gate", ["--author", "cl-vk7"]],
    ["both --commit and --gate", ["--gate", "--commit", COMMIT, "--author", "cl-vk7"]],
  ])("%s: exit 2, its usage said", async (_case, words) => {
    const { code, said } = await cli(await gateWorld(EVERY), words);
    expect(code).toBe(2);
    expect(said.join("\n")).toContain("bin.ts --gate --author <agent>");
  });

  it("a commit that isn't one: refused, VALUE_INVALID", async () => {
    const { code, said } = await cli(await gateWorld(EVERY), [
      "--commit",
      "nope",
      "--author",
      "cl-vk7",
    ]);
    expect(code).toBe(2);
    expect(said.join("\n")).toContain("--commit");
  });
});

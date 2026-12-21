import { describe, expect, it } from "vitest";
import { type Fake, path } from "../../../../helpers/fakeContext.ts";
import { envValueSchema } from "../../../../../src/adapters/ports.ts";
import { migrationCli } from "../../../../../scripts/migrate-boxes/cli.ts";
import { AGENTS, COMMIT, RELAY } from "../rows/world.ts";
import { FOLDER, stagedEvery, stageWorld } from "./stageWorld.ts";

/**
 * `--stage <folder>` in the script's words (answer 68): a staged run says a line a box, then where its rows and report
 * went; a folder not absolute is the working folder's; the gate over a staging says its eighth condition, and its note.
 */

const AGENTS_AT = "/scripts/agents.json";

/** The script run with `words`, as `clanker`; its exit code, and what it printed. */
const cli = async (fake: Fake, words: readonly string[], clanker = "cl-rv1") => {
  fake.files.set(AGENTS_AT, JSON.stringify(AGENTS));
  const ctx = { ...fake.ctx, env: { ...fake.ctx.env, clanker: envValueSchema.parse(clanker) } };
  const printedFrom = fake.printed.length;
  const code = await migrationCli(ctx, words, path("/repo"), path(AGENTS_AT));
  return { code, said: fake.printed.slice(printedFrom).map(String) };
};

const staged = (folder: string) => ["--commit", COMMIT, "--author", "cl-rv1", "--stage", folder];

describe("a staged run's words", () => {
  it("says a line a box, then where its rows and its report went", async () => {
    const { code, said } = await cli(await stageWorld(), staged(FOLDER));
    expect(code).toBe(0);
    expect(said.slice(1)).toEqual([
      `rows: ${FOLDER}/cl-rv1.rows.jsonl`,
      `report: ${FOLDER}/cl-rv1.jsonl, its page ${FOLDER}/cl-rv1.md`,
    ]);
  });

  it("takes a folder not absolute as the working folder's", async () => {
    const fake = await stageWorld();
    const { said } = await cli(fake, staged("staged"));
    expect(said.at(-2)).toBe("rows: /repo/staged/cl-rv1.rows.jsonl");
    expect(fake.files.has("/repo/staged/cl-rv1.rows.jsonl")).toBe(true);
  });
});

describe("the gate over a staging's words", () => {
  it("says each condition held, the eighth with nothing written yet", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake);
    const words = ["--gate", "--author", "cl-vk7", "--stage", FOLDER, "--relay", RELAY];
    const { code, said } = await cli(fake, words, "cl-vk7");
    expect([code, said.length, said.at(-1)]).toEqual([
      0,
      8,
      "held: rows-as-staged, nothing written yet",
    ]);
  });
});

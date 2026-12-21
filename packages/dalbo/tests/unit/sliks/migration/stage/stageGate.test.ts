import { describe, expect, it } from "vitest";
import { MIGRATION_GATE_CONDITIONS } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { RELAY } from "../rows/world.ts";
import { FOLDER, gateSaid, ROOT, stagedEvery, stageWorld } from "./stageWorld.ts";

/**
 * The gate over a staging (slice-012f, answers 68 to 70): the folder's reports; with no row of a staged author in the
 * store, `rows-as-staged` held, nothing written yet (S2b); after the sitting, the store's reports too, and every row
 * the store holds compared with the staged ones, by key and field, devalbo's seens by key alone (S3, S4).
 */

type Fake = Awaited<ReturnType<typeof stageWorld>>;

const EVERY_HELD = MIGRATION_GATE_CONDITIONS.map((condition) => ({ held: true, condition }));

/** The gate's refusal in words: none where it holds. */
const wordsOf = async (fake: Fake): Promise<string> => {
  const said = await gateSaid(fake);
  return "words" in said ? `${said.code}: ${said.words}` : "";
};

/** An author's staged file, its lines rewritten. */
const restage = (fake: Fake, author: string, change: (lines: string[]) => string[]): void => {
  const at = `${FOLDER}/${author}.rows.jsonl`;
  const lines = (fake.files.get(at) ?? "").split("\n").filter((line) => line !== "");
  fake.files.set(
    at,
    change(lines)
      .map((line) => `${line}\n`)
      .join(""),
  );
};

describe("before the sitting (S2b)", () => {
  it("holds every condition, rows-as-staged with nothing written yet", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake);
    expect(await gateSaid(fake)).toEqual({
      held: EVERY_HELD.map((line) =>
        line.condition === "rows-as-staged" ? { ...line, note: "nothing written yet" } : line,
      ),
    });
  });

  it("reads the folder's reports: an author not staged fails every-author-reported", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake);
    fake.files.delete(`${FOLDER}/cl-albo1.jsonl`);
    expect(await wordsOf(fake)).toContain(
      `every-author-reported: cl-albo1: no report at ${FOLDER}/cl-albo1.jsonl`,
    );
  });

  it("probes no relay: it answers with one live", async () => {
    const fake = await stageWorld(undefined, { relaysAnswering: [RELAY] });
    await stagedEvery(fake);
    expect(await gateSaid(fake)).toHaveProperty("held");
  });

  it("is refused where devalbo's accepted lines can't be read", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake);
    fake.files.set(`${ROOT}/sliks/migration/accepted.json`, "{");
    expect(await gateSaid(fake)).toMatchObject({ code: "MIGRATION_GATE_FAILED" });
  });
});

describe("after the sitting (S3, S4)", () => {
  it("holds every condition where the store holds the staged rows", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake, true);
    expect(await gateSaid(fake)).toEqual({ held: EVERY_HELD });
  });

  it("fails rows-as-staged for a row written and not staged, naming its owner", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake, true);
    restage(fake, "cl-vk7", (lines) => lines.filter((line) => !line.includes('"kind":"message"')));
    expect(await wordsOf(fake)).toContain(
      "rows-as-staged: cl-vk7: message cl-vk7 msg 1: written, not staged",
    );
  });

  it("fails it for a row staged and not written, and one whose field differs", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake, true);
    restage(fake, "cl-rv1", (lines) => [
      ...lines.map((line) => line.replace('"text":"the body"', '"text":"another body"')),
      JSON.stringify({
        kind: "seen",
        key: { message: { writer: "cl-vk7", number: 1 }, reader: "cl-rv1" },
        path: null,
        line: 0,
        atTime: "2026-12-21T11:00:00.000Z",
      }),
    ]);
    const said = await wordsOf(fake);
    expect(said).toContain("seen cl-vk7 msg 1 by cl-rv1: staged, not written");
    expect(said).toContain('message cl-rv1 msg 1: written {"atTime"');
  });

  it("compares devalbo's seens by key alone: their time the run's", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake, true);
    restage(fake, "devalbo", (lines) =>
      lines.map((line) => line.replace(/"atTime":"[^"]+"/u, '"atTime":"2020-01-01T00:00:00.000Z"')),
    );
    expect(await gateSaid(fake)).toEqual({ held: EVERY_HELD });
  });

});

describe("after the sitting, the store's reports", () => {
  it("reads the store's reports too: one missing there fails every-author-reported", async () => {
    const fake = await stageWorld();
    await stagedEvery(fake, true);
    fake.files.delete(`${ROOT}/sliks/migration/cl-rv1.jsonl`);
    expect(await wordsOf(fake)).toContain(
      `every-author-reported: cl-rv1: no report at ${ROOT}/sliks/migration/cl-rv1.jsonl`,
    );
  });

  it("fails every-author-reported where the store has no jsonl-fs part to hold the reports", async () => {
    const fake = await stageWorld(undefined, { store: "sqlite" });
    await stagedEvery(fake, true);
    expect(await wordsOf(fake)).toContain(
      "every-author-reported: cl-vk7: the store has no jsonl-fs part, so no report",
    );
  });
});

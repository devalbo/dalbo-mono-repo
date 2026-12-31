import { describe, expect, it, type Mock, vi } from "vitest";
import { journalOf, jsonFilesAt } from "dalbo-store-json";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { JSONL_FS } from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";

/**
 * slice-033b, case 8: a journal left, and the store judged again before it's replayed, by the judging the command
 * opened by. A newer dalbo's journal reads as torn, so replaying it would drop its facts.
 */

type StoreSeen = typeof SET_UP;

const FILES = jsonFilesAt(JSON_ROOT);
const TRIO: StoreSeen = {
  ...SET_UP,
  config: readConfig(JSON.stringify(configOf("trio", FAKE_REPO, newest))),
  [JSONL_FS]: "there",
};
const LOST: StoreSeen = { ...TRIO, sqlite: "absent" };
/** The config a migration to a newer dalbo leaves. */
const MOVED_ON: StoreSeen = {
  ...TRIO,
  config: readConfig(JSON.stringify({ ...configOf("trio", FAKE_REPO, newest), format: 2 })),
};
const FACT = sliceAddedFact({});
const JOURNAL = journalOf([{ ...FACT, id: idOf(FACT, "devalbo"), author: "devalbo" }]);

const on = (seen: StoreSeen, journal: Parameters<Fake["json"]["files"]["set"]>[1]): Fake => {
  const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: "devalbo", seen });
  fake.json.files.set(FILES.journal, journal);
  return fake;
};

/** `fake`, its store moved on once it has been looked at `looks` times. */
const movingAfter = (fake: Fake, looks: 1 | 2): Fake => {
  const { facts } = fake.ctx;
  const look: Mock<typeof facts.look> = vi.fn<typeof facts.look>((folder) =>
    look.mock.calls.length > looks ? Promise.resolve(MOVED_ON) : facts.look(folder),
  );
  return { ...fake, ctx: { ...fake.ctx, facts: { ...facts, look } } };
};

const NEWER_JOURNAL = '{"rows":1}\n{"newer":true}';

type Words = Parameters<typeof cli>[1];
/** What's run, on which store, how often it's looked at before it moves on, and the command. */
const RUN: readonly (readonly [Words, StoreSeen, 1 | 2, readonly Words[]])[] = [
  ["a read", TRIO, 1, ["slices"]],
  ["a render", TRIO, 1, ["pages", "render"]],
  ["a copy", TRIO, 1, ["facts", "copy"]],
  ["a copy filling a store lost, under its hold", LOST, 2, ["facts", "copy"]],
];

describe("a store moved on since the command opened it", () => {
  it.each(RUN)(
    "refuses %s as opening it now would, the journal still there",
    async (_what, seen, looks, line) => {
      // Arrange
      const fake = on(seen, NEWER_JOURNAL);

      // Act
      const { code, printed } = await cli(movingAfter(fake, looks), ...line);

      // Assert
      expect(code).toBe(2);
      expect(printed.join("\n")).toMatch(/^dalbo: STORE_DIVERGED: /u);
      expect(fake.json.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
    },
  );
});

describe("facts copy with a store lost and a journal left", () => {
  it("replays it and fills the lost one, where judging it as other commands are would refuse it", async () => {
    // Arrange
    const fake = on(LOST, JOURNAL);

    // Act
    const { code, printed } = await cli(fake, "facts", "copy");

    // Assert
    expect([code, printed.join("\n")]).toStrictEqual([
      0,
      expect.stringContaining("made dalbo-db.sqlite again, filled from the others"),
    ]);
    expect([fake.json.files.has(FILES.journal), fake.rows.sqlite.size]).toStrictEqual([false, 1]);
  });
});

import { describe, expect, it } from "vitest";
import { journalOf } from "../../../../../src/facts/json/journal.ts";
import { jsonFilesAt } from "../../../../../src/facts/json/jsonFiles.ts";
import { readConfig } from "../../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../../src/facts/layout/version.ts";
import { JSONL_FS } from "../../../../../src/facts/storeWhere.ts";
import { cli } from "../../../../helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "../../../../helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "../../../../helpers/fakeLayout.ts";
import { idOf } from "../../../../helpers/idOf.ts";
import { JSON_ROOT } from "../../../../helpers/json/jsonStores.ts";
import { sliceAddedFact } from "../../../../helpers/sliceFacts.ts";
import { configOf } from "../../../../helpers/storeConfigs.ts";

/**
 * slice-033b, case 8: a journal left, and the store judged again before it's replayed, by the judging the command
 * opened by. A newer dalbo's journal reads as torn, so replaying it would drop its facts.
 */

const FILES = jsonFilesAt(JSON_ROOT);
const TRIO: StoreSeen = {
  ...SET_UP,
  config: readConfig(JSON.stringify(configOf("trio", FAKE_REPO))),
  [JSONL_FS]: "there",
};
const LOST: StoreSeen = { ...TRIO, sqlite: "absent" };
/** The config a migration to a newer dalbo leaves. */
const MOVED_ON: StoreSeen = {
  ...TRIO,
  config: readConfig(JSON.stringify({ ...configOf("trio", FAKE_REPO), format: 2 })),
};
const FACT = sliceAddedFact();
const JOURNAL = journalOf([{ ...FACT, id: idOf(FACT, "devalbo"), author: "devalbo" }]);

const on = (seen: StoreSeen, journal: string): Fake => {
  const fake = fakeContext({ files: workspaceFiles(), author: "devalbo", seen });
  fake.json.files.set(FILES.journal, journal);
  return fake;
};

/** `fake`, its store moved on once it has been looked at `looks` times. */
const movingAfter = (fake: Fake, looks: number): Fake => {
  const { look } = fake.ctx.facts;
  let looked = 0;
  return {
    ...fake,
    ctx: {
      ...fake.ctx,
      facts: {
        ...fake.ctx.facts,
        look: (folder) => {
          looked += 1;
          return looked > looks ? Promise.resolve(MOVED_ON) : look(folder);
        },
      },
    },
  };
};

const NEWER_JOURNAL = '{"rows":1}\n{"newer":true}';

describe("a store moved on since the command opened it", () => {
  it.each([
    ["a read", TRIO, 1, ["slices"]],
    ["a render", TRIO, 1, ["pages", "render"]],
    ["a copy", TRIO, 1, ["facts", "copy"]],
    ["a copy filling a store lost, under its hold", LOST, 2, ["facts", "copy"]],
  ] as const)(
    "refuses %s as opening it now would, the journal still there",
    async (_what, seen, looks, line) => {
      const fake = on(seen, NEWER_JOURNAL);
      const { code, printed } = await cli(movingAfter(fake, looks), ...line);
      expect(code).toBe(2);
      expect(printed.join("\n")).toMatch(/^dalbo: STORE_DIVERGED: /u);
      expect(fake.json.files.get(FILES.journal)).toBe(NEWER_JOURNAL);
    },
  );
});

describe("facts copy with a store lost and a journal left", () => {
  it("replays it and fills the lost one, where judging it as other commands are would refuse it", async () => {
    const fake = on(LOST, JOURNAL);
    const { code, printed } = await cli(fake, "facts", "copy");
    expect([code, printed.join("\n")]).toEqual([
      0,
      expect.stringContaining("made dalbo-db.sqlite again, filled from the others"),
    ]);
    expect([fake.json.files.has(FILES.journal), fake.rows.sqlite.size]).toEqual([false, 1]);
  });
});

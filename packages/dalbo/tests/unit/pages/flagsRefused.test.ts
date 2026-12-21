import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "../../../src/facts/json/fileOps.ts";
import { FLAGS_FILE } from "../../../src/workspace/workspaceConfig.ts";
import { cli } from "../../helpers/cli.ts";
import type { Fake } from "../../helpers/fakeContext.ts";
import { countOf, ROOT, tx, txWorld } from "../sliks/txWorld.ts";

/**
 * `FLAGS_INVALID` where slik pages render, and nowhere else (slice-012f, answer 1; cl-rv1's R11): a slik write and
 * `pages render` refused over a flags file that can't be read, nothing written; a slice's write, which renders no
 * slik page, and a read, each taken over the same file. And `pages render` saying the slik pages are off.
 */

const FLAGS = jsonPathSchema.parse(`${ROOT}/${FLAGS_FILE}`);
const REFUSED = `dalbo: FLAGS_INVALID: ${FLAGS} can't be read as the feature flags: `;
const OFF =
  "  the slik pages are off: messages, inboxes and indexes aren't rendered (sliksPages, config/feature-flags.json)";

/** The trio at `ROOT`, slice-001 added, and the flags file holding `flags`. */
const flagged = async (flags: string): Promise<Fake> => {
  const fake = await txWorld("trio");
  await cli(fake, "slice", "add", "--name", "one");
  fake.json.files.set(FLAGS, flags);
  return fake;
};

describe("FLAGS_INVALID where slik pages render (R11)", () => {
  it("refuses a slik write over a bad flags file, nothing written in any store", async () => {
    const fake = await flagged("not the flags");
    const before = { rows: countOf(fake), files: new Map(fake.json.files) };
    const { code, printed } = await tx(fake, "hi", "--to", "cl-rv1");
    expect(code).toBe(2);
    expect(printed[0]).toContain(REFUSED);
    expect(printed[0]).toContain("nothing was written: put it right, or remove it");
    expect({ rows: countOf(fake), files: fake.json.files }).toEqual(before);
  });

  it("refuses pages render, and --check, over a bad flags file", async () => {
    const fake = await flagged('{ "sliksPages": "off" }');
    for (const words of [
      ["pages", "render"],
      ["pages", "render", "--check"],
    ]) {
      const { code, printed } = await cli(fake, ...words);
      expect([code, printed[0]?.startsWith(REFUSED)]).toEqual([2, true]);
    }
  });

  it("takes a slice's write and a read over the same file: the flags aren't read at the open", async () => {
    const fake = await flagged("not the flags");
    expect((await cli(fake, "slice", "set", "slice-001", "--state", "building")).code).toBe(0);
    expect((await cli(fake, "slices")).code).toBe(0);
  });
});

describe("pages render with the slik pages off (answer 1)", () => {
  it("says they're off, and a slik write with them off writes no slik page", async () => {
    const fake = await flagged('{ "sliksPages": false }');
    expect((await tx(fake, "hi", "--to", "cl-rv1")).code).toBe(0);
    expect([...fake.json.files.keys()].filter((path) => path.includes("/sliks/"))).toEqual([]);
    const { code, printed } = await cli(fake, "pages", "render", "--check");
    expect([code, printed]).toEqual([0, [OFF, "2 current"]]);
  });

  it("says nothing of them with them on", async () => {
    const fake = await flagged('{ "sliksPages": true }');
    const { printed } = await cli(fake, "pages", "render", "--check");
    expect(printed).not.toContain(OFF);
  });
});

import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "dalbo-store-json";
import { CONFIG_FILE } from "#src/workspace/config.contract.ts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { countOf, ROOT, tx, txWorld } from "#tests/helpers/across/txWorld.ts";

/**
 * `CONFIG_INVALID` where slik pages render, and nowhere else (slice-012f, answer 1; cl-rv1's R11): a slik write and
 * `pages render` refused over a config that isn't right, with no copy of a right one, nothing written; a slice's write, which renders no
 * slik page, and a read, each taken over the same file. And `pages render` saying the slik pages are off.
 */

const FILE = jsonPathSchema.parse(`${ROOT}/${CONFIG_FILE}`);
const REFUSED = `dalbo: CONFIG_INVALID: config.json is wrong, `;
const OFF =
  "  the slik pages are off: messages, inboxes and indexes aren't rendered (featureFlags.messagePages, config.json)";

/** The config's texts these cases are over: two that are right, and two that aren't. */
const TEXTS = {
  on: '{ "featureFlags": { "messagePages": true } }',
  off: '{ "featureFlags": { "messagePages": false } }',
  mistyped: '{ "featureFlags": { "messagePages": "off" } }',
  wrong: "not the flags",
};

/** The trio at `ROOT`, slice-001 added, and the config holding the text of that name. */
const flagged = async (flags: keyof typeof TEXTS): Promise<Fake> => {
  const fake = await txWorld("trio");
  await cli(fake, "slice", "add", "--name", "one");
  fake.json.files.set(FILE, TEXTS[flags]);
  return fake;
};

describe("CONFIG_INVALID where slik pages render (R11)", () => {
  it("refuses a slik write over a bad config, nothing written in any store", async () => {
    // Arrange
    const fake = await flagged("wrong");
    const before = { rows: countOf(fake), files: new Map(fake.json.files) };

    // Act
    const { code, printed } = await tx(fake, "hi", "--to", "cl-rv1");

    // Assert
    expect(code).toBe(2);
    expect(printed[0]).toContain(REFUSED);
    expect(printed[0]).toContain("there's no copy of a right one; {} has everything");
    expect({ rows: countOf(fake), files: fake.json.files }).toStrictEqual(before);
  });

  it("refuses pages render, and --check, over a bad config", async () => {
    // Arrange
    const fake = await flagged("mistyped");

    // Act, Assert
    for (const words of [
      ["pages", "render"],
      ["pages", "render", "--check"],
    ]) {
      const { code, printed } = await cli(fake, ...words);
      expect([code, printed[0]?.startsWith(REFUSED)]).toStrictEqual([2, true]);
    }
  });

  it("takes a slice's write and a read over the same file: the flags aren't read at the open", async () => {
    // Arrange
    const fake = await flagged("wrong");

    // Act, Assert
    const told = await cli(fake, "slice", "set", "slice-001", "--state", "building");
    expect(told.code).toBe(0);
    const read = await cli(fake, "slices");
    expect(read.code).toBe(0);
  });
});

describe("pages render with the slik pages off (answer 1)", () => {
  it("says they're off, and a slik write with them off writes no slik page", async () => {
    // Arrange
    const fake = await flagged("off");

    // Act, Assert
    const told = await tx(fake, "hi", "--to", "cl-rv1");
    expect(told.code).toBe(0);
    expect([...fake.json.files.keys()].filter((path) => path.includes("/sliks/"))).toStrictEqual(
      [],
    );
    const { code, printed } = await cli(fake, "pages", "render", "--check");
    expect([code, printed]).toStrictEqual([0, [OFF, "2 current"]]);
  });

  it("says nothing of them with them on", async () => {
    // Arrange
    const fake = await flagged("on");

    // Act
    const { printed } = await cli(fake, "pages", "render", "--check");

    // Assert
    expect(printed).not.toContain(OFF);
  });
});

import { describe, expect, it } from "vitest";
import { parseSync } from "@optique/core";
import { SLICES } from "../../../src/cli/sliceCli.ts";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { cliWordSchema, type CliWord } from "../../../src/cli/words.ts";
import { readWords, type Reading } from "../../../src/recording/reader.ts";
import { WITHHELD, scrubWords } from "../../../src/recording/scrub.ts";
import { joined } from "dalbo-facts/shared-test";

/** A word holding words, judged inside it: a line of cmd's as its own command (slice-012a, Design 1). */

const RELAY = "<withheld: a relay address>";

const words = (...given: readonly string[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

const scrubbed = (reading: Reading, ...given: readonly string[]): readonly string[] => {
  const read = readWords(words(...given), reading);
  return scrubWords(
    read.map(({ word }) => word),
    read,
  );
};

const SLICES_READ: Reading = { named: 1, options: SLICES.options.usage, read: true };

describe("a key pasted bare among cmd's lines (cl-rv1's E)", () => {
  it("keeps nothing of a key pasted bare after cmd's --, its block id refused (cl-rv1's E)", () => {
    const cmd = COMMANDS.find(({ name }) => name === "cmd");
    const given = words(
      ...joined(
        "cmd -- --relay -",
        "----BEGIN RSA PRIVATE KEY----- MIIEpAIBAAKCAQEAq7Kz Lx9mQ2wR -----END RSA PRIVATE KEY----- checkpoint-1",
      ).split(" "),
      "dalbo slices",
    );
    const read = cmd !== undefined && parseSync(cmd.options, given.slice(1)).success;
    const kept = scrubbed({ named: 1, options: cmd?.options.usage ?? null, read }, ...given).join(
      " ",
    );
    expect(kept).not.toContain("MIIEpAIBAAKCAQEAq7Kz");
    expect(kept).not.toContain("Lx9mQ2wR");
  });
});

describe("a word with spaces, judged inside (Design 1, In a block)", () => {
  it("judges cmd's lines inside its own words, and any other word with spaces by place and shape", () => {
    const cmd = COMMANDS.find(({ name }) => name === "cmd");
    const reading: Reading = { named: 1, options: cmd?.options.usage ?? null, read: true };
    expect(scrubbed(reading, "cmd", "blk-1", "--", "dalbo slices --rely hunter2")).toEqual([
      "cmd",
      "blk-1",
      "--",
      `dalbo slices --rely ${WITHHELD}`,
    ]);
    expect(scrubbed(reading, "cmd", "blk-1", "dalbo slices", "—relay", "pl4ce")).toEqual([
      "cmd",
      "blk-1",
      "dalbo slices",
      "—relay",
      WITHHELD,
    ]);
    expect(
      scrubbed(SLICES_READ, "slices", "--note", joined("fix -x thing --relay w", "s://y")),
    ).toEqual(["slices", "--note", `fix -x thing --relay "${RELAY}"`]);
    const inline = scrubbed(SLICES_READ, "slices", joined("--note=p", "assword=hunter2 named"));
    expect(inline).toEqual(["slices", '--note="password=<withheld: a named secret>" named']);
    expect(scrubbed(SLICES_READ, ...inline)).toEqual(inline);
    expect(scrubbed(SLICES_READ, "slices", "--note", "a plain note")).toEqual([
      "slices",
      "--note",
      "a plain note",
    ]);
    expect(scrubbed(SLICES_READ, "slices", "--note", joined('say "hi p', "assword=x"))).toEqual([
      "slices",
      "--note",
      'say "hi password=<withheld: a named secret>',
    ]);
  });
});

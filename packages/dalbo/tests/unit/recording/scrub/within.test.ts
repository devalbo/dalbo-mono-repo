import { describe, expect, it } from "vitest";
import { parseSync } from "@optique/core";
import { COMMANDS } from "#src/cli/commands.ts";
import type { Reading } from "#src/recording/reader.ts";
import { WITHHELD } from "#src/recording/scrub.ts";
import { joined } from "dalbo-facts/shared-test";
import { RELAY, scrubbed, SLICES_READ, words } from "./given.ts";

/** A word holding words, judged inside it: a line of cmd's as its own command (slice-012a, Design 1). */

/** Fails the file when dalbo declares no `cmd`. */
const missing = (): never => {
  throw new Error("no cmd among the commands");
};

/** `dalbo cmd`, as dalbo declares it. */
const CMD = COMMANDS.find(({ name }) => name === "cmd") ?? missing();

describe("a key pasted bare among cmd's lines (cl-rv1's E)", () => {
  it("keeps nothing of a key pasted bare after cmd's --, its block id refused (cl-rv1's E)", () => {
    // Arrange
    const given = words(
      ...joined(
        "cmd -- --relay -",
        "----BEGIN RSA PRIVATE KEY----- MIIEpAIBAAKCAQEAq7Kz Lx9mQ2wR -----END RSA PRIVATE KEY----- checkpoint-1",
      ).split(" "),
      "dalbo slices",
    );
    const read = parseSync(CMD.options, given.slice(1)).success;

    // Act
    const kept = scrubbed({ named: 1, options: CMD.options.usage, read }, ...given).join(" ");

    // Assert
    expect(kept).not.toContain("MIIEpAIBAAKCAQEAq7Kz");
    expect(kept).not.toContain("Lx9mQ2wR");
  });
});

describe("a word with spaces, judged inside (Design 1, In a block)", () => {
  it("judges cmd's lines inside its own words, and any other word with spaces by place and shape", () => {
    // Arrange
    const reading: Reading = { named: 1, options: CMD.options.usage, read: true };

    // Act, Assert
    expect([
      scrubbed(reading, "cmd", "blk-1", "--", "dalbo slices --rely hunter2"),
      scrubbed(reading, "cmd", "blk-1", "dalbo slices", "—relay", "pl4ce"),
    ]).toStrictEqual([
      ["cmd", "blk-1", "--", `dalbo slices --rely ${WITHHELD}`],
      ["cmd", "blk-1", "dalbo slices", "—relay", RELAY],
    ]);
    expect(
      scrubbed(SLICES_READ, "slices", "--note", joined("fix -x thing --relay w", "s://y")),
    ).toStrictEqual(["slices", "--note", `fix -x thing --relay "${RELAY}"`]);

    // Act
    const inline = scrubbed(SLICES_READ, "slices", joined("--note=p", "assword=hunter2 named"));

    // Assert
    expect(inline).toStrictEqual(["slices", '--note="password=<withheld: a named secret>" named']);

    // Act, Assert
    expect(scrubbed(SLICES_READ, ...inline)).toStrictEqual(inline);
    expect([
      scrubbed(SLICES_READ, "slices", "--note", "a plain note"),
      scrubbed(SLICES_READ, "slices", "--note", joined('say "hi p', "assword=x")),
    ]).toStrictEqual([
      ["slices", "--note", "a plain note"],
      ["slices", "--note", 'say "hi password=<withheld: a named secret>'],
    ]);
  });
});

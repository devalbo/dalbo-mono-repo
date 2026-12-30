import { option, string } from "@optique/core";
import { describe, expect, it } from "vitest";
import { commandNameSchema } from "dalbo-facts";
import { commandIn, knownCommand } from "#src/recording/marks.ts";
import type { Reading } from "#src/recording/reader.ts";
import { scrubWords } from "#src/recording/scrub.ts";
import { joined } from "dalbo-facts/shared-test";
import { RELAY, scrubbed, SLICES_READ, words } from "./given.ts";

/** A secret never kept in a command's record (slice-012a, Design 1): by shape. */

/** A parser of one option, for a command known by name. */
const parserOf = (name: Parameters<typeof option>[0]) => option(name, string());

/** Words read, as no command: judged by place and shape. */
const READ_NONE: Reading = { named: 0, options: null, read: true };

describe("by shape, over the words as one line (Design 1)", () => {
  it("takes a secret whose shape runs across words, keeping what's around it", () => {
    // Act, Assert
    expect(
      scrubbed(SLICES_READ, "slices", "--note", joined("password", ":"), "hunter2", "x"),
    ).toStrictEqual([
      "slices",
      "--note",
      joined("password", ":"),
      "<withheld: a named secret>",
      "x",
    ]);
    expect(
      scrubbed(
        READ_NONE,
        "a",
        "-----BEGIN",
        "PRIVATE",
        "KEY-----",
        "MIIE",
        "-----END",
        "PRIVATE",
        "KEY-----z",
      ),
    ).toStrictEqual(["a", "<withheld: a private key>", "z"]);
    expect(scrubbed(READ_NONE, joined("x=w", "s://a"), "b")).toStrictEqual([`x=${RELAY}`, "b"]);
    expect(
      scrubbed(
        SLICES_READ,
        "slices",
        "--relay",
        "-----BEGIN",
        "RSA",
        "PRIVATE",
        "KEY-----",
        "MIIE",
        "-----END",
        "RSA",
        "PRIVATE",
        "KEY-----",
      ),
    ).toStrictEqual(["slices", "--relay", RELAY]);
  });
});

describe("by shape, the words not given or given whole (Design 1)", () => {
  it("judges words given with no parts by shape, as positionals", () => {
    // Act, Assert
    expect(scrubWords(words("--rely", `ghp_${"a".repeat(36)}`), [])).toStrictEqual([
      "--rely",
      "<withheld: a token>",
    ]);
  });

  it("judges a line by the longest command name that fits its words", () => {
    // Arrange
    knownCommand(commandNameSchema.parse("try"), parserOf("--rely"));
    knownCommand(commandNameSchema.parse("try it"), parserOf("--other"));

    // Act, Assert
    expect(commandIn(words("try", "it", "x"))?.named).toBe(2);
    expect(commandIn(words("nothing"))).toBeNull();
  });

  it("gives a key given as one word back as its kind's words alone, so twice is once", () => {
    // Arrange
    const key = joined("-", "----BEGIN RSA PRIVATE KEY----- MIIE -----END RSA PRIVATE KEY-----");

    // Act
    const once = scrubbed(READ_NONE, "facts", "--rely", key, "f.zip");

    // Assert
    expect(once).toStrictEqual(["facts", "--rely", "<withheld: a private key>", "f.zip"]);

    // Act, Assert
    expect(scrubbed(READ_NONE, ...once)).toStrictEqual(once);
  });

  it("takes a whole word that starts as a relay's address, its spaces too", () => {
    // Act, Assert
    expect(scrubbed(READ_NONE, joined("w", "s://a b c"), "d")).toStrictEqual([RELAY, "d"]);
  });
});

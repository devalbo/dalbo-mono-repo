import { describe, expect, it } from "vitest";
import { UNREAD } from "#src/recording/reader.ts";
import { WITHHELD } from "#src/recording/scrub.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";
import { RELAY, scrubbed, SLICES_READ, SLICES_UNREAD } from "./given.ts";

/** A secret never kept in a command's record (slice-012a, Design 1): by place, and A2. */

describe("an unknown option's value, in words dalbo couldn't read (Design 1)", () => {
  it("takes the next word, as its shape's kind or redacted", () => {
    // Act, Assert
    expect(scrubbed(SLICES_UNREAD, "slices", "--rely", "hunter2")).toStrictEqual([
      "slices",
      "--rely",
      WITHHELD,
    ]);
    expect(
      scrubbed(
        SLICES_UNREAD,
        "slices",
        "--rely",
        wsAt(joined("someone", ":a-secret@localhost:9/")),
      ),
    ).toStrictEqual(["slices", "--rely", WITHHELD]);
  });

  it("withholds a safe option's free text, keeping a value its brand takes (A5)", () => {
    // Act, Assert
    expect(
      scrubbed(
        SLICES_UNREAD,
        "slices",
        "--author",
        "devalbo",
        "--because",
        joined("a", "pi_key=4p1K"),
        "--rely",
        "x",
      ),
    ).toStrictEqual(["slices", "--author", "devalbo", "--because", WITHHELD, "--rely", WITHHELD]);
    expect(scrubbed(SLICES_UNREAD, "slices", "--because=why", "--asked-by=cl-rv1")).toStrictEqual([
      "slices",
      `--because=${WITHHELD}`,
      "--asked-by=cl-rv1",
    ]);
  });
});

describe("what a command not read keeps (A2)", () => {
  it("keeps the names, the option names and the safe options' values, A2's examples", () => {
    // Act, Assert
    expect(
      scrubbed(SLICES_UNREAD, "slices", "--onwer", "cl-vk7", "--rely", "hunter2"),
    ).toStrictEqual(["slices", "--onwer", WITHHELD, "--rely", WITHHELD]);
    expect(
      scrubbed(SLICES_UNREAD, "slices", "--owner", "cl-vk7", "--rely", "hunter2"),
    ).toStrictEqual(["slices", "--owner", "cl-vk7", "--rely", WITHHELD]);
    expect(
      scrubbed(SLICES_UNREAD, "slices", "--owner=cl-vk7", "x", "y", "--", "--relay", wsAt("z")),
    ).toStrictEqual(["slices", "--owner=cl-vk7", WITHHELD, "--", "--relay", RELAY]);
  });
});

describe("a key's armor in a command not read (A2)", () => {
  it("withholds a key's armor given as a dashed word, no option's name having a space", () => {
    // Arrange
    const key = joined(
      "-",
      "----BEGIN RSA PRIVATE KEY----- MIIEpAIBAAKCAQEAq7Kz -----END RSA PRIVATE KEY-----",
    );

    // Act, Assert
    expect(scrubbed(SLICES_UNREAD, "slices", "--relay", key, "x")).toStrictEqual([
      "slices",
      "--relay",
      WITHHELD,
    ]);
    expect(scrubbed(SLICES_UNREAD, "slices", "--", key)).toStrictEqual(["slices", "--", WITHHELD]);

    // Arrange
    const armor = ["-----BEGIN", "RSA", "KEY-----", "MIIEpAIBAAKCAQEAq7Kz", "-----END"];

    // Act, Assert
    expect(scrubbed(SLICES_UNREAD, "slices", ...armor)).toStrictEqual(["slices", WITHHELD]);
    expect(scrubbed(SLICES_UNREAD, "slices", "-x", "—owner", "-1", "--a-2=y")).toStrictEqual([
      "slices",
      "-x",
      "—owner",
      WITHHELD,
      `--a-2=${WITHHELD}`,
    ]);
  });
});

describe("each dashed word an option of its own, in words not read (A2)", () => {
  it("judges each dashed word as an option of its own, a Mac's dash too", () => {
    // Act, Assert
    expect(scrubbed(SLICES_UNREAD, "slices", "--onwer", "--rely", "hunter2")).toStrictEqual([
      "slices",
      "--onwer",
      "--rely",
      WITHHELD,
    ]);
    expect(scrubbed(UNREAD, "—relay", "hunter2")).toStrictEqual(["—relay", WITHHELD]);
    expect(scrubbed(SLICES_UNREAD, "slices", "--rely", "--owner", "devalbo")).toStrictEqual([
      "slices",
      "--rely",
      "--owner",
      "devalbo",
    ]);
  });

  it("takes a value given after = or :, and leaves an empty one", () => {
    // Act, Assert
    expect(scrubbed(UNREAD, "--rely=hunter2", "--rely:x", "--rely=")).toStrictEqual([
      `--rely=${WITHHELD}`,
      `--rely:${WITHHELD}`,
      "--rely=",
    ]);
  });
});

describe("what an unknown option leaves (Design 1)", () => {
  it("leaves a dashed word Optique took as an argument, in a command read", () => {
    // Act, Assert
    expect(scrubbed(SLICES_READ, "slices", "--", "--rely", "hunter2")).toStrictEqual([
      "slices",
      "--",
      "--rely",
      "hunter2",
    ]);
  });

  it("leaves what's already in a secret's place, so twice is once", () => {
    // Act
    const once = scrubbed(
      SLICES_UNREAD,
      "slices",
      "--rely",
      "hunter2",
      joined("--relay=w", "s://x"),
    );

    // Act, Assert
    expect(scrubbed(SLICES_UNREAD, ...once)).toStrictEqual(once);
    expect(scrubbed(UNREAD, "--rely", "<withheld>", `--rely=${WITHHELD}`)).toStrictEqual([
      "--rely",
      "<withheld>",
      `--rely=${WITHHELD}`,
    ]);
    expect(scrubbed(UNREAD, "--relay=<withheld>")).toStrictEqual(["--relay=<withheld>"]);
    expect(scrubbed(SLICES_READ, "slices", `--relay=${RELAY}`)).toStrictEqual([
      "slices",
      `--relay=${RELAY}`,
    ]);
  });
});

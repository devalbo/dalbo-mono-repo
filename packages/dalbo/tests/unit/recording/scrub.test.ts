import { describe, expect, it } from "vitest";
import { option, string } from "@optique/core";
import { SLICES } from "../../../src/cli/sliceCli.ts";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { cliWordSchema, commandLineSchema, type CliWord } from "../../../src/cli/words.ts";
import { commandNameSchema } from "../../../src/facts/kinds/brands.ts";
import { commandIn, knownCommand } from "../../../src/recording/marks.ts";
import { readWords, type Reading, UNREAD } from "../../../src/recording/reader.ts";
import { WITHHELD, scrubLine, scrubWords } from "../../../src/recording/scrub.ts";

/** A secret never kept in a command's record (slice-012a, Design 1): by place, A2, a block, by shape. */

const RELAY = "<withheld: a relay address>";

/** Words as the shell gives them. */
const words = (...given: readonly string[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

/** The words scrubbed, as `reading` parts them. */
const scrubbed = (reading: Reading, ...given: readonly string[]): readonly string[] => {
  const read = readWords(words(...given), reading);
  return scrubWords(
    read.map(({ word }) => word),
    read,
  );
};

/** `slices`, named, its words refused. */
const SLICES_UNREAD: Reading = { named: 1, options: SLICES.options.usage, read: false };
const SLICES_READ: Reading = { ...SLICES_UNREAD, read: true };

/** A parser of one option, for a command known by name. */
const parserOf = (name: `--${string}`) => option(name, string());

/** Words read, as no command: judged by place and shape. */
const READ_NONE: Reading = { named: 0, options: null, read: true };

/** A line kept, scrubbed. */
const line = (text: string): string => scrubLine(commandLineSchema.parse(text));

describe("an unknown option's value, in words dalbo couldn't read (Design 1)", () => {
  it("takes the next word, as its shape's kind or redacted", () => {
    expect(scrubbed(SLICES_UNREAD, "slices", "--rely", "hunter2")).toEqual([
      "slices",
      "--rely",
      WITHHELD,
    ]);
    expect(
      scrubbed(SLICES_UNREAD, "slices", "--rely", "ws://someone:a-secret@localhost:9/"),
    ).toEqual(["slices", "--rely", WITHHELD]);
  });

  it("withholds a safe option's free text, keeping an agent's name alone (C7)", () => {
    expect(
      scrubbed(
        SLICES_UNREAD,
        "slices",
        "--author",
        "devalbo",
        "--because",
        "api_key=4p1K",
        "--rely",
        "x",
      ),
    ).toEqual(["slices", "--author", "devalbo", "--because", WITHHELD, "--rely", WITHHELD]);
    expect(scrubbed(SLICES_UNREAD, "slices", "--because=why", "--asked-by=cl-rv1")).toEqual([
      "slices",
      `--because=${WITHHELD}`,
      "--asked-by=cl-rv1",
    ]);
  });
});

describe("what a command not read keeps (A2)", () => {
  it("keeps the names, the option names and the safe options' values, A2's examples", () => {
    expect(scrubbed(SLICES_UNREAD, "slices", "--onwer", "cl-vk7", "--rely", "hunter2")).toEqual([
      "slices",
      "--onwer",
      WITHHELD,
      "--rely",
      WITHHELD,
    ]);
    expect(scrubbed(SLICES_UNREAD, "slices", "--owner", "cl-vk7", "--rely", "hunter2")).toEqual([
      "slices",
      "--owner",
      "cl-vk7",
      "--rely",
      WITHHELD,
    ]);
    expect(
      scrubbed(SLICES_UNREAD, "slices", "--owner=cl-vk7", "x", "y", "--", "--relay", "ws://z"),
    ).toEqual(["slices", "--owner=cl-vk7", WITHHELD, "--", "--relay", WITHHELD]);
  });

  it("withholds a key's armor given as a dashed word, no option's name having a space", () => {
    const key =
      "-----BEGIN RSA PRIVATE KEY----- MIIEpAIBAAKCAQEAq7Kz -----END RSA PRIVATE KEY-----";
    expect(scrubbed(SLICES_UNREAD, "slices", "--relay", key, "x")).toEqual([
      "slices",
      "--relay",
      WITHHELD,
    ]);
    expect(scrubbed(SLICES_UNREAD, "slices", "--", key)).toEqual(["slices", "--", WITHHELD]);
  });
});

describe("each dashed word an option of its own, in words not read (A2)", () => {
  it("judges each dashed word as an option of its own, a Mac's dash too", () => {
    expect(scrubbed(SLICES_UNREAD, "slices", "--onwer", "--rely", "hunter2")).toEqual([
      "slices",
      "--onwer",
      "--rely",
      WITHHELD,
    ]);
    expect(scrubbed(UNREAD, "—relay", "hunter2")).toEqual(["—relay", WITHHELD]);
    expect(scrubbed(SLICES_UNREAD, "slices", "--rely", "--owner", "devalbo")).toEqual([
      "slices",
      "--rely",
      "--owner",
      "devalbo",
    ]);
  });

  it("takes a value given after = or :, and leaves an empty one", () => {
    expect(scrubbed(UNREAD, "--rely=hunter2", "--rely:x", "--rely=")).toEqual([
      `--rely=${WITHHELD}`,
      `--rely:${WITHHELD}`,
      "--rely=",
    ]);
  });
});

describe("what an unknown option leaves (Design 1)", () => {
  it("leaves a dashed word Optique took as an argument, in a command read", () => {
    expect(scrubbed(SLICES_READ, "slices", "--", "--rely", "hunter2")).toEqual([
      "slices",
      "--",
      "--rely",
      "hunter2",
    ]);
  });

  it("leaves what's already in a secret's place, so twice is once", () => {
    const once = scrubbed(SLICES_UNREAD, "slices", "--rely", "hunter2", "--relay=ws://x");
    expect(scrubbed(SLICES_UNREAD, ...once)).toEqual(once);
    expect(scrubbed(UNREAD, "--rely", "<withheld>", `--rely=${WITHHELD}`)).toEqual([
      "--rely",
      "<withheld>",
      `--rely=${WITHHELD}`,
    ]);
    expect(scrubbed(UNREAD, "--relay=<withheld>")).toEqual(["--relay=<withheld>"]);
    expect(scrubbed(SLICES_READ, "slices", `--relay=${RELAY}`)).toEqual([
      "slices",
      `--relay=${RELAY}`,
    ]);
  });
});

describe("by shape, over the words as one line (Design 1)", () => {
  it("takes a secret whose shape runs across words, keeping what's around it", () => {
    expect(scrubbed(SLICES_READ, "slices", "--note", "password:", "hunter2", "x")).toEqual([
      "slices",
      "--note",
      "password:",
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
    ).toEqual(["a", "<withheld: a private key>", "z"]);
    expect(scrubbed(READ_NONE, "x=ws://a", "b")).toEqual([`x=${RELAY}`, "b"]);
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
    ).toEqual(["slices", "--relay", RELAY]);
  });
});

describe("by shape, the words not given or given whole (Design 1)", () => {
  it("judges words given with no parts by shape, as positionals", () => {
    expect(scrubWords(words("--rely", "ghp_" + "a".repeat(36)), [])).toEqual([
      "--rely",
      "<withheld: a token>",
    ]);
  });

  it("judges a line by the longest command name that fits its words", () => {
    knownCommand(commandNameSchema.parse("try"), parserOf("--rely"));
    knownCommand(commandNameSchema.parse("try it"), parserOf("--other"));
    expect(commandIn(words("try", "it", "x"))?.named).toBe(2);
    expect(commandIn(words("nothing"))).toBeNull();
  });

  it("gives a key given as one word back as its kind's words alone, so twice is once", () => {
    const key = "-----BEGIN RSA PRIVATE KEY----- MIIE -----END RSA PRIVATE KEY-----";
    const once = scrubbed(READ_NONE, "facts", "--rely", key, "f.zip");
    expect(once).toEqual(["facts", "--rely", "<withheld: a private key>", "f.zip"]);
    expect(scrubbed(READ_NONE, ...once)).toEqual(once);
  });

  it("takes a whole word that starts as a relay's address, its spaces too", () => {
    expect(scrubbed(READ_NONE, "ws://a b c", "d")).toEqual([RELAY, "d"]);
  });
});

describe("a block's lines, each judged as its own (Design 1, In a block)", () => {
  it("judges a dalbo line as its command, not read", () => {
    expect(COMMANDS.length).toBeGreaterThan(0);
    expect(line("dalbo slices --rely hunter2")).toBe(`dalbo slices --rely ${WITHHELD}`);
    expect(line("pnpm dalbo slices --owner devalbo --relay ws://x")).toBe(
      `pnpm dalbo slices --owner devalbo --relay ${WITHHELD}`,
    );
    expect(line("dablo slices --rely hunter2")).toBe(`${WITHHELD} --rely ${WITHHELD}`);
  });

  it("reads a line Optique reads as read, once scrubbed too, so twice is once", () => {
    const once = line("dalbo slice set slice-012a --relay ws://localhost:4000/");
    expect(once).toBe(`dalbo slice set slice-012a --relay "${RELAY}"`);
    expect(line(once)).toBe(once);
    const inline = line("dalbo slice set slice-012a --relay=ws://localhost:4000/");
    expect(line(inline)).toBe(inline);
    const named = line("dalbo slices --because token:abc123");
    expect(named).toBe('dalbo slices --because "token:<withheld: a named secret>"');
    expect(line(named)).toBe(named);
  });

  it("judges git, echo and cd by shape alone", () => {
    expect(line('git commit -m "--rely hunter2"')).toBe('git commit -m "--rely hunter2"');
    expect(line("git commit -m password=x")).toBe(
      'git commit -m "password=<withheld: a named secret>"',
    );
    expect(line("echo --rely hunter2")).toBe("echo --rely hunter2");
  });

  it("puts a line with a quote left open as redacted, whole", () => {
    expect(line('dalbo slices "open')).toBe(WITHHELD);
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
    expect(scrubbed(SLICES_READ, "slices", "--note", "fix -x thing --relay ws://y")).toEqual([
      "slices",
      "--note",
      `fix -x thing --relay "${RELAY}"`,
    ]);
    const inline = scrubbed(SLICES_READ, "slices", "--note=password=hunter2 named");
    expect(inline).toEqual(["slices", '--note="password=<withheld: a named secret>" named']);
    expect(scrubbed(SLICES_READ, ...inline)).toEqual(inline);
    expect(scrubbed(SLICES_READ, "slices", "--note", "a plain note")).toEqual([
      "slices",
      "--note",
      "a plain note",
    ]);
    expect(scrubbed(SLICES_READ, "slices", "--note", 'say "hi password=x')).toEqual([
      "slices",
      "--note",
      'say "hi password=<withheld: a named secret>',
    ]);
  });
});

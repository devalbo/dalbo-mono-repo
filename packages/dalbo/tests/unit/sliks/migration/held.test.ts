import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { cli } from "../../../helpers/cli.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";
import { path } from "../../../helpers/fakeContext.ts";
import { readHeader } from "../../../../scripts/migrate-boxes/read/header.ts";
import { differencesOf } from "../../../../scripts/migrate-boxes/rows/roundTrip.ts";
import { inBox, messageText, migrate, migrationWorld, rowsOf } from "./rows/world.ts";

/**
 * A message the store already holds (slice-012f's answer 65, 5): one that agrees with its file is written nothing; one
 * whose time, whom it's to or text differs is kept and stops the run, `MESSAGE_DIFFERS`, naming the file and the
 * fields, nothing written. A row the run makes itself that differs is the round trip's to throw, the script's fault.
 */

const EPOCH = "cl-vk7 → cl-rv1 @ Jan 1 00:00:00 UTC [msg 1]:";
const NOTHING_NEW = "1970-01-01 00:00 poll; nothing new\n";

const held = async (header: string, ...tx: readonly string[]) => {
  const fake = await migrationWorld({
    boxes: {
      [inBox("cl-vk7", "msg-1.md")]: messageText(header),
      [inBox("cl-vk7", "inbox.md")]: NOTHING_NEW,
    },
    clanker: "cl-vk7",
  });
  await cli(fake, "sliks", "tx", ...tx);
  const rows = fake.rows.sqlite.size;
  return { fake, rows, result: await migrate(fake, "cl-vk7") };
};

describe("a message the store holds otherwise (answer 65, 5)", () => {
  it.each([
    ["its text", EPOCH, ["other words", "--to", "cl-rv1"], "text"],
    ["whom it's to", EPOCH, ["the body", "--to", "cl-albo1"], "to"],
    [
      "its time",
      "cl-vk7 → cl-rv1 @ Jan 1 00:05:00 UTC [msg 1]:",
      ["the body", "--to", "cl-rv1"],
      "time",
    ],
    [
      "all three",
      "cl-vk7 → cl-rv1 @ Jan 1 00:05:00 UTC [msg 1]:",
      ["x", "--to", "nobody"],
      "time, to, text",
    ],
  ])(
    "differing in %s is refused, MESSAGE_DIFFERS, naming the file and fields",
    async (_c, header, tx, fields) => {
      const { fake, rows, result } = await held(header, ...tx);
      expect(result.success ? null : result.error.code).toBe("MESSAGE_DIFFERS");
      const words = result.success ? "" : formatMessage(result.error.message, { quotes: false });
      expect(words).toContain(`by-cl-vk7/msg-1.md: ${fields}`);
      expect(words).toContain("nothing was written");
      expect(fake.rows.sqlite.size).toBe(rows);
    },
  );

  it("that agrees is already there, written nothing more", async () => {
    const { fake, result } = await held(EPOCH, "the body", "--to", "cl-rv1");
    expect(result.success).toBe(true);
    expect(rowsOf(fake, "slikWritten")).toHaveLength(1);
  });
});

const H = (number: number, relations = "") =>
  `cl-vk7 → cl-rv1 @ Jan 1 00:00:00 UTC [msg ${String(number)}${relations}]:`;

/** cl-vk7's box, each file's header and body; the store given each message by `sliks tx`, a list of its words. */
const relatedRun = async (
  files: readonly (readonly [string, string])[],
  txs: readonly (readonly string[])[],
) => {
  const boxes = Object.fromEntries(
    files.map(([header, body], at) => [
      inBox("cl-vk7", `msg-${String(at + 1)}.md`),
      messageText(header, body),
    ]),
  );
  const fake = await migrationWorld({
    boxes: { ...boxes, [inBox("cl-vk7", "inbox.md")]: NOTHING_NEW },
    clanker: "cl-vk7",
  });
  for (const tx of txs) await cli(fake, "sliks", "tx", ...tx, "--to", "cl-rv1");
  const result = await migrate(fake, "cl-vk7");
  const words = result.success ? "" : formatMessage(result.error.message, { quotes: false });
  return { fake, result, words };
};

const FIRST: readonly [string, string] = [H(1), "first"];
const SECOND: readonly [string, string] = [H(2), "second"];

describe("a held message's relations (answer 66)", () => {
  it("holding a relation its header doesn't name is refused, naming relations", async () => {
    const { words } = await relatedRun(
      [FIRST, [H(2), "the body"]],
      [["first"], ["the body", "--re", "cl-vk7/1"]],
    );
    expect(words).toContain("by-cl-vk7/msg-2.md: relations");
    expect(words).not.toContain("msg-1.md");
  });

  it("holding the word its header names, to another message, is refused, naming relations", async () => {
    const { words } = await relatedRun(
      [FIRST, SECOND, [H(3, ", re msg 2"), "the body"]],
      [["first"], ["second"], ["the body", "--re", "cl-vk7/1"]],
    );
    expect(words).toContain("by-cl-vk7/msg-3.md: relations");
  });

  it("holding the relation its header names agrees, written nothing more", async () => {
    const { fake, result } = await relatedRun(
      [FIRST, [H(2, ", re msg 1"), "the body"]],
      [["first"], ["the body", "--re", "cl-vk7/1"]],
    );
    expect(result.success).toBe(true);
    expect(rowsOf(fake, "slikRelatesTo")).toHaveLength(1);
  });

  it("lacking a relation its header names is no difference: a relation still to write", async () => {
    const { fake, result } = await relatedRun(
      [FIRST, [H(2, ", re msg 1"), "the body"]],
      [["first"], ["the body"]],
    );
    expect(result.success).toBe(true);
    expect(rowsOf(fake, "slikRelatesTo")).toHaveLength(1);
  });
});

const header = (text: string) => {
  const read = readHeader(text, 2026);
  if (read.kind !== "read") throw new Error("a header the test reads");
  return read;
};

const ROWS = [
  {
    ...rawRowOf("slikWritten", {
      writtenByAgent: "cl-vk7",
      slikNumber: 1,
      atTime: "2026-12-21T10:00:00.000Z",
      slikText: "the body",
    }),
    type: "slikWritten",
    id: `${"a".repeat(21)}A`,
    author: "cl-vk7",
  },
  {
    ...rawRowOf("slikAddressedTo", {
      slikId: `${"a".repeat(21)}A`,
      toAgent: "cl-rv1",
      atTime: "2026-12-21T10:00:00.000Z",
    }),
    type: "slikAddressedTo",
    id: `${"b".repeat(21)}A`,
    author: "cl-vk7",
  },
];

describe("a row the run made that differs (the script's fault)", () => {
  it.each([
    [
      "a field",
      "cl-vk7 → cl-rv1 @ Dec 21 10:01:00 UTC [msg 1]: the body\n",
      "the rows' time aren't the header's",
    ],
    [
      "its body",
      "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]: other words\n",
      "its body isn't the row's",
    ],
  ])("in %s is thrown, naming the file", async (_c, text, thrown) => {
    const own = {
      path: path("/msg-1.md"),
      header: header(text),
      related: new Set<string>(),
      unrelated: false,
    };
    await expect(differencesOf(ROWS, [own])).rejects.toThrow(`/msg-1.md: ${thrown}`);
  });
});

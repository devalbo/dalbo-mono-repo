import { describe, expect, it } from "vitest";
import {
  type HeaderOf,
  type HeaderRead,
  readHeader,
} from "../../../../scripts/migrate-boxes/read/header.ts";

/**
 * A message file's header, read (slice-012f, part 4; Design 1's grammar; answers 41, 45, 53 to 55): each form a case
 * over the real line that showed it, its box's path in the case's name.
 */

const read = (text: string): HeaderRead => {
  const header: HeaderOf = readHeader(text, 2026);
  if (header.kind !== "read") throw new Error(`not read: ${JSON.stringify(header)}`);
  return header;
};
const targets = (header: HeaderRead) =>
  header.relations.map(({ relation, targets: each }) => [
    relation,
    each.map(({ writer, number }) => `${writer} ${String(number)}`),
  ]);
const flags = ({ noted, spelled, wordStored }: HeaderRead) => ({ noted, spelled, wordStored });

describe("a header's parts", () => {
  it("by-cl-albo1/msg-655.md: writer, addressees, time, number, a list, and the message after", () => {
    const header = read(
      "cl-albo1 → cl-vk7, cl-rv1, cl-ops1, cl-rp1 @ Dec 21 17:26:32 UTC [msg 655, re cl-vk7 msgs 255, 256]: **slice-012f's contract gains answers 52 to 56.**\n\n- **52, W (b)**\n",
    );
    expect(header).toMatchObject({
      writer: "cl-albo1",
      to: ["cl-vk7", "cl-rv1", "cl-ops1", "cl-rp1"],
      time: "2026-12-21T17:26:32.000Z",
      number: 655,
      whole:
        "cl-albo1 → cl-vk7, cl-rv1, cl-ops1, cl-rp1 @ Dec 21 17:26:32 UTC [msg 655, re cl-vk7 msgs 255, 256]:",
      text: "**slice-012f's contract gains answers 52 to 56.**\n\n- **52, W (b)**\n",
    });
    expect(targets(header)).toEqual([["re", ["cl-vk7 255", "cl-vk7 256"]]]);
    expect(flags(header)).toEqual({ noted: false, spelled: true, wordStored: false });
  });

  it("by-cl-albo1/msg-616.md: none to no relation, from this repo to another's clanker, to nobody (55)", () => {
    const header = read(
      "cl-albo1 (dalbo-mono-repo) → bfg-mono-repo's clanker @ Dec 21 15:39:29 UTC [msg 616]: **devalbo has made**\n",
    );
    expect([header.writer, header.to, header.relations]).toEqual(["cl-albo1", ["nobody"], []]);
    expect(flags(header)).toEqual({ noted: true, spelled: false, wordStored: false });
  });

  it("by-cl-albo1/msg-71.md: wrapped across a line break, two targets with words around them (54)", () => {
    const header = read(
      "cl-albo1 → cl-ops1, cl-rp1, cl-rv1, cl-vk7 @ Dec 12 19:55:24 UTC [msg 71, replaces cl-albo1 msg 70's point 1 and\nmsg 67's point 3]: read messages only when devalbo says.\n",
    );
    expect(targets(header)).toEqual([["supersedes", ["cl-albo1 70", "cl-albo1 67"]]]);
    expect(flags(header)).toEqual({ noted: true, spelled: true, wordStored: true });
    expect(header.text).toBe("read messages only when devalbo says.\n");
  });
});

describe("a header's targets", () => {
  it("by-cl-albo1/msg-221.md: a target with no writer, the header's own writer's", () => {
    const header = read(
      "cl-albo1 → cl-vk7 @ Dec 14 04:15:20 UTC [msg 221, after msg 217]: reconciled\n",
    );
    expect(targets(header)).toEqual([["after", ["cl-albo1 217"]]]);
    expect(flags(header).spelled).toBe(true);
  });

  it("by-cl-albo1/msg-114.md: a range, every number from A to B", () => {
    const header = read(
      "cl-albo1 → cl-rv1 @ Dec 13 06:05:13 UTC [msg 114, re cl-rv1 msgs 21 to 23]: five\n",
    );
    expect(targets(header)).toEqual([["re", ["cl-rv1 21", "cl-rv1 22", "cl-rv1 23"]]]);
    expect(header.relations[0]?.targets.map(({ ranged }) => ranged)).toEqual([false, true, true]);
  });

  it("by-cl-albo1/msg-76.md: msg 13 and msg 14, the second taking the first's writer", () => {
    const header = read(
      "cl-albo1 → cl-rp1 @ Dec 12 20:42:19 UTC [msg 76, re cl-rp1 msg 13 and msg 14]: a notice\n",
    );
    expect(targets(header)).toEqual([["re", ["cl-rp1 13", "cl-rp1 14"]]]);
  });

  it("cl-rv1 msg 289: writers in turn in one clause, then a ; relation clause (53, 74)", () => {
    const header = read(
      "cl-rv1 → cl-ops1, cl-albo1, cl-vk7 @ Dec 21 17:31:49 UTC [msg 289, re cl-albo1 msgs 652 to 655, cl-vk7 msgs 255, 256, cl-ops1 msg 214; follows cl-rv1 msg 288]: brought up\n",
    );
    expect(targets(header)).toEqual([
      [
        "re",
        [
          "cl-albo1 652",
          "cl-albo1 653",
          "cl-albo1 654",
          "cl-albo1 655",
          "cl-vk7 255",
          "cl-vk7 256",
          "cl-ops1 214",
        ],
      ],
      ["after", ["cl-rv1 288"]],
    ]);
    expect(flags(header)).toEqual({ noted: false, spelled: true, wordStored: true });
  });
});

import { describe, expect, it } from "vitest";
import {
  type HeaderOf,
  type HeaderRead,
  readHeader,
} from "../../../../../scripts/migrate-boxes/read/header.ts";

/**
 * A target with no writer (slice-012f, answer 78; cl-rp1's set 1, S1-1): a clause's first is the header's own
 * writer's; a later one in the same clause's list takes the writer of the target before it; a `;` relation is a clause
 * of its own. The first two over the real lines it misread.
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

describe("a target with no writer", () => {
  it("by-cl-albo1/msg-210.md: after msg 209 is the header's own writer's, not re's", () => {
    const header = read(
      "cl-albo1 → cl-rv1 @ Dec 15 10:00:00 UTC [msg 210, re cl-rv1 msg 63, after msg 209]: text\n",
    );
    expect(targets(header)).toEqual([
      ["re", ["cl-rv1 63"]],
      ["after", ["cl-albo1 209"]],
    ]);
  });

  it("by-cl-albo1/msg-216.md: after msg 214 is the header's own writer's", () => {
    const header = read(
      "cl-albo1 → cl-rv1 @ Dec 15 11:00:00 UTC [msg 216, re cl-rv1 msg 66, after msg 214]: text\n",
    );
    expect(targets(header).at(-1)).toEqual(["after", ["cl-albo1 214"]]);
  });

  it("a later one in the same clause's list takes the writer before it", () => {
    const header = read(
      "cl-vk7 → cl-rp1 @ Dec 21 10:00:00 UTC [msg 9, re cl-rp1 msg 66, 67, cl-rv1 msg 3, msg 4]: text\n",
    );
    expect(targets(header)).toEqual([["re", ["cl-rp1 66", "cl-rp1 67", "cl-rv1 3", "cl-rv1 4"]]]);
  });

  it("a ; relation is a clause of its own, its first target the header's writer's", () => {
    const header = read(
      "cl-vk7 → cl-rp1 @ Dec 21 10:00:00 UTC [msg 9, re cl-rp1 msg 66; follows msg 8]: text\n",
    );
    expect(targets(header)).toEqual([
      ["re", ["cl-rp1 66"]],
      ["after", ["cl-vk7 8"]],
    ]);
  });
});

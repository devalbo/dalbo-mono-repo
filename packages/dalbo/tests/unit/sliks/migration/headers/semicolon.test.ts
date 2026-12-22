import { describe, expect, it } from "vitest";
import {
  type HeaderOf,
  type HeaderRead,
  readHeader,
} from "../../../../../scripts/migrate-boxes/read/header.ts";

/**
 * A `;` clause (slice-012f, answer 74; cl-rp1's landing review, 8): one that begins with a relation word and names a
 * message is a relation, as a clause before the `;` is, its word stored as row 31 has it; any other is a note, kept in
 * the report alone; a relation from a `;` is rendered after a `,`, `header-rewrapped`. Each over the real line.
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
const said = ({ noted, wordStored, rewrapped }: HeaderRead) => ({ noted, wordStored, rewrapped });

describe("a ; clause that's a relation", () => {
  it("by-cl-albo1/msg-635.md: adds to, stored adds", () => {
    const header = read(
      "cl-albo1 → cl-rp1, cl-rv1, cl-vk7 @ Dec 21 16:28:42 UTC [msg 635, re cl-rp1 msg 178, cl-rv1 msg 279; adds to cl-albo1 msg 634]: more\n",
    );
    expect(targets(header)).toEqual([
      ["re", ["cl-rp1 178", "cl-rv1 279"]],
      ["adds", ["cl-albo1 634"]],
    ]);
    expect(said(header)).toEqual({ noted: false, wordStored: true, rewrapped: true });
  });

  it("by-cl-albo1/msg-627.md: supersedes, words around its target kept as a note", () => {
    const header = read(
      "cl-albo1 → cl-rp1, cl-vk7, cl-rv1 @ Dec 21 16:17:40 UTC [msg 627, re cl-rp1 msg 173, cl-rv1 msg 276, cl-vk7 msg 244; supersedes cl-albo1 msg 626's answers 1, 8, 9 and 10]: answers\n",
    );
    expect(targets(header).at(-1)).toEqual(["supersedes", ["cl-albo1 626"]]);
    expect(said(header)).toEqual({ noted: true, wordStored: false, rewrapped: true });
  });

  it("by-cl-albo1/msg-605.md: follows a relation, then merge a note", () => {
    const header = read(
      "cl-albo1 → cl-vk7, cl-rv1, cl-rp1 @ Dec 21 13:43:23 UTC [msg 605, re cl-vk7 msg 233, cl-rv1 msgs 262 and 263, cl-rp1 msg 166; follows cl-albo1 msg 604; merge `752f67bb` in place of `fc32dc55`]: merge\n",
    );
    expect(targets(header).at(-1)).toEqual(["after", ["cl-albo1 604"]]);
    expect(said(header)).toEqual({ noted: true, wordStored: true, rewrapped: true });
  });
});

describe("a ; clause that's a note", () => {
  it("by-cl-albo1/msg-530.md: in place of, no relation word", () => {
    const header = read(
      "cl-albo1 → cl-vk7 @ Dec 20 22:21:22 UTC [msg 530, re cl-vk7 msg 212; in place of msgs 526 and 527, held]: held\n",
    );
    expect(targets(header)).toEqual([["re", ["cl-vk7 212"]]]);
    expect(said(header)).toEqual({ noted: true, wordStored: false, rewrapped: false });
  });

  it("a relation word naming no message: a note, never a refusal", () => {
    const header = read(
      "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 9, re cl-rv1 msg 1; follows the talk this morning]: note\n",
    );
    expect([targets(header).length, said(header)]).toEqual([
      1,
      { noted: true, wordStored: false, rewrapped: false },
    ]);
  });

  it("amends, a note's word, naming a message: a note after a ;, as no relation", () => {
    const header = read(
      "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 9, re cl-rv1 msg 1; amends cl-vk7 msg 8]: note\n",
    );
    expect([targets(header).length, said(header).noted]).toEqual([1, true]);
  });

  it("a ; clause a relation word begins but can't be read whole: a note", () => {
    const header = read(
      "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 9, re cl-rv1 msg 1; follows cl-vk7 msg 8, amends cl-vk7 msg 7]: note\n",
    );
    expect([targets(header).length, said(header)]).toEqual([
      1,
      { noted: true, wordStored: false, rewrapped: false },
    ]);
  });
});

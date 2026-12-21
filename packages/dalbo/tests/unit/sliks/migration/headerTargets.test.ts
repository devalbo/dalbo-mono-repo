import { describe, expect, it } from "vitest";
import { type HeaderRead, readHeader } from "../../../../scripts/migrate-boxes/read/header.ts";

/**
 * A header's targets written a tag each when the page renders them (slice-012f, part 6; answer 41's
 * `targets-spelled-out`): a list, a range, a target with no writer, and two targets under one word, each over the
 * real line that showed it.
 */

const read = (text: string): HeaderRead => {
  const header = readHeader(text, 2026);
  if (header.kind !== "read") throw new Error(`not read: ${JSON.stringify(header)}`);
  return header;
};

describe("targets spelled out", () => {
  it("by-cl-albo1/msg-241.md: two writers' targets under one word, each a tag of its own", () => {
    const header = read(
      "cl-albo1 → cl-ops1, cl-rp1, cl-rv1, cl-vk7 @ Dec 14 05:22:37 UTC [msg 241, re cl-ops1 msg 61, cl-vk7 msg 79]: taken\n",
    );
    expect([header.relations[0]?.targets.length, header.spelled]).toEqual([2, true]);
  });

  it("by-cl-albo1/msg-142.md: one target, with its writer, is written as it is", () => {
    const header = read(
      "cl-albo1 → cl-rv1, cl-vk7 @ Dec 13 07:44:41 UTC [msg 142, replaces cl-albo1 msg 140]: rule 9\n",
    );
    expect(header.spelled).toBe(false);
  });
});

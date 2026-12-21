import { describe, expect, it } from "vitest";
import { type HeaderRead, readHeader } from "../../../../scripts/migrate-boxes/read/header.ts";

/**
 * A header's relation words, stored as slice-012c's, its notes kept in the report alone, and what the grammar doesn't
 * read (slice-012f, part 4; answers 18, 45, 53): each over the real line that showed it, or one made to fail.
 */

const read = (text: string): HeaderRead => {
  const header = readHeader(text, 2026);
  if (header.kind !== "read") throw new Error(`not read: ${JSON.stringify(header)}`);
  return header;
};
const words = (text: string) =>
  read(text).relations.map(({ relation, targets }) => `${relation} ${String(targets.length)}`);

describe("the words, stored as slice-012c's (18)", () => {
  it("by-cl-albo1/msg-596.md: follows, as after", () => {
    const text =
      "cl-albo1 → cl-vk7, cl-rv1, cl-rp1 @ Dec 21 13:17:27 UTC [msg 596, follows cl-albo1 msgs 590 and 595]: started\n";
    expect([words(text), read(text).wordStored]).toEqual([["after 2"], true]);
  });

  it("by-cl-albo1/msg-142.md: replaces, as supersedes", () => {
    const text =
      "cl-albo1 → cl-rv1, cl-vk7 @ Dec 13 07:44:41 UTC [msg 142, replaces cl-albo1 msg 140]: rule 9\n";
    expect(words(text)).toEqual(["supersedes 1"]);
  });

  it("by-cl-albo1/msg-155.md: adds to, as adds", () => {
    const text =
      "cl-albo1 → cl-vk7, cl-rv1, cl-ops1, cl-rp1 @ Dec 13 14:18:07 UTC [msg 155, adds to cl-albo1 msg 154]: the reconciler\n";
    expect(words(text)).toEqual(["adds 1"]);
  });

  it("re, corrects and supersedes, each its own word: no word stored", () => {
    const text =
      "cl-albo1 → cl-vk7 @ Dec 21 16:18:01 UTC [msg 9, re cl-vk7 msg 1, corrects msg 2, supersedes msg 3, adds msg 4]: x\n";
    expect([words(text), read(text).wordStored]).toEqual([
      ["re 1", "corrects 1", "supersedes 1", "adds 1"],
      false,
    ]);
  });
});

describe("what's kept in the report alone, no row (53, 54)", () => {
  it("by-cl-vk7/msg-162.md: what follows a ;", () => {
    const header = read(
      'cl-vk7 → cl-rv1 @ Dec 16 06:35:21 UTC [msg 162, re cl-ops1 msg 156; devalbo: "give rv1 what it needs for closeout"]: **for closeout**\n',
    );
    expect([words(header.whole), header.noted]).toEqual([["re 1"], true]);
  });

  it("by-cl-vk7/msg-94.md: from", () => {
    const header = read(
      "cl-vk7 → cl-albo1 @ Dec 14 13:56:17 UTC [msg 94, from devalbo]: **what a clanker**\n",
    );
    expect([header.relations, header.noted]).toEqual([[], true]);
  });

  it("by-cl-albo1/msg-171.md: a clause naming no message", () => {
    const header = read(
      "cl-albo1 → cl-vk7 @ Dec 13 19:33:47 UTC [msg 171, re your Evolu trial note]: approves\n",
    );
    expect([header.relations, header.noted]).toEqual([[], true]);
  });

  it("by-cl-albo1/msg-645.md: amends, naming no message", () => {
    const header = read(
      "cl-albo1 → cl-vk7, cl-rv1, cl-ops1, cl-rp1 @ Dec 21 16:58:21 UTC [msg 645, amends slice-012f after devalbo's approval]: **no longer**\n",
    );
    expect([header.relations, header.noted]).toEqual([[], true]);
  });

  it("by-cl-albo1/msg-628.md: words around a target", () => {
    const header = read(
      "cl-albo1 → cl-vk7, cl-rv1, cl-rp1 @ Dec 21 16:18:01 UTC [msg 628, corrects cl-albo1 msg 627's answer 1]: **The flags'**\n",
    );
    expect([words(header.whole), header.noted]).toEqual([["corrects 1"], true]);
  });
});

describe("what the grammar doesn't read (45)", () => {
  it("is header-unread with no [msg N]:", () => {
    expect(readHeader("# notes kept by hand\n", 2026)).toEqual({ kind: "unread" });
  });

  it.each([
    ["its writer, addressees or time", "cl-vk7 to cl-rv1 at Dec 21 [msg 3]: hi\n"],
    ["another repo", "cl-vk7 (bfg-mono-repo) → cl-rv1 @ Dec 21 17:26:32 UTC [msg 3]: hi\n"],
    ["a relation word", "cl-vk7 → cl-rv1 @ Dec 21 17:26:32 UTC [msg 3, thanks cl-rv1 msg 2]: hi\n"],
    [
      "amends naming a message",
      "cl-vk7 → cl-rv1 @ Dec 21 17:26:32 UTC [msg 3, amends cl-rv1 msg 2]: hi\n",
    ],
    ["a day there isn't", "cl-vk7 → cl-rv1 @ Feb 30 17:26:32 UTC [msg 3]: hi\n"],
    ["an hour there isn't", "cl-vk7 → cl-rv1 @ Dec 21 25:26:32 UTC [msg 3]: hi\n"],
    ["a month there isn't", "cl-vk7 → cl-rv1 @ Dex 21 17:26:32 UTC [msg 3]: hi\n"],
  ])("is FORM_UNKNOWN for %s, saying why", (_what, text) => {
    const header = readHeader(text, 2026);
    expect(header.kind).toBe("unknown");
    expect("why" in header ? header.why.length : 0).toBeGreaterThan(0);
  });
});

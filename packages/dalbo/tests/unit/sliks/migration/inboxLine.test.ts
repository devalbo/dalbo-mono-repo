import { describe, expect, it } from "vitest";
import {
  type InboxLineRead,
  readInboxLine,
} from "../../../../scripts/migrate-boxes/read/inboxLine.ts";
import { groupOf } from "../../../../scripts/migrate-boxes/read/targets.ts";

/**
 * An inbox line, read by the messages it names (slice-012f, part 4; answers 56 and 57): each kind found in the boxes
 * a case over its real line, its box and line number in the case's name.
 */

const line = (text: string): InboxLineRead => {
  const read = readInboxLine(text);
  if (read.kind !== "line") throw new Error("a Read up to line");
  return read;
};
const named = (text: string) =>
  line(text).named.map(
    ({ writer, number, aside }) => `${writer} ${String(number)}${aside ? " aside" : ""}`,
  );

describe("the messages a line names before its read, lists and asides", () => {
  it("by-cl-albo1/inbox.md:266: lists and ranges, writers in turn, a (N to …) aside", () => {
    expect(
      named(
        "cl-ops1 msgs 107 to 109, cl-rv1 msgs 126, 128 (127 to cl-vk7, its first line), cl-vk7 msg 133 read 2026-12-15 17:59 012b landed; answered by cl-albo1 msgs 354 to 356",
      ),
    ).toEqual([
      "cl-ops1 107",
      "cl-ops1 108",
      "cl-ops1 109",
      "cl-rv1 126",
      "cl-rv1 128",
      "cl-rv1 127 aside",
      "cl-vk7 133",
    ]);
  });

  it("by-cl-albo1/inbox.md:192: a (N not to me) aside", () => {
    expect(
      named(
        "cl-ops1 msg 64 (63 not to me), cl-rv1 msg 79 read 2026-12-14 05:31 finding 1; answered by msg 244",
      ),
    ).toEqual(["cl-ops1 64", "cl-ops1 63 aside", "cl-rv1 79"]);
  });

  it("by-cl-albo1/inbox.md:198: an N (to <agent>) aside, the list going on after it", () => {
    expect(
      named(
        "cl-rv1 msgs 81 (to cl-ops1) and 82, cl-vk7 msg 83 read 2026-12-14 06:03 slice-013a: main merged",
      ),
    ).toEqual(["cl-rv1 81 aside", "cl-rv1 82", "cl-vk7 83"]);
  });
});

describe("the messages a line names, in other forms", () => {
  it("by-cl-albo1/inbox.md:302, shortened, its last range made A-B (Design 1): numbers with no msg", () => {
    expect(
      named(
        "cl-ops1 145, cl-rp1 95, cl-rv1 173 to 175, cl-vk7 151-152 read 2026-12-16 03:56 022b approved (made: 151-152)",
      ),
    ).toEqual([
      "cl-ops1 145",
      "cl-rp1 95",
      "cl-rv1 173",
      "cl-rv1 174",
      "cl-rv1 175",
      "cl-vk7 151",
      "cl-vk7 152",
    ]);
  });

  it("by-cl-rv1/inbox.md:46: answered, the answer's own message not named", () => {
    expect(
      named("cl-vk7 msg 28 answered 2026-12-13 05:10 by msg 18: the sign-off holds at fa0ab41"),
    ).toEqual(["cl-vk7 28"]);
  });

  it("by-cl-albo1/inbox.md:45: a name that isn't an agent's, named, for no-box-here", () => {
    expect(named("fresh reader msg 1 read 2026-12-12 21:09 003a1's design interview")).toEqual([
      "reader 1",
    ]);
  });
});

describe("the messages after a poll, or a Seen", () => {
  it("by-cl-ops1/inbox.md:157: devalbo's poll; read, numbers spaced, to the ;", () => {
    expect(
      named(
        "devalbo 2026-12-15 14:3x: poll; read cl-albo1 337 to 339, cl-rp1 78 79, cl-vk7 121 122; slice-017 landing.md begun; msg 101",
      ),
    ).toEqual([
      "cl-albo1 337",
      "cl-albo1 338",
      "cl-albo1 339",
      "cl-rp1 78",
      "cl-rp1 79",
      "cl-vk7 121",
      "cl-vk7 122",
    ]);
  });

  it("by-cl-rv1/inbox.md:462: a line that begins with its time, by poll: read", () => {
    expect(
      named(
        "2026-12-21 01:05 by poll: read cl-ops1 198 and 203, cl-rp1 148, cl-albo1 549; retro note finished late, msg 238",
      ),
    ).toEqual(["cl-ops1 198", "cl-ops1 203", "cl-rp1 148", "cl-albo1 549"]);
  });

  it("by-cl-ops1/inbox.md:288: poll: with no read, and an and before a writer", () => {
    expect(
      named("devalbo 2026-12-20 poll: cl-albo1 474, 479 and cl-vk7 196; answered in msg 179"),
    ).toEqual(["cl-albo1 474", "cl-albo1 479", "cl-vk7 196"]);
  });

  it("by-cl-ops1/inbox.md:89: Seen …, none to me:, to the ;", () => {
    expect(
      named(
        "Seen 2026-12-14 03:50 by ping, none to me: cl-rv1 65 and cl-albo1 213 (slice-013a's owner); cl-vk7 64",
      ),
    ).toEqual(["cl-rv1 65", "cl-albo1 213"]);
  });
});

describe("a line naming nothing", () => {
  it.each([
    [
      "by-cl-ops1/inbox.md:146, devalbo's with no poll",
      "devalbo 2026-12-15 12:37: only one's own transcripts; msg 95 to cl-albo1",
    ],
    [
      "by-cl-vk7/inbox.md:5, prose",
      "A line a message addressed to cl-vk7 (the guide's practice P32; cl-albo1's msg 38). Begun",
    ],
    [
      "by-cl-ops1/inbox.md:145, pasted blocks",
      "land-ops1-18, set-ops1-10 pasted 2026-12-15 12:33: slice-003a3 on main",
    ],
  ])("%s", (_where, text) => {
    expect(named(text)).toEqual([]);
  });
});

describe("a line's time, again, and Read up to", () => {
  it("by-cl-vk7/inbox.md:99: the first date and what follows it", () => {
    expect(line("cl-albo1 msg 214 read 2026-12-14 about 03:58 answers my 64").when).toEqual({
      date: "2026-12-14",
      clock: "about 03:58",
      words: "2026-12-14 about 03:58",
    });
  });

  it("by-cl-vk7/inbox.md:226: read again, and to its first line, which is a read", () => {
    expect(line("cl-albo1 msg 323 read again 2026-12-15 12:43, rewritten since").again).toBe(true);
    expect(
      line("cl-rv1 msg 157 read to its first line 2026-12-15 21:06 the other half's").again,
    ).toBe(false);
  });

  it("a line naming a message and no date: no time, for TIME_UNPLACED", () => {
    expect(line("cl-vk7 msg 3 read before the boxes had dates").when).toBeNull();
  });

  it("by-cl-rp1/inbox.md:7: each writer's floor", () => {
    expect(
      readInboxLine(
        "**Read up to: cl-albo1 506, cl-ops1 189, cl-rv1 224, cl-vk7 193** (2026-12-20 20:21 UTC). Moved past a number only once every one before it is read.",
      ),
    ).toEqual({
      kind: "upTo",
      floors: [
        { writer: "cl-albo1", number: 506, ranged: false },
        { writer: "cl-ops1", number: 189, ranged: false },
        { writer: "cl-rv1", number: 224, ranged: false },
        { writer: "cl-vk7", number: 193, ranged: false },
      ],
    });
  });
});

describe("the readers' own helpers", () => {
  it("a line that names but says no read: all of it names", () => {
    expect(named("cl-vk7 msg 3 and 4")).toEqual(["cl-vk7 3", "cl-vk7 4"]);
  });

  it("a Seen line with no ;: all after its colon names", () => {
    expect(named("Seen 2026-12-14 03:50 by ping, none to me: cl-rv1 65")).toEqual(["cl-rv1 65"]);
  });

  it("a group that took no part is empty", () => {
    const found = /(a)|(b)/u.exec("b");
    expect(found === null ? null : [groupOf(found, 1), groupOf(found, 2)]).toEqual(["", "b"]);
  });
});

import { describe, expect, it, vi } from "vitest";
import { FACT_TYPES, slikNumberSchema, agentSchema } from "dalbo-facts";
import { pagesTouched } from "#src/pages/kinds.ts";
import {
  inboxOfPage,
  inboxPageOf,
  indexOfPage,
  indexPageOf,
  messageOfPage,
  messagePageOf,
} from "#src/pages/paths.ts";
import { pagePathSchema, type PageRow } from "dalbo-store-interface";
import { PAGES_OF, pagesTouchedBy } from "#src/pages/touched.ts";
import { slikRowsOf } from "#src/pages/sliks.ts";
import { idOf, SLIK_ROWS } from "./slikFixture.ts";

/**
 * Which pages a write renders, and the sliks' pages' paths both ways (slice-012c, Design 2; cl-rp1's
 * round 3, 7 and 8): every fact type named; a row's pages from every row held.
 */

const VK7 = agentSchema.parse("cl-vk7");
const RV1 = agentSchema.parse("cl-rv1");

/** The row of the fixture's with this letter's id. */
const rowOf = (letter: Parameters<typeof idOf>[0]): PageRow => {
  const found = SLIK_ROWS.find(({ id }) => id === idOf(letter));
  if (found === undefined) throw new Error(`no row ${letter}`);
  return found;
};
const touched = (...rows: readonly PageRow[]) => pagesTouched(rows, SLIK_ROWS);

describe("the pages a write's rows touch (slice-012c, Design 2)", () => {
  it("names every fact type, and no other", () => {
    // Assert
    expect(Object.keys(PAGES_OF).toSorted()).toStrictEqual([...FACT_TYPES].toSorted());
  });

  it.each([
    [
      "A",
      ["msg-1.md", "to-cl-albo1.md", "to-cl-rv1.md"],
      "a message: its page and its writer's index for each agent",
    ],
    ["a", ["msg-1.md", "to-cl-rv1.md"], "who it's to: its page and that agent's index"],
    [
      "d",
      ["../by-cl-rv1/inbox.md", "msg-1.md"],
      "a seen: its reader's inbox and the message's page",
    ],
    [
      "f",
      ["../by-cl-rv1/msg-5.md", "msg-1.md", "../by-cl-rv1/inbox.md"],
      "an answer: both pages and its writer's inbox",
    ],
    ["k", ["msg-2.md", "msg-1.md"], "another relation: both pages"],
    ["l", ["msg-2.md"], "a relation to a message not held: its own page"],
    ["h", ["msg-1.md"], "a label on a message: its page"],
    ["q", ["inbox.md"], "a seen of a message not held: the inbox"],
  ])("touches, for row %s, %o: %s", (letter, pages) => {
    // Act, Assert
    expect(touched(rowOf(letter))).toStrictEqual(
      pages.map((page) =>
        pagePathSchema.parse(`sliks/messages/by-cl-vk7/${page}`.replace(/by-cl-vk7\/\.\.\//u, "")),
      ),
    );
  });
});

describe("the pages a write's rows touch, or don't (slice-012c, Design 2)", () => {
  it("touches nothing for a slik row naming a message not held, or an agent no one can be", () => {
    // Arrange
    const strange = { ...rowOf("a"), slikId: idOf("Z") };
    const unnamed = { ...rowOf("d"), seenByAgent: "Not An Agent" };
    const odd = { ...rowOf("A"), id: idOf("Y") };

    // Act, Assert
    expect([touched(strange), touched(odd), touched(unnamed)]).toStrictEqual([
      [],
      [],
      [pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-1.md")],
    ]);
  });

  it("touches the reader's inbox alone for a seen that names no message at all", () => {
    // Arrange
    const unread = { ...rowOf("d"), slikId: "not an id" };

    // Act, Assert
    expect(touched(unread)).toStrictEqual([
      pagePathSchema.parse("sliks/messages/by-cl-rv1/inbox.md"),
    ]);
  });

  it("touches nothing for a label on another kind, a highlight, or a kind no one wrote", () => {
    // Arrange
    const label = { ...rowOf("h"), aboutKind: "sliceAdded" };

    // Act, Assert
    expect(touched(label, { type: "slikHighlighted" }, { type: "slikAsked" })).toStrictEqual([]);
  });

  it("touches a slice's page and slices.md, last, for a slice's row; none for one with no slice", () => {
    // Arrange
    const slice = { type: "sliceAdded", sliceId: "slice-007" };
    const rows = [slice, rowOf("a"), { type: "sliceStateSet" }];

    // Act, Assert
    expect(pagesTouched(rows, rows)).toStrictEqual([
      pagePathSchema.parse("slices/slice-007/slice.md"),
      pagePathSchema.parse("slices.md"),
    ]);
  });
});

describe("the rows held, read for the sliks' pages (slice-012c, part 6)", () => {
  it("are read once for a write with two slik rows, and not at all for one with none", () => {
    // Arrange
    const read = vi.fn<() => ReturnType<typeof slikRowsOf>>(() => slikRowsOf(SLIK_ROWS));

    // Act
    pagesTouchedBy([rowOf("a"), rowOf("d")], read);
    pagesTouchedBy([{ type: "sliceAdded", sliceId: "slice-007" }], read);

    // Assert
    expect(read).toHaveBeenCalledTimes(1);
  });
});

describe("the sliks' pages' paths, both ways (cl-rp1's round 3, 7)", () => {
  it("takes back each kind's own path", () => {
    // Arrange
    const n = slikNumberSchema.parse(41);

    // Act, Assert
    expect([
      messageOfPage(messagePageOf(VK7, n)),
      inboxOfPage(inboxPageOf(RV1)),
      indexOfPage(indexPageOf(VK7, RV1)),
    ]).toStrictEqual([{ writer: VK7, n }, RV1, { writer: VK7, to: RV1 }]);
  });

  it.each([
    "sliks/messages/by-cl-vk7/msg-41-abc.md",
    "sliks/messages/by-cl-vk7/msg-007.md",
    "sliks/messages/by-cl-vk7/msg-0.md",
    "sliks/messages/by-a.b/msg-41.md",
    "sliks/messages/by-a.b/inbox.md",
    "sliks/messages/by-a.b/to-cl-vk7.md",
    "sliks/messages/by-cl-vk7/to-a%20b.md",
    "sliks/messages/by-cl-vk7/inbox.md.bak",
    "sliks/messages/by-cl-vk7/board.md",
  ])("takes no page from the near miss %s", (path) => {
    // Arrange
    const page = pagePathSchema.parse(path);

    // Act, Assert
    expect([messageOfPage(page), inboxOfPage(page), indexOfPage(page)]).toStrictEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });
});

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { slikNumberSchema, agentSchema, timestampSchema } from "dalbo-facts";
import { PAGES } from "#src/pages/pagesMade.ts";
import { markOf } from "#src/pages/marks.ts";
import { pagePathSchema } from "dalbo-store-interface";
import { inboxPageQuery, indexPageQuery, messagePageQuery, slikRowsOf } from "#src/pages/sliks.ts";
import { timeSaid } from "#src/pages/templates/sliks.ts";
import { relates, SLIK_ROWS } from "./slikFixture.ts";

/**
 * The sliks' three pages (slice-012c, part 6): each query function's structure from the rows, and
 * each page as rendered from it, held by golden pages that pass the formatter's check as written.
 */

const [VK7, RV1, ALBO1, OPS1, RP1] = [
  agentSchema.parse("cl-vk7"),
  agentSchema.parse("cl-rv1"),
  agentSchema.parse("cl-albo1"),
  agentSchema.parse("cl-ops1"),
  agentSchema.parse("cl-rp1"),
];
const n = (raw: 1 | 2 | 9) => slikNumberSchema.parse(raw);
const marked = (agent: "cl-vk7" | "cl-rv1" | "cl-albo1") => ({
  agent,
  ...markOf(agentSchema.parse(agent)),
});
const SLIKS = slikRowsOf(SLIK_ROWS);

describe("the sliks' query functions (slice-012c, Design 2)", () => {
  it("gives a message's header, body, and each agent it's to: seen, its response, what answered it", () => {
    // Act, Assert
    expect(messagePageQuery(SLIKS, VK7, n(1))).toStrictEqual({
      writer: marked("cl-vk7"),
      number: 1,
      at: "2026-12-20T10:00:00.000Z",
      to: [marked("cl-albo1"), marked("cl-rv1")],
      relations: [],
      supersededBy: [],
      firstLine: "the parent merged in: please review",
      body: "At `abc1234`, `pnpm check` passing.",
      agents: [
        {
          agent: marked("cl-albo1"),
          seen: null,
          response: { label: "declined", because: "not this slice" },
          answeredBy: [{ writer: "cl-albo1", number: 4 }],
        },
        {
          agent: marked("cl-rv1"),
          seen: "2026-12-20T10:05:00.000Z",
          response: { label: "questioned", because: "why two?" },
          answeredBy: [
            { writer: "cl-rv1", number: 5 },
            { writer: "cl-rv1", number: 7 },
          ],
        },
      ],
    });
  });

  it("names a message's relations to messages held, leaving out one that names none", () => {
    // Act, Assert
    expect(messagePageQuery(SLIKS, VK7, n(2))?.relations).toStrictEqual([
      { relation: "adds", writer: "cl-vk7", number: 1 },
    ]);
  });
});

describe("a message superseded (slice-012c, R12)", () => {
  it("shows a message superseded by the one that supersedes it, standing (R12)", () => {
    // Arrange
    const rows = [
      ...SLIK_ROWS,
      relates("S", "C", "A", "supersedes", 30),
      relates("T", "Z", "A", "supersedes", 31),
    ];

    // Act, Assert
    expect(messagePageQuery(slikRowsOf(rows), VK7, n(1))?.supersededBy).toStrictEqual([
      { writer: "cl-vk7", number: 2 },
    ]);
    expect(messagePageQuery(slikRowsOf(rows), VK7, n(2))?.supersededBy).toStrictEqual([]);

    // Act
    const page = PAGES.of(rows).textOf(pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-1.md"));

    // Assert
    expect(page?.split("\n")[0]).toMatch(/\[msg 1, superseded by cl-vk7 msg 2\]: /u);
  });
});

describe("the sliks' inbox and index queries (slice-012c, Design 2)", () => {
  it("gives an inbox's lines, a message once, when first seen, and where it's read up to", () => {
    // Act, Assert
    expect(inboxPageQuery(SLIKS, RV1)).toStrictEqual({
      agent: marked("cl-rv1"),
      readUpTo: [{ writer: "cl-vk7", number: 1 }],
      lines: [
        {
          writer: marked("cl-vk7"),
          number: 1,
          firstLine: "the parent merged in: please review",
          seen: "2026-12-20T10:05:00.000Z",
          answeredBy: [
            { writer: "cl-rv1", number: 5 },
            { writer: "cl-rv1", number: 7 },
          ],
        },
      ],
    });
  });

  it("reads up to no writer whose first message to the agent is unseen", () => {
    // Act, Assert
    expect(inboxPageQuery(SLIKS, VK7)?.readUpTo).toStrictEqual([{ writer: "cl-rv1", number: 5 }]);
  });

  it("reads up to none for an agent who's seen only messages not to it", () => {
    // Act, Assert
    expect(inboxPageQuery(SLIKS, OPS1)?.readUpTo).toStrictEqual([]);
  });
});

describe("the sliks' index query, and none (slice-012c, Design 2)", () => {
  it("gives a writer's messages to an agent, by number, each with every agent it's to", () => {
    // Act, Assert
    expect(indexPageQuery(SLIKS, VK7, RV1)?.lines).toStrictEqual([
      {
        number: 1,
        at: "2026-12-20T10:00:00.000Z",
        firstLine: "the parent merged in: please review",
        to: [marked("cl-albo1"), marked("cl-rv1")],
      },
      {
        number: 2,
        at: "2026-12-20T10:20:00.000Z",
        firstLine: "the nit fixed",
        to: [marked("cl-rv1")],
      },
    ]);
  });

  it("is null where no row puts the page there", () => {
    // Act, Assert
    expect([
      messagePageQuery(SLIKS, VK7, n(9)),
      inboxPageQuery(SLIKS, ALBO1),
      inboxPageQuery(SLIKS, RP1),
      indexPageQuery(SLIKS, RV1, ALBO1),
    ]).toStrictEqual([null, null, null, null]);
  });
});

const GOLDEN = join(import.meta.dirname, "golden");

describe("the sliks' pages, rendered (slice-012c, part 6)", () => {
  it.each([
    ["sliks/messages/by-cl-vk7/msg-1.md", "msg-1.md"],
    ["sliks/messages/by-cl-vk7/msg-2.md", "msg-2.md"],
    ["sliks/messages/by-cl-vk7/msg-6.md", "msg-6.md"],
    ["sliks/messages/by-cl-rv1/inbox.md", "inbox.md"],
    ["sliks/messages/by-cl-ops1/inbox.md", "inbox-none-read.md"],
    ["sliks/messages/by-cl-vk7/to-cl-rv1.md", "to-cl-rv1.md"],
  ])("renders %s as its golden page, %s", (path, golden) => {
    // Act, Assert
    expect(PAGES.of(SLIK_ROWS).textOf(pagePathSchema.parse(path))).toBe(
      readFileSync(join(GOLDEN, golden), "utf8"),
    );
  });

  it.each([
    "sliks/messages/by-cl-vk7/msg-9.md",
    "sliks/messages/by-cl-albo1/inbox.md",
    "sliks/messages/by-cl-rv1/to-cl-albo1.md",
    "sliks/messages/by-cl-vk7/board.md",
  ])("renders nothing at %s, a page no row puts there", (path) => {
    // Act, Assert
    expect(PAGES.of(SLIK_ROWS).textOf(pagePathSchema.parse(path))).toBeNull();
  });

  it("says a time as a header does, to the second, or to the minute", () => {
    // Act, Assert
    expect([
      timeSaid(timestampSchema.parse("2026-01-05T03:04:05.000Z"), true),
      timeSaid(timestampSchema.parse("2026-01-05T03:04:05.000Z"), false),
    ]).toStrictEqual(["Jan 5 03:04:05", "Jan 5 03:04"]);
  });
});

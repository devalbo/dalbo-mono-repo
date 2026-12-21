import { describe, expect, it } from "vitest";
import type { SliksFilter } from "../../../../src/sliks/queries/views.contract.ts";
import { listed, listedSchema } from "../../../../src/sliks/queries/views.ts";
import { ALBO1, message, relates, rowsOf, RV1, seen, VK7 } from "./sliksRows.ts";

/**
 * `listed` (slice-012e, Design 2; IF-02): each message the filter keeps, oldest first, its page and
 * whether it's a request; `--unseen` and `--owed` by `newSliks` and `owed` for `to`.
 */

const EVERY: SliksFilter = { from: null, to: null, unseen: false, owed: false };

const ROWS = rowsOf(
  message("A", "cl-vk7", 1, 0, ["cl-rv1"], { request: true }),
  message("B", "cl-rv1", 1, 1, ["cl-vk7", "cl-albo1"]),
  message("C", "cl-albo1", 1, 2, []),
  message("D", "cl-vk7", 2, 3, ["cl-rv1"], { request: true }),
  seen("A", "cl-rv1", 4),
);

/** The messages kept, as `<writer>/<N>`. */
const kept = (filter: Partial<SliksFilter>): readonly string[] =>
  listed(ROWS, { ...EVERY, ...filter }).map(
    ({ page }) => `${page.writer.agent}/${String(page.number)}`,
  );

describe("listed: every message, oldest first, the filters narrowing", () => {
  it("unfiltered, every one, a message to nobody among them, requests said", () => {
    expect(kept({})).toEqual(["cl-vk7/1", "cl-rv1/1", "cl-albo1/1", "cl-vk7/2"]);
    expect(listed(ROWS, EVERY).map(({ request }) => request)).toEqual([true, false, false, true]);
    expect(listedSchema.parse(listed(ROWS, EVERY))).toHaveLength(4);
  });

  it("--from, --to, and both, one agent both ways taken (answer 6)", () => {
    expect(kept({ from: VK7 })).toEqual(["cl-vk7/1", "cl-vk7/2"]);
    expect(kept({ to: ALBO1 })).toEqual(["cl-rv1/1"]);
    expect(kept({ from: RV1, to: VK7 })).toEqual(["cl-rv1/1"]);
    expect(kept({ from: VK7, to: VK7 })).toEqual([]);
  });

  it("--unseen and --owed for --to's agent; together, none (answer 5)", () => {
    expect(kept({ to: RV1, unseen: true })).toEqual(["cl-vk7/2"]);
    expect(kept({ to: RV1, owed: true })).toEqual(["cl-vk7/1"]);
    expect(kept({ to: RV1, unseen: true, owed: true })).toEqual([]);
  });

  it("--unseen or --owed without --to keeps nothing: the mount refuses it first", () => {
    expect(kept({ unseen: true })).toEqual([]);
    expect(kept({ owed: true })).toEqual([]);
  });

  it("its page gives supersedes both ways and each addressee's line", () => {
    const rows = rowsOf(
      message("A", "cl-vk7", 1, 0, ["cl-rv1"]),
      message("B", "cl-vk7", 2, 1, ["cl-rv1"]),
      relates("B", "A", "supersedes", 1),
      seen("A", "cl-rv1", 2),
    );
    const [first, second] = listed(rows, EVERY);
    expect(first?.page.supersededBy).toEqual([{ writer: VK7, number: 2 }]);
    expect(second?.page.relations).toEqual([{ relation: "supersedes", writer: VK7, number: 1 }]);
    expect(first?.page.agents.map(({ seen: when }) => when)).toEqual(["2026-12-21T10:02:00.000Z"]);
  });
});

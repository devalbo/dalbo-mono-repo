import { describe, expect, it } from "vitest";
import { JSONL_FS } from "dalbo-facts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { copy, FIRST, LOCK_FOLDER, ME, putIn, TRIO, trio, trioWith } from "./trioToCopy.ts";

/** `dalbo facts copy` over three stores, where the JSON store can't be used (slice-003a3, Designs 5 and 6). */

/** Each log the JSON store has, a line that isn't a fact put first. */
const spoilt = ({ json: { files } }: Fake) => {
  for (const [log, text] of files) files.set(log, `not a fact\n${text}`);
};

describe("facts copy and a JSON store it can't use", () => {
  it("is refused, STORE_UNREADABLE, for a log's line gone bad, nothing written", async () => {
    // Arrange
    const fake = trio(TRIO);
    await putIn(fake, [JSONL_FS], FIRST, ME);
    spoilt(fake);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_UNREADABLE: store\/.*, line 1: /u);
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("is refused, STORE_LOCKED, when another dalbo holds the lock past the JSON store's wait", async () => {
    // Arrange
    const fake = trio(TRIO);
    await putIn(fake, ["sqlite", "evolu"], FIRST, ME);
    await fake.json.lock.port.tryTake(LOCK_FOLDER);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_LOCKED: /u);
    expect(fake.json.files.size).toBe(0);
  });

  it("says a store that won't take them, as a write is, and not as a bare error", async () => {
    // Arrange
    const fake = trioWith(TRIO, { failing: "sqlite" });
    await putIn(fake, [JSONL_FS], FIRST, ME);

    // Act
    const { code, printed } = await copy(fake);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(
      /^dalbo: STORE_WRITE_FAILED: sqlite didn't take them \(disk full\)\n {2}nothing was kept: /u,
    );
  });
});

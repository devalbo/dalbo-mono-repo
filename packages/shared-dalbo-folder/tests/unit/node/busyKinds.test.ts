import { describe, expect, it } from "vitest";
import { isBusy } from "#src/node/sqlite.ts";

/** SQLite says busy in more ways than one, and what isn't busy is still thrown (slice-031h7, after cl-rp1's case 27 of slice-031h1). */

/** SQLite's own numbers, whole: four kinds of busy; locked by this same connection, a damaged file, and a wrong question. */
type Code = 5 | 261 | 517 | 773 | 6 | 11 | 1;
const saying = (errcode: Code) => () => {
  throw Object.assign(new Error(`SQLite said ${errcode}`), { errcode });
};

describe("another has the record", () => {
  // Busy; as another recovers the log; by a snapshot; and past a time.
  it.each<Code>([5, 261, 517, 773])("where SQLite says %d", (errcode) => {
    // Arrange
    const work = saying(errcode);

    // Act
    const busy = isBusy(work);

    // Assert
    expect(busy).toBe(true);
  });

  it.each<Code>([6, 11, 1])("isn't what's said by %d, which is thrown", (errcode) => {
    // Arrange
    const work = saying(errcode);

    // Act
    const asking = () => isBusy(work);

    // Assert
    expect(asking).toThrow(`SQLite said ${errcode}`);
  });
});

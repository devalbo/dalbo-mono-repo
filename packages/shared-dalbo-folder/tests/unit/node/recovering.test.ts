import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it, vi } from "vitest";
import { type Connection, openedToChange } from "#src/node/sqlite.ts";
import { aHome, opened } from "#tests/helpers/recordOnDisk.ts";

/** cl-rp1's case 27 of slice-031h1: SQLite says busy in more ways than one, and what isn't busy is still thrown. */

/** SQLite's own codes, whole: busy; busy, while another recovers the log; busy, by a snapshot; and a damaged file. */
type Code = 5 | 261 | 517 | 11;
/** What the next change that begins is answered; nothing wrong, unless said. */
const wrong = vi.fn<() => Code | null>(() => null);
const answering =
  (connection: Connection) =>
  (sql: ShownWords): void => {
    const code = sql === "begin immediate" ? wrong() : null;
    if (code !== null) throw Object.assign(new Error(`SQLite said ${code}`), { errcode: code });
    connection.exec(sql);
  };

vi.mock(import("#src/node/sqlite.ts"), async (real) => {
  const sqlite = await real();
  return {
    ...sqlite,
    openedToChange: (file: Parameters<typeof openedToChange>[0]) => {
      const connection = sqlite.openedToChange(file);
      return { ...connection, exec: answering(connection) };
    },
  };
});

const NO_CHANGE = () => ({ changes: { ended: [] }, answer: shownWords("in") });

describe("27: a change that begins as another has the record", () => {
  it.each<Code>([5, 261, 517])("is busy at %d, and goes in at the next try", (code) => {
    // Arrange
    const { record } = opened(aHome());
    wrong.mockReturnValueOnce(code);
    const first = record.atOnce(NO_CHANGE);

    // Act
    const next = record.atOnce(NO_CHANGE);

    // Assert
    expect([first, next]).toEqual([{ is: "busy" }, { is: "done", answer: "in" }]);
  });

  it("is thrown at once where it isn't that: 11, a damaged file", () => {
    // Arrange
    const { record } = opened(aHome());
    wrong.mockReturnValueOnce(11);

    // Act
    const change = () => record.atOnce(NO_CHANGE);

    // Assert
    expect(change).toThrow("SQLite said 11");
  });
});

import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, filePathSchema } from "dalbo-facts";
import { LineUnreadableError, type Where } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { JSON_ROOT } from "#shared-test/jsonStores.ts";
import { jsonFailedWhere } from "dalbo-store-json";
import { JSON_SAYS } from "#src/writing/failedWhere.ts";

/** Where the JSON store refused a write (slice-033d2, Design 1; slice-062e, Design 2). */

const ME = agentSchema.parse("cl-vk7");
const LOG = shownWords("store/slices/slice-001/slice.log.jsonl");
/** What the computer says of a file it won't write. */
class RefusedFileError extends Error {
  readonly path: ShownWords;

  constructor(path: ShownWords) {
    super("EACCES");
    this.name = "RefusedFileError";
    this.path = path;
  }
}
/** An error of ours, thrown by what a store threw. */
const caused = (cause: Error) => new Error("it failed", { cause });
const GONE_BAD = new LineUnreadableError(
  { store: "jsonl-fs", root: filePathSchema.parse(JSON_ROOT) },
  { log: LOG, line: 1 },
  shownWords("no line"),
);
const IN_STORE = new RefusedFileError(shownWords(`/Users/me/repo/records/${LOG}`));

describe("where the JSON store refused a write", () => {
  it.each<readonly [ShownWords, Error, Where | null]>([
    [shownWords("the log that's none"), caused(GONE_BAD), { is: "file", file: LOG }],
    [
      shownWords("the log the computer named, by its place in the store"),
      caused(caused(IN_STORE)),
      { is: "file", file: LOG },
    ],
    [
      shownWords("a file elsewhere, never said"),
      new RefusedFileError(shownWords("/Users/me/x")),
      null,
    ],
    [shownWords("one with no file named"), new Error("disk full"), null],
  ])("is %s", (_what, thrown, where) => {
    // Act, Assert
    expect(jsonFailedWhere(thrown, ME)).toStrictEqual(where);
  });

  it("is of a store that keeps pages, and takes any row", () => {
    // Act, Assert
    expect(JSON_SAYS.neverTakes()).toBeNull();
    expect(JSON_SAYS.writesTo).toStrictEqual({ stores: [{ shown: "jsonl-fs" }], pages: true });
  });
});

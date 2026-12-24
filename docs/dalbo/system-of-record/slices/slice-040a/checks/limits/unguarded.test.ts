import { expect, it } from "vitest";
import { listTextSchema } from "../../../src/nakedTypes/naked.contract.ts";
import { nakedListIn } from "../../../src/nakedTypes/list.ts";

/** What a planted fault got past slice-040a's tests by (cl-rv1's review). In `limits/tests/unit/nakedTypes/`. */

it("a list with its own files twice, each whole, is refused by that name", () => {
  const text = listTextSchema.parse(
    '{ "approval": "devalbo", "files": { "a.ts": 1 }, "forGood": {}, "files": {} }',
  );
  expect(() => nakedListIn(text)).toThrow("listed twice, where each is once: files");
});

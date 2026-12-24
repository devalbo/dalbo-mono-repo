import { expect, it } from "vitest";
import { tagFaults } from "../../../src/tags/faults.ts";
import { carrying, commandsOf, filesOf } from "../../helpers/tagged.ts";

/** What a planted fault got past slice-040a's tests by (cl-rv1's review). In `vitest-preset/tests/unit/tags/`. */

it("an ID in three places is said at each later one, naming the first", () => {
  const [first, second, third] = ["a", "b", "c"].map(
    (name) => `docs/dalbo/features/${name}.feature`,
  );
  const files = Object.fromEntries(
    [first, second, third].map((file) => [file, [carrying("scenario", 3, ["test-id:AB-01"], [1])]]),
  );
  const faults = tagFaults(filesOf(files), commandsOf("slices"), []);
  expect(faults.map(({ file, code, also }) => [file, code, also?.file])).toEqual([
    [second, "ID_TWICE", first],
    [third, "ID_TWICE", first],
  ]);
});

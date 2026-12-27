import type { TestFile } from "#src/tags/tags.contract.ts";
import { type TestsPlace, testsPlaceSchema } from "./testsKept.contract.ts";

/** Where a test is counted: its package's folder, the features' folder, or its own folder where it's in neither (slice-047f). */
const PLACES = [/^packages\/[^/]+(?=\/)/u, /^.*?\bfeatures(?=\/)/u, /^.*(?=\/)/u];

export const placeOf = (file: TestFile): TestsPlace => {
  const [place = "."] = PLACES.flatMap((form) => form.exec(file)?.[0] ?? []);
  return testsPlaceSchema.parse(place);
};

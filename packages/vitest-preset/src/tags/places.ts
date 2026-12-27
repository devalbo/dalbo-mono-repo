import type { TestFile, TestPlace, TypeByFolder } from "./tags.contract.ts";

/** Where a test file is, by its path from the repo's root. */
export const placeOf = (file: TestFile): TestPlace => {
  if (file.endsWith(".feature")) return "features";
  return file.includes("/shared-test/") ? "shared-test" : "tests";
};

const BY_FOLDER = [
  ["/integration/", "integration"],
  ["/property/", "property"],
  ["/seams/", "seams"],
  ["/e2e/", "e2e"],
  ["/stress/", "stress"],
] as const;
/** A folder of its own under `tests/`, or under the features. */
const inTheirOwn = (file: TestFile, start: "/tests" | "/features") =>
  BY_FOLDER.find(([folder]) => file.includes(`${start}${folder}`))?.[1];

export const typeByFolder: TypeByFolder = (file) => {
  const place = placeOf(file);
  if (place === "shared-test") return "shared";
  return place === "features"
    ? (inTheirOwn(file, "/features") ?? "integration")
    : (inTheirOwn(file, "/tests") ?? "unit");
};

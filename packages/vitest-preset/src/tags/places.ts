import { z } from "zod";
import { testTypeSchema } from "./kinds.contract.ts";
import type { TestFile, TestPlace, TypeByFolder } from "./tags.contract.ts";

/** A kind of test as a plain word, to look one up by: a branded one is no key. */
export const typeWordSchema = z.enum(testTypeSchema.options);

/** Where a test file is, by its path from the repo's root. */
export const placeOf = (file: TestFile): TestPlace => {
  if (file.endsWith(".feature")) return "features";
  return file.includes("/shared-test/") ? "shared-test" : "tests";
};

/** Where a file was till slice-047g: `quick` compares a branch with its base, which may have it there still. Gone once none does (backlog item 316). */
const WAS_SEAMS = "/tests/seams/";
/** A folder of its own under `tests/`, or under the features. */
const inTheirOwn = (file: TestFile, start: "/tests" | "/features") =>
  typeWordSchema.options.find((kind) => file.includes(`${start}/${kind}/`));

export const typeByFolder: TypeByFolder = (file) => {
  const place = placeOf(file);
  if (place === "shared-test") return "shared";
  return place === "features"
    ? (inTheirOwn(file, "/features") ?? "integration")
    : (inTheirOwn(file, "/tests") ?? (file.includes(WAS_SEAMS) ? "integration" : "unit"));
};

/** A test of two things that must agree, by its folder: `joins:` names the two (slice-047g). */
export const isOfAPair = (file: TestFile): boolean =>
  /^packages\/[^/]+\/tests\/integration\/pairs\//u.test(file);

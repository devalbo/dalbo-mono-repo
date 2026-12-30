/**
 * dalbo-brands: copied from bfg-mono-repo's @brute-force-games/brands (2026-12-05). The slice
 * numbers, paths and people the comments name are bfg's (README.md, "Where it came from").
 */
export { branded, brandNameOf, defaultBranded, familyBranded, isBrandName } from "./brand.ts";
export type { Branded, BrandName } from "./brand.ts";
export { brandOfSchema, brandsOf, sharedBrandsOf } from "./brandChecks.ts";
export { BrandRegistry, defaultBrandRegistry } from "./brandRegistry.ts";
export {
  counted,
  freeText,
  freeTextSchema,
  nonEmptyFreeText,
  shownWords,
  shownWordsSchema,
} from "./declaredLeaves.ts";
export type { FreeText, NonEmptyFreeText, ShownWords } from "./declaredLeaves.ts";
export { countsInOrder, countsOf, type FoundIn } from "#src/checks/checkCounts.ts";
export { type CheckExit, checkExitSchema } from "#src/checks/checkExit.ts";
export { printedAsJson, printedInWords, withoutJson } from "#src/checks/checkPrinted.ts";
export type { JudgedReport, ReadAt, SaysReadAt } from "#src/checks/checkPrinted.ts";
export {
  checkerNameSchema,
  checkResultSchema,
  countedCommitSchema,
  countedInSchema,
  countedOfSchema,
} from "#src/checks/checkResult.contract.ts";
export type {
  CheckCount,
  CheckerWithJson,
  CheckResult,
  CountMoved,
  CountsBetween,
  CountsTrend,
  CountTrend,
} from "#src/checks/checkResult.contract.ts";
export { ABOVE_ROWS, approvalGivenSchema } from "#src/checks/approvedList.ts";
export { isNfcText, typedText } from "./nfcText.ts";
export type { DeepReadonly, Inferred } from "./inferred.ts";
export { NotBuilt, notBuilt } from "./notBuilt.ts";
export { orNone, sentence, tableRow, withUnit, wordOf } from "./words.ts";
export type { Said } from "./words.ts";

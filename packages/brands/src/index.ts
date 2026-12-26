/**
 * dalbo-brands: copied from bfg-mono-repo's @brute-force-games/brands (2026-12-05). The slice
 * numbers, paths and people the comments name are bfg's (README.md, "Where it came from").
 */
export { branded, brandNameOf, defaultBranded, familyBranded, isBrandName } from "./brand.ts";
export type { Branded, BrandedSchema, BrandName, BrandOf } from "./brand.ts";
export { brandOfSchema, brandsOf, sharedBrandsOf } from "./brandChecks.ts";
export { BrandRegistry, defaultBrandRegistry } from "./brandRegistry.ts";
export {
  counted,
  freeText,
  freeTextSchema,
  nonEmptyFreeText,
  shownWords,
  shownWordsSchema,
  uncheckedBrand,
} from "./declaredLeaves.ts";
export type { FreeText, NonEmptyFreeText, ShownWords } from "./declaredLeaves.ts";
export { countsInOrder, countsOf, type FoundIn } from "#src/checks/checkCounts.ts";
export { type CheckExit, checkExitSchema } from "#src/checks/checkExit.ts";
export { printedAsJson, printedInWords, withoutJson } from "#src/checks/checkPrinted.ts";
export type { AsksGit, JudgedReport, Printed, ResultFrom } from "#src/checks/checkPrinted.ts";
export {
  checkCountSchema,
  checkerNameSchema,
  checkResultSchema,
  countedCommitSchema,
  countedInSchema,
  countedOfSchema,
  countMovedSchema,
  countTrendSchema,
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
export { isNfcText, NFC_TEXT, typedText } from "./nfcText.ts";
export type { DeepReadonly, Immutable, Inferred } from "./inferred.ts";
export { NotBuilt, notBuilt } from "./notBuilt.ts";
export { orNone, sentence, tableRow, withUnit, wordOf } from "./words.ts";
export type { Said, Sentence, Word } from "./words.ts";

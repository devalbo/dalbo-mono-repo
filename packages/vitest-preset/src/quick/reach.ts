import { kindWithFolderSchema } from "#src/tags/kinds.contract.ts";
import type { ReachOf } from "./quick.contract.ts";

/** What a changed file is to the quick run, by where it is (slice-031g, QUICK-03). */

const OWN = /^packages\/[^/]+\/(?:src|bin|shared-test|tests\/unit|tests\/helpers)\//u;
const TEST_OF_ITS_KIND = new RegExp(
  String.raw`^packages/[^/]+/tests/(?:${kindWithFolderSchema.exclude(["unit"]).options.join("|")})/.*\.test\.ts$`,
  "u",
);
/** Those under `stress/` and `e2e/` have commands of their own, `pnpm stress` and `pnpm e2e`. */
const FEATURE = /^docs\/dalbo\/features\/(?!(?:e2e|stress)\/).*\.feature$/u;
const DOCUMENT = /^docs\/(?!dalbo\/features\/)|(?:^|\/)README\.md$/u;

/** `named`: whether a package has the file in its unit tests' inputs, as dalbo has the plan's template. */
export const reachWith =
  (named: (path: Parameters<ReachOf>[0]) => boolean): ReachOf =>
  (path) => {
    if (OWN.test(path) || named(path)) return "package";
    if (TEST_OF_ITS_KIND.test(path) || FEATURE.test(path)) return "test";
    return DOCUMENT.test(path) ? "document" : "not-looked-at";
  };

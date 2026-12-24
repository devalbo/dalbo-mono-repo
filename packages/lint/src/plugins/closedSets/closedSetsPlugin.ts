/** From bfg-mono-repo's packages/testing/game-testing/src/lint/closedSetsPlugin.ts at 7ce6e0de0. */
import { definePlugin } from "@oxlint/plugins";
import { noUnexplainedAsConst } from "./closedSetsConst.ts";
import { noBareClosedName, noBareNumericName } from "./closedSetsNames.ts";
import { noBareBrand, noEnumAsPattern, noPlainSchemaLeaf } from "./closedSetsSchemas.ts";
import {
  noStringDefault,
  noTagByReflection,
  noUntypedLiteralCollection,
} from "./closedSetsSyntax.ts";

/**
 * Lint rules for closed sets (docs/design-notes/closed-set-checks.md, check B;
 * CODING_GUIDELINES.md, "No loose strings"): where a value has a closed union, an enum or a brand,
 * it's carried as that, and every plain string or number is a choice made through a named helper.
 * Turned on in oxlint-config's base (packages/config/oxlint-config, CLOSED_SETS) for each area
 * once it's converted. Tests: tests/lint/closedSetsPlugin.test.ts (oxlint's `RuleTester`).
 */

export default definePlugin({
  meta: { name: "closed-sets" },
  rules: {
    "no-plain-schema-leaf": noPlainSchemaLeaf,
    "no-bare-closed-name": noBareClosedName,
    "no-untyped-literal-collection": noUntypedLiteralCollection,
    "no-tag-by-reflection": noTagByReflection,
    "no-string-default": noStringDefault,
    "no-enum-as-pattern": noEnumAsPattern,
    "no-bare-brand": noBareBrand,
    "no-bare-numeric-name": noBareNumericName,
    "no-unexplained-as-const": noUnexplainedAsConst,
  },
});
export { noUnexplainedAsConst } from "./closedSetsConst.ts";
export { noBareClosedName, noBareNumericName } from "./closedSetsNames.ts";
export { noBareBrand, noEnumAsPattern, noPlainSchemaLeaf } from "./closedSetsSchemas.ts";
export {
  noStringDefault,
  noTagByReflection,
  noUntypedLiteralCollection,
} from "./closedSetsSyntax.ts";

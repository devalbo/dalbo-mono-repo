import type { Codemod } from "./kit.ts";
import { aaaSpacing } from "./sweeps/aaaSpacing.ts";
import { addParameter } from "./sweeps/addParameter.ts";
import { awaitAlone } from "./sweeps/awaitAlone.ts";
import { brandReturns } from "./sweeps/brandReturns.ts";
import { inferredTypes } from "./sweeps/inferredTypes.ts";
import { readonlyTypes } from "./sweeps/readonlyTypes.ts";
import { requiredParameter } from "./sweeps/requiredParameter.ts";
import { unwrapCalls } from "./sweeps/unwrapCalls.ts";
import { wrapCoded } from "./sweeps/wrapCoded.ts";

/** The codemods that sweep a folder or a function's calls for one kind of change. */
const SWEEPS: readonly Codemod[] = [
  readonlyTypes,
  inferredTypes,
  requiredParameter,
  addParameter,
  brandReturns,
  wrapCoded,
  unwrapCalls,
  awaitAlone,
  aaaSpacing,
];

export { SWEEPS };

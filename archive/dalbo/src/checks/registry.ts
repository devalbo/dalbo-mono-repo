import type { CheckName } from "../schemas/names.ts";
import { coverage } from "./coverage.ts";
import { css } from "./css.ts";
import { e2e } from "./e2e.ts";
import { format } from "./format.ts";
import { lint } from "./lint.ts";
import type { Check } from "./types.ts";
import { typecheck } from "./typecheck.ts";

/** Every check, by name. The record's type makes leaving one out a compile error. */
export const CHECKS: Readonly<Record<CheckName, Check>> = {
  typecheck,
  lint,
  format,
  css,
  coverage,
  e2e,
};

import { notBuilt } from "dalbo-brands";
import type { MeasureValue } from "../../../src/facts/kinds/brands.ts";
import type { PageRow } from "../../../src/pages/paths.ts";

/** Rows that make `pages` pages in each of `folders` folders, the same each time. The builder's (slice-033b). */
export const manyPages = (_folders: MeasureValue, _pages: MeasureValue): readonly PageRow[] =>
  notBuilt("manyPages");

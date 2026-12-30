import {
  defaultBranded,
  type Inferred,
  type ShownWords,
  shownWords,
  type shownWordsSchema,
} from "dalbo-brands";
import { z } from "zod";
import {
  type Label,
  LINE_STAGE,
  type MeasureName,
  OWN_MEASURE,
  type SliceStateWord,
  sliceStateWordSchema,
  type StageName,
} from "#src/repoLists/listWords.ts";
import { DEFAULT_LABELS } from "#src/repoLists/labels.ts";

/** A repo's own lists, and a word held to one as it's written. */

/** The words a row of a repo may take, checked when it's written. */
export interface RepoLists {
  readonly states: readonly SliceStateWord[];
  readonly labels: readonly Label[];
  readonly stages: readonly StageName[];
  readonly measures: readonly MeasureName[];
}

/**
 * The lists a repo starts from: version 1's six states, dalbo's labels, and no stages or measures
 * until slice-003a4 and slice-013b bring theirs, so a write of one is refused, saying the list is
 * empty. A run's `line-<n>` stage is taken on any run (runs.md), whatever the list.
 */
export const DEFAULT_LISTS: RepoLists = {
  states: ["planned", "backlog", "building", "landed-on-parent", "landed-on-main", "dropped"].map(
    (raw) => sliceStateWordSchema.parse(raw),
  ),
  labels: DEFAULT_LABELS.map((defined) => defined.label),
  stages: [],
  measures: [],
};

/** A word as a row being written has it, before anything says it's on a list. */
type Written = z.input<typeof shownWordsSchema>;

/** Whether `raw` is in `known`, a repo's list, checked at a write; or is one dalbo takes whatever the list. */
export const isKnown = (
  raw: Written,
  known: RepoLists[keyof RepoLists],
  list: keyof RepoLists,
): boolean => {
  const word = shownWords(raw);
  return (
    known.map((one) => shownWords(one)).includes(word) ||
    (list === "stages" && LINE_STAGE.test(word)) ||
    (list === "measures" && OWN_MEASURE.test(word))
  );
};

/** A brand's name, as a field's JSON Schema gives it. */
export const brandNameSchema = defaultBranded("BrandName", z.string()).schema();
export type BrandName = Inferred<typeof brandNameSchema>;

/** The brand each of a repo's lists holds the words of. */
const BRAND_OF_LIST: Readonly<Record<keyof RepoLists, BrandName>> = {
  states: brandNameSchema.parse("SliceState"),
  labels: brandNameSchema.parse("Label"),
  stages: brandNameSchema.parse("StageName"),
  measures: brandNameSchema.parse("MeasureName"),
};
const listNameSchema = z.enum(["states", "labels", "stages", "measures"]);

/** The list a field of `brand` takes its words from, if any. */
export const listOfBrand = (brand?: BrandName): keyof RepoLists | undefined =>
  listNameSchema.options.find((list) => BRAND_OF_LIST[list] === brand);

/** A field's word that isn't on its list, and the words that are. */
interface UnknownWord {
  readonly field: Written;
  readonly value: Written;
  readonly list: keyof RepoLists;
  readonly known: readonly Written[];
}

/** A row's word not on the repo's list it comes from, refused at write (`VALUE_UNKNOWN`). */
export class ValueUnknown extends Error {
  readonly field: ShownWords;
  readonly value: ShownWords;
  readonly list: keyof RepoLists;
  constructor({ field, value, list, known }: UnknownWord) {
    super(
      `${field}: ${value} isn't on the repo's ${list}: ${known.length === 0 ? "the list is empty" : known.join(", ")}`,
    );
    this.field = shownWords(field);
    this.value = shownWords(value);
    this.list = list;
  }
}

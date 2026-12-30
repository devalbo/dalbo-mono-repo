import { shownWords, shownWordsSchema } from "dalbo-brands";
import { JSON_STORE_FILES, JSONL_FS } from "dalbo-facts";
import {
  causesOf,
  type FailedWhere,
  fileWhere,
  LineUnreadableError,
  saysOfOne,
} from "dalbo-store-interface";
import { z } from "zod";

/** What the JSON store says of itself (slice-062e): it keeps pages, and a write of its fails at a file. */

const pathedSchema = z.looseObject({ path: shownWordsSchema });
/** What's in it of a path, from its own folder on: `store/slices/…`. */
const IN_IT = new RegExp(`^.*[\\\\/](?=${JSON_STORE_FILES.store}[\\\\/])`, "u");

/** A log that's no log, or what the computer named as it refused; null where it named none. */
const whereOf = (each: Error): ReturnType<FailedWhere> => {
  if (each instanceof LineUnreadableError) return fileWhere(each.log);
  const { data } = pathedSchema.safeParse(each);
  return data !== undefined && IN_IT.test(data.path)
    ? fileWhere(shownWords(data.path.replace(IN_IT, "")))
    : null;
};

export const jsonFailedWhere: FailedWhere = (thrown) =>
  causesOf(thrown)
    .map((each) => whereOf(each))
    .find((at) => at !== null) ?? null;

export const JSON_SAYS = {
  ...saysOfOne({ store: JSONL_FS, pages: true, failedWhere: jsonFailedWhere }),
  neverTakes: (): null => null,
};

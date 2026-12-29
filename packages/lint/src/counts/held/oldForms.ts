import { z } from "zod";
import { manySchema, word } from "#src/counts/listRows.ts";

/**
 * An approved list as it was before slice-047d, in the one form there is now, for the commit a branch is compared with. **Gone in the landing
 * after slice-047d's** (item 384), once `main` has none of them.
 */

/** A row whose count had another name. */
const rowSchema = z
  .looseObject({ count: manySchema.optional(), entries: manySchema.optional() })
  .transform(({ count, entries, ...said }) => {
    const most = count ?? entries;
    return most === undefined ? said : { ...said, most };
  });
const rowsSchema = z.array(rowSchema);

const oldFormSchema = z.union([
  z.looseObject({ oversized: rowsSchema }).transform(({ oversized }) => ({ rows: oversized })),
  z.looseObject({ approved: rowsSchema }).transform(({ approved }) => ({ rows: approved })),
  z
    .looseObject({ files: z.record(word, manySchema), forGood: z.record(word, word).default({}) })
    .transform(({ files, forGood }) => ({
      rows: Object.entries(files).map(([file, most]) => ({ file, most })),
      forGood: Object.keys(forGood).map((file) => ({ file })),
    })),
]);

type Json = z.core.util.JSONType;
/** `list` as it is, but where it's in an old form. */
export const inTheOneForm = (list: Json): Json => {
  const old = oldFormSchema.safeParse(list);
  return old.success ? z.json().parse(old.data) : list;
};

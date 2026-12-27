import type { Find, Refused } from "./problemWith.ts";

/** A case reporting `sites` sites, in the file at `filename` when given. */
export const smelly = (
  name: Refused["name"],
  code: Refused["code"],
  sites: 1 | 2,
  filename?: Refused["filename"],
): Refused => ({
  name,
  code,
  errors: Array.from({ length: sites }, (): Find => ({ message: /./u })),
  ...(filename === undefined ? {} : { filename }),
});

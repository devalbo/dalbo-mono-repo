import { type DevCheck, devCheckTypeSchema } from "./devCheck.contract.ts";

/** A check named in our own code (slice-038a, Design 2): a word that isn't in `DEV_CHECK_TYPES` doesn't compile. */
export const devCheck: DevCheck = (word) => devCheckTypeSchema.parse(word);

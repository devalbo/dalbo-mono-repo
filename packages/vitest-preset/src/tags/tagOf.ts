import { type TagOf, testTagSchema } from "./tags.contract.ts";

/** A tag made from its group and value, as a test in TypeScript writes one: `slice:012d`. */
export const tagOf: TagOf = (group, value) => testTagSchema.parse(`${group}:${value}`);

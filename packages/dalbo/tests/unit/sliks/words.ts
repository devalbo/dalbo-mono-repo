import type { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";

/** The words of a command, as the shell gives them to `cli`. */
export type Words = Parameters<typeof cli> extends [Fake, ...infer Rest] ? Readonly<Rest> : never;
export type Word = Words[number];

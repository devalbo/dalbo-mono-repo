import type { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";

/** The words of a command, as the shell gives them to `cli`. */
type Words = Parameters<typeof cli> extends [Fake, ...infer Rest] ? Readonly<Rest> : never;
type Word = Words[number];

export type { Word, Words };

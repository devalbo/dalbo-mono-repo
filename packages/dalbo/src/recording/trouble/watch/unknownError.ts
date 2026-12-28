import { shownWords, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { nameOfError, sqliteNumberIn } from "#src/recording/trouble/problems.ts";
import type { Trouble } from "#src/recording/trouble/trouble.contract.ts";

/**
 * An error dalbo doesn't know, by its name, its code and where in our own files (slice-033d, Design 3), and never what it said, which can
 * quote a message's text. Each of the three is taken only where it's shaped as one, since an error's fields can be anything.
 */

type Unknown = Extract<Trouble, { readonly is: "unknown-error" }>;

const CODE = /^[A-Z][A-Z0-9_]{0,60}$/u;
const codedSchema = z.looseObject({
  code: shownWordsSchema.refine((code) => CODE.test(code)),
});
/** A file of ours, and its line, in a checkout or a build, whose files end `.mjs`. */
const PLACE = /(?:packages\/[a-z-]+|dist)\/(?:[\w.-]+\/)*[\w.-]+\.(?:[jt]s|mjs):\d+/u;

/** The calls it went through, the nearest first: after what it said, which its stack begins with. None where it isn't there, its message changed since, as what's left of the old one could be read as calls. */
const placesIn = ({ stack, message }: Error): Unknown["where"] => {
  const whole = stack ?? "";
  const at = whole.indexOf(message);
  const calls = at === -1 ? [] : whole.slice(at + message.length).split("\n");
  return calls
    .filter((line) => /^\s+at /u.test(line) && !line.includes("node_modules"))
    .flatMap((line) => PLACE.exec(line)?.[0] ?? [])
    .map((place) => shownWords(place));
};

export const unknownError = (thrown: Error): Trouble => {
  const coded = codedSchema.safeParse(thrown);
  return {
    is: "unknown-error",
    name: nameOfError(thrown),
    code: coded.success ? coded.data.code : null,
    sqliteNumber: sqliteNumberIn(thrown),
    where: placesIn(thrown),
  };
};

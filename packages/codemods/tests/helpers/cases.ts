import type { z } from "zod";
import {
  type CodemodAsked,
  codemodAskedSchema,
  type CodemodReport,
  codemodReportSchema,
  type Left,
} from "#src/codemod.contract.ts";
import { type Given, laidOut, ONE, ranOn, type Source } from "./onFiles.ts";

/** One file run on alone: what it has become, and each place left with why (slice-064a). */

type Name = Exclude<CodemodAsked["codemod"], "await-alone">;

export const askedOf = (codemod: Name, ...under: readonly Source[]): CodemodAsked =>
  codemodAskedSchema.parse({ codemod, under: under.length === 0 ? ["packages/a"] : under });
type AwaitAloneAsked = Extract<
  z.input<typeof codemodAskedSchema>,
  { readonly codemod: "await-alone" }
>;
/** How long a function and a file may be, and from how long each is told of. */
export type Longest = Readonly<Pick<AwaitAloneAsked, "longestFunction" | "longestFile">>;
/** Lengths no case comes near. */
export const FAR: Longest = {
  longestFunction: { most: 500, tellFrom: 400 },
  longestFile: { most: 900, tellFrom: 800 },
};
export const awaitAlone = (longest: Longest): CodemodAsked =>
  codemodAskedSchema.parse({ codemod: "await-alone", under: ["packages/a"], ...longest });

/** What every case's source starts with. */
export const TOP = 'import { expect } from "vitest";\nimport { tidy } from "tidy";\n';

export interface Became {
  readonly source: ReturnType<typeof laidOut>;
  readonly left: readonly Left["left"][];
  /** In how many places, a file changed. */
  readonly changed: readonly CodemodReport["changed"][number]["places"][];
}
/** What `body` becomes, and what's left of it; a run that's refused is thrown. */
export const became = async (asked: CodemodAsked, body: Source, given?: Given): Promise<Became> => {
  const { answer, after } = await ranOn({
    files: { [ONE]: TOP + body },
    asked,
    ...(given === undefined ? {} : { given }),
  });
  const { left, changed } = codemodReportSchema.parse(answer);
  return {
    source: laidOut([...after.values()].join("").replace(TOP, "")),
    left: left.map((place) => place.left),
    changed: changed.map(({ places }) => places),
  };
};

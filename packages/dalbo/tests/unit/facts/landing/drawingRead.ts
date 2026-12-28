import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Landing, LandingFound } from "#src/facts/landing/landing.contract.ts";

/** The landing rule's drawing, read back as Mermaid's own lines: its boxes, its arrows, and the way marked (slice-059, Designs 10 and 11). */

/** A box's name: a question's `asked`, or an answer's `is`, with `-more-since` where it's that. */
const boxSchema = defaultBranded("DrawnBox", z.string().min(1)).schema();
export type DrawnBox = Inferred<typeof boxSchema>;

/** One thing a question gets, as an arrow says it. */
const gotSchema = defaultBranded("DrawnGot", z.string().min(1)).schema();
export type DrawnGot = Inferred<typeof gotSchema>;

export interface DrawnArrow {
  readonly from: DrawnBox;
  readonly got: readonly DrawnGot[];
  readonly to: DrawnBox;
}

export const linesOf = (drawn: ShownWords): readonly ShownWords[] =>
  drawn.split("\n").map((line) => shownWords(line.trim()));

/** The boxes named by `lines` in `shape`: a question's braces, or an answer's rounded ends. */
const boxesIn = (lines: readonly ShownWords[], shape: RegExp): readonly DrawnBox[] =>
  lines.flatMap((line) => {
    const { name } = shape.exec(line)?.groups ?? {};
    return name === undefined ? [] : [boxSchema.parse(name)];
  });

export const questionsIn = (lines: readonly ShownWords[]): readonly DrawnBox[] =>
  boxesIn(lines, /^(?<name>[\w-]+)\{"[^"]+"\}$/u);

export const answersIn = (lines: readonly ShownWords[]): readonly DrawnBox[] =>
  boxesIn(lines, /^(?<name>[\w-]+)\(\["[^"]+"\]\)$/u);

export const arrowsIn = (lines: readonly ShownWords[]): readonly DrawnArrow[] =>
  lines.flatMap((line) => {
    const { from, got, to } =
      /^(?<from>[\w-]+) -->\|"(?<got>[^"]+)"\| (?<to>[\w-]+)$/u.exec(line)?.groups ?? {};
    return from === undefined || got === undefined || to === undefined
      ? []
      : [
          {
            from: boxSchema.parse(from),
            got: got.split(", ").map((one) => gotSchema.parse(one)),
            to: boxSchema.parse(to),
          },
        ];
  });

/** The box an answer is drawn as. */
export const boxOf = (landing: Landing): DrawnBox => {
  const landed = landing.is === "landed-on-main" || landing.is === "landed-on-slice";
  const more = landed && landing.whole === "more-since" ? "-more-since" : "";
  return boxSchema.parse(`${landing.is}${more}`);
};

/** Where the arrows lead from the first question, by what each step got: each box met, the answer's last, and none where no arrow says it. */
export const followed = (
  arrows: readonly DrawnArrow[],
  { by }: LandingFound,
): readonly DrawnBox[] =>
  by.flatMap((step) =>
    arrows
      .filter(({ from, got }) => from === step.asked && got.some((one) => one === step.got))
      .map(({ to }) => to),
  );

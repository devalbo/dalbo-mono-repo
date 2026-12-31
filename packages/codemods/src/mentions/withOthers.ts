import type { RepoPath } from "dalbo-limits";
import type { Answer } from "dalbo-version-control";
import { mentionSchema, type MovingAround, type MovingReport } from "#src/moving.contract.ts";
import { inText, type LookedFor } from "./inText.ts";

/** What the code says and isn't changed, with what every other file does (slice-064b, Design 2). */

type Mentions = MovingReport["mentions"];
const ORDER = mentionSchema.shape.in.options;

/** What compiles all the same is first. */
const inOrder = (mentions: Mentions): Mentions =>
  ORDER.flatMap((kind) => mentions.filter((mention) => mention.in === kind));

/** A line once for each kind, however often it's said there. */
const once = (mentions: Mentions): Mentions => [
  ...new Map(mentions.map((each) => [`${each.file}:${each.line} ${each.in}`, each])).values(),
];

/** What's looked in, and for what. */
interface Asked extends LookedFor {
  readonly around: MovingAround;
  /** Whether it's one of the code's, which is looked in by itself. */
  readonly isCode: (file: RepoPath) => boolean;
}

export const withOthers = async (
  inCode: Mentions,
  { around, isCode, ...lookedFor }: Asked,
): Promise<Answer<Mentions>> => {
  const all = await around.files();
  if (all.is === "failed") return all;
  const others = all.answer.filter((file) => !isCode(file));
  const inOthers = await inText(around.root, others, lookedFor);
  return { is: "answered", answer: inOrder(once([...inCode, ...inOthers])) };
};

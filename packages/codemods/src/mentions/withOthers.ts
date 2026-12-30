import { join } from "node:path";
import type { Project } from "ts-morph";
import type { MovingAround, MovingReport } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { inText } from "./inText.ts";

/** What the code says and isn't changed, with what every other file does (slice-064b, Design 2). */

/** Each file git has that isn't one of the code's we read. */
const otherFiles = async (project: Project, { root, files }: MovingAround) => {
  const all = await files();
  return all.filter((file) => project.getSourceFile(join(root, file)) === undefined);
};

type Mentions = MovingReport["mentions"];
const ORDER: readonly Mentions[number]["in"][] = ["string", "key", "by-place", "comment", "text"];

/** What compiles all the same is first. */
const inOrder = (mentions: Mentions): Mentions =>
  ORDER.flatMap((kind) => mentions.filter((mention) => mention.in === kind));

/** What's looked in, and for what. */
interface Asked {
  readonly around: MovingAround;
  readonly says: (line: Text) => boolean;
}

export const withOthers = async (
  project: Project,
  inCode: Mentions,
  { around, says }: Asked,
): Promise<Mentions> => {
  const others = await otherFiles(project, around);
  const inOthers = await inText(around.root, others, says);
  return inOrder([...inCode, ...inOthers]);
};

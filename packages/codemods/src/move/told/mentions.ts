import { withOthers } from "#src/mentions/withOthers.ts";
import type { Among } from "#src/move/among.ts";
import type { Changes } from "#src/move/changes.ts";
import type { MovingAround, MovingReport } from "#src/moving.contract.ts";
import { inMovedCode } from "./inMovedCode.ts";
import { oldPathsFor } from "./oldPaths.ts";

/** Every place that says an old path and isn't changed, by where its file will be (slice-064b, Design 10). */
export const mentionsLeft = async (
  among: Among,
  { texts }: Changes,
  around: MovingAround,
): Promise<MovingReport["mentions"]> => {
  const { sources, moves, moved, homeOf } = among;
  const inCode = [...sources.keys()].flatMap((file) => inMovedCode(file, among));
  const all = await withOthers(inCode, {
    around,
    isCode: (file) => sources.has(file),
    texts,
    says: (text, file) => oldPathsFor(moves, file, homeOf).some((said) => said.test(text)),
  });
  return all.map((each) => ({ ...each, file: moved.get(each.file) ?? each.file }));
};

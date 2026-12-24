import {
  type ChangedFile,
  type EditedTest,
  type EditedTests,
  editedTestSchema,
  type SpansOf,
} from "./quick.contract.ts";
import { reachWith } from "./reach.ts";

/** Which tests a change edited, to be run by themselves (slice-031g, QUICK-02). Unit tests are their package's run's. */

const reachOf = reachWith(() => false);

/** A feature's: the scenarios whose lines changed, or all of it where what's behind several did. */
const inFeature = ({ path, lines }: ChangedFile, spansOf: SpansOf): readonly EditedTest[] => {
  const whole = editedTestSchema.parse({ is: "feature", path });
  if (typeof lines === "string") return [whole];
  const changed = spansOf(path).filter(({ from, to }) =>
    lines.some((line) => line >= from && line <= to),
  );
  if (changed.some(({ is }) => is !== "scenario")) return [whole];
  const at = changed.flatMap((span) => (span.runs ? [span.at] : []));
  return at.length === 0 ? [] : [editedTestSchema.parse({ is: "scenarios", path, at })];
};

export const editedTests: EditedTests = (changed, spansOf) =>
  changed
    .filter(({ path, lines }) => lines !== "deleted" && reachOf(path) === "test")
    .flatMap((file) =>
      file.path.endsWith(".feature")
        ? inFeature(file, spansOf)
        : [
            editedTestSchema.parse({
              is: "file",
              kind: file.path.split("/").at(3),
              path: file.path,
            }),
          ],
    );

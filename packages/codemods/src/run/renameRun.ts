import { join } from "node:path";
import type { Project } from "ts-morph";
import type { Saving } from "#src/codemod.contract.ts";
import { wordOf } from "#src/mentions/inCode.ts";
import { withOthers } from "#src/mentions/withOthers.ts";
import type { MovingAround, MovingRefused, MovingReport } from "#src/moving.contract.ts";
import type { RenameAsked } from "#src/rename/places.ts";
import { renamedIn } from "#src/rename/renaming.ts";
import { pathOf } from "#src/workspace/project.ts";
import { cantAsk } from "./cantAsk.ts";
import { saved } from "./saved.ts";

/** A run of `rename` (slice-064b). */

/** What a run's asked, whether it saves, and what it's given. */
export interface Renaming {
  readonly asked: RenameAsked;
  readonly saving: Saving;
  readonly around: MovingAround;
}

export const renameRun = async (
  project: Project,
  { asked, saving, around }: Renaming,
): Promise<MovingReport | MovingRefused> => {
  const file = project.getSourceFile(join(around.root, asked.file));
  if (file === undefined) return { refused: "no-source", under: asked.file };
  const renamed = renamedIn(file, asked, (each) => pathOf(around.root, each));
  if (renamed.is === "refused") return renamed.refusal;
  const { changed, schemaKeys } = renamed;
  const mentions = await withOthers(renamed.mentions, {
    around,
    isCode: (path) => project.getSourceFile(join(around.root, path)) !== undefined,
    texts: new Map(),
    says: (line) => wordOf(asked.name).test(line),
  });
  if (mentions.is === "failed") return cantAsk(mentions);
  const report: MovingReport = {
    asked,
    saving,
    changed,
    schemaKeys,
    mentions: mentions.answer,
  };
  if (saving === "only-says") return report;
  const paths = changed.map((each) => each.file);
  const unsaved = await saved(project, paths, around);
  return unsaved ?? report;
};

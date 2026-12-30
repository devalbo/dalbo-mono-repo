import type { Project } from "ts-morph";
import { changesFor } from "#src/move/changes.ts";
import { workspaceAt } from "#src/move/among.ts";
import { plannedFor } from "#src/move/plan/planned.ts";
import { type Asked, reportFor } from "#src/move/report.ts";
import { workedOut } from "#src/move/workedOut.ts";
import type { MovingAround, MovingRefused, MovingReport } from "#src/moving.contract.ts";
import { savedMove } from "./movedFiles.ts";

/** A run of `move` (slice-064b). */
export const moveRun = async (
  project: Project,
  { asked, saving }: Asked,
  around: MovingAround,
): Promise<MovingReport | MovingRefused> => {
  const workspace = await workspaceAt(project, around);
  const planned = await plannedFor(workspace, asked.moves, around.keeps);
  if (planned.is === "refused") return planned.refusal;
  const { among } = planned;
  const out = workedOut(among);
  if (out.is === "refused") return out.refusal;
  const changes = changesFor(out.worked, among);
  const report = await reportFor({ asked, saving }, { among, changes, worked: out.worked }, around);
  if (saving === "only-says") return report;
  const unsaved = await savedMove(among.moved, changes.texts, around);
  return unsaved ?? report;
};

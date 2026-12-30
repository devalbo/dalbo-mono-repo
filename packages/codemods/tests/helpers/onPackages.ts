import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { DeepReadonly } from "dalbo-brands";
import { z } from "zod";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import type { manifestSchema } from "#src/move/packages/packageAt.ts";
import { moveAskedSchema, movedReportSchema } from "#src/moving.contract.ts";
import type { MoveCase } from "./moveCases.ts";
import type { Files, Source } from "./onFiles.ts";
import { type MovingRan, type MovingWorkspace, movingWorkspace } from "./onMoving.ts";

/** What `move` leaves in a `package.json`, or an approved list (slice-064b). */

const IMPORTS = { "#src/*": "./src/*" };
/** What a test's package has besides its name; `license` is one that a move knows nothing of. */
type More = DeepReadonly<Partial<z.input<typeof manifestSchema>>> & { readonly license?: Source };

const jsonAt = async (root: MovingWorkspace["root"], path: RepoPath) => {
  const text = await readFile(join(root, path), "utf8");
  return z.json().parse(JSON.parse(text));
};

type MovedReport = ReturnType<typeof movedReportSchema.parse>;
interface MovedWith extends Pick<MovingRan, "after"> {
  readonly report: MovedReport;
  readonly left: z.core.util.JSONType;
}

/** What a move said, and a `package.json` or a list as it left it. */
export const movedWith = async (
  files: Files,
  moves: MoveCase["moves"],
  path: Source,
): Promise<MovedWith> => {
  const { root, run } = await movingWorkspace(files);
  const { answer, after } = await run(moveAskedSchema.parse({ codemod: "move", moves }));
  const left = await jsonAt(root, repoPathSchema.parse(path));
  return { report: movedReportSchema.parse(answer), left, after };
};

export const packageIs = (name: Source, more: More): Source =>
  `${JSON.stringify({ name, type: "module", imports: IMPORTS, exports: { ".": "./src/index.ts" }, ...more }, null, 2)}\n`;

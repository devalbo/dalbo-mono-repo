import { join } from "node:path";
import { folderPathSchema } from "dalbo-limits";
import { lintRatchetPorts } from "#bin/oxlintAt.ts";

const ROOT = folderPathSchema.parse(join(import.meta.dirname, "..", "..", "..", ".."));

/** `oxlint.dailies.config.ts` as oxlint reads it, its plugins loaded. */
export const dailiesConfig = (): ReturnType<typeof JSON.parse> =>
  JSON.parse(lintRatchetPorts.configAt(ROOT, "oxlint.dailies.config.ts"));

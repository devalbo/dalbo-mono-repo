import type { FileChanged } from "dalbo-version-control";
import { type ChangedFile, changedFileSchema } from "./quick.contract.ts";

/** What `pnpm quick` goes by, of what version control says has changed (slice-031g; slice-066a). */
export const changedFiles = (files: readonly FileChanged[]): readonly ChangedFile[] =>
  files.map(({ path, lines }) =>
    changedFileSchema.parse({ path, lines: lines === "gone" ? "deleted" : lines }),
  );

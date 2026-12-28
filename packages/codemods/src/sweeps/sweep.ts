import type { RepoPath } from "dalbo-limits";
import type { SourceFile } from "ts-morph";
import type { CodemodReport, CodemodsFile } from "#src/codemod.contract.ts";

/** What a codemod is given: the files it may change, each file's path from the root, and what the repo says of its own names. */
export interface Sweeping {
  readonly files: readonly SourceFile[];
  readonly pathOf: (file: Pick<SourceFile, "getFilePath">) => RepoPath;
  readonly kept: CodemodsFile;
}

/** What it did, unsaved: `places` has a file once for each place changed in it. */
export interface Swept extends Pick<CodemodReport, "left" | "names" | "grown"> {
  readonly places: readonly RepoPath[];
}

export type Sweep = (sweeping: Sweeping) => Swept;

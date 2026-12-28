import { type RunLogged, runTreeSchema } from "#src/commands/check/dalboCheck.contract.ts";
import type { IsCommitsPass, RunListed, RunsIn } from "#src/commands/check/runsListed.contract.ts";

/** The runs a log has, and which of them is a commit's pass (slice-003a4, Designs 3 and 12). By its lines alone. */

export type LoggedOf<K extends RunLogged["is"]> = Extract<RunLogged, { readonly is: K }>;

/** What it was run on, by what was seen as it began and at its end. */
export const treeAt = (
  { filesUncommitted }: Pick<LoggedOf<"began">, "filesUncommitted">,
  { treeMoved }: Pick<LoggedOf<"ended">, "treeMoved">,
): RunListed["tree"] => {
  if (treeMoved) return runTreeSchema.parse("moved");
  return runTreeSchema.parse(filesUncommitted ? "not-committed" : "as-committed");
};
const NOT_KNOWN = runTreeSchema.parse("not-known");

/** With no end in the log it's `no-end-recorded`: whether it's going still, only this computer's record of what's running knows. */
const listedOf = (began: LoggedOf<"began">, ended: LoggedOf<"ended"> | undefined): RunListed => ({
  run: began.run,
  who: began.who,
  how: ended?.how ?? { is: "no-end-recorded" },
  commit: began.commit,
  began: began.at,
  endedAt: ended?.at ?? null,
  before: began.before,
  tree: ended === undefined ? NOT_KNOWN : treeAt(began, ended),
  cache: began.cache,
  endRecorded: ended !== undefined,
  runFor: began.runFor,
  startedCommand: began.startedCommand,
  typedInFolder: began.typedInFolder,
});

export const isCommitsPass: IsCommitsPass = ({ how, before, tree, cache }, step) =>
  how.is === "passed" &&
  !how.partial &&
  before === step &&
  tree === "as-committed" &&
  (cache === "none" || cache === "allowed");

/** A run as it's listed, with its own first line. */
export interface RunSeen {
  readonly listed: RunListed;
  readonly began: LoggedOf<"began">;
}

/** Newest first. */
export const runsSeenIn = (lines: readonly RunLogged[]): readonly RunSeen[] => {
  const ended = lines.flatMap((line) => (line.is === "ended" ? [line] : []));
  const ends = new Map(ended.map((line) => [line.run, line]));
  return lines
    .flatMap((line) => (line.is === "began" ? [line] : []))
    .toSorted((one, other) => Date.parse(other.at) - Date.parse(one.at))
    .map((began) => ({ listed: listedOf(began, ends.get(began.run)), began }));
};

export const runsIn: RunsIn = (lines) => runsSeenIn(lines).map((run) => run.listed);

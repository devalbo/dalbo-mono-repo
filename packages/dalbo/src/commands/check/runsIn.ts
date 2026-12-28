import {
  type IsCommitsPass,
  type RunListed,
  type RunLogged,
  type RunsIn,
  runTreeSchema,
} from "./dalboCheck.contract.ts";

/** The runs a log has, and which of them is a commit's pass (slice-003a4, Designs 3 and 12). By its lines alone. */

type LoggedOf<K extends RunLogged["is"]> = Extract<RunLogged, { readonly is: K }>;

const treeOf = (began: LoggedOf<"began">, ended: LoggedOf<"ended"> | undefined) => {
  if (ended === undefined) return "not-known";
  if (ended.treeMoved) return "moved";
  return began.filesUncommitted ? "not-committed" : "as-committed";
};

/** With no end in the log it's `no-end-recorded`: whether it's going still, only this computer's record of what's running knows. */
const listed = (began: LoggedOf<"began">, ended: LoggedOf<"ended"> | undefined): RunListed => ({
  run: began.run,
  who: began.who,
  how: ended?.how ?? { is: "no-end-recorded" },
  commit: began.commit,
  before: began.before,
  tree: runTreeSchema.parse(treeOf(began, ended)),
  cache: began.cache,
  endRecorded: ended !== undefined,
  runFor: began.runFor,
  startedCommand: began.startedCommand,
  typedInFolder: began.typedInFolder,
});

export const runsIn: RunsIn = (lines) => {
  const ended = lines.flatMap((line) => (line.is === "ended" ? [line] : []));
  const ends = new Map(ended.map((line) => [line.run, line]));
  return lines
    .flatMap((line) => (line.is === "began" ? [line] : []))
    .toSorted((one, other) => Date.parse(other.at) - Date.parse(one.at))
    .map((began) => listed(began, ends.get(began.run)));
};

export const isCommitsPass: IsCommitsPass = ({ how, before, tree, cache }, step) =>
  how.is === "passed" &&
  !how.partial &&
  before === step &&
  tree === "as-committed" &&
  (cache === "none" || cache === "allowed");

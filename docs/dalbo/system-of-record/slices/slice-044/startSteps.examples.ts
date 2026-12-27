const onto = "33f9c8d37e5ee7933c4fc1235838dd46a5f22d2b";
const at = "/w/dalbo-mono-repo-vk7-044";
const plan = "docs/dalbo/plans/slice-044-start.md";
const step = (kind: string, program: string, ...words: readonly string[]) => ({
  does: "run",
  kind,
  at,
  program,
  words,
  given: {},
});
const folder = {
  ...step("folder", "git", "worktree", "add", "--detach", at, onto),
  at: "/w/dalbo",
};
const install = {
  ...step("install", "pnpm", "install", "--offline", "--frozen-lockfile"),
  given: { CI: "true" },
};
const write = {
  does: "write",
  kind: "write-plan",
  at,
  path: plan,
  blob: "bfb4f3587a477dfe090adb3f182e6a3011c571cb",
};
const branch = step("branch", "git", "switch", "-c", "slice-044-start", onto);
const add = step("add-plan", "git", "add", plan);
const commit = step("commit-plan", "git", "commit", "-m", "plan: approved");
const unmark = step("unmark-folder", "git", "worktree", "unlock", at);
const asked = {
  folder: at,
  branch: "slice-044-start",
  onto,
  install: { program: "pnpm", words: ["install"], given: { CI: "true" } },
};

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  stepProgramSchema: { takes: ["git", "pnpm"], refuses: ["", "/usr/bin/git", "git switch"] },
  stepWordSchema: { takes: ["-m", "plan: approved", ""], refuses: ["two\nlines"] },
  startStepKindSchema: { takes: ["folder", "commit-plan"], refuses: ["push", ""] },
  stepVariableSchema: { takes: ["CI"], refuses: ["ci", ""] },
  startStepSchema: {
    takes: [branch, write],
    refuses: [
      { ...branch, words: "switch -c" },
      { ...branch, kind: "write-plan" },
    ],
  },
  startStepsSchema: {
    takes: [
      [write, branch, add, commit],
      [branch],
      [folder, install, write, branch, add, commit, unmark],
      [folder, branch, unmark],
    ],
    refuses: [
      [],
      [write, add, commit],
      [branch, add, commit],
      [branch, write, add, commit],
      [branch, branch],
      [install, branch],
      [folder, branch],
      [branch, unmark],
      [unmark, folder, branch],
    ],
  },
  startInSchema: {
    takes: [asked, { ...asked, install: null }],
    refuses: [{ ...asked, onto: "main" }, { folder: at }],
  },
  stepSaidFreeTextSchema: { takes: ["fatal: already exists", ""], refuses: [1] },
  startStoppedAtSchema: { takes: ["branch", "write-building"], refuses: ["push"] },
  stepsDoneSchema: {
    takes: [
      { is: "printed" },
      { is: "ran", already: [], from: onto },
      { is: "ran", already: ["folder", "branch", "write-start"], from: onto },
      { is: "stopped", at: "install", said: "ERR_PNPM_NO_OFFLINE_TARBALL" },
      { is: "stopped", at: "write-start", said: "STORE_LOCKED" },
    ],
    refuses: [
      { is: "ran", already: ["install"], from: onto },
      { is: "ran", already: [] },
      { is: "stopped", at: "install" },
    ],
  },
  foundBeforeSchema: { takes: ["own", "another's"], refuses: ["mine"] },
  startInRefusalSchema: { takes: ["FOLDER_TAKEN"], refuses: ["BRANCH_TAKEN"] },
};

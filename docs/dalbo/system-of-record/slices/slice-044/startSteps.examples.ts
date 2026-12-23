const onto = "33f9c8d37e5ee7933c4fc1235838dd46a5f22d2b";
const at = "/w/dalbo-mono-repo-vk7-044";
const plan = "docs/dalbo/plans/slice-044-start.md";
const step = (kind: string, program: string, ...words: readonly string[]) => ({
  kind,
  at,
  program,
  words,
});
const folder = {
  ...step("folder", "git", "worktree", "add", "--detach", at, onto),
  at: "/w/dalbo",
};
const install = step("install", "pnpm", "install", "--offline", "--frozen-lockfile");
const branch = step("branch", "git", "switch", "-c", "slice-044-start", onto);
const add = step("add-plan", "git", "add", plan);
const commit = step("commit-plan", "git", "commit", "-m", "plan: approved");
const asked = {
  folder: at,
  branch: "slice-044-start",
  onto,
  install: { program: "pnpm", words: ["install"] },
};

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  stepProgramSchema: { takes: ["git", "pnpm"], refuses: ["", "/usr/bin/git", "git switch"] },
  stepWordSchema: { takes: ["-m", "plan: approved", ""], refuses: ["two\nlines"] },
  startStepKindSchema: { takes: ["folder", "commit-plan"], refuses: ["push", ""] },
  startStepSchema: { takes: [branch], refuses: [{ ...branch, words: "switch -c" }] },
  startStepsSchema: {
    takes: [
      [branch, add, commit],
      [branch],
      [folder, install, branch, add, commit],
      [folder, branch, add, commit],
    ],
    refuses: [[], [add, commit], [branch, add], [add, branch, commit], [branch, branch]],
  },
  startInSchema: {
    takes: [asked, { ...asked, install: null }],
    refuses: [{ ...asked, onto: "main" }, { folder: at }],
  },
  stepSaidFreeTextSchema: { takes: ["fatal: already exists", ""], refuses: [1] },
  stepsDoneSchema: {
    takes: [
      { is: "printed" },
      { is: "ran", already: [] },
      { is: "ran", already: ["folder", "install"] },
      { is: "stopped", at: "install", said: "ERR_PNPM_NO_OFFLINE_TARBALL" },
    ],
    refuses: [
      { is: "ran" },
      { is: "stopped", at: "install" },
      { is: "stopped", at: "push", said: "" },
    ],
  },
  startInRefusalSchema: { takes: ["FOLDER_TAKEN", "BRANCH_TAKEN"], refuses: ["SLICE_STARTED"] },
};

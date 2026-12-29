/**
 * dalbo-version-control-git: version control answered by git, over whatever starts a program (slice-066). Only the file that puts the two
 * together takes it. What reads git's own files, or runs git itself, is its other entry, `./node`.
 */
export { gitBranches, headCommit } from "#src/branches/branches.ts";
export { gitCheckpoints } from "#src/checkpoints/checkpoints.ts";
export { filesAt } from "./filesAt.ts";
export { headOf, outputOf, type Runner, runnerOver } from "./runner.ts";
export { startLooks } from "#src/branches/startLooks.ts";
export { gitTriedMerges } from "./triedMerges.ts";

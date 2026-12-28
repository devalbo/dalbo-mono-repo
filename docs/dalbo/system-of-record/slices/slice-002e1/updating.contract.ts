import { defaultBranded, type Inferred, type ShownWords } from "dalbo-brands";
import { type Commit, type FileText, commitSchema } from "dalbo-facts";
import { z } from "zod";
import type { VersionLine } from "#src/workspace/shipped/build.contract.ts";

/**
 * slice-002e1: the dalbo a repo installed is taken to `main`'s newest (devalbo, 2026-12-24: "i'd like any consumer to be able to benefit from
 * every push to main without having to do a release"). By cl-albo1, 2026-12-27. In `packages/dalbo/src/workspace/shipped/`.
 */

/**
 * A git address pnpm takes a package from: `git+https://…`, or `git+file://…`, a folder's, as the test has. No `#`, which begins the commit. **Never an `ssh`
 * one** (devalbo, 2026-12-27: "installing from a public repo/no ssh access required is a critical requirement").
 */
export const gitAddressSchema = defaultBranded(
  "GitAddress",
  z.string().regex(/^git\+(?:https|file):\/\/[^\s#"']+$/u),
).schema();
export type GitAddress = Inferred<typeof gitAddressSchema>;

/** Where dalbo is in its repo, and the branch it's taken from. Neither is a setting: there's one dalbo. */
export const PACKAGE_PATH = "/packages/dalbo";
export const FROM_BRANCH = "refs/heads/main";

/** Whose repo on GitHub, `owner/repo`. */
export const githubRepoSchema = defaultBranded(
  "GithubRepo",
  z.string().regex(/^[\w.-]+\/[\w.-]+$/u),
).schema();
export type GithubRepo = Inferred<typeof githubRepoSchema>;

/**
 * What `allowBuilds` in `pnpm-workspace.yaml` names it by, whole, or pnpm won't build it. **Two shapes, by where it's from:** GitHub's archive,
 * `dalbo@https://codeload.github.com/<owner>/<repo>/tar.gz/<commit>#path:/packages/dalbo`, which pnpm takes though the address given was an `ssh` one
 * (devalbo's try, 2026-12-27); and a clone, `dalbo@<address>#<commit>&path:/packages/dalbo`, as from a folder. pnpm takes no shorter name, so it's
 * written anew at each update.
 */
export const allowedBuildSchema = defaultBranded(
  "AllowedBuild",
  z
    .string()
    .regex(
      /^dalbo@(?:git\+(?:https|file):\/\/[^\s#"']+#[0-9a-f]{40}&|https:\/\/codeload\.github\.com\/[\w.-]+\/[\w.-]+\/tar\.gz\/[0-9a-f]{40}#)path:\/packages\/dalbo$/u,
    ),
).schema();
export type AllowedBuild = Inferred<typeof allowedBuildSchema>;

export type Installed =
  | { readonly by: "archive"; readonly repo: GithubRepo; readonly commit: Commit }
  | { readonly by: "clone"; readonly address: GitAddress; readonly commit: Commit };
/** What `git ls-remote` is asked: `https://github.com/<owner>/<repo>.git`, which needs no key; or the address, its `git+` off. */
export type AskedOf = (installed: Installed) => ShownWords;
export type AllowedBuildOf = (installed: Installed) => AllowedBuild;

/** What `pnpm-workspace.yaml` says of it. Read by its text, as lines are added and taken away and no other byte is changed. */
export type AllowedNow =
  /** One, or two where an update was stopped: all of one address. */
  | { readonly kind: "allowed"; readonly lines: readonly [Installed, ...Installed[]] }
  | { readonly kind: "none" }
  | { readonly kind: "two-addresses"; readonly found: readonly AllowedBuild[] };
export type AllowedIn = (workspace: FileText) => AllowedNow;
/** The same text with a line for just these commits, a new one beside those there and written as they are. Only for a text that's `allowed`: thrown for any other, as our own fault. */
export type AllowedFor = (workspace: FileText, commits: ReadonlySet<Commit>) => FileText;

/** `git ls-remote <what AskedOf says> refs/heads/main` gives one line: the commit, a tab, the branch. Null for anything else. */
export type NewestIn = (printed: ShownWords) => Commit | null;

/** `dalbo update` was refused or undone, and the dalbo from before is there, but for `UNDO_FAILED` (devalbo, 2026-12-27: "if an install fails, stay on the one from before"): each says what to do. */
export const updateRefusalSchema = z.enum([
  /** No line allows dalbo's build: it isn't installed by a git address here, or this is dalbo's own repo. */
  "NOT_INSTALLED_FROM_GIT",
  /** Lines of two addresses do, and which is meant can't be told. */
  "TWO_ADDRESSES",
  /** The address didn't answer, or has no `main`: what git said is shown. */
  "NEWEST_UNKNOWN",
  /** pnpm didn't install it: what pnpm said is shown, and the one from before runs. **Where `main` moved meanwhile it's tried once more first,** and is this the second time. */
  "UPDATE_FAILED",
  /** It was installed and doesn't run, or names another commit: the lockfile put back and installed, so the one from before runs. */
  "NEW_ONE_DOESNT_RUN",
  /** That install back failed: the lockfile is as it was and both lines are left, so `pnpm install --frozen-lockfile`, which is shown, puts the one from before there. The one refusal after which it may not run. */
  "UNDO_FAILED",
]);
export type UpdateRefusal = Inferred<typeof updateRefusalSchema>;

/** What it did. **`newest-already` is judged by the running dalbo's own `build.json`,** never by the line, which a stopped update changed (cl-rp1/707#1). `version` is what the new one says of itself, started after pnpm has ended, and never what this one supposes. */
export const updatedSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("newest-already"), commit: commitSchema }),
  z.strictObject({ kind: z.literal("updated"), from: commitSchema, to: commitSchema }),
]);
export type Updated = Inferred<typeof updatedSchema>;
export type UpdatedLines = (
  updated: Updated,
  version: ReturnType<VersionLine>,
) => readonly ShownWords[];

/**
 * The order, all of it by ports, so it's tried on fakes. **`allow-both` adds the new line and keeps the old, and `allow-new` takes the old away only once the new one
 * has run,** so stopped anywhere, whichever dalbo the lockfile has is allowed. A failure at `install` takes the new line away; at `try-new` the lockfile's put back and
 * installed first; at `allow-new`, nothing's undone (cl-rp1/707#2). What it needs is loaded before pnpm runs, as pnpm takes this dalbo's files away.
 */
export const UPDATE_STEPS = [
  "read",
  "ask",
  "allow-both",
  "install",
  "try-new",
  "allow-new",
] as const;

/**
 * `packages/dalbo/archived.txt`, marked `export-subst` in `.gitattributes`: git writes the commit in it as it makes an archive, and nobody else does. In a
 * checkout it's `$Format:%H$`, and git is asked, only where its top folder is this repo's root. The build reads it first, and refuses a filled-in one there (cl-vk7/614).
 */
export const ARCHIVED_FILE = "archived.txt";
export type ArchivedAt = (text: FileText) => Commit | null;
/**
 * In place of slice-045b's `builtFromSchema`: one more. `archived` can hold nothing uncommitted, and can't tell whether its commit is on `main`. **It counts as
 * released in any repo but dalbo's own,** else one that installed dalbo could never migrate its own store. In dalbo's own it doesn't, or an archive of a branch could bring the shared store up (cl-rv1/737#1).
 */
export const builtFromSchema = z.enum(["landed", "not-on-main", "uncommitted", "archived"]);
export type BuiltFrom = Inferred<typeof builtFromSchema>;

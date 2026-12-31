import { join } from "node:path";
import type { Inferred } from "dalbo-brands";
import { commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";
import { type Copied, copiedSchema } from "./page.ts";
import { comesAsArchive } from "./archive.ts";
import type { Computer } from "./computer.ts";

/** Where dalbo is installed from (slice-078): GitHub, or a copy of this repo on this computer, by an address of git's either way. */

/** What `e2e.ts` found out before it started Vitest, handed on by one variable. */
export const FROM_VARIABLE = "DALBO_E2E_FROM";
/** The commit here, on a branch `main` of a copy; `store` is this computer's, of pnpm's. */
const hereSchema = z
  .strictObject({
    is: z.literal("here"),
    repo: filePathSchema,
    commit: commitSchema,
    store: filePathSchema,
  })
  .readonly();
/** A branch of GitHub's, and the commit it's at. */
const gitHubSchema = z
  .strictObject({ is: z.literal("github"), branch: copiedSchema, commit: commitSchema })
  .readonly();
export const installedFromSchema = z.discriminatedUnion("is", [hereSchema, gitHubSchema]);
export type InstalledFrom = Inferred<typeof installedFromSchema>;
export type Commit = Inferred<typeof commitSchema>;

/** The address as the page has it: pnpm's short one, and the whole one it goes by where a build is allowed. */
const SHORT = "github:devalbo/dalbo-mono-repo#main";
export const WHOLE = "https://github.com/devalbo/dalbo-mono-repo.git";

/** The page's lines, with the address put in that dalbo is installed from. Nothing else of them is changed. */
export type Addressed = (lines: Copied) => Copied;
export interface Origin {
  readonly addressed: Addressed;
  /** The newest commit of the branch it's installed from. */
  readonly newest: () => Commit;
  /** One commit more, with the same files in it. */
  readonly goesOn: () => Promise<void>;
  /** The dalbo a project has, from here on, as an archive of that commit, the way GitHub sends one. */
  readonly isSentTo: (project: FilePath) => Promise<void>;
}

/** What was typed has to have worked, for the test to go on. */
const wellEnded = async (typed: ReturnType<Computer["types"]>): Promise<Copied> => {
  const { code, said } = await typed;
  if (Number(code) !== 0) throw new Error(`the test's own set-up failed:\n${said}`);
  return copiedSchema.parse(said.trim());
};

const fromGitHub = ({ branch, commit }: Inferred<typeof gitHubSchema>): Origin => ({
  addressed: (lines) => copiedSchema.parse(lines.replaceAll("#main&", `#${branch}&`)),
  newest: () => commit,
  goesOn: () => Promise.reject(new Error("a commit can't be added to GitHub's by a test")),
  // GitHub has sent one already.
  isSentTo: () => Promise.resolve(),
});

/** A copy with no files out, kept on the computer it's installed on. It borrows this repo's commits, and writes nothing here. */
const fromHere = async (
  { repo, commit }: Inferred<typeof hereSchema>,
  computer: Computer,
): Promise<Origin> => {
  const { folder } = computer;
  const types = (lines: Copied) => wellEnded(computer.types(lines, folder));
  const address = `file://${join(folder, "dalbo-mono-repo.git")}`;
  const git = "git -C dalbo-mono-repo.git";
  await types(
    copiedSchema.parse(`git clone -q --bare --shared "${repo}" dalbo-mono-repo.git
${git} update-ref refs/heads/main ${commit}
${git} symbolic-ref HEAD refs/heads/main`),
  );
  const at = [commit];
  return {
    addressed: (lines) =>
      copiedSchema.parse(lines.replaceAll(SHORT, `git+${address}#main`).replaceAll(WHOLE, address)),
    newest: () => at.at(-1) ?? commit,
    goesOn: async () => {
      const made = await types(
        copiedSchema.parse(`newer=$(${git} commit-tree 'main^{tree}' -p main -m "a commit more")
${git} update-ref refs/heads/main "$newer"
echo "$newer"`),
      );
      at.push(commitSchema.parse(made));
    },
    isSentTo: async (project) => {
      await types(
        copiedSchema.parse(
          `${git} archive --format=tar.gz --prefix=dalbo-mono-repo/ -o "${folder}/sent.tgz" main`,
        ),
      );
      const path = copiedSchema.parse(`/devalbo/dalbo-mono-repo/tar.gz/${at.at(-1) ?? commit}`);
      await comesAsArchive(project, filePathSchema.parse(join(folder, "sent.tgz")), path);
    },
  };
};

export const originOf = (from: InstalledFrom, computer: Computer): Promise<Origin> =>
  from.is === "here" ? fromHere(from, computer) : Promise.resolve(fromGitHub(from));

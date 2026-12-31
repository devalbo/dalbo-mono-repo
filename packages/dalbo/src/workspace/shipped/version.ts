import { shownWords, type ShownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { BuiltFrom, VersionLine } from "./build.contract.ts";

/** Where what was built stands, after its commit. */
const STANDS: Readonly<Record<BuiltFrom, ShownWords>> = {
  landed: shownWords("which landed on main"),
  "not-on-main": shownWords("which hadn't landed on main"),
  uncommitted: shownWords("with changes that weren't committed"),
  archived: shownWords("as an archive of it"),
};

/** `dalbo --version`'s line. */
export const versionLine: VersionLine = (running) => {
  if (running.kind === "source") {
    const at = running.commit === null ? "in no checkout it can read" : `at ${running.commit}`;
    return shownWords(`dalbo, run from its source, ${at}: not a build`);
  }
  if (running.kind === "built-unknown") {
    return shownWords(`dalbo, a build that can't say which it is: ${running.why}`);
  }
  const { builtAt, commit, from, content, files } = running.build;
  return shownWords(
    `dalbo, built ${builtAt} from ${commit}, ${STANDS[from]}; content ${content}, ${String(files)} files`,
  );
};

/** The line for the dalbo that's running. */
export const versionOf = async ({
  itself,
  env,
}: Pick<Context, "itself" | "env">): Promise<ShownWords> => {
  const running = await itself.running(env.dalboFolder);
  return versionLine(running);
};

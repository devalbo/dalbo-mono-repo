import { shownWords } from "dalbo-brands";
import { filePathSchema, timestampSchema } from "dalbo-facts";
import type { ChecksNow } from "dalbo-shared-dalbo-folder";
import { type Context, type Processes, toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { z } from "zod";
import type {
  CheckOpen,
  CheckPlace,
  ContextChecksNow,
} from "#src/pages/views/checks/checks.contract.ts";

const GIT = toolSchema.parse("git");
const BRANCH_NOW = z.array(toolArgSchema).parse(["branch", "--show-current"]);

/** This computer's checks, by the package that keeps the record of them (slice-046f1): the one place in dalbo that names it. */

const placeOf = ({ folder, branch }: ChecksNow["everRun"][number]): CheckPlace => ({
  folder: filePathSchema.parse(folder),
  branch: branch === null ? null : shownWords(branch),
});

const openOf = ({ run, suites }: ChecksNow["there"][number]): CheckOpen => {
  const its = suites.map(({ suite, workers }) => ({
    name: shownWords(`${suite.package}:${suite.tests}`),
    workers: workers.length,
    askedAt: timestampSchema.parse(suite.askedAt),
  }));
  const byItself = suites.some(({ suite }) => suite.pid === run.pid);
  return {
    ...placeOf(run),
    command: shownWords([run.command, ...(byItself ? its.map(({ name }) => name) : [])].join(" ")),
    whose: run.who === null ? null : shownWords(run.who),
    runFor: run.purpose === null ? null : shownWords(run.purpose),
    since: timestampSchema.parse(run.since),
    suites: its,
  };
};

/** The package is loaded when it's asked for, and not at every command's start. */
const look: ContextChecksNow["checksNow"]["look"] = async () => {
  const { lookAtChecks } = await import("dalbo-shared-dalbo-folder");
  const looked = lookAtChecks();
  switch (looked.is) {
    case "no-record":
      return looked;
    case "needs-newer":
    case "unreadable":
      return { ...looked, file: filePathSchema.parse(looked.file) };
    case "seen":
      return {
        is: "seen",
        there: looked.there.map((each) => openOf(each)),
        gone: looked.gone.map((each) => openOf(each)),
        workersInAll: looked.workersInAll,
        everIn: looked.everRun.map((each) => placeOf(each)),
      };
  }
};

/** Under `TEST_DALBO_STORE_DIR` git is never asked. */
export const checksLook = (
  processes: Pick<Processes, "run">,
  { testStoreDir }: Pick<Context["env"], "testStoreDir">,
): ContextChecksNow["checksNow"] => ({
  look,
  branchNow: async (folder) => {
    if (testStoreDir !== null) return null;
    try {
      const { code, stdout } = await processes.run(GIT, BRANCH_NOW, folder);
      const branch = stdout.trim();
      return code !== 0 || branch === "" ? null : shownWords(branch);
    } catch {
      return null;
    }
  },
});

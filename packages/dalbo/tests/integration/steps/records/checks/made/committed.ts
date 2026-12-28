import { fileTextSchema } from "dalbo-facts";
import { filesAt, withCommit } from "#tests/helpers/git/starts/repoState.ts";
import type { StartRepo } from "#tests/helpers/git/starts/startRepo.ts";

/** All that's in the main checkout committed on `main`, as somebody would before their checks. */
export const committed = (repo: StartRepo): void => {
  const files = filesAt(repo.main);
  repo.change((state) => {
    const [main, ...others] = state.folders;
    if (main === undefined || main.branch === null) return state;
    const subject = fileTextSchema.parse("its checks");
    const made = withCommit(state, { parent: main.head, subject, files });
    return {
      ...made.state,
      branches: { ...state.branches, [main.branch]: made.id },
      folders: [{ ...main, head: made.id, index: files }, ...others],
    };
  });
};

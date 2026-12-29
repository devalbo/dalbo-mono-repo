import { blobSchema } from "dalbo-facts";
import { type Depths, programSaidSchema } from "dalbo-version-control";
import { outputOf, type Runner } from "./runner.ts";

/** What git answers in a way of its own (slice-066). The commit a folder is at by git's own files is `./node`'s, since it reads them. */

export const hashOf =
  ({ run }: Runner): Depths["hashOf"] =>
  async (cwd, text) => {
    const input = programSaidSchema.parse(text);
    const { args, result } = await run(cwd, input, ["hash-object", "--stdin"]);
    return blobSchema.parse(outputOf(args, result));
  };

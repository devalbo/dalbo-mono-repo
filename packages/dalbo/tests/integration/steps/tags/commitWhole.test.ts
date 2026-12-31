import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { dalboAt, freshFolder } from "#tests/helpers/realDalbo.ts";

/** The commit that the scenarios' times are kept under: the repo's, where all of its files are that commit's, and none otherwise (slice-057o). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const HEAD = "b".repeat(40);
const PRESET = join(import.meta.dirname, "..", "..", "..", "..", "..", "vitest-preset");
/** Says which commit the folder it's in is. */
const SAYS = `import { commitWholeAt } from "${join(PRESET, "bin/kept/commitWhole.ts")}";
process.stdout.write(String(await commitWholeAt(process.cwd())()));
`;

describe("the commit the scenarios' times are kept under", () => {
  it.each([
    ["the repo's, with nothing changed", `echo ${HEAD}`, "exit 0", HEAD],
    ["none, with a file changed", `echo ${HEAD}`, `printf '? a.md\\0'`, "null"],
    ["none, where git can't say what's changed", `echo ${HEAD}`, "exit 128", "null"],
    ["none, where git can't say which it is", "exit 128", "exit 0", "null"],
  ])("is %s", async (_what, head, status, said) => {
    // Arrange
    const folder = await freshFolder();
    const git = join(folder, "git");
    mkdirSync(git);
    writeFileSync(
      join(git, "git"),
      `#!/bin/sh\ncase "$*" in *status*) ${status} ;; *) ${head} ;; esac\n`,
    );
    chmodSync(join(git, "git"), 0o755);
    const program = join(folder, "says.mjs");
    writeFileSync(program, SAYS);
    const { PATH = "" } = process.env;

    // Act
    const run = await dalboAt(filePathSchema.parse(program), folder, [], {
      HOME: folder,
      PATH: [git, PATH].join(delimiter),
    });

    // Assert
    expect(run).toMatchObject({ code: 0, stdout: said, stderr: "" });
  });
});

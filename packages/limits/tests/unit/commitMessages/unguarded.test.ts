import { spawnSync } from "node:child_process";
import { chmodSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { commitSchema } from "dalbo-facts";
import { messageFreeTextSchema } from "dalbo-version-control";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { messagesJudged } from "#src/commitMessages/judge.ts";
import type { Words } from "#tests/helpers/written.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** What faults planted in slice-023g got by, at 38a3b0a6 (cl-rv1). The bin is run over a `git` of the test's own, never the real one. */

const BIN = join(import.meta.dirname, "..", "..", "..", "bin", "commitMessages.ts");
const [MAIN, HEAD] = ["a".repeat(40), "b".repeat(40)];

/** The bin run on a root, `git` a script that keeps where and how it was asked, and answers by what it's asked. */
const runOver = (log: Words) => {
  const [root, path] = [realpathSync(tempFolder("root-")), tempFolder("git-")];
  const kept = join(path, "asked.txt");
  writeFileSync(
    join(path, "git"),
    `#!/bin/sh
echo "$PWD: $*" >> "${kept}"
case "$*" in
  *is-shallow*) echo false ;;
  *HEAD*) echo ${HEAD} ;;
  *refs/heads/main*) echo ${MAIN} ;;
  *log*) ${log} ;;
esac
`,
  );
  chmodSync(join(path, "git"), 0o755);
  const { status, stdout, stderr } = spawnSync(process.execPath, [BIN, root], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${path}:/usr/bin:/bin` },
  });
  return { root, status, stdout, stderr, asked: readFileSync(kept, "utf8").trim().split("\n") };
};
const GOOD = String.raw`printf '%s\nfix: a\n\000' ${HEAD}`;

describe("the bin of commit-messages", () => {
  it("exits 0 where each is one line, git asked in the root it's given", () => {
    // Act
    const { root, status, stdout, asked } = runOver(GOOD);

    // Assert
    expect({ status, stdout }).toStrictEqual({
      status: 0,
      stdout: "commit-messages ✓: 1 read, each one line\n",
    });
    expect(asked.every((line) => line.startsWith(`${root}: `))).toBe(true);
  });

  it("exits 1 for a body", () => {
    // Act
    const { status, stdout } = runOver(String.raw`printf '%s\nfix: a\n\nwhy\n\000' ${HEAD}`);

    // Assert
    expect(status).toBe(1);
    expect(stdout).toContain("    why\n");
  });

  it.each([
    ["fails, saying what it said", "echo 'fatal: broken' >&2; exit 128", "fatal: broken"],
    ["has nothing to say", "exit 1", "(exit 1): it said nothing"],
  ])("exits 2 where git %s", (_what, log, why) => {
    // Act
    const { status, stdout, stderr } = runOver(log);

    // Assert
    expect({ status, stdout }).toStrictEqual({ status: 2, stdout: "" });
    expect(stderr).toMatch(/^commit-messages: couldn't look: git .+\n$/u);
    expect(stderr).toContain(why);
  });
});

describe("a person's own git", () => {
  // Tried on real git: `git replace` hid a body, and `i18n.logOutputEncoding` at UTF-16 ended it in a stack trace.
  it.each(["--no-replace-objects", "--encoding=UTF-8"])(
    "is kept out of what's read, by %s",
    (word) => {
      // Act
      const { asked } = runOver(GOOD);

      // Assert
      expect(asked.find((line) => line.includes(" log "))).toContain(word);
    },
  );
});

describe("a trailer that says who else wrote it", () => {
  it("is refused", () => {
    // Arrange
    const message = messageFreeTextSchema.parse(
      "fix: a\n\nCo-Authored-By: A Clanker <noreply@example.com>\n",
    );

    // Act
    const { exit } = messagesJudged([{ commit: commitSchema.parse(HEAD), message }]);

    // Assert
    expect(exit).toBe(1);
  });
});

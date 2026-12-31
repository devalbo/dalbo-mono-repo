import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { conventionPortsAt } from "#bin/moonPorts.ts";

/** What comes of asking a repo's own moon, one stood in: why it couldn't say, never "no tasks" (slice-057o). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** What's said of each package's tasks where the repo's `moon` is `script`. */
const askedWhere = (script: Parameters<typeof JSON.parse>[0]) => {
  const root = tempFolder("dalbo-moon-");
  const bin = join(root, "node_modules", ".bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "moon"), `#!${process.execPath}\n${script}\n`);
  chmodSync(join(bin, "moon"), 0o755);
  return conventionPortsAt.runners.map(({ runner }) => runner.tasksIn(filePathSchema.parse(root)));
};
const NONE = `console.log('{"projects":[]}');`;

describe("a repo's own moon, asked", () => {
  it("says in moon's own words why it couldn't, whatever it printed first", () => {
    // Act
    const asked = askedWhere(`${NONE} console.error("no workspace here"); process.exitCode = 1;`);

    // Assert
    expect(asked).toStrictEqual([{ kind: "unanswered", why: "Error: no workspace here" }]);
  });

  it("gives what it printed where it ended well", () => {
    // Act
    const asked = askedWhere(NONE);

    // Assert
    expect(asked).toStrictEqual([{ kind: "answered", tasks: [] }]);
  });
});

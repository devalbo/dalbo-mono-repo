import { describe, expect, it } from "vitest";
import { codemodCommand } from "#src/cli/command.ts";
import type { Source } from "#tests/helpers/onFiles.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";

/** `pnpm codemod move` and `rename`, from what's typed to what they end with (slice-064b). */

const FILE = "packages/one/src/a.ts";
const ran = (line: Source) =>
  codemodCommand(line.split(" "), madeRepo([[FILE, "export const a = 1;\n"]], []));

describe("pnpm codemod move and rename", () => {
  it.each([
    { line: `move --from ${FILE} --to packages/one/src/b.ts`, first: "would move 1 file" },
    { line: `rename --file ${FILE} --name a --to b`, first: "would change 1 place in 1 file" },
  ])("end 0 with a report, its first line what was typed: $line", async ({ line, first }) => {
    // Act
    const ended = await ran(line);

    // Assert
    expect(ended).toMatchObject({ exit: 0 });
    expect(ended.lines.slice(0, 2)).toStrictEqual([`pnpm codemod ${line}`, first]);
  });

  it.each([
    { title: "typed wrongly", line: "move", says: "usage: pnpm codemod move" },
    {
      title: "asked of what isn't there",
      line: `rename --file ${FILE} --name none --to b`,
      says: "no such name",
    },
  ])("end 2 where it's $title", async ({ line, says }) => {
    // Act
    const ended = await ran(line);

    // Assert
    expect(ended).toMatchObject({ exit: 2 });
    expect(ended.lines.join("\n")).toContain(says);
  });
});

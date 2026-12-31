import { describe, expect, it } from "vitest";
import { terminalWidthSchema } from "#src/pages/views/view.contract.ts";
import { namedIn } from "#src/cli/args.ts";
import { COMMANDS } from "#src/cli/commands.ts";
import { cliWordSchema } from "#src/cli/words.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** `dalbo view` (slice-039; ROAD-06 to 08 as units): what's asked, and what doesn't go together. */

const NAME =
  "a name that goes on well past the end of any terminal there is, and then some more of it";
const world = async (options: Parameters<typeof workspace>[0]) => {
  const fake = workspace(options);
  await cli(fake, "slice", "add", "--name", NAME, "--owner", "cl-rv1");
  return fake;
};
const gridTop = async (options: Parameters<typeof workspace>[0]) => {
  const at = await world(options);
  const { printed } = await cli(at, "view", "roadmap", "--show-grid");
  return printed.join("\n").split("\n")[0]?.length;
};

describe("dalbo view", () => {
  it("alone, lists the views, and needs no author", async () => {
    // Act, Assert
    await expect(cli(workspace({ author: undefined }), "view")).resolves.toStrictEqual({
      code: 0,
      printed: [
        "roadmap    which slices are open, in an order to read them in\nconflicts  which slices' branches conflict with main, as it is now\nquestions  what's asked of a person or a clanker, and not answered yet\nclankers   every clanker, and whom to poll\nchecks     who has this computer's workers now, and who's waiting",
      ],
    });
  });

  it("reads this repo's slices", async () => {
    // Act
    const at = await world({});
    const { code, printed } = await cli(at, "view", "roadmap");

    // Assert
    expect(code).toBe(0);
    expect(printed.join("\n")).toContain(`slice-001  -      ${NAME}\n`);
  });

  it("says why it can't, as any read does: no store's written by nobody", async () => {
    // Act
    const { code, printed } = await cli(workspace({ author: undefined }), "view", "roadmap");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toContain("AUTHOR_REQUIRED");
  });

  it("draws its grid to the terminal, or to a hundred columns where there's none", async () => {
    // Act, Assert
    await expect(gridTop({ terminalAcross: terminalWidthSchema.parse(70) })).resolves.toBe(70);
    await expect(gridTop({})).resolves.toBe(100);
  });
});

describe("what doesn't go together", () => {
  it("is kept as a run of view roadmap, and not of view", () => {
    // Arrange
    const words = ["view", "roadmap", "--all"].map((word) => cliWordSchema.parse(word));

    // Act, Assert
    expect(namedIn(COMMANDS, words)?.name).toBe("view roadmap");
  });

  it.each([
    [["--all"], "`--all` goes with full alone: view roadmap full `--all`"],
    [["short", "--all"], "`--all` goes with full alone: view roadmap full `--all`"],
    [
      ["full", "--show-grid", "--format", "markdown"],
      "`--show-grid` is for a table, never with `--format` markdown",
    ],
  ])("%j is a usage error", async (words, said) => {
    // Act
    const at = await world({});
    const { code, printed } = await cli(at, "view", "roadmap", ...words);

    // Assert
    expect(code).toBe(2);
    expect(printed[0]).toBe(`dalbo: ${said}`);
    expect(printed[1]).toMatch(/^usage:/u);
  });

  it("plan isn't built, and says what brings it", async () => {
    // Act, Assert
    await expect(cli(workspace({}), "view", "roadmap", "plan")).resolves.toStrictEqual({
      code: 2,
      printed: ["dalbo: NOT_BUILT: view roadmap plan isn't built yet: no slice yet: item 101"],
    });
  });
});

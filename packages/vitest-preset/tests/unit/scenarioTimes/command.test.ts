import { join } from "node:path";
import { atCommitSchema, testFileTextSchema, timesPathSchema } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { scenariosTimesRun, TIMES_USAGE, type TimesPorts } from "#src/scenarioTimes/command.ts";
import { keptText } from "#src/scenarioTimes/keptText.ts";
import { landing, landingWith, timed } from "./timedScene.ts";

/** `pnpm scenarios:times`, over files stood in and no git (slice-031i, Design 6). */

const LAST = timesPathSchema.parse("numbers/scenario-times.json");
const TIMES = landing(timed("A"), timed("B"));
const { commit: HERE } = TIMES;
const OTHER = atCommitSchema.parse("a".repeat(40));
const LATER = landingWith({ commit: OTHER });
const keptAt = (commit: typeof HERE) => join("runs", commit, "scenario-times.json");

type Files = Readonly<Record<PropertyKey, ReturnType<typeof keptText>>>;
/** The command over `files`, at a commit, and what it wrote. */
const repoAt = (commit: typeof HERE | null, files: Files) => {
  const texts = new Map(Object.entries(files));
  const write = vi.fn<TimesPorts["write"]>();
  const run = (...argv: Parameters<typeof scenariosTimesRun>[0]) =>
    scenariosTimesRun(argv, {
      lastRun: LAST,
      read: (file) => texts.get(file) ?? null,
      write,
      commitNow: () => Promise.resolve(commit),
    });
  return { run, write };
};

const repoWith = (files: Files) => repoAt(HERE, files);

describe("scenarios:times, of the last whole run", () => {
  it("says where its time went", async () => {
    // Arrange
    const { run, write } = repoWith({ [LAST]: keptText(TIMES) });

    // Act
    const { exit, lines } = await run();

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toBe("scenarios: 2, 0.0 s in all");
    expect(write).not.toHaveBeenCalled();
  });

  it("keeps it for its commit, under the folder named", async () => {
    // Arrange
    const { run, write } = repoWith({ [LAST]: keptText(TIMES) });

    // Act
    const said = await run("--keep", "runs");

    // Assert
    expect(said).toStrictEqual({ exit: 0, lines: [`${keptAt(HERE)}: 2 scenarios' times kept`] });
    expect(write).toHaveBeenCalledExactlyOnceWith(keptAt(HERE), keptText(TIMES));
  });

  it("leaves those kept for the commit already as they were", async () => {
    // Arrange
    const { run, write } = repoWith({
      [LAST]: keptText(TIMES),
      [keptAt(HERE)]: keptText(landing()),
    });

    // Act
    const { exit, lines } = await run("--keep", "runs");

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual([`${keptAt(HERE)} is there already, and left as it was`]);
    expect(write).not.toHaveBeenCalled();
  });
});

describe("scenarios:times, where the last run's aren't of what's here", () => {
  it.each([
    ["none were kept", {}, HERE, "no whole run's times are here"],
    [
      "they're another commit's",
      { [LAST]: keptText(TIMES) },
      OTHER,
      `the times here are ${HERE}'s`,
    ],
    ["files aren't committed", { [LAST]: keptText(TIMES) }, null, "files here aren't committed"],
    [
      "they can't be read",
      { [LAST]: testFileTextSchema.parse("{") },
      HERE,
      `${LAST} can't be read as scenarios' times`,
    ],
  ])("refuses to say or keep any where %s", async (_what, files, commit, why) => {
    // Arrange
    const { run, write } = repoAt(commit, files);

    // Act
    const said = await run();
    const kept = await run("--keep", "runs");

    // Assert
    expect([said.exit, kept.exit]).toStrictEqual([2, 2]);
    expect(said.lines.join("\n")).toContain(why);
    expect(kept.lines).toStrictEqual(said.lines);
    expect(write).not.toHaveBeenCalled();
  });
});

describe("scenarios:times --between", () => {
  it("says the second beside the first, with nothing of the last run asked", async () => {
    // Arrange
    const { run } = repoAt(null, {
      [keptAt(HERE)]: keptText(TIMES),
      [keptAt(OTHER)]: keptText(LATER),
    });

    // Act
    const { exit, lines } = await run("runs", "--between", HERE, OTHER);

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toBe(`${OTHER.slice(0, 9)} beside ${HERE.slice(0, 9)}`);
    expect(lines.filter((line) => line.endsWith(": gone"))).toHaveLength(2);
  });
});

describe("scenarios:times --between, with times that aren't there to compare", () => {
  it.each([
    [
      "the first has none kept",
      { [keptAt(OTHER)]: keptText(LATER) },
      `no times are kept for ${HERE}`,
    ],
    [
      "the second has none kept",
      { [keptAt(HERE)]: keptText(TIMES) },
      `no times are kept for ${OTHER}`,
    ],
    [
      "one is under another commit's name",
      { [keptAt(HERE)]: keptText(LATER), [keptAt(OTHER)]: keptText(LATER) },
      `${keptAt(HERE)} says it's ${OTHER}'s`,
    ],
    [
      "one can't be read",
      { [keptAt(HERE)]: testFileTextSchema.parse("{}"), [keptAt(OTHER)]: keptText(LATER) },
      `${keptAt(HERE)} can't be read`,
    ],
  ])("refuses where %s", async (_what, files, why) => {
    // Arrange
    const { run } = repoWith(files);

    // Act
    const { exit, lines } = await run("runs", "--between", HERE, OTHER);

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain(why);
  });
});

describe("scenarios:times, how it's run", () => {
  it.each([
    ["a folder and nothing more", ["runs"]],
    ["no folder to keep them in", ["--keep"]],
    ["an option for a folder", ["--keep", "--between"]],
    ["one commit alone", ["runs", "--between", HERE]],
    ["a commit in short", ["runs", "--between", HERE.slice(0, 9), OTHER]],
    ["an option there isn't", ["--all"]],
  ])("is said for %s", async (_what, argv) => {
    // Arrange
    const { run } = repoWith({ [LAST]: keptText(TIMES) });

    // Act
    const said = await run(...argv);

    // Assert
    expect(said).toStrictEqual({ exit: 2, lines: [TIMES_USAGE] });
  });
});

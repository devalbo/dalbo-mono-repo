import { describe, expect, it } from "vitest";
import { runBegan, runEnded } from "#tests/helpers/across/checks/checksTold.ts";
import { runsTyped } from "#tests/helpers/across/checks/runsTyped.ts";

/** `dalbo runs`, a list (slice-003a4, Design 12). */

const RUN = "8QmTq0aXb1cD2eF3gH4iJw";
const OTHER = "f0WdTq0aXb1cD2eF3gH4iJ";
const COMMIT = "797d5ffc3a5b1d2e4f60718293a4b5c6d7e8f901";
const OTHERS = [
  runBegan({
    run: OTHER,
    who: "cl-rp1",
    before: null,
    commit: COMMIT,
    at: "2026-12-28T03:00:00.000Z",
  }),
  runEnded({
    run: OTHER,
    at: "2026-12-28T03:00:42.000Z",
    how: { is: "failed", stage: "static", failed: ["naked-types", "lint"] },
    exited: 1,
  }),
];
const BOTH = [runBegan({}), runEnded({}), ...OTHERS];

describe("dalbo runs", () => {
  it("lists each run, newest first, its id whole, by when it began", async () => {
    // Act
    const { exit, lines } = await runsTyped([], { runs: BOTH });

    // Assert
    expect(exit).toBe(0);
    expect(lines).toStrictEqual([
      "RUN                     WHO     BEFORE  COMMIT    BEGAN        HOW IT ENDED",
      `${OTHER}  cl-rp1  -       797d5ffc  12-28 03:00  failed: static: naked-types, lint, 42 s`,
      `${RUN}  cl-vk7  review  45c323c3  12-28 02:14  passed, 11 m`,
    ]);
  });

  it.each([
    { by: "commit", words: ["--commit", COMMIT] },
    { by: "agent", words: ["--agent", "cl-rp1"] },
  ])("lists only what's asked for, by its $by", async ({ words }) => {
    // Act
    const { lines } = await runsTyped(words, { runs: BOTH });

    // Assert
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain(OTHER);
  });

  it("says there are none, where nothing is as it's asked or nothing has been kept", async () => {
    // Act
    const none = await runsTyped(["--agent", "cl-rv1"], { runs: BOTH });
    const never = await runsTyped([], { runs: [] });

    // Assert
    expect(none).toStrictEqual({ exit: 0, lines: ["no runs of checks found"] });
    expect(never).toStrictEqual(none);
  });
});

describe("what dalbo runs says under its list", () => {
  it("is of how many, where it lists its twenty", async () => {
    // Arrange
    const runs = Array.from({ length: 21 }, (_, at) =>
      runBegan({ run: `run-number-${String(at).padStart(11, "0")}` }),
    );

    // Act
    const { lines } = await runsTyped([], { runs });

    // Assert
    expect(lines).toHaveLength(22);
    expect(lines.at(-1)).toBe("the newest 20 of 21");
  });

  it.each([
    { spoilt: '{"is":"beg\n', said: "1 line of the log can't be read, and is passed over" },
    { spoilt: '{"is":"beg\n{"is\n', said: "2 lines of the log can't be read, and are passed over" },
  ])("is how many lines it can't read: $said", async ({ spoilt, said }) => {
    // Act
    const { lines } = await runsTyped([], { runs: BOTH, spoilt });

    // Assert
    expect(lines).toHaveLength(4);
    expect(lines.at(-1)).toBe(said);
  });
});

describe("a run that dalbo runs can't give", () => {
  it("is refused by its id, where the log hasn't it", async () => {
    // Act
    const { exit, lines } = await runsTyped([OTHER], { runs: [runBegan({})] });

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain("RUN_NOT_FOUND");
  });

  it("isn't said to be none, where the log is there and can't be read", async () => {
    // Act
    const { exit, lines } = await runsTyped([], { runs: BOTH, unread: "EACCES: no reading it" });

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain("RUNS_UNREADABLE");
    expect(lines.join("\n")).toContain("EACCES: no reading it");
  });

  it("is refused where there's no repo", async () => {
    // Act
    const { exit, lines } = await runsTyped([], { runs: BOTH, from: "/elsewhere" });

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain("ROOT_NOT_FOUND");
  });
});

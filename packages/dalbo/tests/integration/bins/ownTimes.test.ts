import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { toolInputSchema } from "#src/adapters/ports.ts";
import { commandTimesSchema } from "#src/recording/usage/commandTimes.contract.ts";
import { dalboFed, freshFolder } from "#tests/helpers/realDalbo.ts";

/** Each of dalbo's programs says where its own time went, as it ends, and in a test's store alone (slice-031i, Design 1). None of these runs git. */

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const BINS = join(import.meta.dirname, "..", "..", "..", "bin");
const NOTE = "note.md";
const PROGRAMS = [
  { program: "dalbo.ts", args: ["help"], exit: 0 },
  { program: "scrubCheck.ts", args: ["--text", NOTE], exit: 0 },
  { program: "pollHook.ts", args: [], exit: 0 },
  // Ended by its own `process.exit`, given no message.
  { program: "commitMsg.ts", args: [], exit: 2 },
];
type Program = (typeof PROGRAMS)[number];

/** One run to its end, in a folder of its own, home too; and where its times would be. */
const ran = async ({ program, args }: Program, store: NodeJS.ProcessEnv) => {
  const folder = await freshFolder();
  const times = join(folder, "times.jsonl");
  writeFileSync(join(folder, NOTE), "nothing to hide\n");
  const bin = filePathSchema.parse(join(BINS, program));
  const vars = { HOME: folder, TEST_DALBO_TIMES_FILE: times, ...store };
  const input = toolInputSchema.parse("not Claude Code's");
  const { code } = await dalboFed(bin, folder, args, vars, input);
  return { code, times };
};

describe("each of dalbo's programs, its own times asked for (slice-031i)", () => {
  it.each(PROGRAMS)("$program adds one line as it ends", async (one) => {
    // Act
    const { code, times } = await ran(one, {});

    // Assert
    const lines = readFileSync(times, "utf8").trimEnd().split("\n");
    expect(code).toBe(one.exit);
    expect(lines).toHaveLength(1);
    expect(commandTimesSchema.safeParse(JSON.parse(lines.join(""))).success).toBe(true);
  });

  it.each(PROGRAMS)("$program writes none with no test's store", async (one) => {
    // Act
    const { code, times } = await ran(one, { TEST_DALBO_STORE_DIR: "" });

    // Assert
    expect(code).toBe(one.exit);
    expect(existsSync(times)).toBe(false);
  });
});

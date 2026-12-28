import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { followed, type ToldRead } from "#src/commands/check/followed.ts";
import { begins, ended } from "#tests/helpers/across/checks/checksTold.ts";

/** What a program tells, read from its file while it runs (slice-003a4, Design 2). */

const FIRST = JSON.stringify(begins({}));
const LAST = JSON.stringify(ended(true));

/** The program over its file as it is at each look, the last of them once it has ended. */
const over = async (looks: readonly ReturnType<typeof JSON.stringify>[]) => {
  const program = Promise.withResolvers<void>();
  const texts = looks.map((text) => fileTextSchema.parse(text));
  const seen = { looks: 0 };
  const told = vi.fn<(line: ToldRead) => Promise<void>>(() => Promise.resolve());
  const exited = await followed(
    {
      ends: program.promise.then(() => exitedSchema.parse(3)),
      readTold: () => Promise.resolve(texts[seen.looks - 1] ?? fileTextSchema.parse("")),
      waits: () => {
        seen.looks += 1;
        if (seen.looks < looks.length) return Promise.resolve();
        program.resolve();
        return Promise.withResolvers<void>().promise;
      },
    },
    told,
  );
  return { exited, told: told.mock.calls.map(([line]) => line) };
};

describe("what a running program tells", () => {
  it("is given a line at a time, each once, and one half written when it's whole", async () => {
    // Act
    const { exited, told } = await over([
      "",
      `${FIRST}\n${LAST.slice(0, 9)}`,
      `${FIRST}\n${LAST}\n`,
      `${FIRST}\n${LAST}\n`,
    ]);

    // Assert
    expect(exited).toBe(3);
    expect(told).toStrictEqual([begins({}), ended(true)]);
  });

  it("is given to its last line, with no end to that line, once it has ended", async () => {
    // Act
    const { told } = await over([`${FIRST}\n`, `${FIRST}\n${LAST}`]);

    // Assert
    expect(told).toStrictEqual([begins({}), ended(true)]);
  });

  it.each([{ line: "{" }, { line: `{"is":"a-new-kind"}` }])(
    "is null for a line that can't be read: $line",
    async ({ line }) => {
      // Act
      const { told } = await over([`${FIRST}\n${line}\n${LAST}\n`]);

      // Assert
      expect(told).toStrictEqual([begins({}), null, ended(true)]);
    },
  );

  it("fails as the program does where it couldn't be started", async () => {
    // Arrange
    const never = {
      ends: Promise.reject(new Error("spawn ENOENT")),
      readTold: () => Promise.resolve(fileTextSchema.parse("")),
      waits: () => Promise.withResolvers<void>().promise,
    };

    // Act, Assert
    await expect(followed(never, () => Promise.resolve())).rejects.toThrow("spawn ENOENT");
  });
});

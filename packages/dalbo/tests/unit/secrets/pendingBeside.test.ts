import { counted, type Inferred } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { type BesidePorts, pendingGiven } from "#src/secrets/pendingBeside.ts";

/** What `scrubCheck.ts --pending` reads: the file named, and all beside it named from it (slice-033a, case 19). */

const at = (raw: z.input<typeof filePathSchema>): FilePath => filePathSchema.parse(raw);

type Path = z.input<typeof filePathSchema>;
const readingsSchema = counted("readings that find a file gone", z.number().int().nonnegative());

/** Files by path; `gone` says how many of a path's readings find it gone though it was listed. */
const over = (
  files: Readonly<Record<Path, z.input<typeof fileTextSchema> | null>>,
  gone: Readonly<Record<Path, Inferred<typeof readingsSchema>>>,
) => {
  const goneFor = new Map(Object.entries(gone));
  const listed: FilePath[] = [];
  const ports: BesidePorts = {
    names: (folder) => {
      listed.push(folder);
      const prefix = folder === "." ? "" : folder;
      return Promise.resolve(
        Object.keys(files).flatMap((path) =>
          path.startsWith(prefix) ? [at(path.slice(prefix.length))] : [],
        ),
      );
    },
    text: (path) => {
      const left = goneFor.get(path) ?? 0;
      goneFor.set(path, left - 1);
      if (left > 0) return Promise.resolve({ is: "gone" });
      const text = files[path] ?? null;
      return Promise.resolve(
        text === null ? { is: "failed" } : { is: "read", text: fileTextSchema.parse(text) },
      );
    },
  };
  return { ports, lists: () => listed.length };
};

describe("the pending files the secrets check reads", () => {
  it("are the one named and each beside it named from it, once though named twice, another's not", async () => {
    // Arrange
    const { ports } = over(
      {
        "/p/a.jsonl": "1",
        "/p/a.jsonl.waiting-1-x": "2",
        "/p/a.jsonl.writing-2-y": "3",
        "/p/a.jsonls": "no",
        "/p/b.jsonl": "no",
      },
      {},
    );

    // Act
    const given = await pendingGiven(ports, [at("/p/a.jsonl"), at("/p/a.jsonl.waiting-1-x")]);

    // Assert
    expect(given).toStrictEqual([
      { file: "/p/a.jsonl", text: "1" },
      { file: "/p/a.jsonl.waiting-1-x", text: "2" },
      { file: "/p/a.jsonl.writing-2-y", text: "3" },
    ]);
  });

  it("are those beside it when it isn't there itself, and in the folder it's run from", async () => {
    // Arrange
    const { ports } = over({ "a.jsonl.waiting-1-x": "2" }, {});

    // Act
    const given = await pendingGiven(ports, [at("a.jsonl")]);

    // Assert
    expect(given).toStrictEqual([{ file: "a.jsonl.waiting-1-x", text: "2" }]);
  });
});

describe("a pending file that can't be read", () => {
  it("can't be read when none is there, or one that is can't be", async () => {
    // Arrange
    const { ports } = over({ "/p/b.jsonl": null }, {});

    // Act
    const given = await pendingGiven(ports, [at("/p/a.jsonl"), at("/p/b.jsonl")]);

    // Assert
    expect(given).toStrictEqual([
      { file: "/p/b.jsonl", text: null },
      { file: "/p/a.jsonl", text: null },
    ]);
  });
});

describe("the pending files, one gone since they were listed", () => {
  it("are listed again when one has gone since: found in the next look", async () => {
    // Arrange
    const { ports, lists } = over({ "/p/a.jsonl": "1" }, { "/p/a.jsonl": 1 });

    // Act
    const given = await pendingGiven(ports, [at("/p/a.jsonl")]);

    // Assert
    expect(given).toStrictEqual([{ file: "/p/a.jsonl", text: "1" }]);
    expect(lists()).toBe(2);
  });

  it("are said to be changing when one is gone at all five looks, never read past", async () => {
    // Arrange
    const { ports, lists } = over(
      { "/p/a.jsonl": "1", "/p/a.jsonl.x": "2" },
      { "/p/a.jsonl.x": 9 },
    );

    // Act
    const given = await pendingGiven(ports, [at("/p/a.jsonl")]);

    // Assert
    expect(given).toBe("changing");
    expect(lists()).toBe(5);
  });
});

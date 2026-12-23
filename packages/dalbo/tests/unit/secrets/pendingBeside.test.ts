import { describe, expect, it } from "vitest";
import { type FilePath, filePathSchema, fileTextSchema } from "../../../src/facts/basics/paths.ts";
import { type BesidePorts, pendingGiven } from "../../../src/secrets/pendingBeside.ts";

/** What `scrubCheck.ts --pending` reads: the file named, and all beside it named from it (slice-033a, case 19). */

const at = (raw: string): FilePath => filePathSchema.parse(raw);

/** Files by path; `gone` says how many of a path's readings find it gone though it was listed. */
const over = (
  files: Readonly<Record<string, string | null>>,
  gone: Record<string, number> = {},
) => {
  let lists = 0;
  const ports: BesidePorts = {
    names: (folder) => {
      lists += 1;
      const prefix = folder === "." ? "" : folder;
      return Promise.resolve(
        Object.keys(files).flatMap((path) =>
          path.startsWith(prefix) ? [path.slice(prefix.length)] : [],
        ),
      );
    },
    text: (path) => {
      const left = gone[path] ?? 0;
      gone[path] = left - 1;
      if (left > 0) return Promise.resolve({ is: "gone" });
      const text = files[path] ?? null;
      return Promise.resolve(
        text === null ? { is: "failed" } : { is: "read", text: fileTextSchema.parse(text) },
      );
    },
  };
  return { ports, lists: () => lists };
};

describe("the pending files the secrets check reads", () => {
  it("are the one named and each beside it named from it, once though named twice, another's not", async () => {
    const { ports } = over({
      "/p/a.jsonl": "1",
      "/p/a.jsonl.waiting-1-x": "2",
      "/p/a.jsonl.writing-2-y": "3",
      "/p/a.jsonls": "no",
      "/p/b.jsonl": "no",
    });
    expect(await pendingGiven(ports, [at("/p/a.jsonl"), at("/p/a.jsonl.waiting-1-x")])).toEqual([
      { file: "/p/a.jsonl", text: "1" },
      { file: "/p/a.jsonl.waiting-1-x", text: "2" },
      { file: "/p/a.jsonl.writing-2-y", text: "3" },
    ]);
  });

  it("are those beside it when it isn't there itself, and in the folder it's run from", async () => {
    const { ports } = over({ "a.jsonl.waiting-1-x": "2" });
    expect(await pendingGiven(ports, [at("a.jsonl")])).toEqual([
      { file: "a.jsonl.waiting-1-x", text: "2" },
    ]);
  });

  it("can't be read when none is there, or one that is can't be", async () => {
    const { ports } = over({ "/p/b.jsonl": null });
    expect(await pendingGiven(ports, [at("/p/a.jsonl"), at("/p/b.jsonl")])).toEqual([
      { file: "/p/b.jsonl", text: null },
      { file: "/p/a.jsonl", text: null },
    ]);
  });

  it("are listed again when one has gone since: found in the next look", async () => {
    const { ports, lists } = over({ "/p/a.jsonl": "1" }, { "/p/a.jsonl": 1 });
    expect(await pendingGiven(ports, [at("/p/a.jsonl")])).toEqual([
      { file: "/p/a.jsonl", text: "1" },
    ]);
    expect(lists()).toBe(2);
  });

  it("are said to be changing when one is gone at all five looks, never read past", async () => {
    const { ports, lists } = over(
      { "/p/a.jsonl": "1", "/p/a.jsonl.x": "2" },
      { "/p/a.jsonl.x": 9 },
    );
    expect(await pendingGiven(ports, [at("/p/a.jsonl")])).toBe("changing");
    expect(lists()).toBe(5);
  });
});

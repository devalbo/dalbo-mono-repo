import { describe, expect, it } from "vitest";
import {
  RECORD_PATH,
  cacheCell,
  duration,
  recordRow,
  writeRecord,
} from "../../../../src/commands/merge/record.ts";
import { fakeContext } from "../../../helpers/fakeContext.ts";

const ROW = {
  onto: "m0123456789",
  tips: [
    { branch: "a", tip: "aaaaaaaaaa" },
    { branch: "b", tip: "bbbbbbbbbb" },
  ],
  checkMs: 83_400,
  cache: { tasks: 36, cached: 34, savedMs: 37_542 },
  at: Date.UTC(2026, 11, 2, 15),
};

describe("merge record", () => {
  it("says a check's time in seconds, or minutes and seconds", () => {
    expect(duration(4_600)).toBe("5s");
    expect(duration(83_400)).toBe("1m 23s");
  });

  it("writes a row naming main, each branch with its tip, the check's time, its cache and the day", () => {
    expect(recordRow(ROW)).toBe(
      "| m012345 | a (aaaaaaa), b (bbbbbbb) | 1m 23s | 34/36, saved 38s | 2026-12-02 |\n",
    );
  });

  it("says the cache's share as tasks from it of all, and the time saved when moon estimated it", () => {
    expect(cacheCell({ tasks: 36, cached: 0, savedMs: null })).toBe("0/36");
    expect(cacheCell()).toBe("unknown");
  });

  it("starts the record with its header, and commits it on top of the merge", async () => {
    const fake = fakeContext();
    fake.repo.worktrees.set("/m", { branch: undefined, head: "f1", clean: true });
    const record = await writeRecord(fake.ctx, "/m", ROW);
    const text = fake.files.get(`/m/${RECORD_PATH}`) ?? "";
    expect(text).toMatch(/^# Merge record\n/u);
    expect(text.endsWith(recordRow(ROW))).toBe(true);
    expect(fake.repo.commits.get(record)).toMatchObject({
      parents: ["f1"],
      message: "record merge onto m012345",
    });
  });

  it("adds to a record that's there, on a line of its own", async () => {
    const fake = fakeContext({ files: { [`/m/${RECORD_PATH}`]: "| old |" } });
    fake.repo.worktrees.set("/m", { branch: undefined, head: "f1", clean: true });
    await writeRecord(fake.ctx, "/m", ROW);
    expect(fake.files.get(`/m/${RECORD_PATH}`)).toBe(`| old |\n${recordRow(ROW)}`);
  });
});

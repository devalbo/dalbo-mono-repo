import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { nodeFileOps } from "../../../../src/adapters/node/fileOps.ts";
import { fileTextSchema } from "../../../../src/adapters/ports.ts";
import { type JsonPath, jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { scratchFolder } from "../../../helpers/storeFiles.ts";

let place: ReturnType<typeof scratchFolder>;
beforeEach(() => {
  place = scratchFolder();
});
afterEach(() => {
  place.done();
});

const at = (...parts: string[]): JsonPath => jsonPathSchema.parse(join(place.folder, ...parts));
const text = (words: string) => fileTextSchema.parse(words);

describe("Node's file operations, writing (Design 11)", () => {
  it("appends, making the file and its folders, and reads it back", async () => {
    const log = at("slices", "slice-1", "slice.log.jsonl");
    await nodeFileOps.append(log, text("one\n"));
    await nodeFileOps.append(log, text("two\n"));
    expect(await nodeFileOps.read(log)).toBe("one\ntwo\n");
  });

  it("writes a file whole, over what it held", async () => {
    const journal = at("journal.jsonl");
    await nodeFileOps.writeWhole(journal, text("a long first\n"));
    await nodeFileOps.writeWhole(journal, text("b\n"));
    expect(readFileSync(journal, "utf8")).toBe("b\n");
    expect(readdirSync(dirname(journal))).toEqual(["journal.jsonl"]);
  });

  it("writes a file whole beside it and renames it over, so a read-only folder refuses it, the old text kept", async () => {
    const page = at("slices/slice-001/slice.md");
    await nodeFileOps.writeWhole(page, text("old\n"));
    chmodSync(dirname(page), 0o555);
    try {
      await expect(nodeFileOps.writeWhole(page, text("new\n"))).rejects.toThrow(/EACCES/u);
    } finally {
      chmodSync(dirname(page), 0o755);
    }
    expect(readFileSync(page, "utf8")).toBe("old\n");
  });

  it("cuts a file back to its first bytes, counted as bytes", async () => {
    const log = at("a.jsonl");
    writeFileSync(log, "é1\npartial");
    await nodeFileOps.cutTo(log, 4);
    expect(readFileSync(log, "utf8")).toBe("é1\n");
  });

  it("removes a file, and a file that isn't there is nothing", async () => {
    const journal = at("journal.jsonl");
    writeFileSync(journal, "x");
    await nodeFileOps.remove(journal);
    await nodeFileOps.remove(journal);
    expect(await nodeFileOps.read(journal)).toBeNull();
  });
});

describe("Node's file operations, reading and syncing (Design 11)", () => {
  it("lists every file under a folder, however deep, and none under a folder not there", async () => {
    mkdirSync(at("runs"));
    writeFileSync(at("runs", "2026-12-14.log.jsonl"), "");
    mkdirSync(at("slices", "slice-1"), { recursive: true });
    writeFileSync(at("slices", "slice-1", "slice.log.jsonl"), "");
    expect([...(await nodeFileOps.list(at()))].toSorted()).toEqual([
      at("runs", "2026-12-14.log.jsonl"),
      at("slices", "slice-1", "slice.log.jsonl"),
    ]);
    expect(await nodeFileOps.list(at("nowhere"))).toEqual([]);
  });

  it("syncs a file and its folder, and a removed file's folder alone", async () => {
    const journal = at("journal.jsonl");
    writeFileSync(journal, "x");
    await expect(nodeFileOps.sync(journal)).resolves.toBeUndefined();
    await nodeFileOps.remove(journal);
    await expect(nodeFileOps.sync(journal)).resolves.toBeUndefined();
  });

  it("says what it can't do, other than a file not there", async () => {
    const locked = at("locked");
    mkdirSync(locked);
    writeFileSync(join(locked, "a.jsonl"), "x");
    chmodSync(locked, 0o000);
    try {
      await expect(nodeFileOps.read(jsonPathSchema.parse(join(locked, "a.jsonl")))).rejects.toThrow(
        "EACCES",
      );
      await expect(nodeFileOps.list(locked)).rejects.toThrow("EACCES");
      await expect(nodeFileOps.sync(jsonPathSchema.parse(join(locked, "a.jsonl")))).rejects.toThrow(
        "EACCES",
      );
    } finally {
      chmodSync(locked, 0o755);
    }
  });
});

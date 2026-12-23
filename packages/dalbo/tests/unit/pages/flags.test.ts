import { describe, expect, it } from "vitest";
import { type FileOps, jsonPathSchema } from "../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../src/facts/json/jsonFiles.ts";
import { pagesToWrite, staleIn } from "../../../src/facts/json/pages/pagesWritten.ts";
import { pagePathSchema } from "../../../src/facts/json/pages/pagesOfRows.ts";
import {
  FLAGS_FILE,
  FlagsInvalid,
  workspaceConfigAt,
} from "../../../src/workspace/workspaceConfig.ts";
import { pagePortsOver } from "../../helpers/jsonStores.ts";
import { JSON_ROOT } from "../../helpers/json/jsonStores.ts";
import { memoryFileOps } from "../../helpers/json/memoryFileOps.ts";
import { everyPageOver } from "../../helpers/pages/rendering.ts";
import { logged } from "../../helpers/json/rendering.ts";
import { PAGE_ROWS } from "../../helpers/pages/pageRows.ts";
import { SLIK_ROWS } from "./slikFixture.ts";

/**
 * The feature flags (slice-012f, answers 1, 25, 26 and 52): read from `config/feature-flags.json` in the JSON store's
 * root, every flag its default when it's absent, `FLAGS_INVALID` when it can't be read; with `sliksPages` off, a slik
 * fact renders no page, and `pages render` walks the slices' two kinds alone.
 */

const FLAGS = jsonPathSchema.parse(`${JSON_ROOT}/${FLAGS_FILE}`);
const FILES = jsonFilesAt(JSON_ROOT);
const MSG_6 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-6.md");
const slik = (page: string) => page.startsWith("sliks/");

/** Memory files holding `flags` as the flags file's text, or none. */
const holding = (flags: string | null) => {
  const memory = memoryFileOps();
  if (flags !== null) memory.files.set(FLAGS, flags);
  return memory;
};

const flagsOf = (flags: string | null) =>
  workspaceConfigAt(holding(flags).ops, JSON_ROOT).featureFlags();

describe("the flags, read through the workspace's config (answers 1 and 25)", () => {
  it("are each its default when the file is absent, or doesn't name it", async () => {
    expect(await flagsOf(null)).toEqual({ sliksPages: true });
    expect(await flagsOf("{}")).toEqual({ sliksPages: true });
  });

  it("are as the file has them", async () => {
    expect(await flagsOf('{ "sliksPages": false }\n')).toEqual({ sliksPages: false });
    expect(await flagsOf('{ "sliksPages": true }\n')).toEqual({ sliksPages: true });
  });

  it("are refused FlagsInvalid, naming the file and why, when it isn't JSON, or isn't the flags", async () => {
    for (const [text, why] of [
      ["{ sliksPages: false", "JSON"],
      ['{ "sliksPage": false }', "sliksPage"],
      ['{ "sliksPages": "off" }', "boolean"],
    ] as const) {
      const read = flagsOf(text);
      await expect(read).rejects.toThrow(FlagsInvalid);
      await expect(read).rejects.toThrow(`${FLAGS} can't be read as the feature flags: `);
      await expect(read).rejects.toThrow(why);
    }
  });

  it("are refused FlagsInvalid when the file can't be read", async () => {
    const { ops } = holding("{}");
    const failing: FileOps = { ...ops, read: () => Promise.reject(new Error("permission denied")) };
    const read = workspaceConfigAt(failing, JSON_ROOT).featureFlags();
    await expect(read).rejects.toThrow(FlagsInvalid);
    await expect(read).rejects.toThrow("permission denied");
  });
});

describe("a write's pages, the slik pages only with sliksPages on (answer 1)", () => {
  it("are the slik pages and the slices' with it on, or the file absent", async () => {
    for (const flags of [null, '{ "sliksPages": true }']) {
      const pages = await pagesToWrite(
        pagePortsOver(holding(flags).ops),
        FILES,
        SLIK_ROWS,
        SLIK_ROWS,
      );
      expect(pages).toContain(MSG_6);
    }
  });

  it("leave the slik pages out with it off, a slik page named stale before dropped too", async () => {
    const { ops, files } = holding('{ "sliksPages": false }');
    files.set(FILES.pagesStale, `{"page":"${MSG_6}"}\n`);
    const rows = [...PAGE_ROWS, ...SLIK_ROWS];
    const pages = await pagesToWrite(pagePortsOver(ops), FILES, rows, rows);
    expect(pages.filter((page) => slik(page))).toEqual([]);
    expect(pages).toContain("slices.md");
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual(pages);
  });

  it("never read the flags when no slik page is touched, so a slice's write is taken over a bad file", async () => {
    const { ops } = holding("not the flags");
    const pages = await pagesToWrite(pagePortsOver(ops), FILES, PAGE_ROWS, PAGE_ROWS);
    expect(pages).toContain("slices.md");
  });

  it("are refused FlagsInvalid over a bad file once a slik page is touched", async () => {
    const { ops } = holding("not the flags");
    await expect(pagesToWrite(pagePortsOver(ops), FILES, SLIK_ROWS, SLIK_ROWS)).rejects.toThrow(
      FlagsInvalid,
    );
  });
});

describe("every page rendered, the flags always read (pages render, answer 1)", () => {
  const rows = [...PAGE_ROWS, ...SLIK_ROWS];

  it("walks the slik pages with it on, saying so", async () => {
    const { ops, files } = holding(null);
    logged(files, rows);
    const found = await everyPageOver(ops, true);
    expect(found.sliksPages).toBe(true);
    expect(found.pages.map(({ page }) => page)).toContain(MSG_6);
  });

  it("walks the slices' two kinds alone with it off, saying so, and writes no slik page", async () => {
    const { ops, files } = holding('{ "sliksPages": false }');
    logged(files, rows);
    const found = await everyPageOver(ops, false);
    expect(found.sliksPages).toBe(false);
    expect(found.pages.map(({ page }) => page).filter((page) => slik(page))).toEqual([]);
    expect(found.pages.length).toBeGreaterThan(0);
    expect([...files.keys()].filter((path) => path.includes("/sliks/"))).toEqual([]);
  });

  it("is refused FlagsInvalid over a bad file, with no slik row too", async () => {
    const { ops, files } = holding("not the flags");
    logged(files, PAGE_ROWS);
    await expect(everyPageOver(ops, true)).rejects.toThrow(FlagsInvalid);
  });
});

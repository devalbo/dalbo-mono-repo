import { describe, expect, it } from "vitest";
import {
  jsonPathSchema,
  jsonFilesAt,
  pagesToWrite,
  staleIn,
  type PagePath,
  pagePathSchema,
} from "dalbo-store-json";
import { CONFIG_FILE } from "../../../src/workspace/config.contract.ts";
import { ConfigInvalid } from "../../../src/workspace/workspaceConfig.ts";
import { pagePortsOver } from "../../helpers/jsonStores.ts";
import { JSON_ROOT, memoryFileOps, logged } from "dalbo-store-json/shared-test";
import { everyPageOver } from "../../helpers/pages/rendering.ts";
import { PAGE_ROWS } from "../../helpers/pages/pageRows.ts";
import { SLIK_ROWS } from "./slikFixture.ts";

/**
 * The pages by the config's one flag (slice-012f, answers 1, 25, 26 and 52; slice-043): with `messagePages` off, a slik
 * fact renders no page, and `pages render` walks the slices' two kinds alone.
 */

const FILE = jsonPathSchema.parse(`${JSON_ROOT}/${CONFIG_FILE}`);
const FILES = jsonFilesAt(JSON_ROOT);
const MSG_6 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-6.md");
const slik = (page: PagePath) => page.startsWith("sliks/");

/** Memory files holding `flags` as the config's text, or none. */
const holding = (flags: unknown) => {
  const memory = memoryFileOps();
  if (typeof flags === "string") memory.files.set(FILE, flags);
  return memory;
};

describe("a write's pages, the slik pages only with messagePages on (answer 1)", () => {
  it("are the slik pages and the slices' with it on, or the file absent", async () => {
    for (const flags of [null, '{ "featureFlags": { "messagePages": true } }']) {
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
    const { ops, files } = holding('{ "featureFlags": { "messagePages": false } }');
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

  it("are refused ConfigInvalid over a bad file once a slik page is touched", async () => {
    const { ops } = holding("not the flags");
    await expect(pagesToWrite(pagePortsOver(ops), FILES, SLIK_ROWS, SLIK_ROWS)).rejects.toThrow();
  });
});

describe("every page rendered, the flags always read (pages render, answer 1)", () => {
  const rows = [...PAGE_ROWS, ...SLIK_ROWS];

  it("walks the slik pages with it on, saying so", async () => {
    const { ops, files } = holding(null);
    logged(files, rows);
    const found = await everyPageOver(ops, true);
    expect(found.messagePages).toBe(true);
    expect(found.pages.map(({ page }) => page)).toContain(MSG_6);
  });

  it("walks the slices' two kinds alone with it off, saying so, and writes no slik page", async () => {
    const { ops, files } = holding('{ "featureFlags": { "messagePages": false } }');
    logged(files, rows);
    const found = await everyPageOver(ops, false);
    expect(found.messagePages).toBe(false);
    expect(found.pages.map(({ page }) => page).filter((page) => slik(page))).toEqual([]);
    expect(found.pages.length).toBeGreaterThan(0);
    expect([...files.keys()].filter((path) => path.includes("/sliks/"))).toEqual([]);
  });

  it("is refused ConfigInvalid over a bad file, with no slik row too", async () => {
    const { ops, files } = holding("not the flags");
    logged(files, PAGE_ROWS);
    await expect(everyPageOver(ops, true)).rejects.toThrow(ConfigInvalid);
  });
});

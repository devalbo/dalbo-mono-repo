import { describe, expect, it } from "vitest";
import {
  jsonPathSchema,
  jsonFilesAt,
  pagesOwed,
  staleIn,
  type PagePath,
  pagePathSchema,
} from "dalbo-store-json";
import { CONFIG_FILE } from "#src/workspace/config.contract.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";
import { pagePortsOver } from "#tests/helpers/jsonStores.ts";
import { JSON_ROOT, memoryFileOps, logged } from "dalbo-store-json/shared-test";
import { everyPageOver } from "#tests/helpers/pages/rendering.ts";
import { PAGE_ROWS } from "#tests/helpers/pages/pageRows.ts";
import { SLIK_ROWS } from "./slikFixture.ts";
import { mayTouchPages } from "#src/pages/touched.ts";

/**
 * The pages by the config's one flag (slice-012f, answers 1, 25, 26 and 52; slice-043): with `messagePages` off, a slik
 * fact renders no page, and `pages render` walks the slices' two kinds alone.
 */

const FILE = jsonPathSchema.parse(`${JSON_ROOT}/${CONFIG_FILE}`);
const FILES = jsonFilesAt(JSON_ROOT);
const MSG_6 = pagePathSchema.parse("sliks/messages/by-cl-vk7/msg-6.md");
const slik = (page: PagePath) => page.startsWith("sliks/");

/** The config's texts these cases are over: the flag on, off, and a file that isn't right. */
const TEXTS = {
  on: '{ "featureFlags": { "messagePages": true } }',
  off: '{ "featureFlags": { "messagePages": false } }',
  wrong: "not the flags",
};

type Flags = keyof typeof TEXTS | "none";
const WITH_IT_ON: readonly Flags[] = ["none", "on"];

/** These rows' pages owed, by whoever wrote them alone. */
const touchedBy = (rows: typeof SLIK_ROWS) => ({ touching: rows, rows });

/** The pages named stale in these files. */
const staleNow = (files: ReturnType<typeof memoryFileOps>["files"]) =>
  staleIn(files.get(FILES.pagesStale) ?? null);

/** Memory files holding the config's text of that name, or no file. */
const holding = (flags: Flags) => {
  const memory = memoryFileOps();
  if (flags !== "none") memory.files.set(FILE, TEXTS[flags]);
  return memory;
};

describe("a write's pages, the slik pages only with messagePages on (answer 1)", () => {
  it("are the slik pages and the slices' with it on, or the file absent", async () => {
    // Act, Assert
    for (const flags of WITH_IT_ON) {
      const pages = await pagesOwed(pagePortsOver(holding(flags).ops), FILES, touchedBy(SLIK_ROWS));
      expect(pages).toContain(MSG_6);
    }
  });

  it("leave the slik pages out with it off, a slik page named stale before too, its name kept for the render that has them on", async () => {
    // Arrange
    const { ops, files } = holding("off");
    files.set(FILES.pagesStale, `{"page":"${MSG_6}"}\n`);
    const rows = [...PAGE_ROWS, ...SLIK_ROWS];

    // Act
    const pages = await pagesOwed(pagePortsOver(ops), FILES, touchedBy(rows));

    // Assert
    expect(pages.filter((page) => slik(page))).toEqual([]);
    expect(pages).toContain("slices.md");
    expect(staleNow(files)).toEqual([MSG_6]);
  });

  it("never read the flags when no slik page is touched, so a slice's write is taken over a bad file", async () => {
    // Arrange
    const { ops } = holding("wrong");

    // Act
    const pages = await pagesOwed(pagePortsOver(ops), FILES, touchedBy(PAGE_ROWS));

    // Assert
    expect(pages).toContain("slices.md");
  });

  it("are refused ConfigInvalid over a bad file once a slik page is touched", async () => {
    // Arrange
    const { ops } = holding("wrong");

    // Act, Assert
    await expect(pagesOwed(pagePortsOver(ops), FILES, touchedBy(SLIK_ROWS))).rejects.toThrow(
      ConfigInvalid,
    );
  });
});

describe("every page rendered, the flags always read (pages render, answer 1)", () => {
  const rows = [...PAGE_ROWS, ...SLIK_ROWS];

  it("walks the slik pages with it on, saying so", async () => {
    // Arrange
    const { ops, files } = holding("none");
    logged(files, rows);

    // Act
    const found = await everyPageOver(ops, true);

    // Assert
    expect(found.messagePages).toBe(true);
    expect(found.pages.map(({ page }) => page)).toContain(MSG_6);
  });

  it("walks the slices' two kinds alone with it off, saying so, and writes no slik page", async () => {
    // Arrange
    const { ops, files } = holding("off");
    logged(files, rows);

    // Act
    const found = await everyPageOver(ops, false);

    // Assert
    expect(found.messagePages).toBe(false);
    expect(found.pages.map(({ page }) => page).filter((page) => slik(page))).toEqual([]);
    expect(found.pages.length).toBeGreaterThan(0);
    expect([...files.keys()].filter((path) => path.includes("/sliks/"))).toEqual([]);
  });

  it("is refused ConfigInvalid over a bad file, with no slik row too", async () => {
    // Arrange
    const { ops, files } = holding("wrong");
    logged(files, PAGE_ROWS);

    // Act, Assert
    await expect(everyPageOver(ops, true)).rejects.toThrow(ConfigInvalid);
  });
});

describe("whether a row may touch a page (slice-033c)", () => {
  it("is so of a slik's, and of no kind this dalbo hasn't", () => {
    // Arrange
    const [row] = SLIK_ROWS;

    // Act
    const known = SLIK_ROWS.some((one) => mayTouchPages(one));
    const strange = mayTouchPages({ ...row, id: MSG_6, type: "madeUpLater" });

    // Assert
    expect([known, strange]).toStrictEqual([true, false]);
  });
});

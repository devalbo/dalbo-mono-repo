import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { relayAddressSchema } from "#src/stores/relayAddress.ts";
import {
  isNamed,
  repoIdSchema,
  sharedBaseOf,
  STORE_FILES,
  storeWhereSchema,
} from "#src/stores/storeWhere.ts";
import { filePathSchema } from "#src/basics/paths.ts";
import { RELAY_WITH_LOGIN, wsAt } from "#shared-test/rows/parts.ts";

/** What's said of an address refused; undefined of one taken. */
const said = (address: z.input<typeof relayAddressSchema>) =>
  relayAddressSchema.safeParse(address).error?.issues.map(({ message }) => message);

describe("where a relay is (slice-012b, Design 10)", () => {
  it("is an address as the URL standard writes it, one written otherwise told how", () => {
    // Act, Assert
    expect(said(wsAt("localhost:4398/"))).toBeUndefined();
    expect(said(wsAt("localhost:4398"))).toStrictEqual([
      `give it as the URL standard writes it: ${wsAt("localhost:4398/")}`,
    ]);
  });

  it("isn't one that's no URL, or has a login, a fragment or port 0, the login never said back", () => {
    // Act, Assert
    expect(said("localhost")).toStrictEqual(["a relay's address is a ws:// or wss:// URL"]);
    for (const refused of [RELAY_WITH_LOGIN, wsAt("localhost:9/#a"), wsAt("localhost:0/")]) {
      expect(said(refused)).toStrictEqual([
        "a relay's address has no user, password or fragment, nor port 0",
      ]);
    }
  });
});

describe("where a store is", () => {
  it("names a repo by the first 12 hex digits of its first commit", () => {
    // Act, Assert
    expect(repoIdSchema.safeParse("a5e9d7879587").success).toBe(true);
    expect(repoIdSchema.safeParse("a5e9d78").success).toBe(false);
    expect(repoIdSchema.safeParse("A5E9D7879587").success).toBe(false);
  });

  it("reads a folder and a repo id, or none under TEST_DALBO_STORE_DIR", () => {
    // Arrange
    const where = { folder: "/home/me/.local/share/dalbo/a5e9d7879587", repoId: "a5e9d7879587" };

    // Act, Assert
    expect(storeWhereSchema.parse(where)).toStrictEqual(where);
    expect(storeWhereSchema.safeParse({ ...where, repoId: null }).success).toBe(true);
    // which store is the config's to say, by DALBO_STORE's id (slice-003a3, part 4)
    expect(storeWhereSchema.safeParse({ ...where, kind: "sqlite" }).success).toBe(false);
  });
});

describe("where a store is, by its folder's and files' names", () => {
  it("is under the home's .local/share/dalbo, its last slash or none", () => {
    // Act, Assert
    for (const home of ["/home/me", "/home/me/"]) {
      expect(sharedBaseOf(filePathSchema.parse(home))).toBe("/home/me/.local/share/dalbo");
    }
  });

  it("keeps each store under a name based on dalbo's, the folder's own as dalbo-store and dalbo-pages, and the config's copy", () => {
    // Assert
    expect(
      Object.values(STORE_FILES).filter(
        (name) => !/^dalbo-(?:config|db|pages|store)\b/u.test(name),
      ),
    ).toStrictEqual([]);
  });

  it("is told by its path's last part, whichever slash it's written with", () => {
    // Arrange
    const named = isNamed(STORE_FILES.sqlite);

    // Act, Assert
    expect(
      ["/a/dalbo-db.sqlite", String.raw`C:\a\dalbo-db.sqlite`].map((path) => named(path)),
    ).toStrictEqual([true, true]);
    expect(
      ["/a/dalbo-db.sqlite/b", "/a/my-dalbo-db.sqlite"].map((path) => named(path)),
    ).toStrictEqual([false, false]);
  });
});

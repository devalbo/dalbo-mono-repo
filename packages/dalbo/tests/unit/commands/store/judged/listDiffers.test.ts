import type { ErrorCode } from "#src/commands/result.ts";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { type ConfigRead, readConfig } from "#src/facts/layout/configRead.ts";
import { cli } from "#tests/helpers/cli.ts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import {
  configOf,
  type FolderSeen,
  listOf,
  NOTHING,
  SET_UP,
  UNREADABLE,
  newest,
} from "#tests/helpers/storeConfigs.ts";
import { SIXTH } from "#tests/unit/facts/layout/version/seen.ts";

/** A SQLite file whose own list isn't what its config says: found as it's opened, and nothing read or written (slice-062, Design 4). */

const NEWER = listOf([...VERSION_1, SIXTH]);
const ALONE: FolderSeen = {
  ...SET_UP,
  evolu: "absent",
  config: readConfig(JSON.stringify(configOf("sqlite", FAKE_REPO, newest))),
};
const fakeOn = (seen: FolderSeen): ReturnType<typeof fakeContext> =>
  fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: "cl-vk7", seen });

const DIFFERING: readonly {
  readonly code: ErrorCode;
  readonly list: Exclude<FolderSeen["list"], undefined>;
}[] = [
  { code: "STORE_OLDER", list: listOf(VERSION_1.slice(0, 4)) },
  { code: "STORE_DIVERGED", list: NEWER },
  { code: "STORE_MISSING", list: listOf([]) },
  { code: "STORE_UNREADABLE", list: UNREADABLE },
];

describe("a SQLite file whose own list isn't what its config says", () => {
  it.each(DIFFERING)("is refused $code by a read and a write, no row kept", async (differing) => {
    // Arrange
    const fakes = [SET_UP, ALONE].map((seen) => fakeOn({ ...seen, list: differing.list }));

    // Act
    const said = await Promise.all(
      fakes.flatMap((fake) => [cli(fake, "slices"), cli(fake, "slice", "add", "--name", "one")]),
    );

    // Assert
    const refusal = [2, expect.stringMatching(new RegExp(`^dalbo: ${differing.code}: `, "u"))];
    expect(said.map(({ code, printed }) => [code, printed[0]])).toStrictEqual([
      refusal,
      refusal,
      refusal,
      refusal,
    ]);
    expect(fakes.map(({ rows }) => rows.sqlite.size + rows.evolu.size)).toStrictEqual([0, 0]);
  });

  it("is refused by facts copy too", async () => {
    // Act
    const { code, printed } = await cli(fakeOn({ ...SET_UP, list: NEWER }), "facts", "copy");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_DIVERGED: /u);
  });
});

describe("a SQLite file whose own list differs, and a store beside it that can't close", () => {
  it("is refused for its list, and what the close said is said after it", async () => {
    // Arrange
    const fake = fakeOn({ ...SET_UP, list: NEWER });
    const open: typeof fake.ctx.facts.open = async (...asked) => {
      await using beside = new AsyncDisposableStack();
      beside.defer(() => Promise.reject(new Error("disk full")));
      const opened = await fake.ctx.facts.open(...asked);
      return opened;
    };
    const facts = { ...fake.ctx.facts, open };

    // Act
    const { printed } = await cli({ ...fake, ctx: { ...fake.ctx, facts } }, "slices");

    // Assert
    expect(printed.join("\n")).toMatch(/^dalbo: STORE_DIVERGED: /u);
    expect(fake.printedError).toStrictEqual([
      "dalbo: closing the store failed too: Error: disk full",
    ]);
  });
});

describe("a store that changes as its SQLite file is found to differ", () => {
  it.each<{ readonly now: ConfigRead; readonly code: ErrorCode }>([
    { now: NOTHING.config, code: "STORE_NOT_SET_UP" },
    { now: readConfig("{"), code: "STORE_CONFIG_INVALID" },
  ])("is refused $code, by the config that's there by then", async ({ now, code }) => {
    // Arrange
    const fake = fakeOn({ ...SET_UP, list: NEWER });
    const facts = { ...fake.ctx.facts, configOf: () => Promise.resolve(now) };

    // Act
    const { printed } = await cli({ ...fake, ctx: { ...fake.ctx, facts } }, "slices");

    // Assert
    expect(printed.join("\n")).toMatch(new RegExp(`^dalbo: ${code}: `, "u"));
  });
});

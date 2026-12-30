import type { FilePath } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { type Report, troubleAddedUpSchema } from "#src/recording/trouble/trouble.contract.ts";
import {
  type KilledReport,
  killedRowSchema,
  type ReportsThere,
} from "#src/recording/trouble/killed/killed.contract.ts";
import { cli, type Ran } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext } from "#tests/helpers/fakeContext.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { killedWith } from "#tests/unit/recording/trouble/killed/left.ts";
import { filed, refusedBy, reportWith } from "#tests/unit/recording/trouble/reports.ts";

/** `dalbo usage --trouble`: the reports on this computer, added up, with no store opened (slice-033d, Design 10). */

/** A workspace with these reports in dalbo's own folder. */
const withReports = (reports: readonly (Report | KilledReport | null)[]) => {
  const all = vi.fn<ReportsThere["all"]>(() => Promise.resolve(filed(reports)));
  const folders: FilePath[] = [];
  const fake = workspace();
  const troubleReports = (folder: FilePath): ReportsThere => {
    folders.push(folder);
    return { all };
  };
  return { fake: { ...fake, ctx: { ...fake.ctx, troubleReports } }, all, folders };
};

type Word = Parameters<typeof cli>[1];
const usage = (fake: Fake, ...more: readonly Word[]) => cli(fake, "usage", "--trouble", ...more);

/** `--json`'s answer, read as the contract has it. */
const readJson = ({ printed }: Ran) =>
  troubleAddedUpSchema
    .extend({ killed: z.array(killedRowSchema) })
    .parse(JSON.parse(printed.join("\n")));

const THREE = [
  ...refusedBy([["cl-rp1", "sliks tx"]], [["cl-rp1", "poll"]]),
  reportWith({
    clanker: "cl-ops1",
    command: "poll",
    troubles: [{ is: "nothing-left-to-wait-for" }],
  }),
];

describe("dalbo usage --trouble (slice-033d)", () => {
  it("is a line a trouble and command, with who held the lock most, and opens no store", async () => {
    // Arrange
    const { fake, folders } = withReports(THREE);

    // Act
    const { code, printed } = await usage(fake);

    // Assert
    expect(code).toBe(0);
    expect(
      printed
        .join("\n")
        .split("\n")
        .map((line) => line.split(/ {2,}/u)),
    ).toStrictEqual([
      ["trouble", "command", "reports", "longest", "held most by", "with", "the worst"],
      ["lock-refused", "label", "2", "10000 ms", "cl-rp1", "poll", "/stores/trouble/a.json"],
      ["nothing-left-to-wait-for", "poll", "1", "10120 ms", "-", "-", "/stores/trouble/c.json"],
    ]);
    expect(folders).toStrictEqual([expect.stringMatching(/\/trouble$/u)]);
    expect(fake.opened).toStrictEqual([]);
  });

  it("says there's none, and how many couldn't be read", async () => {
    // Arrange
    const [none, unread] = [withReports([]), withReports([null, null])];

    // Act
    const said = await Promise.all([usage(none.fake), usage(unread.fake)]);

    // Assert
    expect(said.map(({ printed }) => printed.join("\n"))).toStrictEqual([
      "dalbo: no trouble reported",
      "dalbo: no trouble reported\ndalbo: 2 not read: half written, or a newer dalbo's",
    ]);
  });
});

describe("the killed commands in dalbo usage --trouble (slice-062g)", () => {
  it("has the killed commands after them, with neither how long nor who, and as JSON apart", async () => {
    // Arrange
    const { fake } = withReports([killedWith(), ...THREE]);

    // Act
    const { printed } = await usage(fake);
    const json = await usage(fake, "--json", "--agent", "cl-a");

    // Assert
    expect(
      printed
        .join("\n")
        .split("\n")
        .map((line) => line.split(/ {2,}/u))
        .at(-1),
    ).toStrictEqual(["killed", "slice add", "1", "-", "-", "-", "/stores/trouble/a.json"]);
    expect(JSON.parse(json.printed.join("\n"))).toStrictEqual({
      rows: [],
      notRead: 0,
      killed: [{ command: "slice add", reports: 1, latest: "/stores/trouble/a.json" }],
    });
  });
});

describe("which reports dalbo usage --trouble adds up (slice-033d)", () => {
  it("has those of one command or one clanker, and what can't be read all the same", async () => {
    // Arrange
    const { fake } = withReports([...THREE, null]);

    // Act
    const poll = await usage(fake, "--json", "--command", "poll");
    const mine = await usage(fake, "--json", "--agent", "cl-vk7");

    // Assert
    expect(readJson(poll)).toMatchObject({
      rows: [{ trouble: "nothing-left-to-wait-for" }],
      notRead: 1,
    });
    expect(readJson(mine)).toMatchObject({
      rows: [{ trouble: "lock-refused", reports: 2 }],
      notRead: 1,
    });
  });

  it("asks for those since a time, and for all without one", async () => {
    // Arrange
    const { fake, all } = withReports(THREE);

    // Act
    await usage(fake, "--since", "2026-12-28T04:00:00.000Z");
    await usage(fake);

    // Assert
    expect(all.mock.calls).toStrictEqual([["2026-12-28T04:00:00.000Z"], [null]]);
  });
});

describe("dalbo usage --trouble, where it can't be answered (slice-033d)", () => {
  it("is refused outside a repo, as usage is", async () => {
    // Arrange
    const fake = fakeContext();

    // Act
    const [ran, plain] = await Promise.all([usage(fake), cli(fake, "usage")]);

    // Assert
    expect(ran.code).toBe(plain.code);
    expect(ran.code).not.toBe(0);
  });

  it("says there's none where nothing keeps reports", async () => {
    // Act
    const { printed } = await usage(workspace());

    // Assert
    expect(printed).toStrictEqual(["dalbo: no trouble reported"]);
  });

  it.each([
    ["--json by itself", ["usage", "--json"]],
    ["with the locks", ["usage", "--trouble", "--locks"]],
  ])("is a usage error %s", async (_what, words) => {
    // Act
    const { code } = await cli(workspace(), ...words);

    // Assert
    expect(code).toBe(2);
  });
});

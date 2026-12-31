import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { type ToolArg, toolArgSchema } from "#src/adapters/ports.ts";
import { type KeptRepo, keptRepo, landingLogged, recordsIn, testsKept } from "./keptRepo.ts";

/** `pnpm tests:kept <folder>`, run for real on a small repo that isn't this one (slice-047f, Design 5). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const [FIRST, SECOND, THIRD] = ["a".repeat(40), "b".repeat(40), "c".repeat(40)];
const ONE = "packages/one/tests/unit/one.test.ts";
const TWO = "packages/two/tests/unit/two.test.ts";
const CONFIG = `export default { test: { include: ["tests/**/*.test.ts"] } };`;
/** Each body leaves a file, so one that was run is seen. */
const TESTS = `import { writeFileSync } from "node:fs";
import { it } from "vitest";
const ran = () => { writeFileSync("ran.txt", ""); };
it("stays", ran);
`;
const GOES = `it("goes", ran);\n`;

/** Two packages of a test each, and one more in the first, at the first commit. */
const repoOf = (): KeptRepo => {
  const repo = keptRepo();
  repo.write("packages/one/vitest.config.ts", CONFIG);
  repo.write("packages/two/vitest.config.ts", CONFIG);
  repo.write(ONE, `${TESTS}${GOES}`);
  repo.write(TWO, TESTS);
  repo.landed(FIRST);
  return repo;
};
const wordsFor = ({ records, root }: KeptRepo): readonly ToolArg[] =>
  [records, root].map((word) => toolArgSchema.parse(word));
/** A repo whose first landing has its record, the second then landed with a test gone. */
const afterFirst = async (log: ReturnType<typeof landingLogged>) => {
  const repo = repoOf();
  await expect(testsKept(repo, ...wordsFor(repo))).resolves.toMatchObject({
    exit: "0",
    refused: "",
  });
  const before = recordsIn(repo);
  repo.write(ONE, TESTS);
  repo.landed(SECOND, log);
  return { repo, before };
};

describe("pnpm tests:kept, the first time", () => {
  it("keeps every test and the landing, says none were kept before, and runs none", async () => {
    // Arrange
    const repo = repoOf();

    // Act
    const { exit, said } = await testsKept(repo, ...wordsFor(repo));

    // Assert
    expect(exit).toBe("0");
    expect(said).toMatch(/3 tests at aaaaaaaa.*none were kept/u);
    expect(said).not.toContain("gone from");
    expect([...recordsIn(repo).keys()]).toStrictEqual([`landings/${FIRST}.json`, "tests.json"]);
    expect(repo.asked()).toMatch(/^[^\n]* status [^\n]*\nrev-parse HEAD\n$/u);
    for (const name of ["one", "two"])
      expect(existsSync(join(repo.root, "packages", name, "ran.txt"))).toBe(false);
  });
});

describe("pnpm tests:kept, at the next landing", () => {
  it("names the test gone and the landing that took it, keeps both, and exits 0", async () => {
    // Arrange
    const { repo, before } = await afterFirst(
      landingLogged(SECOND, "slice-002 takes one out", ONE),
    );

    // Act
    const { exit, said } = await testsKept(repo, ...wordsFor(repo));

    // Assert
    expect(exit).toBe("0");
    expect(said).toMatch(/1 fewer unit test in packages\/one/u);
    expect(said).toMatch(/gone from packages\/one\S*: goes\n.*slice-002 takes one out.*bbbbbbb/u);
    const after = recordsIn(repo);
    expect(after.get(`landings/${FIRST}.json`)).toBe(before.get(`landings/${FIRST}.json`));
    expect(after.get(`landings/${SECOND}.json`)).toContain(`"goes"`);
    expect(after.get("tests.json")).not.toContain(`"goes"`);
  });

  it("asks git for the branch's own line since the last record, each merge by what it brought", async () => {
    // Arrange
    const { repo } = await afterFirst(landingLogged(SECOND, "slice-002 takes one out", ONE));

    // Act
    await testsKept(repo, ...wordsFor(repo));

    // Assert
    const asked = repo.asked().trimEnd().split("\n").at(-1);
    expect(asked).toContain(`${FIRST}..HEAD`);
    for (const word of ["--first-parent", "--diff-merges=first-parent"])
      expect(asked).toContain(word);
  });
});

describe("pnpm tests:kept, where a landing has its record, or hasn't", () => {
  it("run once more at the same commit, finds nothing gone and leaves the landing's record", async () => {
    // Arrange
    const { repo } = await afterFirst(landingLogged(SECOND, "slice-002 takes one out", ONE));
    await testsKept(repo, ...wordsFor(repo));
    const before = recordsIn(repo);
    repo.landed(SECOND);

    // Act
    const { exit, said } = await testsKept(repo, ...wordsFor(repo));

    // Assert
    expect(exit).toBe("0");
    expect(said).not.toContain("gone from");
    expect(recordsIn(repo)).toStrictEqual(before);
  });

  it("names a landing that went by with no record of its own", async () => {
    // Arrange
    const passed = landingLogged(THIRD, "slice-002 went by", ONE);
    const { repo } = await afterFirst(`${landingLogged(SECOND, "slice-003 lands", TWO)}${passed}`);

    // Act
    const { said } = await testsKept(repo, ...wordsFor(repo));

    // Assert
    expect(said).toMatch(/no record of its own: slice-002 went by.*ccccccc/u);
    expect(said).not.toMatch(/no record of its own: slice-003/u);
  });
});

interface Refusal {
  readonly how: ShownWords;
  readonly says: RegExp;
  readonly breaks: (repo: KeptRepo) => void;
}
/** What stops it looking, and what it then says. */
const REFUSALS: readonly Refusal[] = [
  {
    how: shownWords("a test file doesn't load"),
    says: /one\/tests\/unit\/broken\.test\.ts/u,
    breaks: ({ write }: KeptRepo) => {
      write("packages/one/tests/unit/broken.test.ts", `import "./not-there.ts";\n`);
    },
  },
  {
    how: shownWords("git doesn't answer"),
    says: /not a git repository/u,
    breaks: ({ write }: KeptRepo) => {
      write("../git/git", `#!/bin/sh\necho "fatal: not a git repository" >&2\nexit 128\n`);
    },
  },
  {
    how: shownWords("git can't say what isn't committed"),
    says: /status .* failed \(exit 128\): fatal: not a git repository/u,
    breaks: ({ root }: KeptRepo) => {
      rmSync(join(root, "../git/status.txt"));
    },
  },
  {
    how: shownWords("a file isn't committed"),
    says: /not committed.*\npackages\/one\/tests\/unit\/new\.test\.ts/u,
    breaks: ({ write }: KeptRepo) => {
      write("../git/status.txt", "?? packages/one/tests/unit/new.test.ts\0");
    },
  },
  {
    how: shownWords("its last record can't be read"),
    says: /tests\.json/u,
    breaks: ({ write }: KeptRepo) => {
      write("../records/tests.json", `{ "format": 99 }`);
    },
  },
];

describe("pnpm tests:kept, with its records in the repo", () => {
  it("doesn't take its own for a file that isn't committed", async () => {
    // Arrange
    const repo = repoOf();
    const words = [`${repo.root}/docs/tests`, repo.root].map((word) => toolArgSchema.parse(word));

    // Act
    const { exit } = await testsKept(repo, ...words);

    // Assert
    expect(exit).toBe("0");
    expect(repo.asked()).toContain(
      ":(top,literal,exclude)docs/tests/tests.json :(top,literal,exclude)docs/tests/landings\n",
    );
  });
});

describe("pnpm tests:kept, where it can't look", () => {
  it.each(REFUSALS)("exits 2 where $how, saying so, and writes nothing", async (refusal) => {
    // Arrange
    const { repo } = await afterFirst(landingLogged(SECOND, "slice-002 takes one out", ONE));
    refusal.breaks(repo);
    const before = recordsIn(repo);

    // Act
    const { exit, said, refused } = await testsKept(repo, ...wordsFor(repo));

    // Assert
    expect({ exit, said }).toStrictEqual({ exit: "2", said: "" });
    expect(refused).toMatch(refusal.says);
    expect(recordsIn(repo)).toStrictEqual(before);
  });

  it("exits 2 where no folder is named, and says to name one", async () => {
    // Arrange
    const repo = repoOf();

    // Act
    const { exit, refused } = await testsKept(repo);

    // Assert
    expect(exit).toBe("2");
    expect(refused).toContain("folder");
    expect(repo.asked()).toBe("");
  });

  it("exits 2 where no package has a Vitest config, and doesn't keep that there are none", async () => {
    // Arrange
    const repo = keptRepo();
    repo.landed(FIRST);

    // Act
    const { exit, refused } = await testsKept(repo, ...wordsFor(repo));

    // Assert
    expect(exit).toBe("2");
    expect(refused).toContain("Vitest config");
    expect([...recordsIn(repo).keys()]).toStrictEqual([]);
  });
});

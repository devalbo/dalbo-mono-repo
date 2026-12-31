import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import {
  ALIKE,
  conventionsOver,
  file,
  type Json,
  KEPT,
  packageAt,
  settings,
  runnerOf,
  TASKS,
} from "./conventionWorkspaces.ts";

/** Each way a package's TypeScript settings go their own way (src/convention/conventionTsconfig.ts, conventionReading.ts). */

/** What's said of `tools/saw`, its tsconfig.json `tsconfig`, beside `files`. */
const saidOf = async (tsconfig: Json, files: Parameters<typeof conventionsOver>[0]) => {
  const over = conventionsOver(
    { ...ALIKE, ...packageAt("tools/saw", tsconfig), ...files },
    runnerOf(TASKS, "here"),
  );
  const { lines } = await over.run();
  return lines.slice(0, -1);
};
const about = (...says: readonly Parameters<typeof shownWords>[0][]) =>
  says.map((each) => `✗ tools/saw/tsconfig.json: ${each}`);

const REFUSED = [
  {
    what: "an option looser than the shared one",
    tsconfig: { ...KEPT, compilerOptions: { target: "ES5", types: ["node"] } },
    says: ['sets target to "ES5", not the shared "ES2025"'],
  },
  {
    what: "a list with more in it",
    tsconfig: { ...KEPT, compilerOptions: { lib: ["ES2025", "DOM"] } },
    says: ['sets lib to ["ES2025","DOM"], not the shared ["ES2025"]'],
  },
  {
    what: "a flag of strict's off",
    tsconfig: { ...KEPT, compilerOptions: { noImplicitAny: false, strictNullChecks: true } },
    says: ["turns noImplicitAny off, which strict holds on"],
  },
  {
    what: "nothing extended",
    tsconfig: { include: ["src"], compilerOptions: { strict: false } },
    says: ["extends none of the shared files"],
  },
  {
    what: "something else extended",
    tsconfig: { ...KEPT, extends: ["../../shared.json", "../file/tsconfig.json", "@x/y.json"] },
    says: [
      "extends ../file/tsconfig.json, not one of the shared files",
      "extends @x/y.json, not one of the shared files",
    ],
  },
  {
    what: "a file of its own by a name that isn't judged",
    tsconfig: { ...KEPT, extends: "./mine.json" },
    says: ["extends ./mine.json, not one of the shared files"],
  },
  {
    what: "itself",
    tsconfig: { ...KEPT, extends: "./tsconfig" },
    says: ["extends ./tsconfig, not one of the shared files"],
  },
  {
    what: "less included",
    tsconfig: { ...KEPT, include: ["src/a.ts"] },
    says: ['includes ["src/a.ts"], not every package\'s ["src"]'],
  },
  {
    what: "no include",
    tsconfig: { extends: KEPT.extends },
    says: ['includes null, not every package\'s ["src"]'],
  },
  {
    what: "files left out, or named besides",
    tsconfig: { ...KEPT, exclude: ["src/a.ts"], files: ["b.ts"] },
    says: [
      'has exclude ["src/a.ts"], where include alone says what\'s checked',
      'has files ["b.ts"], where include alone says what\'s checked',
    ],
  },
];

describe("a package's tsconfig.json", () => {
  it.each(REFUSED)("is refused for $what", async ({ tsconfig, says }) => {
    // Act
    const said = await saidOf(tsconfig, {});

    // Assert
    expect(said).toStrictEqual(about(...says));
  });
});

describe("a package's tsconfig.json, let be", () => {
  it("may set what the shared file doesn't, or sets the same, whatever the order of a table's keys", async () => {
    // Arrange
    const paths = file("shared.json", { compilerOptions: { paths: { a: ["1"], b: ["2"] } } });
    const compilerOptions = { paths: { b: ["2"], a: ["1"] }, noImplicitAny: false, jsx: "react" };

    // Act
    const said = await saidOf({ ...KEPT, compilerOptions }, paths);

    // Assert
    expect(said).toStrictEqual([]);
  });

  it("may include what it likes where the repo has no one list", async () => {
    // Act
    const said = await saidOf(
      { extends: KEPT.extends, exclude: ["a.ts"] },
      settings({ include: null }),
    );

    // Assert
    expect(said).toStrictEqual([]);
  });

  it("is read with comments, and with lists' last commas", async () => {
    // Arrange
    const text = `{ // why
      /* "a": */ "extends": "../../shared.json",
      "include": ["src",],
      "compilerOptions": { "outDir": "//,]", },
    }`;

    // Act
    const said = await saidOf({}, { "tools/saw/tsconfig.json": shownWords(text) });

    // Assert
    expect(said).toStrictEqual([]);
  });
});

describe("a package's other tsconfigs", () => {
  it("are held to the shared file by way of its own, their include their own", async () => {
    // Arrange
    const build = {
      extends: "./tsconfig.json",
      include: ["b"],
      compilerOptions: { strict: false },
    };

    // Act
    const said = await saidOf(KEPT, file("tools/saw/tsconfig.build.json", build));

    // Assert
    expect(said).toStrictEqual([
      "✗ tools/saw/tsconfig.build.json: sets strict to false, not the shared true",
    ]);
  });

  it("have one of its own that isn't there said", async () => {
    // Act
    const said = await saidOf(
      KEPT,
      file("tools/saw/tsconfig.build.json", { extends: "./tsconfig.x.json" }),
    );

    // Assert
    expect(said).toStrictEqual([
      "✗ tools/saw/tsconfig.build.json: extends ./tsconfig.x.json, not one of the shared files",
    ]);
  });
});

describe("the shared files", () => {
  const NAMED = "@t/config/tsconfig.base.json";
  const IN_A_PACKAGE = {
    ...settings({
      tsconfigs: [NAMED, "@t/config/tsconfig.web.json"],
      include: null,
      sharedTasks: [],
    }),
    "pnpm-workspace.yaml": shownWords("packages:\n  - tools/*\n"),
    ...file("tools/config/package.json", { name: "@t/config" }),
    ...file("tools/config/tsconfig.base.json", { compilerOptions: { strict: true, lib: ["A"] } }),
    ...file("tools/config/tsconfig.web.json", {
      extends: "./tsconfig.base.json",
      compilerOptions: { lib: ["A", "B"] },
    }),
    ...packageAt("tools/file", { extends: NAMED }),
    ...file("tools/nameless/package.json", {}),
  };

  it("may be a package's, by its name, one on another, each package held to the one it extends", async () => {
    // Arrange
    const tsconfig = { extends: "@t/config/tsconfig.web.json", compilerOptions: { lib: ["A"] } };

    // Act
    const said = await saidOf(tsconfig, IN_A_PACKAGE);

    // Assert
    expect(said).toStrictEqual([
      ...about('sets lib to ["A"], not the shared ["A","B"]'),
      "  tasks: nothing said in config-conventions.json, not judged",
    ]);
  });
});

describe("a tsconfig in a folder of a package's", () => {
  it.each([
    { what: "one that sets an option its own way", at: "tests", strict: false, said: 1 },
    { what: "one as the shared file has it", at: "tests", strict: true, said: 0 },
    { what: "one in a fixture, made to fail", at: "fixtures/bad", strict: false, said: 0 },
  ])(
    "is judged by its options, and its include is its own: $what",
    async ({ at, strict, said }) => {
      // Arrange
      const path = `tools/saw/${at}/tsconfig.json`;
      const up = at
        .split("/")
        .map(() => "..")
        .join("/");
      const tsconfig = {
        extends: `${up}/../../shared.json`,
        include: ["x"],
        compilerOptions: { strict },
      };

      // Act
      const { lines } = await conventionsOver(
        { ...ALIKE, ...file(path, tsconfig) },
        runnerOf(TASKS, "here"),
      ).run();

      // Assert
      expect(lines.filter((line) => line.includes(path))).toHaveLength(said);
    },
  );
});

describe("the shared files, not as they should be", () => {
  it.each([
    {
      what: "isn't there",
      files: settings({ tsconfigs: ["shared.json", "gone.json"] }),
      line: "✗ gone.json: not there",
    },
    {
      what: "isn't JSON",
      files: { "shared.json": shownWords("{") },
      line: "✗ shared.json: not JSON",
    },
    {
      what: "extends itself, by way of another",
      files: {
        ...file("shared.json", { extends: "./b" }),
        ...file("b.json", { extends: "./shared" }),
      },
      line: "✗ shared.json: extends itself, by way of others",
    },
  ])("stop it, said once, where one $what", async ({ files, line }) => {
    // Act
    const { exit, lines } = await conventionsOver(
      { ...ALIKE, ...files },
      runnerOf(TASKS, "here"),
    ).run();

    // Assert
    expect({ exit, lines }).toStrictEqual({
      exit: 2,
      lines: [line, "config-by-convention ✗: not judged"],
    });
  });

  it("stop it for a package's own that can't be read", async () => {
    // Act
    const said = await saidOf({}, { "tools/saw/tsconfig.json": shownWords("[]") });

    // Assert
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^✗ tools\/saw\/tsconfig\.json: not as it should be: /u);
  });
});

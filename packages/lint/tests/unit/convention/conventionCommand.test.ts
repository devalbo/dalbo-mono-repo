// Copied from bfg-mono-repo, tooling/scripts/tests/packages/conventionCommand.test.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { configConventionsRun, USAGE } from "#src/packages/conventionCommand.ts";
import {
  BASE,
  BROKEN,
  CONVENTIONAL,
  EVERY,
  keptOf,
  packageAt,
  PUBLISHED,
  workspaceWith,
} from "./conventionWorkspaces.ts";

/**
 * config-by-convention over a workspace on disk (src/packages/convention*.ts; roadmap slice-254,
 * piece E): each package's tsconfigs and check scripts, and the root's react preset, against the
 * conventions and the approved list (the workspaces: conventionWorkspaces.ts).
 */

describe("config-by-convention, passing", () => {
  it("passes a workspace keeping every convention, a fixture's package left out", () => {
    // Act
    const report = configConventionsRun(["."], workspaceWith(CONVENTIONAL));

    // Assert
    expect(report).toStrictEqual({
      passed: true,
      lines: ["config-by-convention ✓: 5 packages, each by the conventions but the 0 approved"],
    });
  });
});

describe("config-by-convention, refusing", () => {
  it("refuses each convention broken and a row no package needs, and passes what's approved", () => {
    // Act
    const report = configConventionsRun([], workspaceWith(BROKEN));

    // Assert
    expect(report.lines).toStrictEqual([
      "✗ p/plain/tsconfig.json: sets strict to false, not the base's true",
      "✗ p/plain/tsconfig.json: turns noImplicitAny off, which strict holds on",
      "✗ p/plain: its typecheck script runs `tsc --noEmit`, not the convention's `tsc -p . --noEmit`",
      "✗ p/published/tsconfig.build.json: extends ./elsewhere.json, not one of typescript-config's presets",
      "✗ p/published: its pack script runs `pnpm pack`, not the convention's `rm -rf .check/pack && mkdir -p .check/pack && pnpm pack --pack-destination .check/pack --json > .check/pack/pack.json`",
      "✗ p/screens: the root's lint gives it the react preset, but its tsconfig.json doesn't extend the browser preset",
      "✗ tooling/config-conventions.approved.json approves @t/gone's lint as `oxlint .`, which no package differs by any more: remove its row",
      "✗ tooling/config-conventions.approved.json approves @t/gone's target, which no package differs by any more: remove its row",
      "config-by-convention ✗: 6 refused, 2 stale, of 5 packages",
    ]);
  });

  it("refuses a published package missing a script it needs", () => {
    // Arrange
    const { pack: _pack, ...rest } = PUBLISHED;

    // Act
    const report = configConventionsRun(
      [],
      workspaceWith({
        ...CONVENTIONAL,
        ...packageAt("p/published", { scripts: { ...EVERY, ...rest } }, { extends: BASE }),
      }),
    );

    // Assert
    expect(report.lines).toStrictEqual([
      "✗ p/published: no pack script, which every published package runs",
      "config-by-convention ✗: 1 refused, 0 stale, of 5 packages",
    ]);
  });
});

describe("config-by-convention, a react preset outside the browser preset", () => {
  it("passes one a row approves, and calls a row no package needs stale", () => {
    // Arrange
    const approved = {
      approved: [
        { kind: "preset", package: "@t/screens", why: "a test's", approvedBy: "a test" },
        { kind: "preset", package: "@t/gone", why: "a test's", approvedBy: "a test" },
      ],
    };

    // Act
    const report = configConventionsRun(
      [],
      workspaceWith({
        ...CONVENTIONAL,
        ...packageAt("p/screens", { private: true, scripts: EVERY }, { extends: BASE }),
        "tooling/config-conventions.approved.json": JSON.stringify(approved),
      }),
    );

    // Assert
    expect(report.lines).toStrictEqual([
      "✗ tooling/config-conventions.approved.json approves @t/gone's react preset outside the browser preset, which no package differs by any more: remove its row",
      "config-by-convention ✗: 0 refused, 1 stale, of 5 packages",
    ]);
  });
});

describe("config-by-convention, a package Vite builds", () => {
  it.each([
    {
      build: "vite build && tsc -p tsconfig.build.json --emitDeclarationOnly",
      lines: ["config-by-convention ✓: 5 packages, each by the conventions but the 0 approved"],
    },
    {
      build: PUBLISHED.build,
      lines: [
        "✗ p/published: its build script runs `tsc -p tsconfig.build.json`, not the convention's `vite build && tsc -p tsconfig.build.json --emitDeclarationOnly`",
        "config-by-convention ✗: 1 refused, 0 stale, of 5 packages",
      ],
    },
  ])("judges its build `$build` by Vite's library build", ({ build, lines }) => {
    // Arrange
    const files = {
      ...CONVENTIONAL,
      ...packageAt(
        "p/published",
        { scripts: { ...EVERY, ...PUBLISHED, build } },
        { extends: BASE },
      ),
      "p/published/vite.config.ts": "export default {};\n",
    };

    // Act
    const report = configConventionsRun([], workspaceWith(files));

    // Assert
    expect(report.lines).toStrictEqual(lines);
  });
});

describe("config-by-convention, the edges of what it reads", () => {
  it("reads presets setting no options, and a package with no scripts extending nothing", () => {
    // Arrange
    const files = {
      ...CONVENTIONAL,
      "packages/config/typescript-config/tsconfig.base.json": JSON.stringify({}),
      "packages/config/typescript-config/tsconfig.browser.json": JSON.stringify({
        extends: "./tsconfig.base.json",
      }),
      ...packageAt("p/bare", { private: true }, {}),
    };

    // Act
    const report = configConventionsRun([], workspaceWith(files));

    // Assert
    expect(report.lines).toStrictEqual([
      "✗ p/bare: no typecheck script, which every package runs",
      "✗ p/bare: no lint script, which every package runs",
      "✗ p/bare: no layer-rule script, which every package runs",
      "✗ p/bare: no no-old-repo-paths script, which every package runs",
      "✗ p/bare: no doc-links script, which every package runs",
      "config-by-convention ✗: 5 refused, 0 stale, of 6 packages",
    ]);
  });
});

describe("config-by-convention, unreadable", () => {
  it.each([
    {
      what: "no lint config",
      files: { "oxlint.config.ts": undefined },
      line: "✗ oxlint.config.ts: not found",
    },
    {
      what: "a lint config with no overrides",
      files: { "oxlint.config.ts": "export default { rules: {} };\n" },
      line: "✗ oxlint.config.ts: not a lint config with overrides",
    },
    {
      what: "no base preset",
      files: { "packages/config/typescript-config/tsconfig.base.json": undefined },
      line: "✗ packages/config/typescript-config/tsconfig.base.json: not found",
    },
    {
      what: "no browser preset",
      files: { "packages/config/typescript-config/tsconfig.browser.json": undefined },
      line: "✗ packages/config/typescript-config/tsconfig.browser.json: not found",
    },
    {
      what: "a package's tsconfig",
      files: { "p/plain/tsconfig.json": "{" },
      line: "✗ p/plain/tsconfig.json: unreadable",
    },
    {
      what: "no workspace file",
      files: { "pnpm-workspace.yaml": undefined },
      line: "✗ pnpm-workspace.yaml: not found",
    },
    {
      what: "an approved list it can't read",
      files: { "tooling/config-conventions.approved.json": "{" },
      line: "✗ tooling/config-conventions.approved.json: unreadable",
    },
  ])("refuses $what", ({ files, line }) => {
    // Act
    const report = configConventionsRun([], workspaceWith(keptOf({ ...CONVENTIONAL, ...files })));

    // Assert
    expect(report).toStrictEqual({ passed: false, lines: [line] });
  });
});

describe("config-by-convention, its arguments", () => {
  it("refuses more than one root", () => {
    // Act, Assert
    expect(configConventionsRun(["a", "b"], "/")).toStrictEqual({ passed: false, lines: [USAGE] });
  });
});

describe("config-by-convention, an Astro package (slice-421)", () => {
  it.each([
    {
      what: "a site Astro builds",
      files: { "p/published/astro.config.ts": "export default {};\n" },
      typecheck: "astro sync && tsc -p . --noEmit",
    },
    {
      what: "a package whose .astro files tsc checks",
      files: { "p/published/tsconfig.astro.json": "{}\n" },
      typecheck: "tsc -p . --noEmit && tsc -p tsconfig.astro.json --noEmit --runExternalCode",
    },
    {
      what: "a site with both",
      files: {
        "p/published/astro.config.ts": "export default {};\n",
        "p/published/tsconfig.astro.json": "{}\n",
      },
      typecheck:
        "astro sync && tsc -p . --noEmit && tsc -p tsconfig.astro.json --noEmit --runExternalCode",
    },
  ])("judges the typecheck of $what by its Astro files", ({ files, typecheck }) => {
    // Arrange
    const workspace = {
      ...CONVENTIONAL,
      ...packageAt(
        "p/published",
        { scripts: { ...EVERY, ...PUBLISHED, typecheck } },
        { extends: BASE },
      ),
      ...files,
    };

    // Act
    const report = configConventionsRun([], workspaceWith(workspace));

    // Assert
    expect(report.lines).toStrictEqual([
      "config-by-convention ✓: 5 packages, each by the conventions but the 0 approved",
    ]);
  });
});

describe("config-by-convention, a site Astro builds, its typecheck plain", () => {
  it("refuses it, naming the convention's", () => {
    // Arrange
    const workspace = {
      ...CONVENTIONAL,
      ...packageAt("p/published", { scripts: { ...EVERY, ...PUBLISHED } }, { extends: BASE }),
      "p/published/astro.config.ts": "export default {};\n",
    };

    // Act
    const report = configConventionsRun([], workspaceWith(workspace));

    // Assert
    expect(report.lines[0]).toBe(
      "✗ p/published: its typecheck script runs `tsc -p . --noEmit`, not the convention's `astro sync && tsc -p . --noEmit`",
    );
  });
});

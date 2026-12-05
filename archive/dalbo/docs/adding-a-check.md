# Adding a check

Take `doc-links` (linkinator over the package's markdown) as the example. Five steps; the first two
are the check itself.

## 1. The check

A check is a `Check` (`src/checks/types.ts`): a name, whether it takes file exceptions, and a `run`
that gets the package and returns what it found.

```ts
// src/checks/docLinks.ts
export const docLinks: Check = {
  name: "doc-links",
  takesFileExceptions: false,
  run: async (ctx, pkg) => {
    const output = await runToolSilently(ctx, pkg, "linkinator", ["docs", "--format", "json"]);
    await ctx.files.writeText(join(pkg.dir, REPORT), output.stdout);
    const report = parseReport(linkinatorReportSchema, output.stdout, "linkinator's report");
    const broken = report.links.filter((link) => link.state === "BROKEN").length;
    return { status: broken === 0 ? "pass" : "fail", counts: { broken }, reports: [REPORT] };
  },
};
```

- **Call the real tool** with `runTool` (shows its output) or `runToolSilently` (when you print the
  findings yourself). `toolPath` finds the binary in the package's `node_modules/.bin`, then the
  root's.
- **Keep the tool's report** in `.check/` and list it in `reports`. Parse it with a Zod schema in
  `src/schemas/toolReports.ts`, so a changed tool output is `REPORT_INVALID`, not a wrong count.
- **Decide pass or fail from the tool's exit code**, as the others do, unless the check has a
  threshold of its own (coverage's minimum).
- **Return counts worth trending**, not details.
- **Don't apply exceptions yourself** beyond the `pkg.fileExceptions` you're handed. `runCheck`
  handles whole-check exceptions, validation, timing and writing the result.

## 2. Register it

Add the name to `checkNameSchema` (`src/schemas/names.ts`) and the check to `CHECKS`
(`src/checks/registry.ts`). `CHECKS` is a `Record<CheckName, Check>`, so a name without a check is
a compile error. Add the moon target to `ALL_TASKS` in `src/cli/main.ts`.

## 3. Prove it can fail

Make a fixture package built to fail it: `tests/fixtures/doc-links/broken-link/`, with a
`package.json` (a name is enough) and the smallest content that fails, here a markdown file linking
to a missing page. Add a case to `MUST_FAIL` in `tests/fixtures.test.ts` with the counts it must
report:

```ts
{ check: "doc-links", fixture: "broken-link", counts: { broken: 1 } },
```

Fixtures aren't workspace or moon projects (`packages/*` is one level deep), so a fixture never
trips a real run. If the fixture needs lint to look the other way, the package's `lint` exception
for `tests/fixtures/**` already covers it.

## 4. Unit-test it with fakes

Test the check's logic against a fake `Context` (`tests/helpers/fakeContext.ts`): the tool's
arguments, how its report is read, pass and fail, a malformed report. The fixture test proves the
real tool fails; the unit tests cover every branch, to dalbo's 100%.

## 5. Wire it into moon

Add a task to the kind file it belongs in (`.moon/tasks/checks.yml` for every kind, or a new file
with its own `inheritedBy`):

```yaml
doc-links:
  command: "node"
  args: ["$workspaceRoot/packages/dalbo/bin/dalbo.ts", "run", "doc-links"]
  inputs: ["docs/**/*.md", "README.md", "/packages/dalbo/src/**/*"]
  outputs: [".check/doc-links.json", ".check/linkinator.json"]
```

- **Inputs** are everything the check reads, plus dalbo's source, so a change to the check reruns it.
- **Outputs** are the result file and the tool's report, so a cache hit replays both.
- `allowFailure` comes from the file's `taskOptions`.

Then run `pnpm check --force` and see the new task in the verdict and in `pnpm check:times`. If the
tool is new to the repo, it's a new dependency: pin it exactly, and get it approved first.

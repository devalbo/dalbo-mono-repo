# StrykerJS over `packages/codemods`: what it found, kept for slice-069b

By cl-rv1, 2026-12-30 and 31, for cl-ops1/1675. StrykerJS came out of building and reviewing on 2026-12-31T06:35:36.326Z (cl-ops1/1713), so this is where it stopped. The tests are finished by hand, for the candidate of 2026-12-30: devalbo, 2026-12-31T06:45:51.836Z, "yes, finish the codemods tests by hand and add it to the candidate".

- **First pass, at `df586cdcc`:** all eight parts of `cli`, `mentions`, `run` and `workspace`. 920 faults caught, 88 not, 3 ended by time and 1 by an error. `src/run/alone.ts` was left out, as it looks for other processes.
- **Tests written since:** on `slice-064b.gaps-2`, at `fa8a43f0d713c8d3ab27eb7b21aae4be969fd431`, from the candidate. 26 new cases, and two files' tests made stricter; no source changed. All pass.
- **Second pass, over those tests:** five parts of eight, where 36 were left and 8 are now. `mentions`, `run` and `workspace` weren't run again, so what the new tests catch there isn't known.
- **How long a part took:** 11 to 89 seconds for the five in `cli`; 1454 for `workspace`, and why wasn't looked into.

Each line: the file and line, `S` for survived, the kind of fault, what was there and what was planted.

## Left after the second pass

```text
===== again-cli-said
{'Killed': 118}
===== again-moving-refused
{'Killed': 87}
===== again-moving-said
{'Killed': 116}
===== again-cli-asked
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/\w+(?: \[\w+\])?: /u`
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\w+\]): /u`
{'Killed': 123, 'Survived': 2}
===== again-moving-asked
cli/moving/asked.ts:40 S ArrayDeclaration: `[]` -> `["Stryker was here"]`
cli/moving/asked.ts:67 S OptionalChaining: `NAMED.exec(values.name ?? "")?.groups` -> `NAMED.exec(values.name ?? "").groups`
cli/moving/asked.ts:67 S StringLiteral: `""` -> `"Stryker was here!"`
cli/moving/asked.ts:91 S StringLiteral: `""` -> `"Stryker was here!"`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/\w+(?: \[\w+\])?: /u`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\w+\]): /u`
{'Killed': 158, 'Survived': 6}
```

## Left after the first pass

`````text
===== mentions
mentions/inCode.ts:19 S StringLiteral: ``\$`` -> ````
mentions/inCode.ts:34 S MethodExpression: `file …` -> `file.getDescendantsOfKind(SyntaxKind.ObjectLiteralExpression).flatMap(`
mentions/inCode.ts:37 S MethodExpression: `each.getChildrenOfKind(SyntaxKind.Identifier).slice(0, 1)` -> `each.getChildrenOfKind(SyntaxKind.Identifier)`
mentions/inCode.ts:38 S ConditionalExpression: `key.getText() === name` -> `true`
mentions/inCode.ts:38 S EqualityOperator: `key.getText() === name` -> `key.getText() !== name`
mentions/inCode.ts:52 S ConditionalExpression: `node === undefined` -> `false`
mentions/inCode.ts:54 S ConditionalExpression: `node.getFirstAncestorByKind(SyntaxKind.JSDoc) !== undefined` -> `false`
mentions/inCode.ts:79 S ConditionalExpression: `!file.getFullText().includes(name)` -> `false`
mentions/inCode.ts:85 S MethodExpression: `all.filter(({ at }) => !edits.some(({ from, to }) => at <= to && at >= from - 1))` -> `all`
mentions/inCode.ts:85 S ArrowFunction: `({ from, to }) => at <= to && at >= from - 1` -> `() => undefined`
mentions/inCode.ts:85 S ConditionalExpression: `at <= to && at >= from - 1` -> `true`
mentions/inCode.ts:85 S ConditionalExpression: `at <= to && at >= from - 1` -> `false`
mentions/inCode.ts:85 S LogicalOperator: `at <= to && at >= from - 1` -> `at <= to || at >= from - 1`
mentions/inCode.ts:85 S ConditionalExpression: `at <= to` -> `true`
mentions/inCode.ts:85 S EqualityOperator: `at <= to` -> `at < to`
mentions/inCode.ts:85 S EqualityOperator: `at <= to` -> `at > to`
mentions/inCode.ts:85 S ConditionalExpression: `at >= from - 1` -> `true`
mentions/inCode.ts:85 S EqualityOperator: `at >= from - 1` -> `at > from - 1`
mentions/inCode.ts:85 S EqualityOperator: `at >= from - 1` -> `at < from - 1`
mentions/inCode.ts:85 S ArithmeticOperator: `from - 1` -> `from + 1`
mentions/inText.ts:33 S ConditionalExpression: `written !== undefined` -> `false`
mentions/inText.ts:37 S StringLiteral: `""` -> `"Stryker was here!"`
mentions/inText.ts:47 S ConditionalExpression: `text.includes("\0") || !says(text, file)` -> `false`
mentions/inText.ts:47 S LogicalOperator: `text.includes("\0") || !says(text, file)` -> `text.includes("\0") && !says(text, file)`
mentions/inText.ts:47 S ArrayDeclaration: `[]` -> `["Stryker was here"]`
mentions/inText.ts:51 S ArrayDeclaration: `[]` -> `["Stryker was here"]`
{'Killed': 98, 'Survived': 26}
===== run
run/askedWrongly.ts:8 S StringLiteral: `"what couldn't be read"` -> `""`
run/movedFiles.ts:40 S MethodExpression: `[...texts.keys()].filter((file) => isThere(root, file))` -> `[...texts.keys()]`
run/movedFiles.ts:40 S ArrayDeclaration: `[...texts.keys()]` -> `[]`
run/movedFiles.ts:40 S ArrowFunction: `(file) => isThere(root, file)` -> `() => undefined`
run/movedFiles.ts:41 S MethodExpression: `gone.filter((file) => moves.some(({ from }) => isUnder(file, from)))` -> `gone`
run/movedFiles.ts:41 S MethodExpression: `moves.some(({ from }) => isUnder(file, from))` -> `moves.every(({
  from
}) => isUnder(file, from))`
run/movedFiles.ts:57 S ArrowFunction: `({ file }) => file` -> `() => undefined`
run/renameRun.ts:38 S ArrowFunction: `(each) => each.file` -> `() => undefined`
run/runCodemod.ts:48 S MethodExpression: `asked.under.some((folder) => isUnder(pathAt(file), folder))` -> `asked.under.every(folder => isUnder(pathAt(file), folder))`
{'Killed': 161, 'Survived': 9}
===== workspace
workspace/codemodsFile.ts:22 S ObjectLiteral: `{ kind: "read", value: { names: [], pure: [] } }` -> `{}`
workspace/codemodsFile.ts:22 S StringLiteral: `"read"` -> `""`
workspace/codemodsFile.ts:22 S ObjectLiteral: `{ names: [], pure: [] }` -> `{}`
workspace/codemodsFile.ts:22 S ArrayDeclaration: `[]` -> `["Stryker was here"]`
workspace/codemodsFile.ts:22 S ArrayDeclaration: `[]` -> `["Stryker was here"]`
workspace/packageFolders.ts:14 S ArrowFunction: `(line) => /^\S/u.test(line)` -> `() => undefined`
workspace/packageFolders.ts:15 S ConditionalExpression: `next === -1` -> `true`
workspace/packageFolders.ts:15 S ConditionalExpression: `next === -1` -> `false`
workspace/packageFolders.ts:15 S EqualityOperator: `next === -1` -> `next !== -1`
workspace/packageFolders.ts:15 S UnaryOperator: `-1` -> `+1`
workspace/packageFolders.ts:15 S MethodExpression: `after.slice(0, next)` -> `after`
workspace/packageFolders.ts:22 S MethodExpression: `readdirSync(join(root, holder), { withFileTypes: true }) …` -> `readdirSync(join(root, holder), {
  withFileTypes: true
})`
workspace/packageFolders.ts:31 S ArrayDeclaration: `[]` -> `["Stryker was here"]`
workspace/packageFolders.ts:8 S Regex: `/^\s+-\s+["']?(?<glob>[^\s"'#]+)["']?\s*(?:#.*)?$/u` -> `/\s+-\s+["']?(?<glob>[^\s"'#]+)["']?\s*(?:#.*)?$/u`
workspace/packageFolders.ts:8 S Regex: `/^\s+-\s+["']?(?<glob>[^\s"'#]+)["']?\s*(?:#.*)?$/u` -> `/^\s+-\s+["']?(?<glob>[^\s"'#]+)["']?\s*(?:#.*)?/u`
workspace/packageFolders.ts:8 S Regex: `/^\s+-\s+["']?(?<glob>[^\s"'#]+)["']?\s*(?:#.*)?$/u` -> `/^\s+-\s["']?(?<glob>[^\s"'#]+)["']?\s*(?:#.*)?$/u`
workspace/project.ts:22 S BooleanLiteral: `true` -> `false`
{'Killed': 87, 'Survived': 17, 'RuntimeError': 1, 'Timeout': 3}
===== cli-asked
cli/asked.ts:86 S StringLiteral: `" "` -> `""`
cli/asked.ts:100 S ConditionalExpression: `fields.includes("codemod") && codemod !== undefined` -> `true`
cli/asked.ts:100 S LogicalOperator: `fields.includes("codemod") && codemod !== undefined` -> `fields.includes("codemod") || codemod !== undefined`
cli/asked.ts:100 S ConditionalExpression: `codemod !== undefined` -> `true`
cli/asked.ts:100 S StringLiteral: `""` -> `"Stryker was here!"`
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/\w+(?: \[\w+\])?: /u`
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w(?: \[\w+\])?: /u`
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\W+(?: \[\w+\])?: /u`
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\w+\]): /u`
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\w\])?: /u`
cli/asked.ts:109 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\W+\])?: /u`
cli/asked.ts:109 S StringLiteral: `""` -> `"Stryker was here!"`
cli/asked.ts:14 S Regex: `/^(?<most>\d+),(?<tellFrom>\d+)$/u` -> `/(?<most>\d+),(?<tellFrom>\d+)$/u`
cli/asked.ts:14 S Regex: `/^(?<most>\d+),(?<tellFrom>\d+)$/u` -> `/^(?<most>\d+),(?<tellFrom>\d+)/u`
{'Killed': 111, 'Survived': 14}
===== cli-said
cli/said.ts:100 S StringLiteral: `"|"` -> `""`
{'Killed': 117, 'Survived': 1}
===== moving-asked
cli/moving/asked.ts:29 S ConditionalExpression: `path === ""` -> `false`
cli/moving/asked.ts:29 S StringLiteral: `""` -> `"Stryker was here!"`
cli/moving/asked.ts:40 S ArrayDeclaration: `[]` -> `["Stryker was here"]`
cli/moving/asked.ts:49 S StringLiteral: `"each --from has its --to, two paths from the root, and it goes somewhere else, and not into it` -> `""`
cli/moving/asked.ts:67 S OptionalChaining: `NAMED.exec(values.name ?? "")?.groups` -> `NAMED.exec(values.name ?? "").groups`
cli/moving/asked.ts:67 S StringLiteral: `""` -> `"Stryker was here!"`
cli/moving/asked.ts:70 S StringLiteral: `""` -> `"Stryker was here!"`
cli/moving/asked.ts:79 S StringLiteral: `"--file is a file's path from the root, --name a name or a type's member with a dot, and --to a` -> `""`
cli/moving/asked.ts:91 S StringLiteral: `""` -> `"Stryker was here!"`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/\w+(?: \[\w+\])?: /u`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w(?: \[\w+\])?: /u`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\W+(?: \[\w+\])?: /u`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\w+\]): /u`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\w\])?: /u`
cli/moving/asked.ts:96 S Regex: `/^\w+(?: \[\w+\])?: /u` -> `/^\w+(?: \[\W+\])?: /u`
cli/moving/asked.ts:96 S StringLiteral: `""` -> `"Stryker was here!"`
{'Killed': 148, 'Survived': 16}
===== moving-said
cli/moving/movedSaid.ts:72 S ConditionalExpression: `dependsOn.length > 0` -> `true`
cli/moving/movedSaid.ts:72 S EqualityOperator: `dependsOn.length > 0` -> `dependsOn.length >= 0`
{'Killed': 114, 'Survived': 2}
===== moving-refused
cli/moving/refused.ts:26 S ArrowFunction: `({ file }) => file` -> `() => undefined`
cli/moving/refused.ts:39 S StringLiteral: `"codemod: nothing's changed, since a file is there already, or two would go to one place"` -> `""`
cli/moving/refused.ts:75 S StringLiteral: `"codemod: nothing's changed, since these are imported from outside in a way that the new packag` -> `""`
{'Killed': 84, 'Survived': 3}
`````

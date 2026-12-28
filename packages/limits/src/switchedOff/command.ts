import { countsInOrder, shownWords } from "dalbo-brands";
import { type PortsAt, readJson } from "#src/ports.ts";
import {
  type CheckReport,
  failing,
  type FolderPath,
  folderPathSchema,
  unable,
} from "#src/report.ts";
import { switchedOffIn } from "./found.ts";
import { switchedOffJudged } from "./judged.ts";
import { categoriesHeld, rulesOffIn } from "./rulesOff.ts";
import {
  type HeldSource,
  heldSourceSchema,
  lintConfigSchema,
  SWITCHED_OFF_LIST,
  type SwitchedOffFound,
  switchedOffListSchema,
} from "./switchedOff.contract.ts";

/**
 * switched-off-checks, `node packages/limits/bin/switchedOff.ts [<root>]` (slice-040): each comment that switches a check
 * off in a package's code or the root's own, and each rule an oxlint config of ours turns off, against the root's list.
 */

export const USAGE = shownWords("usage: node packages/limits/bin/switchedOff.ts [<root>] [--json]");

/** An oxlint config as its own file gives it, loaded: a TypeScript one is run, as oxlint runs it. */
export type ConfigAt = (root: FolderPath, file: HeldSource["file"]) => Promise<unknown>;

/** Code of a package, its tests' too, or at the root: not the archive's, nor a document's. */
const CODE = /^(?:packages\/.+|[^/]+)\.[cm]?[jt]sx?$/u;
/** oxlint's own names for one, and ours: `oxlint.config.ts`, `.oxlintrc.json`, `nakedTypes/oxlint.json`. */
const CONFIG = /^(?:packages\/(?:.+\/)?)?\.?oxlint(?:rc)?(?:\.[\w-]+)*\.(?:jsonc?|[cm]?[jt]s)$/u;
const ROOTS_OWN = "oxlint.config.ts";

interface ReadSoFar {
  readonly found: readonly SwitchedOffFound[];
  /** Why something couldn't be read, or is as no row allows. */
  readonly wrong: CheckReport["lines"];
  /** A category lowered: found, and no row could let it by. */
  readonly counts: CheckReport["counts"];
  /** 2 where it couldn't be read, 1 where it could and is as no row allows. */
  readonly exit: CheckReport["exit"];
}

const inConfig = async (
  root: FolderPath,
  source: HeldSource,
  configAt: ConfigAt,
): Promise<ReadSoFar> => {
  const { file } = source;
  const loaded = await configAt(root, file).then(
    (value) => lintConfigSchema.safeParse(value),
    () => null,
  );
  if (loaded?.success !== true) {
    const why = loaded?.error.issues.map(({ path, message }) => `${path.join(" ")} ${message}`);
    return {
      found: [],
      wrong: [
        shownWords(
          `✗ ${file}: not read as an oxlint config: ${why?.join("; ") ?? "it couldn't be loaded, and one in JSON may have no comments"}`,
        ),
      ],
      counts: [],
      exit: 2,
    };
  }
  const rules = rulesOffIn(loaded.data, source);
  const held = file === ROOTS_OWN ? categoriesHeld(loaded.data) : null;
  return {
    found: rules.is === "read" ? rules.found : [],
    wrong: [
      ...(rules.is === "read" ? [] : rules.report.lines),
      ...(held?.exit === 1 ? held.lines : []),
    ],
    counts: held?.counts ?? [],
    exit: rules.is === "read" ? (held?.exit ?? 0) : rules.report.exit,
  };
};

/** What was judged, after what's wrong with what it was judged from: 1 for a category lowered, 2 where something couldn't be read. */
const withWrong = (
  judged: CheckReport,
  { wrong, counts }: Pick<ReadSoFar, "wrong" | "counts">,
  couldLook: boolean,
): CheckReport => {
  if (wrong.length === 0) return judged;
  const lines = [
    ...wrong,
    ...(judged.exit === 0
      ? [shownWords("switched-off-checks ✗: not judged, till what's above is put right")]
      : judged.lines),
  ];
  return couldLook ? failing(lines, countsInOrder([...judged.counts, ...counts])) : unable(lines);
};

export const switchedOffRun = async (
  argv: readonly unknown[],
  portsAt: PortsAt,
  configAt: ConfigAt,
): Promise<CheckReport> => {
  if (argv.length > 1) return unable([USAGE]);
  const root = folderPathSchema.parse(argv[0] ?? ".");
  const { readText, listPaths } = portsAt(root);
  const paths = listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const list = readJson(readText, SWITCHED_OFF_LIST, switchedOffListSchema);
  if (list.kind === "unusable") return unable([shownWords(`✗ ${list.why}`)]);
  if (!paths.some((path) => path === ROOTS_OWN))
    return unable([shownWords(`✗ ${ROOTS_OWN}: not there, and its categories are held`)]);

  const sourcesOf = (which: RegExp) =>
    paths
      .filter((path) => which.test(path))
      .map((file) => heldSourceSchema.parse({ file, text: readText(file) }));
  const code = sourcesOf(CODE).map((source) => ({ source, said: switchedOffIn(source) }));
  const configSources = sourcesOf(CONFIG);
  const configs = await Promise.all(
    configSources.map((source) => inConfig(root, source, configAt)),
  );
  /** Those that aren't code: a TypeScript one is held with the code. One that can't be read is said by `wrong`. */
  const jsonConfigs = configSources.map(({ file }) => file).filter((file) => !CODE.test(file));
  const judged = switchedOffJudged({
    found: [
      ...code.flatMap(({ said }) => (said.is === "read" ? said.found : [])),
      ...configs.flatMap(({ found }) => found),
    ],
    list: list.value,
    held: [...code.map(({ source }) => source.file), ...jsonConfigs],
    read: [
      ...code.flatMap(({ source, said }) => (said.is === "read" ? [source.file] : [])),
      ...jsonConfigs,
    ],
  });
  const wrong = [
    ...code.flatMap(({ said }) => (said.is === "read" ? [] : said.report.lines)),
    ...configs.flatMap((one) => one.wrong),
  ];
  const couldLook =
    code.every(({ said }) => said.is === "read") && configs.every(({ exit }) => exit < 2);
  return withWrong(judged, { wrong, counts: configs.flatMap(({ counts }) => counts) }, couldLook);
};

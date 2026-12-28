import { z } from "zod";
import { devCheckTypeSchema } from "./checkList.contract.ts";
import { checkCommandSchema, type QuickStep } from "./checkWords.contract.ts";
import { CHECK_ROWS } from "./checksOf.ts";
import {
  checkedPackageSchema,
  checkNameFoundSchema,
  type DevCheckPlaces,
  devCheckPlacesSchema,
  type DevCheckProblems,
  scriptNameFoundSchema,
  scriptTextSchema,
} from "./devCheck.contract.ts";
import { heldToEveryPackage, heldToForms } from "./moonForms.ts";

/**
 * What this repo's own files say of its checks (slice-038a, Design 3 and 8): package.json's scripts, moon's files, and
 * dev-checks.json. Moon's are read by their text, as nothing here reads YAML: `moonForms.ts` has
 * the forms known, and any other is refused, so a check is never missed for how it's written.
 */

type Names = Parameters<DevCheckProblems>[0];
const textSchema = z.string();
type Text = z.output<typeof textSchema>;

/** Each file's text by its path from the root: package.json, dev-checks.json, moon.yml, `.moon/tasks/`'s and each package's. */
export type DevCheckFiles = Readonly<Record<Text, Text>>;

const textAt = (files: DevCheckFiles, file: Text) => {
  const text = files[file];
  if (text === undefined) throw new Error(`${file} isn't there`);
  return text;
};
const sharedIn = (files: DevCheckFiles) =>
  Object.entries(files)
    .filter(([file]) => file.startsWith(".moon/tasks/"))
    .map(([file, text]) => heldToForms(file, text));
/** The root's moon.yml, and each package's, by its folder's name. */
const ownIn = (files: DevCheckFiles) => [
  {
    name: checkedPackageSchema.parse("root"),
    text: heldToForms("moon.yml", textAt(files, "moon.yml")),
  },
  ...Object.entries(files).flatMap(([file, text]) => {
    const name = /^packages\/(?<name>[^/]+)\/moon\.yml$/u.exec(file)?.groups?.["name"];
    return name === undefined
      ? []
      : [{ name: checkedPackageSchema.parse(name), text: heldToForms(file, text) }];
  }),
];

/** The lines under a key at the left, up to the next one. */
const under = (text: Text, key: "tasks" | "inheritedBy" | "workspace") =>
  new RegExp(String.raw`^${key}:\n(?<body>(?:(?: .*|#.*|)(?:\n|$))*)`, "mu").exec(text)?.groups?.[
    "body"
  ] ?? "";

/** The tasks under `tasks:`, each with what's written in it; one in a comment isn't one. */
const bodiesIn = (text: Text) =>
  under(text, "tasks")
    .split(/^ {2}(?=[^\s#])/mu)
    .slice(1)
    .map((body) => ({ name: checkNameFoundSchema.parse(body.split(":", 1)[0]), body }));

const tasksIn = (text: Text) => bodiesIn(text).map(({ name }) => name);

/** Whether a task runs anything, by its command as written: `noop` first is moon's word for nothing; null, it says none. */
const runsIn = (body: Text) => {
  const command = /^ {4}(?:command|script): "\s*(?<first>[^\s"]*)/mu.exec(body)?.groups?.["first"];
  return command === undefined ? null : command !== "noop" && command !== "";
};

/** A list on its key's own line, `tags: ["library"]`, the key as far in as it's said; null where it isn't there. */
const listIn = (text: Text, key: "tags" | "  tags" | "    include" | "    exclude") => {
  const line = new RegExp(String.raw`^${key}:(?<list>.*)$`, "mu").exec(text)?.groups?.["list"];
  if (line === undefined) return null;
  const list = /^\s*(?<list>\[[^\]]*\])\s*(?:#.*)?$/u.exec(line)?.groups?.["list"];
  if (list === undefined)
    throw new Error(`moon's ${key.trim()} isn't written as this reads it, ["one", "two"]: ${line}`);
  return new Set(z.array(z.string()).parse(JSON.parse(list)));
};

/** Which packages' tags bring a shared file's tasks: moon has other ways to say it, and none is guessed at. */
const forTags = (shared: Text) => {
  const tags = listIn(under(shared, "inheritedBy"), "  tags");
  if (tags === null)
    throw new Error("a file of .moon/tasks/ doesn't say by which tags it's inherited");
  return tags;
};

/** The shared tasks a package gets, each with what's written in it: by its tags, less what it leaves out. */
const inheritedBy = (own: Text, shared: readonly Text[]) => {
  const tags = [...(listIn(own, "tags") ?? [])];
  const workspace = under(own, "workspace");
  if (/^ {4}rename:/mu.test(workspace))
    throw new Error("a task renamed by a package isn't read here");
  const include = listIn(workspace, "    include");
  const exclude = listIn(workspace, "    exclude");
  return shared
    .filter((text) => {
      const wanted = forTags(text);
      return tags.some((tag) => wanted.has(tag));
    })
    .flatMap((text) => bodiesIn(text))
    .filter(({ name }) => (include === null || include.has(name)) && exclude?.has(name) !== true);
};

/**
 * What a package runs: each task whose command, its own or else the shared one's its tags bring, is there and isn't `noop`.
 * moon passes one with neither, with nothing run (tried, 2026-12-23): a package's that only adds inputs once its tag is lost,
 * or a shared one turned off for all (cl-rp1/443#1). What a command then does isn't looked at.
 */
const runBy = (own: Text, shared: readonly Text[]) => {
  const runs = new Map<unknown, ReturnType<typeof runsIn>>();
  for (const { name, body } of [...inheritedBy(own, shared), ...bodiesIn(own)])
    runs.set(name, runsIn(body) ?? runs.get(name) ?? null);
  return new Set([...runs].filter(([, does]) => does === true).map(([name]) => name));
};

/** The packages that run a task, by moon's files, by name. */
const packagesWith = (files: DevCheckFiles) => {
  const shared = sharedIn(files);
  const runs = ownIn(files).map(({ name, text }) => ({ name, tasks: runBy(text, shared) }));
  return (task: QuickStep | (typeof CHECK_ROWS)[number]["name"]) =>
    runs
      .filter(({ tasks }) => tasks.has(task))
      .map(({ name }) => name)
      .toSorted();
};

/** Where a step `quick` takes that's no check runs (slice-047g): read from moon's files each time, and kept nowhere. */
export const stepPlacesIn = (files: DevCheckFiles, step: QuickStep) => packagesWith(files)(step);

/** Where each check runs, by moon's files, one that runs nowhere left out. dev-checks.json is this. */
export const placesIn = (files: DevCheckFiles): DevCheckPlaces => {
  const withTask = packagesWith(files);
  return devCheckPlacesSchema.parse(
    Object.fromEntries(
      CHECK_ROWS.map(({ name: check }) => [check, withTask(check)] as const).filter(
        ([, names]) => names.length > 0,
      ),
    ),
  );
};

/** `stress`'s script in the one form it's read in, whole: with `|| true` after it, or `echo` before, it would still name its task. */
const STRESS =
  /^node packages\/vitest-preset\/bin\/checkRun\.ts stress -- moon run (?<tasks>[\w-]+:[\w-]+(?: [\w-]+:[\w-]+)*) --$/u;
/** What `stress`'s script has moon run, each without its package: none, where it's in any other form. */
const namedIn = (script: Text) =>
  (STRESS.exec(script)?.groups?.["tasks"]?.split(" ") ?? []).map((word) =>
    checkNameFoundSchema.parse(word.slice(word.lastIndexOf(":") + 1)),
  );

const WORKSPACE = ".moon/workspace.yml";
const KEPT = "dev-checks.json";
/**
 * dev-checks.json as kept. A name the list hasn't is passed over where moon's files have it too, as it's then said to be in
 * no list, and beside the rest: so a check renamed in the list alone has every problem named. Any other is refused here.
 */
const keptIn = (files: DevCheckFiles, tasks: ReadonlySet<unknown>): DevCheckPlaces => {
  const kept = z.record(z.string(), z.unknown()).parse(JSON.parse(textAt(files, KEPT)));
  const listed = Object.entries(kept).filter(
    ([name]) => devCheckTypeSchema.safeParse(name).success || !tasks.has(name),
  );
  const { data, error } = devCheckPlacesSchema.safeParse(Object.fromEntries(listed));
  if (data === undefined) throw new Error(`${KEPT}: ${z.prettifyError(error)}`);
  return data;
};

const scriptsSchema = z.object({ scripts: z.record(z.string(), z.string()) });
const OURS: ReadonlySet<unknown> = new Set(checkCommandSchema.options);

/** Every name of a check the files have, by where it's written. */
export const devCheckNamesIn = (files: DevCheckFiles): Names => {
  heldToEveryPackage(WORKSPACE, textAt(files, WORKSPACE));
  const { scripts } = scriptsSchema.parse(JSON.parse(textAt(files, "package.json")));
  const tasks = [...sharedIn(files), ...ownIn(files).map(({ text }) => text)].flatMap((text) =>
    tasksIn(text),
  );
  const written = (name: Text) => scriptTextSchema.parse(scripts[name]);
  return {
    rows: CHECK_ROWS,
    scripts: {
      check: written("check"),
      "check:all": written("check:all"),
      quick: written("quick"),
      daily: written("daily"),
    },
    stress: namedIn(written("stress")),
    tasks,
    placesNow: placesIn(files),
    placesKept: keptIn(files, new Set(tasks)),
    otherMoonScripts: Object.entries(scripts)
      .filter(([name, script]) => !OURS.has(name) && /\bmoon\b/u.test(script))
      .map(([name]) => scriptNameFoundSchema.parse(name)),
  };
};

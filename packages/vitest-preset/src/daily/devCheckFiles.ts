import { freeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { devCheckTypeSchema } from "./checkList.contract.ts";
import {
  checkCommandSchema,
  type CheckCommandWord,
  type QuickStep,
} from "./checkWords.contract.ts";
import { CHECK_ROWS } from "./checksOf.ts";
import {
  checkedPackageSchema,
  checkNameFoundSchema,
  type DevCheckNames,
  type DevCheckPlaces,
  devCheckPlacesSchema,
  ownTaskCommandSchema,
  scriptNameFoundSchema,
  scriptTextSchema,
} from "./devCheck.contract.ts";
import {
  heldToEveryPackage,
  heldToForms,
  moonPathSchema,
  type MoonText,
  moonTextSchema,
} from "./moonForms.ts";

/**
 * What this repo's own files say of its checks (slice-038a, Design 3 and 8): package.json's scripts, moon's files, and
 * dev-checks.json. Moon's are read by their text, as nothing here reads YAML: `moonForms.ts` has
 * the forms known, and any other is refused, so a check is never missed for how it's written.
 */

type OwnTaskCommand = z.input<typeof ownTaskCommandSchema>;
const filesSchema = z.array(z.tuple([moonPathSchema, moonTextSchema]));
type Files = ReadonlyMap<Inferred<typeof moonPathSchema>, MoonText>;
/** Each file's text by its path from the root: package.json, dev-checks.json, moon.yml, `.moon/tasks/`'s and each package's. */
export type DevCheckFiles = Readonly<
  Record<z.input<typeof moonPathSchema>, z.input<typeof moonTextSchema>>
>;
const filesIn = (files: DevCheckFiles): Files => new Map(filesSchema.parse(Object.entries(files)));

const MOON = moonPathSchema.parse("moon.yml");
const WORKSPACE = moonPathSchema.parse(".moon/workspace.yml");
const KEPT = moonPathSchema.parse("dev-checks.json");
const MANIFEST = moonPathSchema.parse("package.json");

const textAt = (files: Files, file: Inferred<typeof moonPathSchema>) => {
  const text = files.get(file);
  if (text === undefined) throw new Error(`${file} isn't there`);
  return text;
};
const sharedIn = (files: Files) =>
  [...files]
    .filter(([file]) => file.startsWith(".moon/tasks/"))
    .map(([file, text]) => heldToForms(file, text));
/** The root's moon.yml, and each package's, by its folder's name. */
const ownIn = (files: Files) => [
  { name: checkedPackageSchema.parse("root"), text: heldToForms(MOON, textAt(files, MOON)) },
  ...[...files].flatMap(([file, text]) => {
    const name = /^packages\/(?<name>[^/]+)\/moon\.yml$/u.exec(file)?.groups?.name;
    return name === undefined
      ? []
      : [{ name: checkedPackageSchema.parse(name), text: heldToForms(file, text) }];
  }),
];

/** The lines under a key at the left, up to the next one. */
const under = (text: MoonText, key: "tasks" | "inheritedBy" | "workspace") => {
  const section = new RegExp(String.raw`^${key}:\n(?<body>(?:(?: .*|#.*|)(?:\n|$))*)`, "mu");
  return moonTextSchema.parse(section.exec(text)?.groups?.body ?? "");
};

/** The tasks under `tasks:`, each with what's written in it; one in a comment isn't one. */
const bodiesIn = (text: MoonText) =>
  under(text, "tasks")
    .split(/^ {2}(?=[^\s#])/mu)
    .slice(1)
    .map((body) => ({
      name: checkNameFoundSchema.parse(body.split(":", 1)[0]),
      body: moonTextSchema.parse(body),
    }));

const tasksIn = (text: MoonText) => bodiesIn(text).map(({ name }) => name);

type TaskName = Inferred<typeof checkNameFoundSchema>;
/** Whether a task runs anything, by its command as written: `noop` first is moon's word for nothing; null, it says none. */
const runsIn = (body: MoonText) => {
  const command = /^ {4}(?:command|script): "\s*(?<first>[^\s"]*)/mu.exec(body)?.groups?.first;
  return command === undefined ? null : command !== "noop" && command !== "";
};

const namesSchema = z.array(freeText("a tag, or a task's name, in one of moon's lists"));
/** A list on its key's own line, `tags: ["library"]`, the key as far in as it's said; null where it isn't there. */
const listIn = (text: MoonText, key: "tags" | "  tags" | "    include" | "    exclude") => {
  const line = new RegExp(String.raw`^${key}:(?<list>.*)$`, "mu").exec(text)?.groups?.list;
  if (line === undefined) return null;
  const list = /^\s*(?<list>\[[^\]]*\])\s*(?:#.*)?$/u.exec(line)?.groups?.list;
  if (list === undefined)
    throw new Error(`moon's ${key.trim()} isn't written as this reads it, ["one", "two"]: ${line}`);
  return new Set(namesSchema.parse(JSON.parse(list)));
};

/** Which packages' tags bring a shared file's tasks: moon has other ways to say it, and none is guessed at. */
const forTags = (shared: MoonText) => {
  const tags = listIn(under(shared, "inheritedBy"), "  tags");
  if (tags === null)
    throw new Error("a file of .moon/tasks/ doesn't say by which tags it's inherited");
  return tags;
};

const isIn = (list: Iterable<Inferred<typeof namesSchema>[number]>, name: TaskName) =>
  [...list].some((one) => String(one) === String(name));
/** The shared tasks a package gets, each with what's written in it: by its tags, less what it leaves out. */
const inheritedBy = (own: MoonText, shared: readonly MoonText[]) => {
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
    .filter(({ name }) => (include === null || isIn(include, name)) && !isIn(exclude ?? [], name));
};

/**
 * What a package runs: each task whose command, its own or else the shared one's its tags bring, is there and isn't `noop`.
 * moon passes one with neither, with nothing run (tried, 2026-12-23): a package's that only adds inputs once its tag is lost,
 * or a shared one turned off for all (cl-rp1/443#1). What a command then does isn't looked at.
 */
const runBy = (own: MoonText, shared: readonly MoonText[]) => {
  const runs = new Map<TaskName, ReturnType<typeof runsIn>>();
  for (const { name, body } of [...inheritedBy(own, shared), ...bodiesIn(own)])
    runs.set(name, runsIn(body) ?? runs.get(name) ?? null);
  return new Set([...runs].filter(([, does]) => does === true).map(([name]) => name));
};

/** The packages that run a task, by moon's files, by name. */
const packagesWith = (files: Files) => {
  const shared = sharedIn(files);
  const runs = ownIn(files).map(({ name, text }) => ({ name, tasks: runBy(text, shared) }));
  return (task: QuickStep | (typeof CHECK_ROWS)[number]["name"]) => {
    const asked = checkNameFoundSchema.parse(task);
    return runs
      .filter(({ tasks }) => tasks.has(asked))
      .map(({ name }) => name)
      .toSorted();
  };
};

/** Where a step `quick` takes that's no check runs (slice-047g): read from moon's files each time, and kept nowhere. */
export const stepPlacesIn = (
  files: DevCheckFiles,
  step: QuickStep,
): readonly Inferred<typeof checkedPackageSchema>[] => packagesWith(filesIn(files))(step);

const placesOfAll = (files: Files): DevCheckPlaces => {
  const withTask = packagesWith(files);
  const places = CHECK_ROWS.map(({ name }) => ({ name, runsIn: withTask(name) }));
  const somewhere = places.filter((place) => place.runsIn.length > 0);
  return devCheckPlacesSchema.parse(
    Object.fromEntries(somewhere.map((place) => [place.name, place.runsIn])),
  );
};
/** Where each check runs, by moon's files, one that runs nowhere left out. dev-checks.json is this. */
export const placesIn = (files: DevCheckFiles): DevCheckPlaces => placesOfAll(filesIn(files));

/** A script that names its own task, in the one form it's read in, whole: with `|| true` after it, or `echo` before, it would still name it. */
const OWN_TASK =
  /^node packages\/vitest-preset\/bin\/checkRun\.ts (?<command>e2e|stress) -- moon run (?<tasks>[\w-]+:[\w-]+(?: [\w-]+:[\w-]+)*) --$/u;
const namesTasksSchema = z.object({
  command: ownTaskCommandSchema,
  tasks: freeText("the tasks a script names, a space between"),
});
/** What such a script has moon run, each without its package: none, where it's in any other form, or its run goes by another's name. */
const namedIn = (command: OwnTaskCommand, script: Inferred<typeof scriptTextSchema>) => {
  const { data } = namesTasksSchema.safeParse(OWN_TASK.exec(script)?.groups);
  const tasks = data?.command === command ? data.tasks.split(" ") : [];
  return tasks.map((word) => checkNameFoundSchema.parse(word.slice(word.lastIndexOf(":") + 1)));
};

const keptSchema = z.record(freeText("a check's name, as it was kept"), z.json());
/**
 * dev-checks.json as kept. A name the list hasn't is passed over where moon's files have it too, as it's then said to be in
 * no list, and beside the rest: so a check renamed in the list alone has every problem named. Any other is refused here.
 */
const keptIn = (files: Files, tasks: ReadonlySet<TaskName>): DevCheckPlaces => {
  const kept = keptSchema.parse(JSON.parse(textAt(files, KEPT)));
  const isTask = (name: z.input<typeof checkNameFoundSchema>) => {
    const found = checkNameFoundSchema.safeParse(name);
    return found.success && tasks.has(found.data);
  };
  const listed = Object.entries(kept).filter(
    ([name]) => devCheckTypeSchema.safeParse(name).success || !isTask(name),
  );
  const { data, error } = devCheckPlacesSchema.safeParse(Object.fromEntries(listed));
  if (data === undefined) throw new Error(`${KEPT}: ${z.prettifyError(error)}`);
  return data;
};

const scriptsSchema = z.object({
  scripts: z.record(freeText("a script's name"), freeText("a script, as it's written")),
});

/** Every name of a check the files have, by where it's written. */
export const devCheckNamesIn = (given: DevCheckFiles): DevCheckNames => {
  const files = filesIn(given);
  heldToEveryPackage(WORKSPACE, textAt(files, WORKSPACE));
  const { scripts } = scriptsSchema.parse(JSON.parse(textAt(files, MANIFEST)));
  const tasks = [...sharedIn(files), ...ownIn(files).map(({ text }) => text)].flatMap((text) =>
    tasksIn(text),
  );
  const written = (name: CheckCommandWord) =>
    scriptTextSchema.parse(Object.entries(scripts).find(([one]) => one === name)?.[1]);
  return {
    rows: CHECK_ROWS,
    scripts: {
      check: written("check"),
      "check:all": written("check:all"),
      quick: written("quick"),
      daily: written("daily"),
    },
    ownTasks: { e2e: namedIn("e2e", written("e2e")), stress: namedIn("stress", written("stress")) },
    tasks,
    placesNow: placesOfAll(files),
    placesKept: keptIn(files, new Set(tasks)),
    otherMoonScripts: Object.entries(scripts)
      .filter(
        ([name, script]) => !checkCommandSchema.safeParse(name).success && /\bmoon\b/u.test(script),
      )
      .map(([name]) => scriptNameFoundSchema.parse(name)),
  };
};

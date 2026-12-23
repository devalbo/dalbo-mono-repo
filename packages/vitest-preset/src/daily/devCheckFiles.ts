import { z } from "zod";
import {
  checkedPackageSchema,
  checkNameFoundSchema,
  DEV_CHECK_TYPES,
  type DevCheckPlaces,
  devCheckPlacesSchema,
  devCheckTypeSchema,
  type DevCheckProblems,
  scriptNameFoundSchema,
  scriptTextSchema,
} from "./devCheck.contract.ts";
import { DAILY_TASKS } from "./kinds.ts";
import { heldToForms } from "./moonForms.ts";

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

/** What a task runs, as written: `noop` is moon's word for nothing, and null is a task that only adds to a shared one. */
const commandIn = (body: Text) =>
  /^ {4}(?:command|script): *"?(?<command>[^"\n]*)/mu.exec(body)?.groups?.["command"] ?? null;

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

/** The shared tasks a package gets: by its tags, less what it leaves out. */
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
    .flatMap((text) => tasksIn(text))
    .filter((task) => (include === null || include.has(task)) && exclude?.has(task) !== true);
};

/**
 * What a package runs: a task its tags bring, or one of its own with a command. One that only adds inputs to a shared task
 * runs nothing once the tag is lost, and moon passes it all the same (tried, 2026-12-23), so it isn't counted.
 */
const runBy = (own: Text, shared: readonly Text[]) => {
  const runs = new Set<unknown>(inheritedBy(own, shared));
  for (const { name, body } of bodiesIn(own)) {
    const command = commandIn(body);
    if (command === "noop") runs.delete(name);
    else if (command !== null) runs.add(name);
  }
  return runs;
};

/** Where each check runs, by moon's files, one that runs nowhere left out. dev-checks.json is this. */
export const placesIn = (files: DevCheckFiles): DevCheckPlaces => {
  const shared = sharedIn(files);
  const runs = ownIn(files).map(({ name, text }) => ({ name, tasks: runBy(text, shared) }));
  return devCheckPlacesSchema.parse(
    Object.fromEntries(
      DEV_CHECK_TYPES.map(
        (check) =>
          [
            check,
            runs
              .filter(({ tasks }) => tasks.has(check))
              .map(({ name }) => name)
              .toSorted(),
          ] as const,
      ).filter(([, names]) => names.length > 0),
    ),
  );
};

/** What a script has moon run, by the names after `moon run`, each without its package. */
const namedIn = (script: Text) =>
  (/\bmoon\s+(?:run|exec)\s(?<rest>.*)/u.exec(script)?.groups?.["rest"] ?? "")
    .split(/\s+/u)
    .filter((word) => word.includes(":"))
    .map((word) => checkNameFoundSchema.parse(word.slice(word.lastIndexOf(":") + 1)));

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
const OURS: ReadonlySet<unknown> = new Set(["check", "check:all", "daily", "stress"]);

/** All `devCheckProblems` is given, from the files. */
export const devCheckNamesIn = (files: DevCheckFiles): Names => {
  const { scripts } = scriptsSchema.parse(JSON.parse(textAt(files, "package.json")));
  const tasks = [...sharedIn(files), ...ownIn(files).map(({ text }) => text)].flatMap((text) =>
    tasksIn(text),
  );
  const allScript = scriptTextSchema.parse(scripts["check:all"]);
  return {
    scripts: {
      check: namedIn(textSchema.parse(scripts["check"])),
      "check:all": namedIn(allScript),
      daily: Object.values(DAILY_TASKS).map((task) => checkNameFoundSchema.parse(task)),
      stress: namedIn(textSchema.parse(scripts["stress"])),
    },
    tasks,
    placesNow: placesIn(files),
    placesKept: keptIn(files, new Set(tasks)),
    allScript,
    otherMoonScripts: Object.entries(scripts)
      .filter(([name, script]) => !OURS.has(name) && /\bmoon\s+(?:run|exec)\b/u.test(script))
      .map(([name]) => scriptNameFoundSchema.parse(name)),
  };
};

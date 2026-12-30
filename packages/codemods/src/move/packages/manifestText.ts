import { posix } from "node:path";
import type { RepoPath } from "dalbo-limits";
import { z } from "zod";
import type { Entry } from "#src/move/imports/entry.ts";
import type { Moved } from "#src/move/plan/moved.ts";
import type { Text } from "#src/sweeps/code.ts";
import type { Depends } from "./dependsOn.ts";
import { exportsByName, type Manifest, type PackageAt } from "./packageAt.ts";

/** A package's `package.json` once everything's moved (slice-064b, Designs 5 and 7). */

/** What changes in one. */
export interface Changes {
  readonly depends: readonly Depends[];
  /** Entries it has to have, whichever it has already. */
  readonly entries: readonly Entry[];
  /** `exports` follows a file of its own that moves within it. */
  readonly moved: Moved;
}

const pathIn = ({ folder }: PackageAt, file: RepoPath): Text => `./${posix.relative(folder, file)}`;

type Listed = Manifest["dependencies"];

const sorted = (listed: Listed): Listed =>
  Object.fromEntries(Object.entries(listed).toSorted(([one], [other]) => (one < other ? -1 : 1)));

const addedTo = (list: Depends["in"], depends: readonly Depends[]): Listed =>
  Object.fromEntries(
    depends.filter((each) => each.in === list).map(({ name, version }) => [name, version]),
  );

/** Its two lists, with what's new in the one it goes in, and out of the other; one with nothing in it is left out. */
const listsWith = (
  { dependencies, devDependencies }: Manifest,
  depends: readonly Depends[],
): Partial<Pick<Manifest, Depends["in"]>> => {
  const inCode = addedTo("dependencies", depends);
  const dev = Object.entries(devDependencies).filter(([name]) => !(name in inCode));
  const lists = {
    dependencies: sorted({ ...dependencies, ...inCode }),
    devDependencies: sorted({
      ...Object.fromEntries(dev),
      ...addedTo("devDependencies", depends),
    }),
  };
  return Object.fromEntries(
    Object.entries(lists).filter(([, list]) => Object.keys(list).length > 0),
  );
};

const missingIn = (by: PackageAt, entries: readonly Entry[]): readonly Entry[] =>
  entries.filter(({ name }) => !by.entries.has(name));

type Exports = ReturnType<typeof exportsByName>;

/** `exports` as it's written, each condition of it too, with the entries it hasn't after. */
const exportsWith = (by: PackageAt, missing: readonly Entry[]): Exports => ({
  ...exportsByName(by.manifest.exports),
  ...Object.fromEntries(missing.map(({ name, file }) => [name, pathIn(by, file)])),
});

/** A string as JSON writes it, quotes and all. */
const STRING = /"(?:[^"\\]|\\.)*"/gu;

/** What moved within it, by the path it's named by in `exports`: each looked up once by where it was, as one may go to where another's been. */
const followed = (by: PackageAt, text: Text, moved: Moved): Text => {
  const goes = new Map(
    by.exported.map((file) => [
      JSON.stringify(pathIn(by, file)),
      JSON.stringify(pathIn(by, moved.get(file) ?? file)),
    ]),
  );
  return text.replaceAll(STRING, (said) => goes.get(said) ?? said);
};

/** All of one, whatever it has, in the order it's written. */
const wholeSchema = z.looseObject({});

/** Null where nothing in it changes. */
export const manifestText = (by: PackageAt, { depends, entries, moved }: Changes): Text | null => {
  const missing = missingIn(by, entries);
  const isAdded = depends.length > 0 || missing.length > 0;
  const text = isAdded
    ? `${JSON.stringify(
        {
          ...wholeSchema.parse(JSON.parse(by.text)),
          ...(missing.length > 0 ? { exports: exportsWith(by, missing) } : {}),
          ...listsWith(by.manifest, depends),
        },
        null,
        2,
      )}\n`
    : by.text;
  const now = followed(by, text, moved);
  return now === by.text ? null : now;
};

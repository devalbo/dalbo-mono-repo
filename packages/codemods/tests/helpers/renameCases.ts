import type { Files, Source } from "./onFiles.ts";

/** What `rename` is given, and what each file is after (slice-064b, Designs 1 to 3). `trial.ts` has compiled each, before and after, with TypeScript itself. */

export const FILE = "packages/a/src/keeping.ts";
const INDEX = "packages/a/src/index.ts";
const USE = "packages/a/src/use.ts";
const FAR = "packages/b/src/far.ts";

export interface RenameCase {
  readonly title: Source;
  /** A member's type, or null for what the file declares at its top. */
  readonly of: Source | null;
  readonly name: Source;
  readonly to: Source;
  readonly files: Files;
  /** The files that change, whole. The rest are as they were. */
  readonly after: Files;
}

const KEEPING = "export interface Keeping {\n  readonly opened: number;\n}\n";
const KEPT = "export interface Keeping {\n  readonly openedFor: number;\n}\n";
const MEMBER = { of: "Keeping", name: "opened", to: "openedFor" };
const TOP = { of: null, name: "opened", to: "openedFor" };

export const RENAMED: readonly RenameCase[] = [
  {
    ...TOP,
    title: "an export used by ./, by #src/ and by its package's name",
    files: {
      [FILE]: "export const opened = 1;\n",
      [INDEX]: 'export { opened } from "./keeping.ts";\n',
      [USE]: 'import { opened } from "./keeping.ts";\nexport const one = opened + 1;\n',
      "packages/a/src/deep/use.ts":
        'import { opened } from "#src/keeping.ts";\nexport const two = opened + 2;\n',
      [FAR]: 'import { opened } from "a";\nexport const three = opened + 3;\n',
    },
    after: {
      [FILE]: "export const openedFor = 1;\n",
      [INDEX]: 'export { openedFor } from "./keeping.ts";\n',
      [USE]: 'import { openedFor } from "./keeping.ts";\nexport const one = openedFor + 1;\n',
      "packages/a/src/deep/use.ts":
        'import { openedFor } from "#src/keeping.ts";\nexport const two = openedFor + 2;\n',
      [FAR]: 'import { openedFor } from "a";\nexport const three = openedFor + 3;\n',
    },
  },
  {
    ...TOP,
    title: "one given on twice, to the last that uses it",
    files: {
      [FILE]: "export const opened = 1;\n",
      "packages/a/src/onward.ts": 'export { opened } from "./keeping.ts";\n',
      [INDEX]: 'export { opened } from "./onward.ts";\n',
      [FAR]: 'import { opened } from "a";\nexport const three = opened + 3;\n',
    },
    after: {
      [FILE]: "export const openedFor = 1;\n",
      "packages/a/src/onward.ts": 'export { openedFor } from "./keeping.ts";\n',
      [INDEX]: 'export { openedFor } from "./onward.ts";\n',
      [FAR]: 'import { openedFor } from "a";\nexport const three = openedFor + 3;\n',
    },
  },
  {
    ...TOP,
    title: "one given on by a name of its own, which it keeps",
    files: {
      [FILE]: "export const opened = 1;\n",
      [INDEX]: 'export { opened as chosen } from "./keeping.ts";\n',
      [FAR]: 'import { chosen } from "a";\nexport const three = chosen + 3;\n',
    },
    after: {
      [FILE]: "export const openedFor = 1;\n",
      [INDEX]: 'export { openedFor as chosen } from "./keeping.ts";\n',
    },
  },
  {
    ...TOP,
    title: "one imported by a name of its own, which it keeps",
    files: {
      [FILE]: "export const opened = 1;\n",
      [USE]: 'import { opened as mine } from "./keeping.ts";\nexport const one = mine + 1;\n',
    },
    after: {
      [FILE]: "export const openedFor = 1;\n",
      [USE]: 'import { openedFor as mine } from "./keeping.ts";\nexport const one = mine + 1;\n',
    },
  },
  {
    ...TOP,
    title: "one that isn't exported, and not another file's of that name",
    files: {
      [FILE]: "const opened = 1;\nexport const one = opened + 1;\n",
      [USE]: "const opened = 2;\nexport const two = opened + 1;\n",
    },
    after: { [FILE]: "const openedFor = 1;\nexport const one = openedFor + 1;\n" },
  },
  {
    ...TOP,
    title: "not a name inside a function that hides it",
    files: {
      [FILE]:
        "export const opened = 1;\nexport const f = (opened: number) => opened;\nexport const g = () => opened;\n",
    },
    after: {
      [FILE]:
        "export const openedFor = 1;\nexport const f = (opened: number) => opened;\nexport const g = () => openedFor;\n",
    },
  },
  {
    ...TOP,
    title: "a key that's written out, the same after as before",
    files: {
      [FILE]: "export const opened = 1;\n",
      [USE]: 'import { opened } from "./keeping.ts";\nexport const row = { opened };\n',
    },
    after: {
      [FILE]: "export const openedFor = 1;\n",
      [USE]:
        'import { openedFor } from "./keeping.ts";\nexport const row = { opened: openedFor };\n',
    },
  },
  {
    ...MEMBER,
    title: "a member that's read, given in an object, and taken apart",
    files: {
      [FILE]: KEEPING,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nexport const read = (k: Keeping) => k.opened;\nexport const made: Keeping = { opened: 1 };\nexport const apart = ({ opened }: Keeping) => opened;\n',
    },
    after: {
      [FILE]: KEPT,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nexport const read = (k: Keeping) => k.openedFor;\nexport const made: Keeping = { openedFor: 1 };\nexport const apart = ({ openedFor: opened }: Keeping) => opened;\n',
    },
  },
  {
    ...MEMBER,
    title: "a member, and not the same name on another type",
    files: {
      [FILE]: KEEPING,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nexport interface Other {\n  readonly opened: number;\n}\nexport const both = (k: Keeping, o: Other) => k.opened + o.opened;\n',
    },
    after: {
      [FILE]: KEPT,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nexport interface Other {\n  readonly opened: number;\n}\nexport const both = (k: Keeping, o: Other) => k.openedFor + o.opened;\n',
    },
  },
  {
    ...MEMBER,
    title: "a member taken apart and then used, where the file has something else of the new name",
    files: {
      [FILE]: KEEPING,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nconst openedFor = 5;\nexport const other = openedFor + 1;\nexport const read = (k: Keeping) => {\n  const { opened } = k;\n  return opened + other;\n};\n',
    },
    after: {
      [FILE]: KEPT,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nconst openedFor = 5;\nexport const other = openedFor + 1;\nexport const read = (k: Keeping) => {\n  const { openedFor: opened } = k;\n  return opened + other;\n};\n',
    },
  },
  {
    ...MEMBER,
    title: "a member taken apart by a name of its own, which it keeps",
    files: {
      [FILE]: KEEPING,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nconst openedFor = 5;\nexport const other = openedFor + 1;\nexport const read = (k: Keeping) => {\n  const { opened: mine } = k;\n  return mine + other;\n};\n',
    },
    after: {
      [FILE]: KEPT,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nconst openedFor = 5;\nexport const other = openedFor + 1;\nexport const read = (k: Keeping) => {\n  const { openedFor: mine } = k;\n  return mine + other;\n};\n',
    },
  },
  {
    ...MEMBER,
    title: "a member taken apart and given again, by its new name to its own type alone",
    files: {
      [FILE]: KEEPING,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nexport const again = (k: Keeping): Keeping => {\n  const { opened } = k;\n  return { opened };\n};\nexport const plain = ({ opened }: Keeping) => ({ opened });\n',
    },
    after: {
      [FILE]: KEPT,
      [USE]:
        'import type { Keeping } from "./keeping.ts";\nexport const again = (k: Keeping): Keeping => {\n  const { openedFor: opened } = k;\n  return { openedFor: opened };\n};\nexport const plain = ({ openedFor: opened }: Keeping) => ({ opened });\n',
    },
  },
];

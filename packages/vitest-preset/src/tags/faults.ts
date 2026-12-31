import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { isOfAPair, placeOf, typeByFolder, typeWordSchema } from "./places.ts";
import {
  lineNumberSchema,
  type RetiredTag,
  SEVERAL,
  TAG_GROUPS,
  type TagGroup,
  tagGroupSchema,
  type Tagged,
  type TagFault,
  type TagFaults,
  TEST_ID_FORMS,
  type TestFile,
  testTagSchema,
} from "./tags.contract.ts";

/** What's wrong with the tags that are written, over every file (slice-031f, TAG-04). */

type Written = Tagged["tags"][number];
type Tag = Written["tag"];

const tagValueSchema = defaultBranded("TagValue", z.string()).schema();
/** A tag's two halves: its group, null where there's no such group, and its value, empty where it has none. */
interface TagCut {
  readonly group: TagGroup | null;
  readonly value: Inferred<typeof tagValueSchema>;
}

/** A tag's group and value, cut at its first `:`. */
export const cut = (tag: Tag): TagCut => {
  const [group, ...value] = tag.split(":");
  return {
    group: tagGroupSchema.safeParse(group).data ?? null,
    value: tagValueSchema.parse(value.join(":")),
  };
};

export const isTestId = ({ tag }: Written): boolean => cut(tag).group === "test-id";
/** The row that ended a tag: it whole, or every one of its group. */
export const retiredBy = (tag: Tag, retired: readonly RetiredTag[]): RetiredTag | undefined => {
  const [group] = tag.split(":");
  return retired.find(({ was }) => [String(tag), group].includes(was));
};

const ON_ITS_OWN: ReadonlySet<Tagged["on"]> = new Set<Tagged["on"]>([
  "scenario",
  "examples",
  "test",
]);

/** One thing that carries tags: what it's under, outermost first, and the first test under it, if it isn't one. */
interface Carrying extends Tagged {
  readonly above: readonly Tagged[];
  readonly firstUnder: Tagged | undefined;
}
const carryingIn = (tagged: readonly Tagged[]): readonly Carrying[] =>
  tagged.map((one, index) => ({
    ...one,
    above: tagged
      .slice(0, index)
      // A test is never above another, though both may be on their describe's line.
      .filter(({ on, line }) => on !== "test" && one.under.includes(line)),
    firstUnder: tagged
      .slice(index + 1)
      .find(({ on, under }) => ON_ITS_OWN.has(on) && under.includes(one.line)),
  }));

/** A test ID, and where it's written. */
type IdWritten = Written & { readonly file: TestFile };
/** The IDs met so far: gives the one met before with the same tag, or keeps this as the first. */
const idsMet = () => {
  const met = new Map<Tag, IdWritten>();
  return (id: IdWritten) => {
    const first = met.get(id.tag);
    if (first === undefined) met.set(id.tag, id);
    return first;
  };
};

/** What a tag is judged by: what carries it, those before it on the same way down, and the IDs met so far. */
interface Judged {
  readonly written: Written;
  readonly carrying: Carrying;
  readonly before: readonly Written[];
  readonly firstWith: ReturnType<typeof idsMet>;
}
type Found = Pick<TagFault, "code" | "also"> | null;
const found = (code: TagFault["code"], also: TagFault["also"]): Found => ({ code, also });

/** The type a test is of: as it's tagged, or its folder's. */
const typeOf = ({ carrying, before }: Judged) => {
  const said = [...before, ...carrying.tags].map(({ tag }) => cut(tag));
  const tagged = typeWordSchema.safeParse(said.find(({ group }) => group === "test-type")?.value);
  return tagged.data ?? typeByFolder(carrying.file);
};

/** The form a test's ID has: a feature's, a shared test's, or its type's. */
const formOf = (judged: Judged) => {
  const place = placeOf(judged.carrying.file);
  if (place === "features") return TEST_ID_FORMS.feature;
  return TEST_ID_FORMS[place === "shared-test" ? "shared" : typeOf(judged)];
};

const idFault = (judged: Judged): Found => {
  const { written, carrying, firstWith } = judged;
  const { file, on, firstUnder } = carrying;
  if (!ON_ITS_OWN.has(on)) {
    return found("ID_TWICE", firstUnder === undefined ? null : { file, line: firstUnder.line });
  }
  const first = firstWith({ ...written, file });
  if (first !== undefined) return found("ID_TWICE", { file: first.file, line: first.line });
  return formOf(judged).test(cut(written.tag).value) ? null : found("ID_OF_ANOTHER_TYPE", null);
};

const typeFault = ({ carrying: { file }, written }: Judged): Found => {
  if (placeOf(file) === "shared-test") return found("TYPE_IN_SHARED_TEST", null);
  const strict = file.includes("/tests/unit/") && String(cut(written.tag).value) !== "unit";
  return strict ? found("TYPE_IN_UNIT_FOLDER", null) : null;
};

/** What's wrong with a tag whatever its group: it has ended, there's none such, or it's said twice. */
const saidFault = (
  { written, carrying, before }: Judged,
  retired: readonly RetiredTag[],
): Found => {
  // Asked first: one that has ended may be out of the list, and what took its place is what helps.
  if (retiredBy(written.tag, retired) !== undefined) return found("TAG_RETIRED", null);
  if (!testTagSchema.safeParse(written.tag).success) return found("TAG_NOT_KNOWN", null);
  const { group } = cut(written.tag);
  const said = SEVERAL.some((each) => each === group)
    ? undefined
    : before.find(({ tag }) => cut(tag).group === group);
  return said === undefined
    ? null
    : found("TAG_SAID_TWICE", { file: carrying.file, line: said.line });
};

const joinsFault = ({ carrying: { file } }: Judged): Found =>
  isOfAPair(file) ? null : found("PAIR_OUT_OF_PLACE", null);

/** The first tag of a group among those of what's given. */
const firstOf = (group: TagGroup, carriers: readonly Tagged[]): Written | undefined =>
  carriers.flatMap(({ tags }) => tags).find(({ tag }) => cut(tag).group === group);

/** One that waits to be built is run, and one that's blocked never is, so a test has one of them (slice-041, Design 1). */
const besideBlocked = (file: TestFile, other: Written | undefined): Found =>
  other === undefined ? null : found("NOT_BUILT_AND_BLOCKED", { file, line: other.line });

/** `not-built:` is a scenario's, or an `Examples`'. */
const notBuiltFault = ({ carrying }: Judged): Found => {
  const { file, on, above } = carrying;
  if (on !== "scenario" && on !== "examples") return found("NOT_BUILT_OUT_OF_PLACE", null);
  return besideBlocked(file, firstOf("blocked-by", [...above, carrying]));
};
/** Under one that waits to be built. Where both are on one thing, or this is above it, the other says so. */
const blockedFault = ({ carrying: { file, above } }: Judged): Found =>
  besideBlocked(file, firstOf("not-built", above));

/** The groups that have a rule of their own, but for `command`, whose is the catalog. */
const FAULT_OF: ReadonlyMap<TagCut["group"], (judged: Judged) => Found> = new Map<
  TagGroup,
  (judged: Judged) => Found
>([
  ["test-id", idFault],
  ["test-type", typeFault],
  ["blocked-by", blockedFault],
  ["not-built", notBuiltFault],
  ["joins", joinsFault],
]);
const commandFault = ({ written }: Judged, commands: Parameters<TagFaults>[1]): Found => {
  const known = TAG_GROUPS.command.safeParse(cut(written.tag).value).data;
  return known === undefined || commands.has(known) ? null : found("COMMAND_NOT_KNOWN", null);
};

/** What's wrong with a tag by its own group's rule. */
const groupFault = (judged: Judged, commands: Parameters<TagFaults>[1]): Found => {
  const { group } = cut(judged.written.tag);
  if (group === "command") return commandFault(judged, commands);
  return FAULT_OF.get(group)?.(judged) ?? null;
};

/**
 * Each test of a pair that names none, by itself or by what it's under. A file of them with no test read at all is one too, at its
 * first line: its tests go by a name this doesn't know, as `import { it as check }` gives them.
 */
const pairNotNamed = (file: TestFile, carriers: readonly Carrying[]): readonly TagFault[] => {
  if (!isOfAPair(file)) return [];
  const tests = carriers.filter(({ on }) => on === "test");
  const lines =
    tests.length === 0 && file.endsWith(".test.ts")
      ? [lineNumberSchema.parse(1)]
      : tests
          .filter(
            ({ above, tags }) =>
              ![...above.flatMap((one) => one.tags), ...tags].some(
                ({ tag }) => cut(tag).group === "joins",
              ),
          )
          .map(({ line }) => line);
  return lines.map((line) => ({ code: "PAIR_NOT_NAMED", file, line, tag: null, also: null }));
};

/** What's wrong with each tag of one thing that carries them, by `faultOf`. */
const faultsOn = (
  carrying: Carrying,
  faultOf: (judged: Omit<Judged, "firstWith">) => Found,
): readonly TagFault[] => {
  const above = carrying.above.flatMap(({ tags }) => tags);
  return carrying.tags.flatMap((written, index) => {
    const before = [...above, ...carrying.tags.slice(0, index)];
    const fault = faultOf({ written, carrying, before });
    return fault === null
      ? []
      : [{ ...fault, file: carrying.file, line: written.line, tag: written.tag }];
  });
};

export const tagFaults: TagFaults = (files, commands, retired) => {
  const firstWith = idsMet();
  /** The first thing wrong with a tag. An ID is met only where nothing else is wrong before it. */
  const faultOf = (asked: Omit<Judged, "firstWith">): Found => {
    const judged = { ...asked, firstWith };
    return saidFault(judged, retired) ?? groupFault(judged, commands);
  };
  const inOrder = [...files].toSorted(([one], [other]) => (one < other ? -1 : 1));
  return inOrder.flatMap(([file, read]): readonly TagFault[] => {
    if (read.is === "does-not-parse") {
      const line = read.line ?? lineNumberSchema.parse(1);
      return [{ code: "FILE_NOT_PARSED", file, line, tag: null, also: null }];
    }
    const carriers = carryingIn(read.tagged);
    const wrong = carriers.flatMap((carrying) => faultsOn(carrying, faultOf));
    const notRead = read.notRead.map((line): TagFault => ({
      code: "TAG_NOT_READ",
      file,
      line,
      tag: null,
      also: null,
    }));
    return [...wrong, ...notRead, ...pairNotNamed(file, carriers)].toSorted(
      (one, other) => one.line - other.line,
    );
  });
};

import { isOfAPair, placeOf, typeByFolder, typeWordSchema } from "./places.ts";
import {
  lineNumberSchema,
  type RetiredTag,
  SEVERAL,
  TAG_GROUPS,
  type Tagged,
  type TagFault,
  type TagFaults,
  tagGroupSchema,
  TEST_ID_FORMS,
  type TestFile,
  testTagSchema,
} from "./tags.contract.ts";

/** What's wrong with the tags that are written, over every file (slice-031f, TAG-04). */

type Written = Tagged["tags"][number];
type Tag = Written["tag"];

/** A tag's group and value, cut at its first `:`. */
export const cut = (tag: Tag) => {
  const at = tag.indexOf(":");
  return at === -1
    ? { group: tag, value: "" }
    : { group: tag.slice(0, at), value: tag.slice(at + 1) };
};
export const isTestId = ({ tag }: Written): boolean => cut(tag).group === "test-id";
/** The row that ended a tag: it whole, or every one of its group. */
export const retiredBy = (tag: Tag, retired: readonly RetiredTag[]): RetiredTag | undefined =>
  retired.find(({ was }) => [tag, cut(tag).group].some((said) => said === String(was)));

const ON_ITS_OWN: readonly Tagged["on"][] = ["scenario", "examples", "test"];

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
      .find(({ on, under }) => ON_ITS_OWN.includes(on) && under.includes(one.line)),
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
const found = (code: TagFault["code"], also: TagFault["also"] = null): Found => ({ code, also });

/** The type a test is of: as it's tagged, or its folder's. */
const typeOf = ({ carrying, before }: Judged) => {
  const said = [...before, ...carrying.tags].map(({ tag }) => cut(tag));
  const tagged = typeWordSchema.safeParse(said.find(({ group }) => group === "test-type")?.value);
  return tagged.data ?? typeByFolder(carrying.file);
};

const idFault = (judged: Judged): Found => {
  const { written, carrying, firstWith } = judged;
  const { file, on, firstUnder } = carrying;
  if (!ON_ITS_OWN.includes(on)) {
    return found("ID_TWICE", firstUnder === undefined ? null : { file, line: firstUnder.line });
  }
  const first = firstWith({ ...written, file });
  if (first !== undefined) return found("ID_TWICE", { file: first.file, line: first.line });
  const place = placeOf(file);
  const form =
    place === "features" ? "feature" : place === "shared-test" ? "shared" : typeOf(judged);
  return TEST_ID_FORMS[form].test(cut(written.tag).value) ? null : found("ID_OF_ANOTHER_TYPE");
};

const typeFault = ({ carrying: { file }, written }: Judged): Found => {
  if (placeOf(file) === "shared-test") return found("TYPE_IN_SHARED_TEST");
  const strict = file.includes("/tests/unit/") && cut(written.tag).value !== "unit";
  return strict ? found("TYPE_IN_UNIT_FOLDER") : null;
};

/** The first thing wrong with a tag. */
const faultOf = (
  judged: Judged,
  commands: Parameters<TagFaults>[1],
  retired: readonly RetiredTag[],
): Found => {
  const { written, carrying, before } = judged;
  // Asked first: one that has ended may be out of the list, and what took its place is what helps.
  if (retiredBy(written.tag, retired) !== undefined) return found("TAG_RETIRED");
  if (!testTagSchema.safeParse(written.tag).success) return found("TAG_NOT_KNOWN");
  const { group, value } = cut(written.tag);
  const said = SEVERAL.some((each) => each === group)
    ? undefined
    : before.find(({ tag }) => cut(tag).group === group);
  if (said !== undefined) return found("TAG_SAID_TWICE", { file: carrying.file, line: said.line });
  if (group === "test-id") return idFault(judged);
  if (group === "test-type") return typeFault(judged);
  if (group === "joins" && !isOfAPair(carrying.file)) return found("PAIR_OUT_OF_PLACE");
  const known = TAG_GROUPS.command.safeParse(value).data;
  return group === "command" && known !== undefined && !commands.has(known)
    ? found("COMMAND_NOT_KNOWN")
    : null;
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

export const tagFaults: TagFaults = (files, commands, retired) => {
  const firstWith = idsMet();
  const inOrder = [...files].toSorted(([one], [other]) => (one < other ? -1 : 1));
  return inOrder.flatMap(([file, read]): readonly TagFault[] => {
    if (read.is === "does-not-parse") {
      const line = read.line ?? lineNumberSchema.parse(1);
      return [{ code: "FILE_NOT_PARSED", file, line, tag: null, also: null } as const];
    }
    const carriers = carryingIn(read.tagged);
    const wrong = carriers.flatMap((carrying) =>
      carrying.tags.flatMap((written, index) => {
        const before = [
          ...carrying.above.flatMap(({ tags }) => tags),
          ...carrying.tags.slice(0, index),
        ];
        const fault = faultOf({ written, carrying, before, firstWith }, commands, retired);
        return fault === null ? [] : [{ ...fault, file, line: written.line, tag: written.tag }];
      }),
    );
    const notRead = read.notRead.map(
      (line) => ({ code: "TAG_NOT_READ", file, line, tag: null, also: null }) as const,
    );
    return [...wrong, ...notRead, ...pairNotNamed(file, carriers)].toSorted(
      (one, other) => one.line - other.line,
    );
  });
};
export const groupOf = (tag: Tag) => tagGroupSchema.safeParse(cut(tag).group).data;

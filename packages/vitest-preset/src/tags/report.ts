import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { cut, isTestId, retiredBy } from "./faults.ts";
import { placeOf } from "./places.ts";
import {
  countSchema,
  reportLineSchema,
  RETIRED,
  type RetiredTag,
  TAG_GROUPS,
  type TagFault,
  tagGroupSchema,
  type TagsReport,
  type TestPlace,
  testPlaceSchema,
} from "./tags.contract.ts";

/** What the check of the tags says, and its exit (slice-031f, TAG-11). */

const FOLDER: Readonly<Record<TestPlace, ShownWords>> = {
  features: shownWords("docs/dalbo/features/"),
  tests: shownWords("tests/"),
  "shared-test": shownWords("shared-test/"),
};

const oneOf = (words: readonly ShownWords[]) =>
  shownWords(`${words.slice(0, -1).join(", ")} or ${words.at(-1)}`);
const groups = oneOf(tagGroupSchema.options.map((group) => shownWords(group)));

/** What a tag not in the list might have been: its group's values, or the groups. */
const whatThereIs = (tag: NonNullable<TagFault["tag"]>): ShownWords => {
  const { group, value } = cut(tag);
  if (group === null) return shownWords(`a tag is group:value, and the groups are ${groups}`);
  const values = TAG_GROUPS[group];
  if (values instanceof z.ZodEnum) return oneOf(values.options.map((one) => shownWords(one)));
  const issues = values.safeParse(value).error?.issues ?? [];
  return shownWords(issues.map(({ message }) => message).join("; "));
};

/** What each fault says after its code and its tag, but for the two that depend on the tag. */
const SAYS: Readonly<Record<TagFault["code"], ShownWords>> = {
  TAG_NOT_KNOWN: shownWords(""),
  TAG_RETIRED: shownWords(""),
  TAG_SAID_TWICE: shownWords(""),
  TAG_NOT_READ: shownWords("a test's tags are a list of plain strings, written in its own options"),
  FILE_NOT_PARSED: shownWords("it doesn't parse, so its tags aren't read"),
  ID_TWICE: shownWords(""),
  ID_OF_ANOTHER_TYPE: shownWords(": not the form of its type's IDs"),
  TYPE_IN_UNIT_FOLDER: shownWords(": what's in tests/unit/ is a unit test"),
  TYPE_IN_SHARED_TEST: shownWords(": a shared test is of the type of each run that has it"),
  COMMAND_NOT_KNOWN: shownWords(": no such command in the catalog"),
  NOT_BUILT_OUT_OF_PLACE: shownWords(": it's a scenario's, or an Examples', and nothing else's"),
  NOT_BUILT_AND_BLOCKED: shownWords(
    ": one that's blocked is never run, and one that isn't built yet is: it has one of the two",
  ),
  PAIR_NOT_NAMED: shownWords(
    "a test in pairs/ says which two it joins, as joins:dalbo+store-sqlite",
  ),
  GUARANTEE_NOT_KNOWN: shownWords(
    ": in no list of guarantees, as storeGuarantees.ts is the stores'",
  ),
  GUARANTEE_NOT_IN_FULL: shownWords(
    ": its scenario's title is <store>: or <system>: and its words in full, as its list has them",
  ),
  GUARANTEE_NOT_ALONE: shownWords(
    ": a scenario tries one, its Rule's and its Feature's counted, since its title is that one's words",
  ),
  ALSO_IN_NOT_KNOWN: shownWords(": no test has that ID"),
  PAIR_OUT_OF_PLACE: shownWords(": a test that joins two is in tests/integration/pairs/"),
};
const saysOf = ({ code, tag }: TagFault, retired: readonly RetiredTag[]): ShownWords => {
  if (tag === null) return SAYS[code];
  if (code === "TAG_NOT_KNOWN") return shownWords(`: ${whatThereIs(tag)}`);
  const row = code === "TAG_RETIRED" ? retiredBy(tag, retired) : undefined;
  return shownWords(row === undefined ? SAYS[code] : `: ended by ${row.endedBy}; ${row.instead}`);
};
const faultLine = (fault: TagFault, retired: readonly RetiredTag[]): ShownWords => {
  const { file, line, code, tag, also } = fault;
  const other = also === null ? "" : `, also at ${also.file}:${also.line}`;
  return shownWords(`  ${file}:${line}  ${code}  ${tag ?? ""}${saysOf(fault, retired)}${other}`);
};

type Count = ReturnType<TagsReport>["read"]["tests"];
const said = (count: Count): ShownWords => shownWords(count.toLocaleString("en-US"));

/** What a place gave: its files, its tests or scenarios, and those with no ID. */
const givenBy = (
  files: Parameters<TagsReport>[0],
  place: TestPlace,
): Readonly<Record<"files" | "tests" | "noId", Count>> => {
  const read = [...files].filter(([file]) => placeOf(file) === place);
  const tests = read.flatMap(([, one]) => {
    const tagged = one.is === "read" ? one.tagged : [];
    return tagged
      .filter(({ on }) => on === "test" || on === "scenario")
      .map((test) => [
        test,
        ...tagged.filter(({ on, under }) => on === "examples" && under.includes(test.line)),
      ]);
  });
  const noId = tests.filter(
    (carriers) => !carriers.some(({ tags }) => tags.some((written) => isTestId(written))),
  );
  return {
    files: countSchema.parse(read.length),
    tests: countSchema.parse(tests.length),
    noId: countSchema.parse(noId.length),
  };
};

type Given = Readonly<Record<TestPlace, ReturnType<typeof givenBy>>>;
/** The two last lines: how much was read, and what of it has no ID. */
const readLines = ({ features, tests, "shared-test": shared }: Given) => {
  const noId = countSchema.parse(tests.noId + shared.noId);
  const inTests = countSchema.parse(tests.tests + shared.tests);
  return [
    `read: ${said(features.files)} features, ${said(features.tests)} scenarios; ` +
      `${said(tests.files)} files in tests/, ${said(tests.tests)} tests; ` +
      `${said(shared.files)} in shared-test/, ${said(shared.tests)} tests`,
    `no test-id: ${said(features.noId)} of ${said(features.tests)} scenarios, ` +
      `${said(noId)} of ${said(inTests)} tests`,
  ];
};

/** `retired` is the list the faults were found by. */
export const tagsReport = (
  files: Parameters<TagsReport>[0],
  faults: Parameters<TagsReport>[1],
  retired: readonly RetiredTag[] = RETIRED,
): ReturnType<TagsReport> => {
  const given: Given = {
    features: givenBy(files, "features"),
    tests: givenBy(files, "tests"),
    "shared-test": givenBy(files, "shared-test"),
  };
  const nothing = testPlaceSchema.options.filter((place) => given[place].tests === 0);
  const wrong = countSchema.parse(faults.length + nothing.length);
  const lines = [
    `test tags: ${wrong === 0 ? "none wrong" : `${said(wrong)} to put right`}`,
    ...faults.map((fault) => faultLine(fault, retired)),
    ...nothing.map((place) => `  nothing read in ${FOLDER[place]}`),
    ...readLines(given),
  ];
  return {
    lines: lines.map((line) => reportLineSchema.parse(line)),
    exit: wrong === 0 ? 0 : 1,
    read: {
      features: given.features.tests,
      tests: given.tests.tests,
      "shared-test": given["shared-test"].tests,
    },
  };
};

import { cut } from "./faults.ts";
import {
  type Guarantee,
  type GuaranteeName,
  guaranteeNameSchema,
  type Guarantees,
  type GuaranteesNotTried,
} from "./guarantees.contract.ts";
import {
  type Tagged,
  type TaggedInFile,
  type TagFault,
  type TestFile,
  testTagSchema,
} from "./tags.contract.ts";

/** What's wrong with the tags that say which guarantee a test tries, and which scenario says the same (slice-062d, Design 6). */

type Written = Tagged["tags"][number];
type Files = ReadonlyMap<TestFile, TaggedInFile>;

const readIn = (files: Files): readonly (readonly Tagged[])[] =>
  [...files.values()].flatMap((read) => (read.is === "read" ? [read.tagged] : []));

/** A tag that names a guarantee, and which. One that isn't of the form is for `tagFaults` to say. */
interface Naming {
  readonly written: Written;
  readonly name: GuaranteeName;
}
const namingIn = ({ tags }: Tagged): readonly Naming[] =>
  tags.flatMap((written) => {
    const { group, value } = cut(written.tag);
    const name = guaranteeNameSchema.safeParse(value).data;
    return group === "guarantee" && name !== undefined ? [{ written, name }] : [];
  });

/** A scenario of a file, with all it's tagged by: its Feature, its Rule, itself and its Examples. */
interface ScenarioTagged {
  readonly scenario: Tagged;
  readonly carriers: readonly Tagged[];
}
const scenariosIn = (tagged: readonly Tagged[]): readonly ScenarioTagged[] =>
  tagged
    .filter(({ on }) => on === "scenario")
    .map((scenario) => ({
      scenario,
      carriers: tagged.filter(
        ({ line, under }) =>
          line === scenario.line || scenario.under.includes(line) || under.includes(scenario.line),
      ),
    }));

/** What comes before a guarantee's words in its scenario's title, so that a failure says in which store, or in which version control system. */
const SAID_FIRST = ["<store>: ", "<system>: "];
const isInFull = (title: Tagged["title"], inFull: Guarantee["inFull"]): boolean =>
  SAID_FIRST.some((first) => String(title) === `${first}${inFull}`);

const scenarioFault = (
  { scenario: { file, line, title }, carriers }: ScenarioTagged,
  known: Guarantees,
): readonly TagFault[] => {
  const [first, second] = carriers.flatMap((carrier) => namingIn(carrier));
  if (first === undefined) return [];
  if (second !== undefined) {
    const also = { file, line: first.written.line };
    return [{ code: "GUARANTEE_NOT_ALONE", file, line, tag: second.written.tag, also }];
  }
  const inFull = known.get(first.name)?.inFull;
  return inFull === undefined || isInFull(title, inFull)
    ? []
    : [{ code: "GUARANTEE_NOT_IN_FULL", file, line, tag: first.written.tag, also: null }];
};

/** Whether a tag names what there isn't: a guarantee in no list, or a test with that ID. */
const namesNothing = (
  { tag }: Written,
  known: Guarantees,
  ids: ReadonlySet<Written["tag"]>,
): TagFault["code"] | null => {
  // One that's no tag at all is said to be that, once.
  if (!testTagSchema.safeParse(tag).success) return null;
  const { group, value } = cut(tag);
  if (group === "guarantee")
    return known.has(guaranteeNameSchema.parse(value)) ? null : "GUARANTEE_NOT_KNOWN";
  if (group !== "also-in") return null;
  return [...ids].some((id) => id === `test-id:${value}`) ? null : "ALSO_IN_NOT_KNOWN";
};

const oneList = (lists: readonly Guarantees[]): Guarantees =>
  new Map(lists.flatMap((list) => [...list]));

/** Each such fault, over every file: `lists` is every owner's guarantees. */
export const guaranteeFaults = (
  files: Files,
  lists: readonly Guarantees[],
): readonly TagFault[] => {
  const known = oneList(lists);
  const inFiles = readIn(files);
  const ids = new Set(inFiles.flat().flatMap(({ tags }) => tags.map(({ tag }) => tag)));
  return inFiles.flatMap((tagged) => {
    const nothing = tagged.flatMap(({ file, tags }) =>
      tags.flatMap((written): readonly TagFault[] => {
        const code = namesNothing(written, known, ids);
        return code === null ? [] : [{ code, file, ...written, also: null }];
      }),
    );
    const scenarios = scenariosIn(tagged).flatMap((one) => scenarioFault(one, known));
    return [...nothing, ...scenarios].toSorted((one, other) => one.line - other.line);
  });
};

/** One that never runs tries nothing. */
const neverRuns = ({ carriers }: ScenarioTagged): boolean =>
  carriers.some(({ tags }) =>
    tags.some(({ tag }) => tag.startsWith("blocked-by:") || String(tag) === "test-phase:by-hand"),
  );

/** The guarantees that a scenario tries, of those that run. */
export const guaranteesTried = (files: Files): ReadonlySet<GuaranteeName> =>
  new Set(
    readIn(files)
      .flatMap((tagged) => scenariosIn(tagged))
      .filter((one) => !neverRuns(one))
      .flatMap(({ carriers }) => carriers)
      .flatMap((carrier) => namingIn(carrier))
      .map(({ name }) => name),
  );

export const guaranteesNotTried: GuaranteesNotTried = (lists, tried) =>
  [...oneList(lists).keys()].filter((name) => !tried.has(name));

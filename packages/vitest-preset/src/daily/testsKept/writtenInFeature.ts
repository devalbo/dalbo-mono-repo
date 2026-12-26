import { z } from "zod";
import { typeByFolder } from "#src/tags/places.ts";
import {
  type GherkinNode,
  type GherkinScenario,
  type ParseGherkin,
  writtenTagSchema,
} from "#src/tags/tags.contract.ts";
import { levelOf, type WrittenTag } from "./level.ts";
import { type KeptTest, testNameSchema, type TestsWritten } from "./testsKept.contract.ts";

/** The scenarios written in a feature, a row of an Outline's Examples each (slice-047f, Design 3). */

const tagSchema = z
  .string()
  .transform((name) => name.replace(/^@/u, ""))
  .pipe(writtenTagSchema);
const tagsOf = (node: GherkinNode) => node.tags.map(({ name }) => tagSchema.parse(name));
const namedSchema = z.object({ name: testNameSchema });
const nameOf = (node: GherkinNode) => namedSchema.parse(node).name;
const tableSchema = z.object({ tableBody: z.array(z.object({})) });

/** What a scenario is under: its rule's name, where it has one, and all the tags it has from there. */
interface Under {
  readonly names: readonly KeptTest["name"][];
  readonly tags: readonly WrittenTag[];
}

export const writtenInFeature =
  (parse: ParseGherkin): TestsWritten =>
  (file, text) => {
    const testsOf = (scenario: GherkinScenario, under: Under): readonly KeptTest[] => {
      const name = testNameSchema.parse([...under.names, nameOf(scenario)].join(" > "));
      const tags = [...under.tags, ...tagsOf(scenario)];
      const tested = (more: readonly WrittenTag[]) => ({
        name,
        ...levelOf([...tags, ...more], typeByFolder(file)),
      });
      if (scenario.examples.length === 0) return [tested([])];
      return scenario.examples.flatMap((examples) =>
        tableSchema.parse(examples).tableBody.map(() => tested(tagsOf(examples))),
      );
    };
    try {
      const { feature } = parse(text);
      const tags = feature === undefined ? [] : tagsOf(feature);
      const tests = (feature?.children ?? []).flatMap(({ scenario, rule }) => {
        if (scenario !== undefined) return testsOf(scenario, { names: [], tags });
        if (rule === undefined) return [];
        const under = { names: [nameOf(rule)], tags: [...tags, ...tagsOf(rule)] };
        return rule.children.flatMap((child) =>
          child.scenario === undefined ? [] : testsOf(child.scenario, under),
        );
      });
      return { is: "read", tests: { file, tests } };
    } catch {
      return { is: "does-not-parse", file };
    }
  };

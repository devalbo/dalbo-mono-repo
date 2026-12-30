import { expect } from "vitest";
import { expanded } from "#tests/helpers/featureTexts.ts";
import { asShown } from "#tests/helpers/featureWords.ts";
import { storeWords } from "./setStore.ts";

type Text = Parameters<typeof expanded>[0];

/** The whole of an output, matched line for line (asShown); its last line's end is left off. */
export const expectShown = async (shown: Text, said: Text): Promise<void> => {
  const whole = shown.replace(/\n$/u, "");
  const words = await expanded(said, storeWords());
  expect(whole).toBe(asShown(words, whole));
};

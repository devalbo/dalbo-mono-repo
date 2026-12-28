import { expect } from "vitest";
import { expanded } from "#tests/helpers/featureTexts.ts";
import { asShown } from "#tests/helpers/featureWords.ts";
import { storeWords } from "./setStore.ts";

/** The whole of an output, matched line for line (asShown); its last line's end is left off. */
export const expectShown = async (shown: string, said: string): Promise<void> => {
  const whole = shown.replace(/\n$/u, "");
  expect(whole).toBe(asShown(await expanded(said, storeWords()), whole));
};

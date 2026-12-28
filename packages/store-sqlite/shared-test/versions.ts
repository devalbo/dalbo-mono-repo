import { type Migration, migrationSchema } from "dalbo-store-interface";

/**
 * Version 1's five migrations, by name and hash, as drizzle reads them: what the tests judge against,
 * pinned so a migration added later doesn't move them (slice-003a2c's verification, "version 1").
 */
export const VERSION_1: readonly Migration[] = [
  ["20261206015751_facts", "869c136370728765ec78a6b5553a4f162a3efb28f1a87e62c2de4874ff9e3fa5"],
  ["20261206040501_facts", "0e3c58c54ce79f8f52ca44192d41da42eb86f4eaf60dcbf94b653ed54e5c3245"],
  ["20261206042022_facts", "407bc91f56ef49d7dbfab050cc64500ced00e78d876209ac20062a433e5857bb"],
  ["20261206052526_facts", "1c902d81765b77b1ac9652ad8df71a01bf5b2f5839421846b81d38758a61247f"],
  ["20261206171733_facts", "8551454e4fe7b33f2bacf2620b59de46313cc8b1b66f5c0c790c72c10ba9c3cc"],
].map(([name, hash]) => migrationSchema.parse({ name, hash }));

/**
 * This dalbo's migrations (slice-003a2a): version 1's five, then the sixth, which drops version 1's
 * tables and makes the 36 kinds'. Pinned as version 1's are.
 */
export const VERSION_2: readonly Migration[] = [
  ...VERSION_1,
  migrationSchema.parse({
    name: "20261214020800_facts",
    hash: "f9ac036f1c2a046de03803524fb90361a1585a034b9d84c7dc3c1275962b5952",
  }),
];

/**
 * This dalbo's migrations since slice-012c: version 2's six, then the seventh, which puts
 * `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`. Pinned as the others.
 */
export const VERSION_3: readonly Migration[] = [
  ...VERSION_2,
  migrationSchema.parse({
    name: "20261220162356_facts",
    hash: "054dc3ea86285af498a3b62a8773b4e498375eb303adf441509aaa14d24da451",
  }),
];

/**
 * This dalbo's migrations since slice-033a: version 3's seven, then the eighth, which lets a measure
 * be dalbo's own, `measuredBy` `dalbo`, and a `percent`. Pinned as the others.
 */
export const VERSION_4: readonly Migration[] = [
  ...VERSION_3,
  migrationSchema.parse({
    name: "20261222200353_facts",
    hash: "4efa8e1bc77d20bfda89a93aeb847a7a3dedf439236d7553719ec811f358b60a",
  }),
];

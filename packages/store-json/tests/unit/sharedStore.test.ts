import { factStoreContract } from "dalbo-facts/shared-test";
import { freshStorage } from "#tests/helpers/storage.ts";

factStoreContract(freshStorage, "jsonl-fs");

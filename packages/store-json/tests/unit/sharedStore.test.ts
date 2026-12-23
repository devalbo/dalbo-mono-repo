import { factStoreContract } from "dalbo-facts/shared-test";
import { freshStorage } from "../helpers/storage.ts";

factStoreContract(freshStorage, "jsonl-fs");

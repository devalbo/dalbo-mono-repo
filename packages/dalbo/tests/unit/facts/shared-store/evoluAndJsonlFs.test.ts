import { freshStorage } from "../../../helpers/shared-store/freshStorage.ts";
import { factStoreContract } from "dalbo-facts/shared-test";

factStoreContract(freshStorage, "evolu and jsonl-fs");

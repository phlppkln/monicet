import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { DATA_CONTRACT } from "./data-contract.ts";
import { MAP_DATA_PATH } from "./dwca.ts";

test("the published JSON carries the current data contract", () => {
	const data = JSON.parse(readFileSync(MAP_DATA_PATH, "utf8"));
	assert.deepEqual(data.meta.contract, DATA_CONTRACT);
});

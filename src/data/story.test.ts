import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { changeSteps } from "./selectors.ts";

const data = JSON.parse(
	readFileSync(
		new URL("../../public/data/monicet-map-data.json", import.meta.url),
		"utf8"
	)
);

// The story's headline is written into the page copy, so fail loudly if the
// data stops producing it.
test("the published data still gives the story's +1037%", () => {
	const steps = changeSteps(data.gridCells);
	assert.equal(Math.round(steps.naive.value!), 1037);
	assert.ok(steps.fixed.value! > -10 && steps.fixed.value! < 0);
});

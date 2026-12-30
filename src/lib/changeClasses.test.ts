import assert from "node:assert/strict";
import { test } from "node:test";

import { CHANGE_CLASSES, changeColor } from "./changeClasses.ts";

test("a 47% decline gets a red class, whatever the largest rise is", () => {
	assert.equal(changeColor(0.53), CHANGE_CLASSES[1].color);
	assert.equal(changeColor(129), CHANGE_CLASSES[5].color);
});

test("no change is the neutral class", () => {
	assert.equal(changeColor(1), CHANGE_CLASSES[2].color);
});

test("over +1,000% is separate from a rise that only doubled", () => {
	assert.equal(changeColor(11), CHANGE_CLASSES[4].color);
	assert.equal(changeColor(11.01), CHANGE_CLASSES[5].color);
});

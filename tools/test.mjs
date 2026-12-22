// Checks the lessons, the numbers they mention, and how two devices' progress is merged. Run: node tools/test.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { list, months, after } = require("../js/lessons.js"), { merge } = require("../js/store.js");

assert.equal(months.length, 3);
for (const [name, about, end, lessons] of months) assert.ok(name && about && end && lessons.length === 8, name);
list.forEach((l, i) => {
  assert.equal(l.title, months[Math.floor(i / 8)][3][i % 8][0], "the course page and the lesson use one title");
  assert.ok(l.about && l.keep && l.pages.length && l.pages.every(p => p.left && p.right), l.title);
});

// Lesson 1: the name comes after the experiments, and every number follows from the rule
const named = list[0].pages.findIndex(p => p.left.includes("differential equation"));
assert.ok(named > 0);
list[0].pages.slice(0, named).forEach((p, i) => assert.ok(!/differential/.test(p.left + p.right + p.wire), `page ${i + 1} gives the name away`));
const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
near(after(12), 40, .5);              // 90 to 40 in an hour
near(after(12) - after(24), 14, .5);  // only 14 in the second
near(after(24), 26, .5);
assert.deepEqual([0, 1, 2].map(i => (after(i) - after(i + 1)).toFixed(1)), ["7.0", "6.3", "5.7"]);
const paper = { start: 60, room: 20, share: .1 };
assert.deepEqual([0, 1, 2, 3].map(i => after(i, paper).toFixed(2)), ["60.00", "56.00", "52.40", "49.16"]);
near(after(4, paper), 46.2, .05);
near(60 * .9 ** 3, 44, .5);           // the slip "a tenth of its temperature" gives this
assert.ok(after(12, { start: 90, room: 20, share: .3 }) - 20 <= 1, "30% gets within 1 degree in an hour");
assert.ok(after(12, { start: 40, room: 20, share: .1 }) - 20 > 1, "10% doesn't");

// Two devices: the earliest finish and every day survive, whichever way round they meet
const pad = { finished: { 1: "2027-01-05" }, days: { "2027-01-04": [1], "2027-01-05": [1] } };
const phone = { finished: { 1: "2027-01-06", 2: "2027-01-06" }, days: { "2027-01-05": [2], "2027-01-06": [1, 2] } };
const both = { finished: { 1: "2027-01-05", 2: "2027-01-06" }, days: { "2027-01-04": [1], "2027-01-05": [1, 2], "2027-01-06": [1, 2] } };
assert.deepEqual(merge(pad, phone), both);
assert.deepEqual(merge(phone, pad), both);
assert.deepEqual(merge(null, pad), pad);

const version = readFileSync(new URL("../js/app.js", import.meta.url), "utf8").match(/VERSION = "(.+?)"/)[1];
assert.equal(readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8").match(/^## (\S+)/m)[1], version, "the release notes start with this version");
console.log(`${list.length} lesson, ${list.reduce((n, l) => n + l.pages.length, 0)} pages, all good`);

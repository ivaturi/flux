// Checks the lessons, the numbers they mention, and how two devices' progress is merged. Run: node tools/test.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { list, months } = require("../js/lessons.js"), { sums: S } = require("../js/month1.js"), { merge } = require("../js/store.js");

assert.equal(months.length, 3);
for (const [name, about, end, lessons] of months) assert.ok(name && about && end && lessons.length === 8, name);
// Names a lesson may use only once it, or an earlier one, has given them
const TERMS = ["differential equation", "limit", "derivative", "integral", "fundamental theorem"];
list.forEach((l, i) => {
  assert.equal(l.title, months[Math.floor(i / 8)][3][i % 8][0], "the course page and the lesson use one title");
  assert.ok(l.about && l.keep && l.idea.length === 2 && l.pages.every(p => p.left && p.right), l.title);
  const text = l.pages.map(p => (p.left + p.right).toLowerCase()), named = text.findIndex(t => t.includes('class="named"'));
  assert.ok(named > 2, `${l.title}: experiment and reason come before the name`);
  assert.ok(text.slice(0, named).some(t => t.includes("on paper")), `${l.title}: something to work out by hand`);
  assert.ok(text.at(-1).includes(l.keep.toLowerCase()), `${l.title}: ends with the sentence worth keeping`);
  for (const t of TERMS) {
    const by = list.findIndex(x => x.idea[0].includes(t));
    if (i <= by) text.slice(0, i === by ? named : undefined).forEach((page, n) => assert.ok(!page.includes(t), `${l.title}, page ${n + 1}: uses "${t}" before it is named`));
  }
});

const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const rounds = (values, digits, expected) => assert.deepEqual(values.map(v => v.toFixed(digits)), expected);

// 1. The cup that slows down
near(S.after(12), 40, .5); near(S.after(12) - S.after(24), 14, .5); near(S.after(24), 26, .5);
rounds([0, 1, 2].map(i => S.after(i) - S.after(i + 1)), 1, ["7.0", "6.3", "5.7"]);
const paper = { start: 60, room: 20, share: .1 };
rounds([0, 1, 2, 3, 4].map(i => S.after(i, paper)), 2, ["60.00", "56.00", "52.40", "49.16", "46.24"]);
near(60 * .9 ** 3, 44, .5);
assert.ok(S.after(12, { start: 90, room: 20, share: .3 }) - 20 <= 1 && S.after(12, { start: 40, room: 20, share: .1 }) - 20 > 1);
// 2. Smaller steps
rounds([60, 30, 10, 5, 1, .1].map(s => S.inSteps(s)), 1, ["6.0", "31.2", "38.4", "39.8", "40.8", "41.1"]);
near(S.smooth(60), 41.1, .05);
rounds([S.inSteps(10, 10, 60), S.inSteps(5, 10, 60), S.smooth(10, 60)], 1, ["52.0", "52.4", "52.7"]);
rounds([6, 12, 24, 96].map(n => n * Math.sin(Math.PI / n)), 3, ["3.000", "3.106", "3.133", "3.141"]);
// 3. How fast is now?
rounds([1, .5, .1, .01, .001].map(h => S.average(2, h)), 3, ["25.000", "22.500", "20.500", "20.050", "20.005"]);
rounds([S.fallen(3.1), S.average(3, .1), S.average(3, .01)], 2, ["48.05", "30.50", "30.05"]);
near(10.01 ** 2 - 100, .2, .001);
// 4. Reading hills
near(S.tideSlope(3), 0, 1e-9); near(S.tide(3), 2, 1e-9); near(S.tide(9), -2, 1e-9);
for (let t = .25; t < 12; t += .25) { near((S.tide(t + 1e-5) - S.tide(t)) / 1e-5, S.tideSlope(t), 1e-3); assert.ok(S.tideSlope(t) < S.tideSlope(0)); }
for (let x = 0; x < 10; x += .5) near((S.hill(x + 1e-5) - S.hill(x)) / 1e-5, S.hillSlope(x), 1e-3);
near(S.hillSlope(3), 0, 1e-9);
// 5. Adding it back up
rounds([1, 2, 5, 10, 20, 100].map(S.boxed), 0, ["0", "50", "80", "90", "95", "99"]);
assert.deepEqual([0 + 3 + 6 + 9, 3 + 6 + 9 + 12, 4 * 12 / 2, 2 * .25], [18, 30, 24, .1 * 5]);
// 6. There and back
for (let t = 0; t <= 8; t += .4) near((S.total(t + 1e-5) - S.total(t)) / 1e-5, S.speed(t), 1e-3);
near(S.speed(S.SLICE), 4, 1e-9);
// 7. What grows like itself
rounds([1, 2, 4, 12, 365, 31536000].map(S.grown), 3, ["2.000", "2.250", "2.441", "2.613", "2.715", "2.718"]);
near(Math.log(2.7), .99, .005); near(70 * Math.exp(-1.2), 21.1, .05); near(1.25 ** 3, 1.953, .001);
// 8. The coffee in one line
near(S.smooth(47), 47.3, .05); near(S.smooth(50, 60), 34.8, .1); near(400 * .37, 148, .01);
near(20 + 60 * .37, 42, .5); near(60 * .37, 22, .5); near(40 * .37, 15, .5);
for (let t = 0; t <= 60; t += 5) near((S.smooth(t + 1e-5) - S.smooth(t)) / 1e-5, -.02 * (S.smooth(t) - 20), 1e-4);

// Two devices: the earliest finish, every day and the latest place survive, whichever way round they meet
const pad = { finished: { 1: "2027-01-05" }, days: { "2027-01-04": [1], "2027-01-05": [1] }, place: { lesson: 2, page: 3, memory: {}, at: 20 } };
const phone = { finished: { 1: "2027-01-06", 2: "2027-01-06" }, days: { "2027-01-05": [2], "2027-01-06": [1, 2] }, place: { lesson: 3, page: 1, memory: {}, at: 30 } };
const both = { finished: { 1: "2027-01-05", 2: "2027-01-06" }, days: { "2027-01-04": [1], "2027-01-05": [1, 2], "2027-01-06": [1, 2] }, place: phone.place };
assert.deepEqual(merge(pad, phone), both);
assert.deepEqual(merge(phone, pad), both);
assert.deepEqual(merge(null, pad), pad);
assert.deepEqual(merge({ finished: {}, days: {} }, pad), pad);  // progress saved by 0.1 has no place

const version = readFileSync(new URL("../js/app.js", import.meta.url), "utf8").match(/VERSION = "(.+?)"/)[1];
assert.equal(readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8").match(/^## (\S+)/m)[1], version, "the release notes start with this version");
console.log(`${list.length} lessons, ${list.reduce((n, l) => n + l.pages.length, 0)} pages, all good`);

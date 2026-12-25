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
  assert.ok(l.sources.length && [l.book, ...l.sources].every(([name, url]) => name && url.startsWith("https://")), `${l.title}: something to read after it`);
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
near(-Math.log(.9) / 5, .021, .0005); near(S.inSteps(30, 30), 48, 1e-9); near(S.smooth(20, 100), 73.6, .05);
// The 2% is a rate at each moment. "Every minute it loses 2%" is a different cup, so no lesson or quiz may say that
for (const name of ["js/month1.js", "js/month1-quizzes.js", "js/quiz-labs.js"]) {
  const text = readFileSync(new URL("../" + name, import.meta.url), "utf8");
  assert.ok(!/2% [^.,"]*every minute|every minute[^."]* 2%|each minute[^."]* 2%/i.test(text), `${name}: 2% is said as a rate, not as a loss per whole minute`);
}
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

// ---- Quizzes: three for each lesson, each third lesson and the month; only words and signs the lessons before them have given ----
const Quizzes = require("../js/quizzes.js"), Labs = require("../js/quiz-labs.js"), asked = new Set(), used = new Set();
assert.deepEqual(Quizzes.list.map(s => s.key), ["lesson-1", "lesson-2", "lesson-3", "upto-3", "lesson-4", "lesson-5", "lesson-6", "upto-6", "lesson-7", "lesson-8", "month-1"]);
const FIRST = { "differential equation": 1, "limit": 2, "derivative": 3, "slope": 4, "′": 3, "integral": 5, "∫": 5, "fundamental": 6, "e<sup>": 7, "solution": 8 };
for (const set of Quizzes.list) set.steps.forEach((questions, k) => {
  assert.equal(questions.length, { lesson: 4, test: 5, month: 6 }[set.kind], `${set.key}.${k + 1}`);
  assert.equal(questions.some(q => q.kind === "explore") && questions.some(q => q.kind === "paper"), k === 1, `${set.key}.${k + 1}: experiments and paper belong in try`);
  assert.equal(questions.filter(q => q.kind === "explain").length >= 2, k === 2, `${set.key}.${k + 1}: explaining belongs in explain`);
  questions.forEach((q, n) => {
    const at = `${set.key}.${k + 1}, question ${n + 1}`, text = JSON.stringify(q).toLowerCase();
    assert.ok(q.given && q.ask && q.text && !asked.has(q.given + q.ask), `${at}: complete, and not asked before`);
    asked.add(q.given + q.ask);
    for (const [t, from] of Object.entries(FIRST)) if (set.lessons.at(-1) < from) assert.ok(!text.includes(t), `${at}: uses "${t}" before it is given`);
    assert.ok(!text.includes("undefined") && !text.includes("nan"), at);
    if (q.kind === "explain") return assert.ok(q.again, at);
    assert.ok(q.others.length >= 2 && q.others.every(o => o.length === 2 && o[1].includes("?")), `${at}: a wrong answer gets a question`);
    assert.equal(new Set([q.right, ...q.others.map(o => o[0])]).size, q.others.length + 1, at);
    if (q.kind === "paper") assert.ok(q.hint, at);
    if (q.kind === "explore") { assert.ok(Labs[q.lab], at); used.add(q.lab); }
    if (q.draw) { const c = q.draw(); assert.ok(c.label && c.x && c.y, at); }
  });
});
assert.equal(used.size, Object.keys(Labs).length, "every experiment is used");
// Each opens after its lessons and the quiz before it; a missed question comes back until it's right, and nothing else ends a quiz
const opens = (id, finished, passed) => Quizzes.waits(Quizzes.get(id), finished, passed);
assert.deepEqual([opens("lesson-1.1", {}, {}), opens("lesson-1.1", { 1: "x" }, {}), opens("lesson-1.2", { 1: "x" }, {}), opens("lesson-1.2", { 1: "x" }, { "lesson-1.1": "x" })], ["after lesson 1", "", "after look", ""]);
assert.deepEqual([opens("upto-3.1", { 1: "x", 2: "x" }, {}), opens("month-1.3", { 8: "x" }, {})], ["after lesson 3", "after lesson 7"]);
assert.deepEqual([Quizzes.get("lesson-9.1"), Quizzes.get("lesson-1.4"), Quizzes.get("")], [undefined, undefined, undefined]);
let quiz = Quizzes.answer(Quizzes.answer(Quizzes.start([0, 0, 0]), true), false);
assert.deepEqual(quiz, { left: [2, 1], again: [1] });
quiz = Quizzes.answer(Quizzes.answer(quiz, true), false);
assert.deepEqual(quiz, { left: [1], again: [1] });
assert.deepEqual(Quizzes.answer(quiz, true), { left: [], again: [] });

// A measurement says its unit (Abhi, 2026-12-25). An answer to tap, or a row in an experiment, is a bare number only if the page says it's a plain one.
const bare = t => /^[^a-z°%]*$/i.test(t.replace(/\b(about|exactly|and|both times|to)\b/g, "")) && /\d/.test(t);
for (const set of Quizzes.list) for (const q of set.steps.flat()) if (q.others) for (const t of [q.right, ...q.others.map(o => o[0])])
  assert.ok(!bare(t) || q.drawn || /plain number/.test(q.given), `${set.key}: "${t}" needs a unit, or a word on why it has none`);
for (const [name, l] of Object.entries(Labs)) for (const s of l.stops) assert.ok(!bare(l.result(s)) || /kronor/.test(l.head[1]), `${name}: "${l.result(s)}" needs a unit`);

// What the experiments show
const shows = (name, digits, expected) => rounds(Labs[name].stops.map(Labs[name].value), digits, expected);
shows("starts", 1, ["5.3", "10.6", "21.3", "42.5"]);
shows("icedTea", 1, ["24.0", "16.8", "14.8", "14.4", "14.0"]);
shows("before", 2, ["15.00", "17.50", "19.50", "19.95"]);
shows("tides", 1, ["0.5", "1.0", "1.6", "2.1"]);
shows("braking", 0, ["200", "150", "120", "110", "105", "101"]);
shows("headStart", 0, ["6", "6", "6", "6"]);
shows("losing", 3, ["0.000", "0.250", "0.316", "0.352", "0.367"]); near(1 / 2.718, .37, .005);
shows("halving", 0, ["69", "35", "17", "9"]);
shows("cooling", 2, ["1.27", "1.33", "1.39", "1.40"]);
shows("losses", 1, ["84.0", "65.1", "54.0", "51.4", "49.4"]); near(90 - S.smooth(60), 48.9, .05);
shows("rooms", 1, ["33.1", "39.4", "45.8", "52.1"]);

// The numbers in the questions, worked out another way: walk the rule in steps, or in very fine ones
const walk = (v, rate, steps, h = 1) => { for (let i = 0; i < steps; i++) v += h * rate(v); return v; };
const fine = (v, rate, time) => walk(v, x => (rate(x) + rate(x + 1e-3 * rate(x))) / 2, Math.round(time * 1000), 1e-3);
const cup = (share, room = 20) => T => -share * (T - room), sum = (v, to, n = 1e5) => { let s = 0; for (let i = 0; i < n; i++) s += v((i + .5) * to / n) * to / n; return s; };
// lesson 1
rounds([walk(80, cup(.1), 1), walk(80, cup(.1), 2), walk(5, cup(.1, 25), 1) - 5, walk(70, cup(.2), 2), walk(80, cup(.1), 2), walk(90, cup(.1), 2) - 10, 70 * .8 * .8], 1, ["74.0", "68.6", "2.0", "52.0", "68.6", "66.7", "44.8"]);
near(85 / 70, 1.2, .02);
// lesson 2
rounds([walk(100, cup(.4), 1), walk(100, cup(.2), 2), 100 * .6, 100 * .8 * .8, 34 * 7, 41.1 - 38.4, 41.1 - 39.8, S.inSteps(.1)], 1, ["68.0", "71.2", "60.0", "64.0", "238.0", "2.7", "1.3", "41.1"]);
// lesson 3
rounds([S.average(1, .1), S.average(1, .01), S.average(1, 1), .8 * 2 * 5, .8 * 25 / 5, 10 / 100 * 60], 2, ["10.50", "10.05", "15.00", "8.00", "4.00", "6.00"]);
near((30.01 ** 2 - 900) / (3.01 ** 2 - 9), 10, .05);
// lesson 4
for (let x = .1; x < 10; x += .1) assert.ok(S.hillSlope(x) <= S.hillSlope(1) * 1.25 && (x < 3.01 || S.hillSlope(x) < 0), "A is steepest of the three, and it's downhill after B");
// lesson 5
near(sum(t => Math.min(t, 10, 40 - t), 40), 300, .01); near(sum(t => 4 * t, 3), 18, .01); assert.deepEqual([0 + 4 + 8, 4 + 8 + 12, 2 * 3 + 5], [12, 24, 11]);
near(sum(t => t < 5 ? 10 : 10 - 2.5 * (t - 5), 9), 70, .01); near(sum(t => t < 4 ? 5 : -5, 6), 10, .01);
near(sum(t => 6 - .4 * t, 10), 40, .01); near(sum(t => 2 + .4 * t, 10), 40, .01);
// lesson 6
near(10 + sum(t => 3 * t * t, 2), 18, .01); near(sum(t => 3 + 10 * t, 2), 26, .01);
assert.ok(S.speed(4.7) < S.speed(1.6) && S.speed(4.7) < S.speed(7.5) && S.speed(1.6) > 4.9 && S.speed(7.5) > 4.8);
// lesson 7
rounds([walk(200, v => .1 * v, 2), walk(200, v => .1 * v, 3), walk(200, v => .1 * v, 4), 100 * 1.05 ** 20], 0, ["242", "266", "293", "265"]);
near(Math.log(2), .69, .005); assert.ok(Math.log(3) > 1); near(1 + 1.72, Math.E, .005);
// lesson 8
near(fine(5, cup(.02), 50), 14.45, .05); rounds([20 - 15 * .37, 20 + 15 * .37, 5 + 20 * .37, 5 + 15 * .37], 0, ["14", "26", "12", "11"]);
near(-cup(.02)(70), 1, 1e-9); assert.equal(cup(.1, 5)(5), -0);
// lessons 1 to 3
near(90 - fine(90, cup(.02), 10), 12.7, .02); rounds([walk(60, cup(.2), 1), walk(60, cup(.1), 2), walk(60, cup(.05), 4), fine(60, cup(.02), 10)], 1, ["52.0", "52.4", "52.6", "52.7"]);
rounds([3, 2, 4].map(n => walk(1000, v => -.1 * v, n)).concat(fine(1000, v => -.1 * v, 3)), 0, ["729", "810", "656", "741"]);
assert.equal((S.fallen(4) - S.fallen(2)) / 2, 30); near(-cup(.02)(41) * 60, 25, .3); assert.ok(S.inSteps(30) < S.inSteps(1));
// lessons 1 to 6
near(sum(t => 4 - 2 * t, 4), 0, 1e-6); near(4 + sum(t => 6 * t, 3), 31, .01); assert.equal(20 * 2 - 5 * 4, 20);
for (let t = 0; t < 6; t += .5) assert.ok(8 * t - 2 * t - t * t <= 9 && 8 * 3 - 2 * 3 - 9 === 9, "the pond is fullest at 3");
// month 1
near(fine(80, cup(.02), 50), 42, .15); near(38 / 1.2, 32, .5); near(Math.exp(-2), .14, .005); near(Math.exp(-.2), .82, .002); near(Math.exp(-1), .37, .003);
near(fine(50, v => -.02 * v, 10), 41, .1); assert.equal(50 - .02 * 50 * 10, 40); near(fine(1000, v => .02 * v - 20, 20), 1000, 1e-6);
for (const t of [1, 3]) assert.equal(2 * t * t / t, 2 * t);
near(400 * .5 ** 3, 50, 1e-9); near(70 / 40, 1.75, 1e-9); near(1 - .37, .63, 1e-9); near(2 / 40, .05, 1e-9);

// Two devices: the earliest finish, every day and the latest place survive, whichever way round they meet
const pad = { finished: { 1: "2027-01-05" }, passed: { "lesson-1.1": "2027-01-05" }, quiz: { id: "lesson-1.2", left: [3], again: [], at: 40 }, days: { "2027-01-04": [1], "2027-01-05": [1, "lesson-1.1"] }, place: { lesson: 2, page: 3, memory: {}, at: 20 } };
const phone = { finished: { 1: "2027-01-06", 2: "2027-01-06" }, passed: { "lesson-1.1": "2027-01-06" }, quiz: { at: 30 }, days: { "2027-01-05": [2], "2027-01-06": [1, 2] }, place: { lesson: 3, page: 1, memory: {}, at: 30 } };
const both = { finished: { 1: "2027-01-05", 2: "2027-01-06" }, passed: pad.passed, quiz: pad.quiz, days: { "2027-01-04": [1], "2027-01-05": [1, 2, "lesson-1.1"], "2027-01-06": [1, 2] }, place: phone.place };
assert.deepEqual(merge(pad, phone), both);
assert.deepEqual(merge(phone, pad), both);
assert.deepEqual(merge(null, pad), pad);
assert.deepEqual(merge({ finished: {}, days: {} }, pad), pad);  // progress saved by 0.1 has no place, and none before 0.3 has quizzes

// One version everywhere, so a device never mixes old files with new
const file = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const version = file("js/app.js").match(/VERSION = "(.+?)"/)[1], asks = [...file("index.html").matchAll(/"[^"\/][^"]*(?:\.js|\.css)(?:\?v=([\d.]+))?"/g)].map(m => m[1]);
assert.ok(asks.length > 5 && asks.every(v => v === version), "index.html asks for this version's files");
assert.equal(file("CHANGELOG.md").match(/^## (\S+)/m)[1], version, "the release notes start with this version");
console.log(`${list.length} lessons, ${list.reduce((n, l) => n + l.pages.length, 0)} pages, ${Quizzes.list.length * 3} quizzes, ${asked.size} questions, all good`);

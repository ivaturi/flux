// The experiments in the quizzes: one slider, a chart, and a table that fills up (Kit.homing plays them).
// `value` is the number behind each row, which the test checks.
const QuizLabs = (() => {
  const C = typeof Chart !== "undefined" ? Chart : require("./chart.js"), { sums: S } = typeof Month1 !== "undefined" ? Month1 : require("./month1.js"), { range } = typeof Kit !== "undefined" ? Kit : require("./kit.js");
  const RATE = .02;
  const minutes = s => s === 60 ? "1 hour" : `${s} min`;
  const times = n => ({ 1: "once a year", 2: "twice a year", 4: "four times", 12: "every month", 365: "every day" })[n];
  const lab = o => ({ result: s => o.unit(o.value(s)), ...o });

  // Lesson 1: a tenth of the gap every five minutes, from different starts. The gap that's left after half an hour.
  const starts = lab({ ask: "The coffee starts at", stops: [30, 40, 60, 100], show: v => `${v}°, gap ${v - 20}°`, head: ["start", "gap after half an hour"],
    value: s => S.after(6, { start: s, room: 20, share: .1 }) - 20, unit: v => v.toFixed(1) + "°",
    draw: s => { const pts = range(0, 6, 1).map(i => [i * 5, S.after(i, { start: s, room: 20, share: .1 })]); return C.coffee({ label: `Coffee from ${s} degrees over half an hour`, minutes: 60, under: true, lines: [{ pts }], dots: pts, tags: [pts.at(-1)] }); } });

  // Lesson 2: iced tea, warming in steps of different lengths
  const icedTea = lab({ ask: "One step is", stops: [60, 30, 10, 5, 1], show: minutes, head: ["step", "prediction for one hour"],
    value: s => S.inSteps(s, 60, 0), unit: v => v.toFixed(1) + "°",
    draw: s => ({ label: `Iced tea warming in steps of ${minutes(s)}`, name: "degrees", x: [0, 60], y: [0, 30], xt: [[0], [30, "30 min"], [60, "1 hour"]], yt: [[0], [10], [20]], lines: [{ pts: [[0, 20], [60, 20]], look: "dash" }, { pts: range(0, 60 / s, 1).map(i => [i * s, S.inSteps(s, i * s, 0)]) }], notes: [[0, 20, "the room, 20°"]], tags: [[60, S.inSteps(s, 60, 0), `${Math.round(S.inSteps(s, 60, 0))}°`]] }) });

  // Lesson 3: the falling stone, with the other photo taken before two seconds
  const before = lab({ ask: "The other photo came earlier by", stops: [1, .5, .1, .01], show: h => `${h} s`, head: ["earlier by", "average speed"],
    value: h => S.average(2, -h), unit: v => `${Number(v.toFixed(3))} m/s`,
    draw: h => ({ label: `A line through the stone at 2 seconds and ${h} seconds before`, name: "metres fallen", x: [0, 3.2], y: [0, 50], xt: [[0], [1, "1 s"], [2, "2 s"], [3, "3 s"]], yt: [[0], [20], [40]],
      lines: [{ f: S.fallen }, { f: t => 20 + S.average(2, -h) * (t - 2), look: "thin" }], dots: [[2, 20], [2 - h, S.fallen(2 - h)]] }) });

  // Lesson 4: a tide of another height, over the same hours. How fast it rises at midnight, its steepest moment.
  const tides = lab({ ask: "High tide is above the middle by", stops: [1, 2, 3, 4], show: a => `${a} m`, head: ["high tide", "fastest rise"],
    value: a => a * Math.PI / 6, unit: v => `${v.toFixed(1)} m an hour`,
    draw: a => ({ label: `A tide of ${a} metres, with a ruler at midnight`, name: "metres above the middle", x: [0, 12], y: [-4.5, 4.5], xt: [[0], [3, "3 h"], [6, "6 h"], [9, "9 h"], [12, "12 h"]], yt: [[-4, "−4"], [0], [4]],
      lines: [{ pts: [[0, 0], [12, 0]], look: "dash" }, { f: t => a * Math.sin(Math.PI * t / 6) }, { pts: [[0, 0], [2.2, 2.2 * a * Math.PI / 6]], look: "thin" }], dots: [[0, 0]] }) });

  // Lesson 5: a car that brakes from 20 metres a second to 0 in ten seconds, in boxes as tall as the speed at their start
  const braking = lab({ ask: "Number of slices", stops: [1, 2, 5, 10, 20, 100], show: n => String(n), head: ["slices", "speed × time, added up"],
    value: n => range(0, n - 1, 1).reduce((sum, i) => sum + (20 - 20 * i / n) * 10 / n, 0), unit: v => `${v.toFixed(0)} m`,
    draw: n => ({ label: `${n} boxes over a falling speed line`, name: "metres a second", x: [0, 10], y: [0, 22], xt: [[0], [5, "5 s"], [10, "10 s"]], yt: [[0], [10], [20]], bars: range(0, n - 1, 1).map(i => [i * 10 / n, (i + 1) * 10 / n, 20 - 20 * i / n]), lines: [{ f: t => 20 - 2 * t }] }) });

  // Lesson 6: a cyclist at 2t metres a second, who starts further and further from the door
  const headStart = lab({ ask: "Already from the door at the start", stops: [0, 5, 10, 15], show: c => `${c} m`, head: ["head start", "slope at 3 seconds"],
    value: c => ((3 + 1e-4) ** 2 + c - (9 + c)) / 1e-4, unit: v => `${v.toFixed(0)} m/s`,
    draw: c => ({ label: `Distance from the door, starting at ${c} metres, with a ruler at 3 seconds`, name: "metres from the door", x: [0, 4], y: [0, 32], xt: [[0], [1, "1 s"], [2, "2 s"], [3, "3 s"]], yt: [[0], [10], [20], [30]], lines: [{ f: t => t * t + c }, { pts: [[2, 3 + c], [4, 15 + c]], look: "thin" }], dots: [[3, 9 + c]] }) });

  // Lesson 7: one krona that loses 100% a year, taken in ever smaller parts
  const losing = lab({ ask: "The loss is taken", stops: [1, 2, 4, 12, 365], show: times, head: ["taken", "kronor left after a year"],
    value: n => (1 - 1 / n) ** n, unit: v => v.toFixed(3),
    draw: n => { const pts = range(0, n, 1).map(k => [k / n, (1 - 1 / n) ** k]); return { label: `One krona, with the loss taken ${times(n)}`, name: "kronor", x: [0, 1], y: [0, 1.1], xt: [[0], [.5, "half a year"], [1, "1 year"]], yt: [[0], [.5], [1]], lines: [{ pts }], dots: n <= 12 ? pts : [], tags: [[1, pts.at(-1)[1], pts.at(-1)[1].toFixed(2)]] }; } });

  // Lesson 8: how long until half of the gap is gone, for cups that leak more or less
  const halving = lab({ ask: "The share k is", stops: [.01, .02, .04, .08], show: k => `${k} a minute`, head: ["k", "half the gap is gone after"],
    value: k => Math.LN2 / k, unit: v => `${Math.round(v)} min`,
    draw: k => C.coffee({ label: `A cup with k = ${k}, marked where half the gap is gone`, minutes: 120, under: true, lines: [{ f: t => 20 + 70 * Math.exp(-k * t) }], dots: [[Math.LN2 / k, 55]], tags: [[Math.LN2 / k, 55]] }) });

  // Lessons 1 to 3: how fast the coffee cools from 90°, measured over ever shorter times
  const cooling = lab({ ask: "Measure for", stops: [10, 5, 1, .1], show: minutes, head: ["measured for", "average loss"],
    value: h => (90 - S.smooth(h)) / h, unit: v => `${v.toFixed(2)}° a minute`,
    draw: h => ({ label: `The first minutes of the coffee, measured over ${h} minutes`, name: "degrees", x: [0, 15], y: [65, 95], xt: [[0], [5, "5 min"], [10, "10 min"]], yt: [[70], [80], [90]], lines: [{ f: t => S.smooth(t) }, { f: t => 90 - t * (90 - S.smooth(h)) / h, look: "thin" }], dots: [[0, 90], [h, S.smooth(h)]] }) });

  // Lessons 1 to 6: the coffee's losses over an hour, added up in slices
  const loss = t => RATE * (S.smooth(t) - 20);
  const losses = lab({ ask: "Number of slices", stops: [1, 2, 6, 12, 60], show: n => String(n), head: ["slices", "loss × time, added up"],
    value: n => range(0, n - 1, 1).reduce((sum, i) => sum + loss(i * 60 / n) * 60 / n, 0), unit: v => `${v.toFixed(1)}°`,
    draw: n => ({ label: `How fast the coffee cools over an hour, with ${n} boxes`, name: "degrees lost a minute", x: [0, 60], y: [0, 1.6], xt: [[0], [30, "30 min"], [60, "1 hour"]], yt: [[0], [.5], [1], [1.5]], bars: range(0, n - 1, 1).map(i => [i * 60 / n, (i + 1) * 60 / n, loss(i * 60 / n)]), lines: [{ f: loss }] }) });

  // Month 1: the same coffee in colder and warmer rooms
  const rooms = lab({ ask: "The room is at", stops: [0, 10, 20, 30], show: r => `${r}°`, head: ["room", "coffee after 50 minutes"],
    value: r => r + (90 - r) * Math.exp(-RATE * 50), unit: v => v.toFixed(1) + "°",
    draw: r => C.coffee({ label: `Coffee from 90 degrees in a room at ${r}`, minutes: 60, room: r, under: r > 0, lines: [{ f: t => r + (90 - r) * Math.exp(-RATE * t) }], dots: [[50, r + (90 - r) * Math.exp(-1)]] }) });

  return { starts, icedTea, before, tides, braking, headStart, losing, halving, cooling, losses, rooms };
})();
if (typeof module !== "undefined") module.exports = QuizLabs;

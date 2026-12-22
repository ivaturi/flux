// Puts the quizzes in order. Every lesson has a set of three, so has every third lesson (on everything so far) and the end of each month:
// look, try, explain. Finishing the lessons opens the first; answering all of one right opens the next.
// A quiz is known by its set and step, such as "lesson-3.2", "upto-6.1" or "month-1.3". Progress is saved under that name: never rename.
const Quizzes = (() => {
  const M = typeof Month1Quizzes !== "undefined" ? Month1Quizzes : require("./month1-quizzes.js");
  const STEPS = ["look", "try", "explain"];
  const upTo = n => Array.from({ length: n }, (_, i) => i + 1);

  const list = M.lessons.flatMap((steps, i) => {
    const n = i + 1;
    return [{ key: `lesson-${n}`, kind: "lesson", lessons: [n], steps, name: `lesson ${n}` },
      M.upTo[n] && { key: `upto-${n}`, kind: "test", lessons: upTo(n), steps: M.upTo[n], name: `lessons 1 to ${n}` },
      n % 8 === 0 && { key: `month-${n / 8}`, kind: "month", lessons: upTo(8).map(k => n - 8 + k), steps: M.months[n / 8 - 1], name: `all of month ${n / 8}` }];
  }).filter(Boolean);

  const idOf = (set, step) => `${set.key}.${step}`;
  // "upto-3.2" -> its set, its step (1 to 3) and its questions; nothing if there's no such quiz
  function get(id) {
    const [, key, step] = String(id).match(/^(.+)\.([123])$/) || [], set = list.find(s => s.key === key);
    return set && { id, set, step: Number(step), questions: set.steps[step - 1] };
  }

  // Lessons open the first of a set, and each quiz opens the one after it. What it waits for, or "" once it's open.
  function waits({ set, step }, finished, passed) {
    const lesson = set.lessons.filter(n => !finished[n]).at(-1);
    if (lesson) return `after lesson ${lesson}`;
    return step > 1 && !passed[idOf(set, step - 1)] ? `after ${STEPS[step - 2]}` : "";
  }

  // `left` holds the questions still to answer, `again` those that were missed. Right on the first tap and it's done;
  // a missed one goes to the back and returns, so a quiz ends only when every question has been answered right.
  const start = questions => ({ left: questions.map((_, i) => i), again: [] });
  function answer({ left, again }, right) {
    const [now, ...rest] = left;
    return right ? { left: rest, again: again.filter(i => i !== now) } : { left: [...rest, now], again: [...new Set([...again, now])] };
  }
  return { STEPS, list, idOf, get, waits, start, answer };
})();
if (typeof module !== "undefined") module.exports = Quizzes;

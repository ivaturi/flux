// The kinds of quiz question. `given` holds every fact needed; a wrong tap gets the question that leads back, as in the lessons.
const Questions = (() => {
  // One answer fits. others: [answer, the question that leads back]
  const pick = (given, ask, right, text, ...others) => ({ kind: "pick", given, ask, right, text, others });
  // The same, about a chart. draw() returns what chart.js should draw.
  const see = (draw, given, ask, right, text, ...others) => ({ kind: "pick", draw, given, ask, right, text, others });
  // Work it out with a pen first. The answers stay hidden until you have one; the hint is a way to start.
  const paper = (given, ask, hint, right, text, ...others) => ({ kind: "paper", given, ask, hint, right, text, others });
  // Try every stop of an experiment from quiz-labs.js, then answer a question about what you saw.
  const explore = (lab, given, ask, right, text, ...others) => ({ kind: "explore", lab, given, ask, right, text, others });
  // Say it aloud, then compare with `text`. `again` is another way in, for when it wasn't quite that.
  const explain = (given, ask, text, again) => ({ kind: "explain", given, ask, text, again });
  return { pick, see, paper, explore, explain };
})();
if (typeof module !== "undefined") module.exports = Questions;

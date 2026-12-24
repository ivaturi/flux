// The kinds of page the lessons are built from. A page is { left, right, wire }: the thing itself on the left, the thinking on the right.
// wire({ $, all, memory, ready }) makes it work and calls ready() once there is something to take along; a page without wire() can be left at once.
const Kit = (() => {
  const num = (v, digits = 0) => v.toFixed(digits).replace("-", "−");
  const found = `<p class="found" aria-live="polite"></p>`;

  function shuffle(a) {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // A question with one answer that fits: { ask, right, text, others: [[answer, the question that leads back]], drawn }.
  // A wrong tap is never a cross; q.miss() hears of it, if there is one. drawn: the answers are little drawings.
  function pick(el, q, done) {
    const options = shuffle([[q.right, q.text], ...q.others]);
    el.innerHTML = `${q.ask ? `<h2>${q.ask}</h2>` : ""}<div class="choices ${q.drawn ? "drawn" : ""}">${options.map(([t]) => `<button ${t === q.right ? "data-right" : ""}>${t}</button>`).join("")}</div>${found}`;
    const picks = [...el.querySelectorAll("button")], say = el.querySelector(".found");
    picks.forEach((b, i) => b.onclick = () => {
      say.innerHTML = options[i][1];
      if (options[i][0] !== q.right) { b.className = "out"; if (q.miss) q.miss(); return; }
      picks.forEach(x => { x.disabled = true; x.className = x === b ? "right" : "out"; });
      done();
    });
  }

  // A slider that stops at the given values. slide() keeps its number up to date and calls change(value).
  const slider = (id, text, stops) => `<label>${text}<output id="${id}-out"></output><input id="${id}" type="range" min="0" max="${stops.length - 1}" step="1"></label>`;
  function slide($, id, stops, from, show, change) {
    const input = $("#" + id), out = $(`#${id}-out`);
    const read = () => { const v = stops[input.value]; out.textContent = show(v); return v; };
    input.value = Math.max(0, stops.indexOf(from));
    input.oninput = () => change(read());
    return read();
  }
  const range = (from, to, by) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => Number((from + i * by).toFixed(6)));

  const table = (head, rows, cls = "working") => `<table class="${cls}"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${i ? "" : "soft"} ${i === r.length - 1 ? "hot" : ""}">${i ? c : c.replace(/^(\S+) (\S{1,3})$/, "$1&nbsp;$2")}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  // The puzzle, with a guess on a chart. draw(guess) returns the chart; say(guess) answers without giving it away.
  const guess = ({ title, text, ask, stops, from, show, draw, say = () => "Keep it in mind. Let's find out." }) => ({
    left: `<div class="plot"></div>`,
    right: `<h1>${title}</h1><p class="soft">${text}</p><div class="part">${slider("guess", ask, stops)}<button class="do">that's my guess</button>${found}</div>`,
    wire({ $, memory, ready }) {
      let v = slide($, "guess", stops, memory.guess ?? from, show, now => { v = now; Chart.redraw(); });
      Chart.graph($(".plot"), () => draw(v));
      $(".do").onclick = () => { memory.guess = v; $(".found").innerHTML = say(v); ready(); };
    }
  });

  // Try every stop of a slider, and watch the answers line up in a table; then the question. draw(value, finished) returns the chart; note(value) says how to read it.
  const homing = ({ title, ask, stops, show, head, result, draw, note, q }) => ({
    left: `<div class="plot"></div>`,
    right: `<h2>${title}</h2>${slider("step", ask, stops)}${note ? `<p class="soft part" id="note" aria-live="polite"></p>` : ""}<div id="tried"></div><div class="part" id="q" hidden></div>`,
    wire({ $, ready }) {
      const seen = new Set();
      let v, finished = false;
      const list = () => { $("#tried").innerHTML = table(head, stops.map(s => seen.has(s) ? [show(s), result(s)] : ["&nbsp;", ""]), "log"); };
      const look = now => {
        v = now; seen.add(v); list(); Chart.redraw();
        if (note) { $("#note").textContent = note(v); $("#note").hidden = !note(v); $("#tried").className = note(v) ? "part" : ""; }
        if (seen.size === stops.length && $("#q").hidden) { $("#q").hidden = false; pick($("#q"), q, () => { finished = true; Chart.redraw(); ready(); }); }
      };
      look(slide($, "step", stops, stops[0], show, look));
      Chart.graph($(".plot"), () => draw(v, finished));
    }
  });

  // Something to look at, and a question about it. draw is optional.
  const ask = ({ left = "", draw, right = "", q }) => ({
    left: (draw ? `<div class="plot"></div>` : "") + left, right: `${right}<div id="q" class="${right ? "part" : ""}"></div>`,
    wire({ $, ready }) { if (draw) Chart.graph($(".plot"), draw); pick($("#q"), q, ready); }
  });

  // Work it out with a pen, tap the answer you got, then compare line by line.
  const paper = ({ title = "Your turn, on paper.", given, question, draw, hint, q, yes, head, rows, after, more }) => ({
    left: `<h1>${title}</h1>${given.map(g => `<p>${g}</p>`).join("")}<p class="b">${question}</p>${draw ? `<div class="plot part"></div>` : ""}
      <div class="part"><button class="link">show me how to start</button><p class="soft" id="hint" hidden>${hint}</p></div>`,
    right: `<div id="q"><p class="soft">Take your time. The page will wait.</p><button class="do">${q.drawn ? "I've drawn it" : "I have an answer"}</button></div>`,
    wire({ $, ready }) {
      if (draw) Chart.graph($(".plot"), draw);
      $(".link").onclick = e => { $("#hint").hidden = false; e.currentTarget.hidden = true; };
      $(".do").onclick = () => pick($("#q"), { text: "", ...q }, () => {
        $("#q").innerHTML = `<h2>${yes}</h2>${table(head, rows)}<p class="found">${after}</p>${more ? `<button class="link">${more[0]}</button><p id="more" hidden>${more[1]}</p>` : ""}`;
        if (more) $("#q .link").onclick = e => { $("#more").hidden = false; e.currentTarget.hidden = true; };
        ready();
      });
    }
  });

  // What you saw, and only then its name; then how it's written, sign by sign.
  const name = ({ saw, word, text, lead = "Written down:", formula, meaning, note }) => ({
    left: `<p class="soft">${saw}</p><p class="named">${word}</p><p>${text}</p>`,
    right: `<p class="soft">${lead}</p><p class="formula">${formula}</p><dl class="meaning">${meaning.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>${note ? `<p class="soft part">${note}</p>` : ""}`
  });

  // Does the idea hold somewhere else?
  const elsewhere = ({ q, lead = "The same idea, wearing other clothes:", head, rows, note }) => ({
    left: `<div id="q"></div>`,
    right: `<div id="map" hidden><p class="soft">${lead}</p>${table(head, rows)}${note ? `<p class="soft part">${note}</p>` : ""}</div>`,
    wire({ $, ready }) { pick($("#q"), q, () => { $("#map").hidden = false; ready(); }); }
  });

  const explain = ({ title, ask, own, keep, next }) => ({
    left: `<h1>${title}</h1><p>${ask}</p><button class="do">I've said it</button>`,
    right: `<div id="own" hidden><p class="soft">Something like:</p><p>${own}</p><div class="part"><p class="soft">If you keep one thing from today:</p><h2 class="hot">${keep}</h2></div><p class="soft part">${next}</p></div>`,
    wire({ $, ready }) { $(".do").onclick = e => { $("#own").hidden = false; e.currentTarget.hidden = true; ready(); }; }
  });

  return { num, found, pick, slider, slide, range, table, guess, homing, ask, paper, name, elsewhere, explain };
})();
if (typeof module !== "undefined") module.exports = Kit;

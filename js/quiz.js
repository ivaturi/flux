// Plays a quiz, and lists them. What the questions are is in month1-quizzes.js, what opens when in quizzes.js.
const Quiz = (() => {
  const { STEPS, idOf } = Quizzes;
  const NEXT = ["", "change something, and work out what follows", "find the hole in an explanation, or give one yourself"];
  const steps = set => set.steps.map((questions, i) => ({ id: idOf(set, i + 1), set, step: i + 1, questions }));
  const waits = q => Quizzes.waits(q, Store.finished(), Store.passed());
  const isOpen = q => !!Store.passed()[q.id] || !waits(q);
  // A quiz's name in full, for the header and the activity page
  const title = q => `${q.set.kind === "lesson" ? Lessons.list[q.set.lessons[0] - 1].title : q.set.name}: ${STEPS[q.step - 1]}`;

  // What to try next, for home: on the lesson you finished last, then on several lessons together, then what you left out.
  function suggest() {
    const last = Math.max(0, ...Object.keys(Store.finished()).map(Number)), rank = s => s.key === `lesson-${last}` ? 0 : s.kind === "lesson" ? 2 : 1;
    return [...Quizzes.list].sort((a, b) => rank(a) - rank(b)).map(set => steps(set).find(q => !Store.passed()[q.id] && !waits(q))).find(Boolean);
  }

  function menu(app) {
    // As in Fika, Bora and Agora. Locked: a bare number. Open: a ring. Every question right: green.
    const passed = Store.passed(), all = Quizzes.list.flatMap(steps);
    const mark = q => {
      const done = passed[q.id], wait = waits(q), label = `aria-label="${title(q)}, ${done ? "done" : wait || "open"}"`;
      return isOpen(q) ? `<a class="${done ? "all" : "open"}" href="#quiz-${q.id}" ${label}><i>${q.step}</i></a>` : `<span role="img" ${label}><i>${q.step}</i></span>`;
    };
    const row = set => {
      const own = steps(set), shut = !own.some(isOpen);
      return `<li class="${shut ? "" : "now"}"><span class="n">${set.kind === "lesson" ? set.lessons[0] : ""}</span><span>${set.kind === "lesson" ? Lessons.list[set.lessons[0] - 1].title : set.kind === "test" ? `test on ${set.name}` : set.name}</span>${shut ? `<span class="n">${waits(own[0])}</span>` : `<span class="steps">${own.map(mark).join("")}</span>`}</li>`;
    };
    app.innerHTML = `<div class="page"><header class="top"><span>quiz</span><a href="#home">close</a></header>
      <p class="lead">1 is to look closely, 2 to try things out, 3 to explain. Answer every question right and the next one opens. One you miss comes back at the end.</p>
      <ul class="sets">${Quizzes.list.map(row).join("")}</ul>
      <p class="note">${all.filter(q => passed[q.id]).length} of ${all.length} done. They never hold up the next lesson.</p></div>`;
  }

  // Each kind of question as a page like those in the lessons. miss() is called when a tap doesn't fit.
  function page(q, miss) {
    const own = { ask: q.ask, right: q.right, text: q.text, others: q.others, drawn: q.drawn, miss };
    if (q.kind === "explore") return Kit.homing({ ...QuizLabs[q.lab], title: q.given, q: own });
    if (q.kind === "pick") return q.draw ? Kit.ask({ draw: q.draw, right: `<p>${q.given}</p>`, q: own }) : Kit.ask({ left: `<h2>${q.given}</h2>`, q: own });
    if (q.kind === "paper") return {
      left: `<p class="soft">With your pen</p><h2>${q.given}</h2>${q.draw ? `<div class="plot part"></div>` : ""}<p class="b">${q.ask}</p><div class="part"><button class="link">show me how to start</button><p class="soft" id="hint" hidden>${q.hint}</p></div>`,
      right: `<div id="q"><p class="soft">Take your time. The page will wait.</p><button class="do">${q.drawn ? "I've drawn it" : "I have an answer"}</button></div>`,
      wire({ $, ready }) {
        if (q.draw) Chart.graph($(".plot"), q.draw);
        $(".link").onclick = e => { $("#hint").hidden = false; e.currentTarget.hidden = true; };
        $(".do").onclick = () => Kit.pick($("#q"), { ...own, ask: q.drawn ? "Which one looks like yours?" : "What did you get?" }, ready);
      }
    };
    return {
      left: `<h2>${q.given}</h2><p>${q.ask}</p><p class="soft">Say it aloud first.</p><button class="do">I've said it</button>`,
      right: `<div id="own" hidden><p class="soft">Something like:</p><p>${q.text}</p><div class="choices" id="judge"><button>that's what I said</button><button>not quite</button></div>${Kit.found}</div>`,
      wire({ $, all, ready }) {
        $(".do").onclick = e => { $("#own").hidden = false; e.currentTarget.hidden = true; };
        const [yes, no] = all("#judge button");
        const judged = (tapped, other) => { [yes, no].forEach(b => { b.disabled = true; }); tapped.className = "right"; other.className = "out"; ready(); };
        yes.onclick = () => judged(yes, no);
        no.onclick = () => { miss(); judged(no, yes); $(".found").textContent = `${q.again} It comes back at the end, so you can try again.`; };
      }
    };
  }

  function open(app, quiz) {
    const { id, set, step, questions } = quiz, $ = q => app.querySelector(q), all = q => [...app.querySelectorAll(q)];
    const top = `<header class="top"><a href="#quizzes">quizzes</a><span>${set.name} · ${STEPS[step - 1]}<span id="again"></span></span></header>`;
    let place = Store.quizPlace(id, questions.length) || Quizzes.start(questions);

    function show() {
      const at = place.left[0], done = questions.length - place.left.length;
      let missed = false;
      const s = page(questions[at], () => { missed = true; });
      app.innerHTML = `${top}<div class="ticks" role="img" aria-label="${done} of ${questions.length} answered">${questions.map((_, i) => `<i class="${i < done ? "on" : ""}"></i>`).join("")}</div>
        <div class="bench quiz"><div>${s.left}</div><div>${s.right}</div></div>
        <nav class="bottom"><span></span><button id="next" style="visibility:hidden">next</button></nav>`;
      if (place.again.includes(at)) $("#again").textContent = " · once more";
      s.wire({ $, all, memory: {}, ready: () => { $("#next").style.visibility = "visible"; } });
      $("#next").onclick = () => {
        place = Quizzes.answer(place, !missed);
        if (place.left.length) { Store.quizLeftAt(id, place); show(); } else { Store.pass(id); result(); }
      };
      scrollTo(0, 0);
    }

    function result() {
      const last = step === set.steps.length;
      const text = !last ? `Next, ${STEPS[step]}: ${NEXT[step]}.` : { lesson: "That's all three. This lesson is yours.", test: "That's all three. These lessons hold together now.", month: "That's all of month 1. You can take a rule, say it in a line, and know what follows." }[set.kind];
      app.innerHTML = `${top}<div class="bench"><div><h1>Every question right.</h1><p class="soft">${text}</p></div></div>
        <nav class="bottom"><a class="back" href="#quizzes">all quizzes</a><a id="next" href="${last ? "#home" : `#quiz-${idOf(set, step + 1)}`}">${last ? "done" : `next: ${STEPS[step]}`}</a></nav>`;
      scrollTo(0, 0);
    }
    show();
  }

  return { menu, open, isOpen, suggest, title };
})();

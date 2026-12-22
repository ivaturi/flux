// The course and its lessons. A lesson is a list of pages; each page is a bench with the thing itself on the left and the thinking on the right.
// wire() makes a page work and calls ready() once there is something to take along; a page without wire() can be left at once.
// memory is kept with your place in the lesson, for things a later page reads back to you.
// `keep` is the one sentence worth keeping, shown again in the activity history.
const Lessons = (() => {
  // The one rule behind the lesson: every five minutes, the cup loses a share of its gap to the room.
  const COFFEE = { start: 90, room: 20, share: .1 };
  const after = (steps, c = COFFEE) => c.room + (c.start - c.room) * (1 - c.share) ** steps;

  function shuffle(a) {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // A question with one answer that fits. A wrong tap gets a question that leads back, never a cross.
  function pick(el, q, right) {
    el.innerHTML = `${q.ask ? `<h2>${q.ask}</h2>` : ""}<div class="choices">${shuffle([q.right, ...q.others.map(o => o[0])]).map(t => `<button>${t}</button>`).join("")}</div><p class="found" aria-live="polite"></p>`;
    const picks = [...el.querySelectorAll("button")], say = el.querySelector(".found");
    picks.forEach(b => b.onclick = () => {
      const other = q.others.find(o => o[0] === b.textContent);
      if (other) { b.className = "out"; say.textContent = other[1]; return; }
      picks.forEach(x => { x.disabled = true; x.className = x === b ? "right" : "out"; });
      say.textContent = q.text;
      right();
    });
  }

  // ---- Month 1, lesson 1 ----
  const cup = [
    { left: `<div class="plot"></div>`,
      right: `<h1>A cup of coffee goes from 90° to 40° in an hour.</h1>
        <p class="soft">It lost 50°. The room is at 20°. You forget the cup for one more hour.</p>
        <div class="part"><label>How warm is it then? Slide the ring.<output></output><input id="guess" type="range" min="-10" max="60" step="1"></label>
        <button class="do">that's my guess</button><p class="found" aria-live="polite"></p></div>`,
      wire({ $, ready, memory }) {
        const slider = $("#guess"), out = $("output");
        slider.value = memory.guess ?? 40;
        const show = () => { out.textContent = slider.value.replace("-", "−") + "°"; };
        show();
        Chart.plot($(".plot"), () => ({ label: "90 degrees at the start, 40 degrees after one hour, and your guess at two hours", minutes: 120, low: -10, room: 20, points: [[0, 90], [60, 40]], tags: [[0, 90], [60, 40]], guess: Number(slider.value) }));
        slider.oninput = () => { show(); Chart.redraw(); };
        $(".do").onclick = () => {
          memory.guess = Number(slider.value);
          $(".found").textContent = memory.guess < 20 ? "That's colder than the room. Could the room do that to a cup? Keep it in mind, and watch what happens." : "Keep it in mind. Let's go back to the start and watch closely.";
          ready();
        };
      } },

    { left: `<div class="plot"></div>`,
      right: `<h2>Watch the cup, five minutes at a time.</h2>
        <table style="margin-top:1rem"><thead><tr><th scope="col">time</th><th scope="col">coffee</th><th scope="col">gap</th><th scope="col">lost in the next 5 min</th></tr></thead><tbody></tbody></table>
        <button class="do">wait 5 minutes</button><div class="part" id="q" hidden></div>`,
      wire({ $, ready }) {
        const last = 5;
        let n = 0, run = false;
        const rows = () => {
          $("tbody").innerHTML = Array.from({ length: last + 1 }, (_, i) => i > n ? "<tr><td></td><td></td><td></td><td></td></tr>"
            : `<tr><td class="soft">${i * 5} min</td><td>${after(i).toFixed(1)}°</td><td>${(after(i) - 20).toFixed(1)}</td><td class="hot b">${i < n ? (after(i) - after(i + 1)).toFixed(1) : ""}</td></tr>`).join("");
        };
        const seen = () => Array.from({ length: (run ? 12 : n) + 1 }, (_, i) => [i * 5, after(i)]);
        Chart.plot($(".plot"), () => ({ label: "The coffee's temperature every five minutes", minutes: 60, room: 20, under: true, points: seen(), drops: seen().slice(1).map(([m, d], i) => [m, after(i), d]) }));
        rows();
        $(".do").onclick = () => {
          n++; rows(); Chart.redraw();
          if (n < last) return;
          $(".do").hidden = true;
          $("#q").hidden = false;
          pick($("#q"), { ask: "It keeps losing less. What decides how much?", right: "it loses a tenth of the gap",
            text: "And there's the 40° after an hour. The gap decides the loss, then the loss changes the gap. Round and round.",
            others: [["it loses 0.7 less each time", "From 7.0 to 6.3 is 0.7 less. Is 6.3 to 5.7 the same?"], ["it loses a tenth of its temperature", "At the start the coffee was at 90. Is 7 a tenth of 90?"]] },
            () => { run = true; Chart.redraw(); ready(); });
        };
      } },

    { left: `<h1>Your turn, on paper.</h1><p>A new cup starts at 60°, in the same 20° room.</p><p>Every 5 minutes it loses a tenth of its gap to the room.</p><p class="b">How warm is it after 15 minutes?</p>
        <div class="part"><button class="link">show me how to start</button>
        <p class="soft" id="hint" hidden>Make three columns: gap, loses, coffee. The first gap is 60 − 20 = 40. A tenth of 40 is 4, so the coffee drops to 56. Now find the new gap.</p></div>`,
      right: `<div id="q"><p class="soft">Take your time. The page will wait.</p><button class="do">I have a number</button></div>`,
      wire({ $, ready }) {
        $(".link").onclick = e => { $("#hint").hidden = false; e.currentTarget.hidden = true; };
        $(".do").onclick = () => pick($("#q"), { ask: "What did you get?", right: "about 49°", text: "",
          others: [["48°", "That takes 4° off three times. Is the gap still 40 after the first five minutes?"], ["56°", "Right for the first five minutes. What is the gap now?"], ["about 44°", "That takes a tenth of 60, then a tenth of 54. A tenth of what, though?"]] },
          () => {
            $("#q").innerHTML = `<h2>Yes, about 49°. Compare it line by line.</h2>
              <table class="working" style="margin-top:1rem"><thead><tr><th scope="col">time</th><th scope="col">gap</th><th scope="col">loses</th><th scope="col">coffee</th></tr></thead><tbody>
              ${[["0 min", "40", "4", "60"], ["5 min", "36", "3.6", "56"], ["10 min", "32.4", "3.24", "52.4"], ["15 min", "29.16", "", "49.16"]].map(([t, g, l, c], i) => `<tr><td class="soft">${t}</td><td>${g}</td><td>${l}</td><td class="${i === 3 ? "hot b" : ""}">${c}°</td></tr>`).join("")}</tbody></table>
              <p class="found">Look, take a step, look again. Computers do the same, only with much smaller steps.</p>
              <button class="link">one more, if you like: where is it at 20 minutes?</button><p id="more" hidden>A tenth of 29.16 is about 2.9, so it's at about 46.2°.</p>`;
            $("#q .link").onclick = e => { $("#more").hidden = false; e.currentTarget.hidden = true; };
            ready();
          });
      } },

    { left: `<div class="plot"></div><p class="soft" id="two" aria-live="polite"></p>`,
      right: `<h2>Now you're in charge of the cup. Can you make the line do these three things?</h2>
        <ul class="finds part"><li data-f="up">go up</li><li data-f="flat">stay flat</li><li data-f="fast">start 20° or more from the room, and be within 1° of it in an hour</li></ul>
        <div class="part">${[["start", "The coffee starts at", 0, 90, 5], ["room", "The room is at", 0, 40, 5], ["share", "Every 5 minutes it loses", 5, 40, 5]].map(([id, t, min, max, step]) => `<label>${t}<output id="${id}-out"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}"></label>`).join("")}</div>
        <p class="found" aria-live="polite"></p>`,
      wire({ $, all, ready, memory }) {
        const c = { ...COFFEE }, unit = { start: v => v + "°", room: v => v + "°", share: v => v + "% of the gap" };
        const show = () => {
          for (const id in unit) $(`#${id}-out`).textContent = unit[id]($("#" + id).value);
          const own = c.start === 90 && c.room === 20 && c.share === .1;
          $("#two").textContent = own ? `Your coffee after two hours: ${Math.round(after(24))}°.${memory.guess == null ? "" : ` You guessed ${String(memory.guess).replace("-", "−")}°, the ring.`}` : `After an hour ${Math.round(after(12, c))}°, after two ${Math.round(after(24, c))}°.`;
        };
        for (const id in unit) {
          $("#" + id).value = id === "share" ? 10 : c[id];
          $("#" + id).oninput = e => {
            c[id] = id === "share" ? e.target.value / 100 : Number(e.target.value);
            show(); Chart.redraw();
            const gap = Math.abs(c.start - c.room);
            if (c.start < c.room) $("[data-f=up]").className = "ok";
            if (!gap) $("[data-f=flat]").className = "ok";
            if (gap >= 20 && Math.abs(after(12, c) - c.room) <= 1) $("[data-f=fast]").className = "ok";
            if (all(".finds .ok").length === 3) { $(".found").textContent = "The start is where the line begins. The room is where it's heading. The share is how fast it gets there. The rule never changed."; ready(); }
          };
        }
        show();
        Chart.plot($(".plot"), () => ({ label: "Temperature over two hours with your settings", minutes: 120, low: -10, room: c.room, under: c.start >= c.room, guess: memory.guess, curve: Array.from({ length: 25 }, (_, i) => [i * 5, after(i, c)]), tag: [120, after(24, c)] }));
      } },

    { left: `<p class="soft">A rule that says how fast something changes, from how it is right now.</p><p class="named">differential equation</p>
        <p>The rule only knows about this moment. Give it a start, and moment by moment it draws the whole curve.</p>`,
      right: `<p class="soft">Yours, written down:</p><p class="formula" style="margin-top:.8rem">loss in 5 min = <span class="hot">¹⁄₁₀</span> × (<span class="hot">T</span> − <span class="hot">20</span>)</p>
        <dl class="meaning"><dt>T</dt><dd>how warm the coffee is right now</dd><dt>20</dt><dd>the room, where it's heading</dd><dt>T − 20</dt><dd>the gap, which decides everything</dd><dt>¹⁄₁₀</dt><dd>the share, which depends on the cup</dd></dl>
        <p class="soft part">Strictly, a differential equation speaks of this very instant, not of the next five minutes. Closing that gap is lesson 2.</p>` },

    { left: `<div id="q"></div>`,
      right: `<div id="map" hidden><p class="soft">The same rule, wearing other clothes:</p><table class="working" style="margin-top:.8rem"><thead><tr><th scope="col">coffee</th><th scope="col">painkiller</th></tr></thead><tbody>
        ${[["the gap to the room", "what's left in the body"], ["the room, where it's heading", "none left"], ["a tenth every 5 minutes", "a fifth every hour"], ["loses most at the start", "clears most in the first hour"]].map(r => `<tr><td>${r[0]}</td><td class="hot">${r[1]}</td></tr>`).join("")}</tbody></table></div>`,
      wire({ $, ready }) {
        pick($("#q"), { ask: "Does it still work somewhere else? Say that every hour, a body clears a fifth of the painkiller still in it. When does it clear the most?", right: "in the first hour",
          text: "Most there, so most cleared.", others: [["the same every hour", "A fifth of what's still there. Is as much still there later on?"], ["in the last hours", "How much is left to take a fifth of by then?"]] },
          () => { $("#map").hidden = false; ready(); });
      } },

    { left: `<h1>50° in the first hour, only 14° in the second.</h1><p>Say it aloud, as you would to a friend: why?</p><button class="do">I've said it</button>`,
      right: `<div id="own" hidden><p class="soft">Something like:</p><p>The loss depends on the gap, and the first hour used up most of the gap. From 40° there are only 20 left to lose.</p>
        <div class="part"><p class="soft">If you keep one thing from today:</p><h2 class="hot">The gap sets the loss, and the loss shrinks the gap.</h2></div>
        <p class="soft part">Next time: coffee doesn't sit still for five minutes and then drop. What if you look every minute? Every second?</p></div>`,
      wire({ $, ready }) { $(".do").onclick = e => { $("#own").hidden = false; e.currentTarget.hidden = true; ready(); }; } }
  ];

  // Each month: name, what it's about, how it ends, and its eight lessons.
  const months = [
    ["Change", "The calculus you need, rebuilt from scratch.", "Write the coffee's rule in symbols, and solve it.", [
      ["The cup that slows down", "a rule for change"], ["Smaller steps", "from jumps to a smooth curve"], ["How fast is now?", "the derivative"], ["Reading hills", "slopes by eye"],
      ["Adding it back up", "the integral"], ["There and back", "why those two undo each other"], ["What grows like itself", "savings and the number e"], ["The coffee in one line", "write it, then solve it"]]],
    ["Rules with one start", "See what a rule will do before you solve it.", "Predict a real cup in your kitchen, then measure it.", [
      ["Arrows everywhere", "a map of every possible curve"], ["Where it settles", "resting points, steady and shaky"], ["When steps go wrong", "how a computer can be fooled"], ["Pulling it apart", "solving by separating"],
      ["The crowded pond", "growth that runs out of room"], ["One fish too many", "tipping points"], ["Filling and leaking", "two things at once"], ["Your own cup", "predict it, then measure it"]]],
    ["Things that swing", "Rules about how the change itself changes.", "Predict a real pendulum on paper, then time it.", [
      ["A push, not a speed", "second order"], ["Two starting facts", "where it is and how fast it moves"], ["The spring", "why it overshoots"], ["Round and round", "a swing is the shadow of a circle"],
      ["Stiffer, heavier", "what sets the beat"], ["The pendulum", "why weight doesn't matter"], ["Dying away", "friction, three ways"], ["Your own pendulum", "predict it, then time it"]]]
  ];

  // Only written lessons are here; the course page lists the rest.
  const list = [{ title: "The cup that slows down", about: "a cup of coffee, a pen and some paper", keep: "The gap sets the loss, and the loss shrinks the gap.", pages: cup }];

  return { list, months, after };
})();
if (typeof module !== "undefined") module.exports = Lessons;

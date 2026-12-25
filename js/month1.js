// Month 1, change: eight lessons, from a cooling cup to a differential equation solved on paper.
// Each lesson: about (one line on home), idea (its word and meaning, for the notebook), keep (the sentence worth keeping), pages.
// `book` is the chapter to read next in Calculus Made Easy: title, link and, where it helps, a note. `sources` are others worth reading after the lesson: title and link.
// Every lesson has a page that asks why the rule must be so. `sums` is the arithmetic behind the pages, which the test checks; the quizzes use it too.
const Month1 = (() => {
  const K = typeof Kit !== "undefined" ? Kit : require("./kit.js"), C = typeof Chart !== "undefined" ? Chart : require("./chart.js");
  const { num, range } = K;

  // The cup. Lesson 1 takes a tenth of the gap every five minutes; from lesson 2 it is 2% a minute, taken in steps of any size.
  const COFFEE = { start: 90, room: 20, share: .1 }, RATE = .02;
  const after = (steps, c = COFFEE) => c.room + (c.start - c.room) * (1 - c.share) ** steps;
  const inSteps = (step, minutes = 60, start = 90) => 20 + (start - 20) * (1 - RATE * step) ** (minutes / step);
  const smooth = (t, start = 90) => 20 + (start - 20) * Math.exp(-RATE * t);

  // ---------------- 1. The cup that slows down ----------------
  const cup = { title: "The cup that slows down", about: "a cup of coffee, a pen and some paper",
    idea: ["differential equation", "A rule that says how fast something changes, from how it is right now."],
    keep: "The gap sets the loss, and the loss shrinks the gap.",
    book: ["The preliminary terrors", "https://calculusmadeeasy.org/1.html"],
    sources: [["Cream in your coffee: now, or later? A test", "https://vernier.com/vernier-ideas/cooling-coffee"]],
    pages: [
    K.guess({ title: "A cup of coffee goes from 90° to 40° in an hour.", text: "It lost 50°. The room is at 20°. You forget the cup for one more hour. (Degrees are Celsius, here and everywhere in Flux. The numbers are made up. A real cup is a little messier.)",
      ask: "How warm is it then? Slide the ring.", stops: range(-10, 60, 1), from: 40, show: v => num(v) + "°",
      draw: g => C.coffee({ label: "90 degrees at the start, 40 after one hour, and your guess at two hours", minutes: 120, low: -10, dots: [[0, 90], [60, 40]], tags: [[0, 90], [60, 40]], ring: [120, g] }),
      say: g => g < 20 ? "That's colder than the room. Could the room do that to a cup? Keep it in mind, and watch what happens." : "Keep it in mind. Let's go back to the start and watch closely." }),

    { left: `<div class="plot"></div>`,
      right: `<h2>Watch the cup, five minutes at a time.</h2><div id="log" class="part"></div><button class="do">wait 5 minutes</button><div class="part" id="q" hidden></div>`,
      wire({ $, ready }) {
        const last = 5;
        let n = 0, run = false;
        const list = () => { $("#log").innerHTML = K.table(["time", "coffee", "gap", "lost in the next 5 min"], Array.from({ length: last + 1 }, (_, i) => i > n ? ["&nbsp;", "", "", ""]
          : [`${i * 5} min`, after(i).toFixed(1) + "°", (after(i) - 20).toFixed(1) + "°", i < n ? (after(i) - after(i + 1)).toFixed(1) + "°" : ""]), "log"); };
        const seen = () => Array.from({ length: (run ? 12 : n) + 1 }, (_, i) => [i * 5, after(i)]);
        C.graph($(".plot"), () => C.coffee({ label: "The coffee's temperature every five minutes", minutes: 60, under: true, dots: seen(), tags: [seen().at(-1)], drops: seen().slice(1).map(([m, d], i) => [m, after(i), d]) }));
        list();
        $(".do").onclick = () => {
          n++; list(); C.redraw();
          if (n < last) return;
          $(".do").hidden = true;
          $("#q").hidden = false;
          K.pick($("#q"), { ask: "It keeps losing less. What decides how much?", right: "it loses a tenth of the gap",
            text: "And there's the 40° after an hour. The gap decides the loss, then the loss changes the gap. Round and round.",
            others: [["it loses 0.7° less each time", "From 7.0° to 6.3° is 0.7° less. Is 6.3° to 5.7° the same?"], ["it loses a tenth of its temperature", "At the start the coffee was at 90°. Is 7° a tenth of 90°?"]] },
            () => { run = true; C.redraw(); ready(); });
        };
      } },

    { left: `<h2>Why the gap, and not the temperature?</h2><p>Start from one thing: the warmer something is, the more heat it gives off. That goes for the coffee. It goes for the room too. Say that every extra degree adds the same amount.</p><p class="soft">That's a simplification, and a good one for a cup with a lid. The numbers on the bars have no unit: they count how many times the heat of one extra degree. They start from 0°. Things at 0° give off heat too, but that part is the same on both sides, so it cancels.</p>
        <div class="flows part"></div>${K.slider("warm", "The coffee is at", range(0, 90, 5))}`,
      right: `<p class="soft" id="wait">Slide the coffee from hot to cold, and watch what's left over.</p><div id="q" hidden></div>`,
      wire({ $, ready }) {
        const draw = t => {
          const bar = (text, v, cls = "") => `<p>${text}</p><div><i class="${cls}" style="width:${Math.abs(v) / 90 * 100}%"></i><span>${num(v)}</span></div>`;
          $(".flows").innerHTML = bar("heat the coffee gives the room", t) + bar("heat the room gives back", 20) + bar(t < 20 ? "what the coffee gains" : "what the coffee really loses", Math.abs(t - 20), "strong");
        };
        draw(K.slide($, "warm", range(0, 90, 5), 90, v => v + "°", t => {
          draw(t);
          if (t > 20 || !$("#q").hidden) return;
          $("#wait").hidden = true; $("#q").hidden = false;
          K.pick($("#q"), { ask: "One cup is at 90° in a sauna at 60°. The same kind of cup is at 50° in a room at 20°. Which loses heat faster?", right: "they lose the same",
            text: "Both are 30° above their surroundings. If every degree counts the same, what goes out minus what comes back depends only on the difference. So the gap isn't just a pattern in a table: it follows from how heat goes both ways. Real cups come close. One that steams without a lid loses some extra.",
            others: [["the cup at 90°", "It gives off more, true. How much does the sauna give back?"], ["the cup at 50°", "Its room gives back less. But how much does the cup give off to begin with?"]] }, ready);
        }));
      } },

    K.paper({ given: ["A new cup starts at 60°, in the same 20° room.", "Every 5 minutes it loses a tenth of its gap to the room."], question: "How warm is it after 15 minutes?",
      hint: "Make three columns: gap, loses, coffee. The first gap is 60° − 20° = 40°. A tenth of 40° is 4°, so the coffee drops to 56°. Now find the new gap.",
      q: { ask: "What did you get?", right: "about 49°", others: [["48°", "That takes 4° off three times. Is the gap still 40° after the first five minutes?"], ["56°", "Right for the first five minutes. What is the gap now?"], ["about 44°", "That takes a tenth of 60°, then a tenth of 54°. A tenth of what, though?"]] },
      yes: "Yes, about 49°. Compare it line by line.", head: ["time", "gap", "loses", "coffee"], rows: [["0 min", "40°", "4°", "60°"], ["5 min", "36°", "3.6°", "56°"], ["10 min", "32.4°", "3.24°", "52.4°"], ["15 min", "29.16°", "", "49.16°"]],
      after: "Look, take a step, look again. Computers do the same, only with much smaller steps.", more: ["one more, if you like: where is it at 20 minutes?", "A tenth of 29.16° is about 2.9°, so it's at about 46.2°."] }),

    { left: `<div class="plot"></div><p class="soft" id="two" aria-live="polite"></p>`,
      right: `<h2>Now you're in charge of the cup. Can you make the line do these three things?</h2>
        <ul class="finds part"><li data-f="up">go up</li><li data-f="flat">stay flat</li><li data-f="fast">start 20° or more from the room, and be within 1° of it in an hour</li></ul>
        <div class="part">${K.slider("start", "The coffee starts at", range(0, 90, 5))}${K.slider("room", "The room is at", range(0, 40, 5))}${K.slider("share", "Every 5 minutes it loses", range(5, 40, 5))}</div>${K.found}`,
      wire({ $, all, memory, ready }) {
        const c = { ...COFFEE };
        const say = () => {
          const own = c.start === 90 && c.room === 20 && c.share === .1;
          $("#two").textContent = own ? `Your coffee after two hours: ${Math.round(after(24))}°.${memory.guess == null ? "" : ` You guessed ${num(memory.guess)}°, the ring.`}` : `After an hour ${Math.round(after(12, c))}°, after two ${Math.round(after(24, c))}°.`;
        };
        const change = (id, v) => {
          c[id] = v; say(); C.redraw();
          const gap = Math.abs(c.start - c.room);
          if (c.start < c.room) $("[data-f=up]").className = "ok";
          if (!gap) $("[data-f=flat]").className = "ok";
          if (gap >= 20 && Math.abs(after(12, c) - c.room) <= 1) $("[data-f=fast]").className = "ok";
          if (all(".finds .ok").length === 3) { $(".found").textContent = "The start is where the line begins. The room is where it's heading. The share is how fast it gets there: a wide, thin cup lets heat out quickly, a big full mug has more heat in it, so it cools more slowly. The rule never changed."; ready(); }
        };
        K.slide($, "start", range(0, 90, 5), 90, v => v + "°", v => change("start", v));
        K.slide($, "room", range(0, 40, 5), 20, v => v + "°", v => change("room", v));
        K.slide($, "share", range(5, 40, 5), 10, v => v + "% of the gap", v => change("share", v / 100));
        say();
        C.graph($(".plot"), () => C.coffee({ label: "Temperature over two hours with your settings", minutes: 120, low: -10, room: c.room, under: c.start >= c.room, ring: memory.guess == null ? null : [120, memory.guess], lines: [{ pts: range(0, 24, 1).map(i => [i * 5, after(i, c)]) }], tags: [[120, after(24, c)]] }));
      } },

    K.name({ saw: "A rule that says how fast something changes, from how it is right now.", word: "differential equation", text: "The rule only knows about this moment. Give it a start, and moment by moment it draws the whole curve.",
      lead: "Yours, written down:", formula: `loss in 5 min = <b>¹⁄₁₀</b> × (<b>T</b> − <b>20°</b>)`,
      meaning: [["T", "how warm the coffee is as the five minutes begin"], ["20°", "the room, where it's heading"], ["T − 20°", "the gap, which decides everything"], ["¹⁄₁₀", "the share, which depends on the cup"]],
      note: "Strictly, a differential equation speaks of this very instant, not of the next five minutes. Lesson 2 gets from one to the other." }),

    K.elsewhere({ q: { ask: "Does it still work somewhere else? Say that every hour, a body clears a fifth of the painkiller still in it. When does it clear the most?", right: "in the first hour",
        text: "Most there, so most cleared.", others: [["the same every hour", "A fifth of what's still there. Is as much still there later on?"], ["in the last hours", "How much is left to take a fifth of by then?"]] },
      lead: "The same rule, wearing other clothes:", head: ["coffee", "painkiller"], rows: [["the gap to the room", "what's left in the body"], ["the room, where it's heading", "none left"], ["a tenth every 5 minutes", "a fifth every hour"], ["loses most at the start", "clears most in the first hour"]] }),

    K.explain({ title: "50° in the first hour, only 14° in the second.", ask: "Say it aloud, as you would to a friend: why?",
      own: "The coffee gives heat to the room and gets some back, so only the gap counts. The first hour used up most of the gap. From 40° there are only 20° left to lose.",
      keep: "The gap sets the loss, and the loss shrinks the gap.", next: "Next time: coffee doesn't sit still for five minutes and then drop. What if you look every minute? Every second?" })
  ] };

  // ---------------- 2. Smaller steps ----------------
  const STEPS = [60, 30, 10, 5, 1, .1];
  const stepName = s => s === 60 ? "1 hour" : s === .1 ? "6 seconds" : `${s} min`;
  const steps = { title: "Smaller steps", about: "one hour, cut finer and finer",
    idea: ["limit", "The one number that answers close in on, as the steps shrink towards nothing."],
    keep: "The smaller the step, the less it misses. The answers close in on one number.",
    book: ["On different degrees of smallness", "https://calculusmadeeasy.org/2.html"],
    sources: [["Archimedes and his 96 sides", "https://www.pbs.org/wgbh/nova/archimedes/pi-nf.html"],
      ["Small steps to orbit: the maths in Hidden Figures", "https://www.aip.org/inside-science/exploring-the-math-in-hidden-figures"]],
    pages: [
    K.guess({ title: "Two people predict the same cup. After an hour, one says 40°, the other 6°.",
      text: "Both know that at every moment, the coffee cools at 2% of its gap a minute. That's how fast right now, like 50 km an hour. But they look at the gap only when a step begins, and pretend it stays put until the next. The first takes twelve steps of five minutes, 10% each, as you did in lesson 1. The second takes one of an hour: 60 × 2% is 120% of the gap. Neither is exact.",
      ask: "And with sixty steps of one minute?", stops: range(20, 60, 1), from: 40, show: v => v + "°",
      draw: g => C.coffee({ label: "Two answers for one hour, 40 and 6 degrees, and your guess", minutes: 60, dots: [[0, 90], [60, inSteps(5)], [60, inSteps(60)]], tags: [[0, 90], [60, inSteps(60)]], ring: [60, g] }) }),

    K.homing({ title: "Cut the hour finer and finer. Where do the predictions end up?", ask: "One step is", stops: STEPS, show: stepName, head: ["step", "prediction for one hour"], result: s => inSteps(s).toFixed(1) + "°",
      note: s => s === 60 ? "This line is a prediction, not the coffee: dead straight for an hour. Real coffee slows down as the gap shrinks, and never gets below 20°." : s >= 5 ? "Still a prediction: straight from dot to dot, with a new look at the gap at each." : "",
      draw: (s, finished) => C.coffee({ label: `The hour in steps of ${stepName(s)}`, minutes: 60, under: true, lines: [...(finished ? [{ f: t => smooth(t), look: "thin" }] : []), { pts: range(0, 60 / s, 1).map(i => [i * s, inSteps(s, i * s)]) }], dots: s >= 5 ? range(0, 60 / s, 1).map(i => [i * s, inSteps(s, i * s)]) : [], tags: [[60, inSteps(s)]] }),
      q: { ask: "Keep cutting. What happens to the answer?", right: "it closes in on one number", text: "About 41.1°. That's what the rule really says: a smooth curve, no straight bits. (Lesson 1's cup lost a full tenth every five minutes. That's a little faster, about 2.1% a minute.)",
        others: [["it keeps climbing for ever", "Look at the last few jumps: 1.4°, then 1°, then 0.3°. Are they growing?"], ["it changes at random", "Every finer step moved it the same way. By more each time, or by less?"]] } }),

    K.ask({ draw: () => C.coffee({ label: "One step of 30 minutes, drawn as a straight line, falls below the smooth curve", minutes: 60, under: true, lines: [{ f: t => smooth(t), look: "thin" }, { pts: [[0, 90], [30, inSteps(30, 30)]] }], dots: [[0, 90], [30, inSteps(30, 30)]], tags: [[30, inSteps(30, 30)]] }),
      left: `<p class="soft">Green: one step of 30 minutes, a straight line. The thin curve: what the rule says when it's followed at every moment.</p>`,
      right: `<h2>Why does a big step go too low?</h2><p class="soft">At 90° the gap is 70°, and 2% of that is 1.4° a minute. One step of 30 minutes takes 1.4° off, thirty times, and lands on 48°.</p>`,
      q: { ask: "What did the step forget?", right: "the gap was shrinking all along", text: "After ten minutes the coffee no longer loses 1.4° a minute, but the step still does. A step believes that nothing changes while it lasts. The shorter it is, the closer that comes to being true.",
        others: [["the room gets colder", "The room stays at 20° throughout. What does change while the coffee cools?"], ["the rule stopped working", "2% a minute of the gap is true at every moment. Which gap did the step use, though?"]] } }),

    K.paper({ given: ["A cup is at 60°, in a 20° room. At every moment it cools at 2% of its gap a minute.", "Work out ten minutes twice: first in one step of ten minutes, then in two steps of five."], question: "Which two temperatures do you get?",
      hint: "A step keeps the first gap all the way, so ten minutes at 2% a minute is 20% of it. The gap is 40°, so take off 20% of 40°. For the second way, take 10% of 40° first, find the new gap, then take 10% of that.",
      q: { ask: "What did you get?", right: "52° and 52.4°", others: [["52° both times", "The first is right. After the first five minutes the gap is 36°. What is 10% of that?"], ["48° and 48.6°", "That takes 20% of 60°. A share of the temperature, or of the gap?"], ["52° and 51.6°", "In the second five minutes, does it lose more than in the first, or less?"]] },
      yes: "Yes. Two short steps end a little warmer.", head: ["way", "gap", "loses", "coffee"], rows: [["one step", "40°", "8°", "52°"], ["two steps, first", "40°", "4°", "56°"], ["two steps, second", "36°", "3.6°", "52.4°"]],
      after: "Both are a little too low. With ever smaller steps it closes in on about 52.7°, and that's where the cup is. You're already near, with a pen and two lines." }),

    K.name({ saw: "The one number that the answers close in on, as the steps shrink towards nothing.", word: "limit", text: "You never have to take infinitely many steps. You only have to see where they're heading.",
      formula: `answer(<b>step</b>) → <b>about 41.1°</b>, as <b>step → 0</b>`, meaning: [["step", "how long you pretend that nothing changes"], ["→ 0", "shorter than any length you care to name"], ["41.1°", "where the answers are heading"]],
      note: "Everything in calculus is built on this one move: do it in steps, then ask where it's heading as they shrink." }),

    K.elsewhere({ q: { ask: "Draw a shape with equal sides inside a circle that is 1 metre across. With 6 sides, the way round it is 3 metres. With 12 it's 3.106 metres, with 24 it's 3.133 metres, with 96 it's 3.141 metres. Where is that heading?", right: "to the way round the circle", text: "More sides, smaller corners. The circle is where they're heading: π metres, about 3.1416. The number π itself has no unit. It says how many times as long the way round is as the way across, and that's the same for every circle.",
        others: [["on and on, past 4 metres", "The shape always stays inside the circle. Can its way round grow longer than the circle's?"], ["to exactly 3.141 metres", "Double the sides once more. Would it stand completely still?"]] },
      head: ["coffee", "circle"], rows: [["one step", "one straight side"], ["what a step misses", "the sliver outside a side"], ["steps of 6 seconds", "a shape with 96 sides"], ["41.1°", "π metres, 3.14159…"]] }),

    K.explain({ title: "One step gave 6°. Six hundred steps gave 41.1°.", ask: "Say it aloud: why are small steps better, and why don't you need infinitely many?",
      own: "A step draws a straight line, as if nothing changes while it lasts. In a short one, hardly anything does. The answers crowd together around one number, and you can see which.",
      keep: "The smaller the step, the less it misses. The answers close in on one number.", next: "Next time: if a step takes no time at all, nothing moves. So how can anything have a speed right now?" })
  ] };

  // ---------------- 3. How fast is now? ----------------
  const fallen = t => 5 * t * t, average = (t, h) => (fallen(t + h) - fallen(t)) / h;
  const NOW = [1, .5, .1, .01, .001];
  const EDGE = [1, .5, .2, .1, .01];
  const square = h => {
    const s = 150, d = Math.max(h * 75, 1.5), m = 10;
    return `<svg viewBox="0 0 280 245" role="img" aria-label="A square with a strip along two sides and a small corner between them"><path d="M${m} ${235 - s}h${s}v${s}h${-s}z" stroke="var(--ink)" stroke-width="1.3"/>
      <path d="M${m} ${235 - s}v${-d}h${s}v${d}zM${m + s} ${235 - s}h${d}v${s}h${-d}z" fill="var(--accent)" fill-opacity=".25"/><path d="M${m + s} ${235 - s}v${-d}h${d}v${d}z" fill="var(--accent)"/>
      <text x="${m + s / 2}" y="${235 - s / 2 + 5}" text-anchor="middle">2 cm by 2 cm</text></svg>`;
  };
  const now = { title: "How fast is now?", about: "a falling stone, and what a speedometer knows",
    idea: ["derivative", "How fast something changes at this very instant."],
    keep: "Speed right now is where the average is heading, as the time shrinks.",
    book: ["Simplest cases", "https://calculusmadeeasy.org/4.html", "It writes dy/dx where Flux writes y′."],
    sources: [["Feynman on speed, and a driver who argues with a cop", "https://www.feynmanlectures.caltech.edu/I_08.html"],
      ["Zeno: why an arrow can't move", "https://plato.stanford.edu/entries/paradox-zeno/#Arro"],
      ["Galileo's ramp: 1, 3, 5, 7", "https://catalogue.museogalileo.it/multimedia/InclinedPlaneBis.html"]],
    pages: [
    K.guess({ title: "A stone falls 5 metres in the first second, and 20 metres in two.", text: "The distance in metres is 5 × time × time, with the time in seconds. (Rounded: it's nearer 4.9, and we leave out the air.) At exactly two seconds you take a photo. In the photo it isn't moving at all.",
      ask: "How fast is it falling at that instant?", stops: range(0, 40, 1), from: 10, show: v => v + " m/s",
      draw: () => ({ label: "Distance fallen: 5 metres after 1 second, 20 after 2", name: "metres fallen", x: [0, 3], y: [0, 45], xt: [[0], [1, "1 s"], [2, "2 s"], [3, "3 s"]], yt: [[0], [20], [40]], lines: [{ f: fallen }], dots: [[1, 5], [2, 20]], notes: [[1, 5, "5 m", true], [2, 20, "20 m", true]] }),
      say: () => "Keep it in mind. A photo can't tell. But two photos, very close together, can." }),

    K.homing({ title: "Take a second photo a little later. Distance between them, divided by the time, is the average speed.", ask: "The second photo comes after", stops: NOW, show: h => `${h} s`, head: ["time between", "average speed"], result: h => `${Number(average(2, h).toFixed(3))} m/s`,
      draw: (h, finished) => ({ label: `A line through the stone at 2 seconds and ${h} seconds later`, name: "metres fallen", x: [0, 3.2], y: [0, 50], xt: [[0], [1, "1 s"], [2, "2 s"], [3, "3 s"]], yt: [[0], [20], [40]],
        lines: [{ f: fallen }, { f: t => 20 + average(2, h) * (t - 2), look: "thin" }], dots: [[2, 20], [2 + h, fallen(2 + h)]], notes: finished ? [[2.1, 14, "20 m/s"]] : [] }),
      q: { ask: "How fast was it falling at two seconds?", right: "20 metres a second", text: "The averages close in on 20 metres a second. The line settles against the curve, and its steepness is the speed.",
        others: [["0, nothing moves in an instant", "In no time it goes no distance, true. But where are the averages heading?"], ["10 metres a second", "That's 20 metres in 2 seconds, the average since you let go. Was it faster or slower than that by the end?"]] } }),

    { left: `<h2>Why 20 metres a second? Look at a square.</h2><p>Time × time works like the area of a square, side × side. Take one that is 2 cm by 2 cm, and let its sides grow a little.</p><div class="square plot"></div>${K.slider("edge", "The sides grow by", EDGE)}`,
      right: `<div id="parts"></div><div class="part" id="q" hidden></div>`,
      wire({ $, ready }) {
        const seen = new Set();
        const look = h => {
          seen.add(h);
          $(".square").innerHTML = square(h);
          $("#parts").innerHTML = K.table(["new area", "how big"], [["two strips", `2 × 2 cm × ${h} cm = ${Number((4 * h).toFixed(4))} square cm`], ["one corner", `${h} cm × ${h} cm = ${Number((h * h).toFixed(6))} square cm`]]);
          if (seen.size < EDGE.length || !$("#q").hidden) return;
          $("#q").hidden = false;
          K.pick($("#q"), { ask: "As the growth shrinks, which part stops mattering?", right: "the corner", text: "It shrinks twice over, both ways at once. The two strips are left: twice the side. So time × time grows at 2 × time. The stone falls 5 times that, so its speed is 10 × time, and at two seconds that is 20 metres a second.",
            others: [["the strips", "At 0.01 cm the strips are 0.04 square cm. How big is the corner?"], ["neither, they stay in step", "Going from 0.1 cm to 0.01 cm, the strips became ten times smaller. And the corner?"]] }, ready);
        };
        look(K.slide($, "edge", EDGE, 1, v => `${v} cm`, look));
      } },

    K.paper({ given: ["The same stone: the distance in metres is 5 × time × time, with the time in seconds.", "After 3 seconds it has fallen 45 metres."], question: "Without the rule you just found: how fast is it going at 3 seconds?",
      hint: "Find how far it has fallen at 3.1 seconds: 3.1 × 3.1 is 9.61, and 5 times that is the metres. Take away the 45 metres, and divide by 0.1 seconds. Then try 3.01, where 3.01 × 3.01 is 9.0601.",
      q: { ask: "What is it heading for?", right: "30 metres a second", others: [["15 metres a second", "That's 45 metres in 3 seconds, the average since you let go. What about just after 3 seconds?"], ["30.5 metres a second", "That's the average over a whole tenth of a second. What do you get for a hundredth?"], ["45 metres a second", "45 metres is how far it has fallen. How far does it go in the next tenth of a second?"]] },
      yes: "Yes, 30 metres a second.", head: ["until", "metres fallen", "metres more", "average, m/s"], rows: [["3.1 s", "48.05", "3.05", "30.5"], ["3.01 s", "45.3005", "0.3005", "30.05"], ["heading for", "", "", "30"]],
      after: "And the rule agrees: 10 × 3 is 30 metres a second." }),

    K.name({ saw: "How fast something changes at this very instant: the change divided by the time it took, as that time shrinks to nothing.", word: "derivative", text: "A limit does the work. You never divide by zero, you only see where the averages are heading.",
      formula: `s = 5t², so <b>s′ = 10t</b>`, meaning: [["s", "how far the stone has fallen, in metres"], ["t²", "time × time, in seconds"], ["s′", "read it as “how fast s is changing”: metres a second"], ["t² → 2t", "the two strips of the square"]],
      note: "Now lesson 1 can be said properly. T′ is how fast the coffee's temperature is changing right now, and the rule is about T′." }),

    K.elsewhere({ q: { ask: "A square field has sides of 10 metres. Each side grows by one centimetre, 0.01 metres. About how much land do you gain?", right: "0.2 square metres", text: "Two strips, each 10 metres long and 0.01 metres wide. The corner is one square centimetre, smaller than a postage stamp.",
        others: [["0.1 square metres", "That's one strip. How many sides have a strip?"], ["0.0001 square metres", "That's only the corner. What about the long strips?"]] },
      head: ["stone", "field"], rows: [["time", "side"], ["time × time", "area"], ["a moment later", "a little wider"], ["speed: 2t, five times over", "growth: 2 × the side"]] }),

    K.explain({ title: "In a photo, the stone stands still. Yet it has a speed.", ask: "Say it aloud: how can that be?",
      own: "One photo can't show a speed. Take two, close together, and divide distance by time. Move them closer and the answer settles on one number. That number is the speed at that instant.",
      keep: "Speed right now is where the average is heading, as the time shrinks.", next: "Next time: a speed at every instant makes a curve of its own. Can you draw it by eye?" })
  ] };

  // ---------------- 4. Reading hills ----------------
  const tide = t => 2 * Math.sin(Math.PI * t / 6), tideSlope = t => Math.PI / 3 * Math.cos(Math.PI * t / 6);
  const hours = [[0], [3, "3 h"], [6, "6 h"], [9, "9 h"], [12, "12 h"]];
  const hill = x => x * x * Math.exp(-x / 1.5), hillSlope = x => (2 * x - x * x / 1.5) * Math.exp(-x / 1.5);
  // A small drawing of a curve, for answers you tap. It is scaled to fit, with the zero line dashed.
  function sketch(f, label) {
    const pts = range(0, 10, .2).map(x => [x, f(x)]), top = Math.max(...pts.map(p => Math.abs(p[1])));
    return `<svg viewBox="0 0 120 90" role="img" aria-label="${label}"><path d="M4 45H116" stroke="var(--faint)" stroke-dasharray="2 5"/><path d="M${pts.map(([x, v]) => `${(4 + x * 11.2).toFixed(1)} ${(45 - v / top * 38).toFixed(1)}`).join("L")}" stroke="currentColor" stroke-width="2"/></svg>`;
  }
  const hills = { title: "Reading hills", about: "the tide, and how steep a curve is",
    idea: ["slope", "How steep a curve is at each point. Drawn as a curve of its own, it is the derivative."],
    keep: "Where a curve turns, its slope passes through zero.",
    book: ["Geometrical meaning of differentiation", "https://calculusmadeeasy.org/10.html"],
    sources: [["A president, inflation and the slope of a slope", "https://divisbyzero.com/2008/10/27/calculus-in-politics/"],
      ["The sailors' rule for the tide, hour by hour", "https://en.wikipedia.org/wiki/Rule_of_twelfths"]],
    pages: [
    K.guess({ title: "The tide is highest at three o'clock.", text: "It was at its middle level at midnight, and it will be lowest at nine. The numbers are made up, and real tides are a little less regular: this is the simplest shape a tide can have.",
      ask: "When does the water rise fastest?", stops: range(0, 3, .5), from: 2, show: v => v === 0 ? "at midnight" : `${v} h after midnight`,
      draw: g => ({ label: "The tide over 12 hours: highest at 3, lowest at 9", name: "metres above the middle", x: [0, 12], y: [-2.5, 2.5], xt: hours, yt: [[-2, "−2"], [0], [2]], lines: [{ pts: [[0, 0], [12, 0]], look: "dash" }, { f: tide }], ring: [g, tide(g)] }) }),

    { left: `<div class="plot" id="top"></div><div class="plot" id="low"></div>`,
      right: `<h2>Lay a ruler against the curve and move it along. Below, its steepness is drawn for you.</h2>${K.slider("time", "Time", range(0, 12, .25))}<p id="read" aria-live="polite"></p><div class="part" id="q" hidden></div>`,
      wire({ $, ready }) {
        let t = 0, far = 0;
        const look = v => {
          t = v; far = Math.max(far, t);
          const s = tideSlope(t);
          $("#read").textContent = Math.abs(s) < .01 ? "The ruler lies flat: the water stands still." : `The water ${s > 0 ? "rises" : "falls"} by ${Math.abs(s).toFixed(1)} metres an hour.`;
          C.redraw();
          if (far < 12 || !$("#q").hidden) return;
          $("#q").hidden = false;
          K.pick($("#q"), { ask: "Compare the two curves. When does the water rise fastest?", right: "at the middle level, on the way up", text: "At midnight, and again at noon. Close to high tide it hardly moves: the top of a hill is flat.",
            others: [["just before high tide", "Put the ruler at 2.5 hours. Is it steeper than at midnight?"], ["at high tide", "Put the ruler at 3 hours. How does it lie?"]] }, ready);
        };
        look(K.slide($, "time", range(0, 12, .25), 0, v => `${v} h`, look));
        C.graph($("#top"), () => ({ label: "The tide with a ruler laid against it", name: "metres above the middle", hi: .5, x: [0, 12], y: [-2.5, 2.5], xt: hours, yt: [[-2, "−2"], [0], [2]], lines: [{ f: tide }, { pts: [[t - 1.6, tide(t) - 1.6 * tideSlope(t)], [t + 1.6, tide(t) + 1.6 * tideSlope(t)]], look: "thin" }], dots: [[t, tide(t)]] }));
        C.graph($("#low"), () => ({ label: "How steep the tide's curve is", name: "metres an hour", hi: .5, x: [0, 12], y: [-1.4, 1.4], xt: hours, yt: [[-1, "−1"], [0], [1]], lines: [{ pts: [[0, 0], [12, 0]], look: "dash" }, { pts: range(0, far, .25).map(v => [v, tideSlope(v)]) }], dots: [[t, tideSlope(t)]] }));
      } },

    K.ask({ draw: () => ({ label: "The top of the tide's curve, with a flat ruler", name: "metres above the middle", x: [1, 5], y: [1, 2.3], xt: [[2, "2 h"], [3, "3 h"], [4, "4 h"]], yt: [[1], [1.5], [2]], lines: [{ f: tide }, { pts: [[2.2, 2], [3.8, 2]], look: "thin" }], dots: [[3, 2]] }),
      right: `<h2>Why must the top be flat?</h2><p class="soft">Nobody told the water to stop at three. Suppose it didn't: say that at the very top it still rose, just a little.</p>`,
      q: { ask: "What would be true a moment later?", right: "it would be higher, so that wasn't the top", text: "And if it were already falling, it would have been higher a moment before. Not rising, not falling: at a smooth top the slope has only zero left to be.",
        others: [["it would be lower, on the way down", "If it's still rising at this moment, which way does it go next?"], ["nothing, it has just reached the top", "Still rising means more height in the next moment. Can the top have something higher right after it?"]] } }),

    K.paper({ given: ["Copy this hill: a quick climb, a top, then a long way down that levels out."], question: "Under it, draw its slope as a curve: above the line where the hill climbs, below it where it falls.",
      draw: () => ({ label: "A hill with a steep climb, a top at 3 and a long gentle descent", hi: .5, x: [0, 10], y: [0, 1.4], lines: [{ f: hill }] }),
      hint: "Start with the top: the slope there is zero, so your curve crosses the line right below it. Then find the steepest climb, which is the highest point of your curve. Last, the way down.",
      q: { ask: "Which one looks like yours?", drawn: true, right: sketch(hillSlope, "A hump above the line, then a shallow dip below it that fades out"),
        others: [[sketch(hill, "The hill itself, all above the line"), "That's the hill again. On the way down, is its slope above the line or below it?"], [sketch(x => -hillSlope(x), "A deep dip below the line, then a low hump above it"), "This one starts below the line. Is the hill climbing or falling at first?"]] },
      yes: "Yes. Read it from left to right.", head: ["the hill", "its slope"], rows: [["climbs quickly", "high above the line"], ["the top", "crosses zero"], ["the long way down", "below the line"], ["levels out", "creeps back to zero"]],
      after: "Your drawing doesn't have to be pretty. If it crosses zero under the top, you've read the hill." }),

    K.name({ saw: "How steep a curve is at each point, drawn as a curve of its own.", word: "slope", text: "It's the derivative from last time, only now for every moment at once. One curve gives birth to another.",
      formula: `<b>h</b> is the height, <b>h′</b> is its slope`, meaning: [["h′ > 0", "climbing"], ["h′ = 0", "flat: often a top or a bottom"], ["h′ < 0", "falling"], ["h′ large", "steep, however high or low you are"]],
      note: "How high and how steep are two different questions. The tide is steepest where it's in the middle, and flat where it's highest." }),

    K.elsewhere({ q: { ask: "The news says inflation fell from 4% to 2%. What did prices do?", right: "they rose, only more slowly", text: "Inflation is the slope of prices, counted as a share of the price. A smaller slope is still a climb.",
        others: [["they fell by 2%", "Is 2% inflation above zero or below it? Which way do prices go then?"], ["they stood still", "They'd stand still at 0%. What is the slope now?"]] },
      head: ["tide", "prices"], rows: [["height of the water", "price level"], ["metres an hour", "inflation, in % a year"], ["high tide: slope is zero", "prices peak at 0% inflation"], ["falling water", "inflation below zero"]] }),

    K.explain({ title: "High tide is when the water stands still.", ask: "Say it aloud: why is the water never moving fast at its highest point?",
      own: "If it were still rising there, it would be higher a moment later, so that wouldn't be the top. Going from rising to falling, it has to pass through standing still.",
      keep: "Where a curve turns, its slope passes through zero.", next: "Next time, the other way round: you know only the speeds. Can you get the distance back?" })
  ] };

  // ---------------- 5. Adding it back up ----------------
  const BOXES = [1, 2, 5, 10, 20, 100];
  const boxed = n => range(0, n - 1, 1).reduce((sum, i) => sum + 2 * (i * 10 / n) * (10 / n), 0);
  const car = { name: "metres a second", x: [0, 10], y: [0, 22], xt: [[0], [5, "5 s"], [10, "10 s"]], yt: [[0], [10], [20]] };
  const adding = { title: "Adding it back up", about: "a car with a broken trip meter",
    idea: ["integral", "What the sum of many thin slices of how fast closes in on, as they get thinner: how much."],
    keep: "Add up thin boxes of speed × time. The thinner they are, the closer to the distance.",
    book: ["Integration", "https://calculusmadeeasy.org/17.html"],
    sources: [["Babylon: Jupiter's path from the area under its speed", "https://www.nationalgeographic.com/science/article/160128-math-geometry-babylon-jupiter-astronomy-space"]],
    pages: [
    K.guess({ title: "A car pulls away. The speedometer works, the trip meter doesn't.", text: "Its speed is 2 × the seconds since the start: 2 metres a second after one second, 20 metres a second after ten. At a steady 20 metres a second it would have gone 200 metres.",
      ask: "How far did it get in those ten seconds?", stops: range(0, 200, 5), from: 150, show: v => v + " m", draw: () => ({ ...car, label: "Speed rises steadily from 0 to 20 metres a second in ten seconds", lines: [{ f: t => 2 * t }], tags: [[7, 20, "20 m/s"]] }) }),

    K.homing({ title: "Cut the time into slices. In each, pretend the car keeps its starting speed.", ask: "Number of slices", stops: BOXES, show: n => String(n), head: ["slices", "speed × time, added up"], result: n => `${num(boxed(n))} m`,
      draw: n => ({ ...car, label: `${n} boxes under the speed line`, bars: range(0, n - 1, 1).map(i => [i * 10 / n, (i + 1) * 10 / n, 20 * i / n]), lines: [{ f: t => 2 * t }] }),
      q: { ask: "Where are the sums heading?", right: "to 100 metres", text: "The more slices, the smaller the bits the boxes miss. In the end they fill the whole space under the line.",
        others: [["to 99 metres", "99 metres is with a hundred slices. What would a thousand do?"], ["to 200 metres", "That's a steady 20 metres a second the whole way. Do the boxes ever go above the line?"]] } }),

    K.ask({ draw: () => ({ ...car, label: "A box 3 seconds wide and 10 metres a second tall", y: [0, 14], yt: [[0], [5], [10]], bars: [[2, 5, 10]], notes: [[2.4, 4.4, "3 s wide"]], tags: [[2, 10, "10 m/s tall"]] }),
      right: `<h2>Why does space under a line turn into metres?</h2><p class="soft">Start with the easy case. A car holds a steady 10 metres a second for 3 seconds. Draw that as a box: 3 seconds wide, 10 metres a second tall.</p>`,
      q: { ask: "What is the area of the box?", right: "30 metres, the distance it went", text: "Width × height is time × speed, and that is distance. When the speed changes, cut it so thin that it hardly changes within a slice. Then every slice is an easy case.",
        others: [["13 metres", "That adds them. How do you find the area of a box?"], ["30, just a number, with no unit", "Seconds × metres per second. What is left when the seconds cancel?"]] } }),

    K.paper({ given: ["Another car: its speed is 3 × the seconds since the start. So at 0, 1, 2, 3 and 4 seconds it does 0, 3, 6, 9 and 12 metres a second."], question: "How far does it go in 4 seconds? First with four boxes, then exactly.",
      hint: "Each box is 1 second wide and as tall as the speed at its start: 0, 3, 6, 9 metres a second. For the exact answer, draw the line. The space under it is a triangle, half of a box that is 4 seconds wide and 12 metres a second tall.",
      q: { ask: "What did you get?", right: "18 metres, and exactly 24 metres", others: [["30 metres, and exactly 24 metres", "Your boxes use the speed at the end of each second. That's fair, and a bit too much. What do the speeds at the start give?"], ["18 metres, and exactly 48 metres", "48 metres is the whole box, 4 × 12. How much of it lies under the line?"], ["18 metres, and exactly 18 metres", "Do the boxes fill all the space under the line?"]] },
      yes: "Yes: 18 metres with boxes, 24 metres exactly.", head: ["way", "sum", "metres"], rows: [["four boxes", "0 + 3 + 6 + 9", "18"], ["the triangle", "½ × 4 × 12", "24"]], after: "Boxes from the end of each second give 30 metres. The truth is squeezed in between." }),

    K.name({ saw: "Many thin slices of how fast, added up. As they get thinner, the sum closes in on how much.", word: "integral", text: "Again a limit does the work: more and more slices, thinner and thinner, heading for one number.",
      formula: `distance = <b>∫</b> <b>v</b> <b>dt</b>`, meaning: [["∫", "a stretched S, for sum"], ["v", "the speed at that moment"], ["dt", "a sliver of time, as thin as you like"], ["v dt", "one thin box: speed × time"]],
      note: "Read it aloud as “add up speed times a sliver of time”. That's all it says." }),

    K.elsewhere({ q: { ask: "A kettle draws 2 kilowatts for a quarter of an hour. A lamp draws 0.1 kilowatts for five hours. Which uses more electricity?", right: "they use the same", text: "Tall and thin, or low and long: both boxes hold half a kilowatt-hour. The meter adds up area.",
        others: [["the kettle", "It draws more, but for how long? Work out both boxes."], ["the lamp", "It's on for longer, but how much does it draw? Work out both boxes."]] },
      head: ["car", "electricity"], rows: [["speed", "power, in kilowatts"], ["time", "time"], ["distance", "energy, in kilowatt-hours"], ["trip meter", "the meter in the cupboard"]] }),

    K.explain({ title: "No trip meter, and still you know it went 100 metres.", ask: "Say it aloud: how do you get a distance out of nothing but speeds?",
      own: "Cut the time into slivers so short that the speed hardly changes. In each, distance is speed × time, a thin box. Add up all the boxes, and see where the sum is heading as they get thinner.",
      keep: "Add up thin boxes of speed × time. The thinner they are, the closer to the distance.", next: "Next time: slopes take a curve apart, sums build one up. Is that a coincidence?" })
  ] };

  // ---------------- 6. There and back ----------------
  const speed = t => 3 + 2 * Math.sin(t), total = t => 3 * t + 2 * (1 - Math.cos(t)), SLICE = Math.PI * 5 / 6;
  const secs = [[0], [2, "2 s"], [4, "4 s"], [6, "6 s"], [8, "8 s"]];
  const back = { title: "There and back", about: "why slopes and sums undo each other",
    idea: ["the fundamental theorem of calculus", "The slope of a running total is the thing you're adding up. Slopes and sums undo each other."],
    keep: "Slopes take a total apart, sums put it back. Only the start gets lost.",
    book: ["Integrating as the reverse of differentiating", "https://calculusmadeeasy.org/18.html"],
    sources: [["Newton against Leibniz: who was first?", "https://amsi.org.au/ESA_Senior_Years/SeniorTopic3/3b/3b_4history_2.html"],
      ["How calculus came about, from the Greeks on", "https://mathshistory.st-andrews.ac.uk/HistTopics/The_rise_of_calculus/"]],
    pages: [
    K.guess({ title: "The falling stone again. After t seconds it has fallen 5t² metres, and the slope of that is its speed: 10t metres a second.", text: "Now go the other way: add up that speed for two seconds, with thin boxes, as you did with the car. The space under the line is a triangle, 2 seconds wide and 20 metres a second tall.",
      ask: "How many metres does that make?", stops: range(0, 40, 1), from: 10, show: v => v + " m",
      draw: () => ({ label: "Speed of the stone, a line from 0 to 20 metres a second", name: "metres a second", x: [0, 2.5], y: [0, 25], xt: [[0], [1, "1 s"], [2, "2 s"]], yt: [[0], [10], [20]], areas: [{ f: t => 10 * t, from: 0, to: 2 }], lines: [{ f: t => 10 * t }] }),
      say: g => (g === 20 ? "20 metres, and 5t² says the same: 5 × 2 × 2. You went there and came back." : "Half of 2 × 20 is 20 metres. And 5t² says the same: 5 × 2 × 2. You went there and came back.") + " Luck, or a law?" }),

    { left: `<div class="plot" id="top"></div><div class="plot" id="low"></div>`,
      right: `<h2>A speed that wobbles, so it can't be luck. Above, the speed. Below, the total so far.</h2>${K.slider("time", "Add up until", range(0, 8, .1))}<div id="read"></div><div class="part" id="q" hidden></div>`,
      wire({ $, ready }) {
        let t = 1, far = 1;
        const look = v => {
          t = v; far = Math.max(far, t);
          $("#read").innerHTML = K.table(["at this moment", ""], [["speed, above", speed(t).toFixed(1) + " m/s"], ["slope of the total, below", ((total(t + 1e-4) - total(t)) / 1e-4).toFixed(1) + " m/s"]]);
          C.redraw();
          if (far < 8 || !$("#q").hidden) return;
          $("#q").hidden = false;
          K.pick($("#q"), { ask: "What is the slope of the total, wherever you stop?", right: "the speed at that moment", text: "Fast above, steep below. Slow above, gentle below. Every single time.",
            others: [["the distance so far", "That's the height of the lower curve. How steep is it?"], ["always the same", "Compare 1.6 seconds with 4.7 seconds. Is it equally steep?"]] }, ready);
        };
        look(K.slide($, "time", range(0, 8, .1), 1, v => `${v} s`, look));
        C.graph($("#top"), () => ({ label: "A wobbling speed, with the area so far filled in", name: "metres a second", hi: .5, x: [0, 8], y: [0, 6], xt: secs, yt: [[0], [3], [5]], areas: [{ f: speed, from: 0, to: t }], lines: [{ f: speed }], dots: [[t, speed(t)]] }));
        C.graph($("#low"), () => ({ label: "The total distance so far, with a ruler against it", name: "metres in total", hi: .5, x: [0, 8], y: [0, 28], xt: secs, yt: [[0], [10], [20]], lines: [{ pts: range(0, far, .1).map(v => [v, total(v)]) }, { pts: [[t - 1, total(t) - speed(t)], [t + 1, total(t) + speed(t)]], look: "thin" }], dots: [[t, total(t)]] }));
      } },

    K.ask({ draw: () => ({ label: "The area so far, and one thin new slice at a speed of 4", name: "metres a second", x: [0, 5], y: [0, 6], xt: [[0], [2, "2 s"], [4, "4 s"]], yt: [[0], [2], [4]], areas: [{ f: speed, from: 0, to: SLICE }, { f: speed, from: SLICE, to: SLICE + .09, look: "strong" }], lines: [{ f: speed }], tags: [[SLICE, 4, "4 m/s"]] }),
      right: `<h2>Why must it be the speed?</h2><p class="soft">You've added everything up to now. Let one hundredth of a second more go by. The speed is 4 metres a second, and the total gains one thin box.</p>`,
      q: { ask: "About how much does the total gain?", right: "0.04 metres", text: "4 × 0.01, very nearly. Slope is what you gain, divided by the time it took: 0.04 metres ÷ 0.01 seconds is 4 metres a second. The sliver of time cancels, and the speed is what's left. The speed did change a tiny bit during that sliver. Make it thinner and thinner, and that bit shrinks to nothing: the slope is exactly the speed.",
        others: [["4 metres", "That would take a whole second. How long is the sliver?"], ["0.01 metres", "That's how wide the box is. How tall is it?"]] } }),

    K.paper({ given: ["You know that the slope of t² is 2t. So adding up a speed of 2t gives t².", "A cyclist rides at 2t metres a second. At the start they were already 7 metres from the door."], question: "How far from the door are they after 3 seconds?",
      hint: "First find how far they rode: adding up 2t gives t², so put 3 in for t. Then ask where they began.",
      q: { ask: "What did you get?", right: "16 metres", others: [["9 metres", "That's how far they rode. Where were they when they began?"], ["13 metres", "6 metres a second is their speed at 3 seconds. How far did they ride?"], ["7 metres", "That's where they began. Did they stay there?"]] },
      yes: "Yes, 16 metres.", head: ["part", "sum", "metres"], rows: [["rode", "3 × 3", "9"], ["began at", "", "7"], ["from the door", "9 + 7", "16"]],
      after: "The speed knew nothing about those 7 metres. Someone has to tell you the start. Remember the coffee: a rule, and a start." , more: ["one more, if you like: what is the slope of t² + 7?", "Still 2t. Moving the whole curve up by 7 doesn't make it any steeper."] }),

    K.name({ saw: "The slope of a running total is the very thing you're adding up.", word: "the fundamental theorem of calculus", text: "A big name for something you could now explain to a child. It's what makes the hard direction easy: to add something up, look for a curve that has it as its slope.",
      formula: `s′ = <b>v</b> &nbsp;⇄&nbsp; s = <b>∫ v dt + C</b>`, meaning: [["→", "take slopes: total to speed"], ["←", "add up: speed to total"], ["C", "where you began, which slopes can't see"], ["t² ⇄ 2t", "a pair that you know by heart"]],
      note: "Another pair: t³ ⇄ 3t². Let a cube grow a little, and it gains three slabs, each as big as one of its faces. The thin bits along the edges stop mattering, like the corner of the square." }),

    K.elsewhere({ q: { ask: "You find a list of every deposit and withdrawal this year, but not the balance on 1 January. Can you work out today's balance?", right: "no, only how much it has changed", text: "Adding up the changes gives the change. Where it began is a separate fact.",
        others: [["yes, just add them all up", "Say they add up to 500 kronor. Is that what's in the account if there were 2,000 kronor on 1 January?"], ["no, the list says nothing about it", "It does say something. What do you know once you've added it up?"]] },
      head: ["cyclist", "bank account"], rows: [["speed", "money in or out each day"], ["distance", "balance"], ["7 metres from the door", "the balance on 1 January"], ["take slopes", "read the list off the balances"]] }),

    K.explain({ title: "Take a total apart into slopes. Add the slopes up. You're back.", ask: "Say it aloud: why, and what gets lost on the way?",
      own: "The next thin sliver adds speed × time to the total. Divide by that time and you have the speed again. But slopes only know about change, so where you began is lost.",
      keep: "Slopes take a total apart, sums put it back. Only the start gets lost.", next: "Next time: is there a curve that is its own slope?" })
  ] };

  // ---------------- 7. What grows like itself ----------------
  const PAYS = [1, 2, 4, 12, 365, 31536000];
  const payName = n => ({ 1: "once a year", 2: "twice a year", 4: "four times", 12: "every month", 365: "every day", 31536000: "every second" })[n];
  const grown = n => (1 + 1 / n) ** n;
  const BASES = range(1.5, 4, .1);
  const like = { title: "What grows like itself", about: "one krona, a generous bank and the number e",
    idea: ["e", "2.718…, the number that makes a curve its own slope."],
    keep: "Growing by a share of itself, all the time, is what e<sup>t</sup> does: its slope is its own height.",
    book: ["True compound interest and organic growth", "https://calculusmadeeasy.org/14.html"],
    sources: [["How e was found, starting from a bank", "https://mathshistory.st-andrews.ac.uk/HistTopics/e/"]],
    pages: [
    K.guess({ title: "A very generous bank pays 100% interest a year. You put in 1 krona.", text: "Paid once, at the end of the year, you have 2 kronor. Paid as 50% twice, the second payment also counts the first, and you have 2.25 kronor. Now they pay a tiny bit every second.",
      ask: "How many kronor after a year?", stops: range(2, 10, .1), from: 5, show: v => v.toFixed(1) + " kronor",
      draw: g => ({ label: "One krona growing to 2, or to 2.25, and your guess", name: "kronor", x: [0, 1], y: [0, 10], xt: [[0], [.5, "half a year"], [1, "1 year"]], yt: [[0], [2], [5], [10]], dots: [[0, 1], [1, 2]], lines: [{ pts: [[0, 1], [1, 2]], look: "thin" }], ring: [1, g] }) }),

    K.homing({ title: "Pay more and more often. How much can it become?", ask: "Interest is paid", stops: PAYS, show: payName, head: ["paid", "kronor after a year"], result: n => grown(n).toFixed(3),
      draw: n => ({ label: `One krona, with interest paid ${payName(n)}`, name: "kronor", x: [0, 1], y: [0, 3], xt: [[0], [.5, "half a year"], [1, "1 year"]], yt: [[0], [1], [2], [3]], lines: [n > 12 ? { f: Math.exp } : { pts: range(0, n, 1).map(k => [k / n, (1 + 1 / n) ** k]) }], dots: n <= 12 ? range(0, n, 1).map(k => [k / n, (1 + 1 / n) ** k]) : [], tags: [[1, grown(n), grown(n).toFixed(2)]] }),
      q: { ask: "Does paying more often make you rich?", right: "no, it closes in on about 2.718 kronor", text: "Smaller steps, heading for one number: you know that move. The next page shows why this number.",
        others: [["yes, without end", "From every day to every second is a huge jump in payments. How much did you gain?"], ["no, it stops at 2.613 kronor", "That's every month. Did it move after that?"]] } }),

    { left: `<div class="plot"></div>${K.slider("base", "Each second it is multiplied by", BASES)}`,
      right: `<h2>Look for a curve that is as steep as it is high, everywhere.</h2><p class="soft">These heights have no unit: they say how many times as big something is as at the start. The slope is how much that grows a second.</p><div id="read" class="part"></div><p class="soft" id="wait">Slide until steep and high agree.</p><div class="part" id="q" hidden></div>`,
      wire({ $, ready }) {
        let b;
        const look = v => {
          b = v;
          $("#read").innerHTML = K.table(["at", "height", "slope", "slope ÷ height"], [0, 1, 2].map(t => [`${t} s`, (b ** t).toFixed(2), (b ** t * Math.log(b)).toFixed(2), Math.log(b).toFixed(2)]));
          C.redraw();
          if (Math.abs(b - 2.7) > .01 || !$("#q").hidden) return;
          $("#wait").textContent = "2.7 is almost there. The exact number is 2.718…, the one from the bank.";
          $("#q").hidden = false;
          K.pick($("#q"), { ask: "Why is slope ÷ height the same all along the curve? Think of what one more sliver of time does.", right: "it multiplies whatever is there, always by the same number", text: "So the gain is always the same share of what's there. Twice as high, twice as steep. That is what growing like itself means, and at 2.718 the share is exactly one.",
            others: [["it adds the same amount each time", "Then the curve would be a straight line. Is it?"], ["it's a coincidence", "Slide to another number and look at the last column. Does it still agree with itself?"]] }, ready);
        };
        look(K.slide($, "base", BASES, 2, v => v.toFixed(1), look));
        C.graph($(".plot"), () => ({ label: `The curve that is multiplied by ${b} every second`, x: [0, 2], y: [0, 10], xt: [[0], [1, "1 s"], [2, "2 s"]], yt: [[0], [5], [10]], lines: [{ f: t => b ** t }, { pts: [[.4, b - .6 * b * Math.log(b)], [1.6, b + .6 * b * Math.log(b)]], look: "thin" }], dots: [[1, b]] }));
      } },

    K.paper({ given: ["1 krona, 100% a year, paid in four parts: 25% every three months, each time on all that's there."], question: "How much do you have after a year?",
      hint: "Adding 25% is the same as multiplying by 1.25. So 1 krona becomes 1.25 kronor. Then 25% of 1.25 kronor is 0.3125 kronor, which makes 1.5625 kronor. Two more to go.",
      q: { ask: "What did you get?", right: "about 2.44 kronor", others: [["2.00 kronor", "That's 0.25 kronor four times. Do the later payments also count the earlier ones?"], ["about 1.95 kronor", "That's after nine months. How many payments are there?"], ["2.25 kronor", "That's 50% twice. What do four payments of 25% make?"]] },
      yes: "Yes, about 2.44 kronor.", head: ["after", "kronor gained", "kronor now"], rows: [["3 months", "0.25", "1.25"], ["6 months", "0.3125", "1.5625"], ["9 months", "0.391", "1.953"], ["a year", "0.488", "2.441"]], after: "Look at the gains: each is a quarter of what was there. More there, more gained. It's the coffee, going up." }),

    K.name({ saw: "The number that makes a curve its own slope.", word: "e", text: "2.71828…, and like π it never ends. Nobody chose it. It turns up wherever something grows or shrinks by a share of itself, all the time.",
      formula: `(<b>e<sup>t</sup></b>)′ = <b>e<sup>t</sup></b>`, meaning: [["e<sup>t</sup>", "t copies of e, multiplied together, and smoothly filled in between"], ["′", "how fast it changes"], ["=", "as steep as it is high"], ["e<sup>−kt</sup>", "the same, but shrinking: its slope is −k times its height"]],
      note: "The small k is the share, as a speed: at 2% a minute, k is 0.02 a minute." }),

    K.elsewhere({ q: { ask: "Which of these changes like itself?", right: "a gap that shrinks at 2% of itself a minute, at every moment", text: "It's your coffee. Start with a gap of 70°, let it shrink like e<sup>−0.02t</sup>, and after an hour 21.1° is left. The room adds 20°. That's 41.1°, the number that all your small steps were heading for in lesson 2.",
        others: [["a candle that burns down 2 cm an hour", "Does it burn faster when it's taller?"], ["a salary that rises by 1,000 kronor a year", "Is the rise bigger when the salary is bigger?"]] },
      lead: "Two kinds of change:", head: ["a fixed amount", "a share of itself"], rows: [["the candle", "the coffee's gap"], ["the salary, plus 1,000 kronor", "savings, plus 3%"], ["a straight line", "a curve made of e"]] }),

    K.explain({ title: "Paid every second, 1 krona still only becomes 2.72 kronor.", ask: "Say it aloud: what is so special about e?",
      own: "When something grows by a share of itself, more makes for more growth. If the share is all of it, its slope is always exactly its height. The curve that does that is multiplied by 2.718 every second, and that number is e.",
      keep: "Growing by a share of itself, all the time, is what e<sup>t</sup> does: its slope is its own height.", next: "Next time: everything comes together. The coffee's rule in one line, and its solution." })
  ] };

  // ---------------- 8. The coffee in one line ----------------
  const line = { title: "The coffee in one line", about: "write the rule in symbols, then solve it",
    idea: ["solution", "The curve that obeys a differential equation at every moment, and begins where you say."],
    keep: "Say how it changes, say where it starts, and the whole curve follows.",
    book: ["The die-away curve", "https://calculusmadeeasy.org/14b.html"],
    sources: [["Carbon-14: the same curve, used as a clock", "https://news.uchicago.edu/explainer/what-is-carbon-14-dating"]],
    pages: [
    K.guess({ title: "How warm is the coffee after 47 minutes?", text: "It starts at 90° in a 20° room, and at every moment it cools at 2% of its gap a minute. You could take 47 steps and get close. By the end of this lesson you'll need none, and be exact.",
      ask: "First, by eye", stops: range(20, 90, 1), from: 60, show: v => v + "°", draw: g => C.coffee({ label: "90 degrees at the start, and your guess at 47 minutes", minutes: 60, dots: [[0, 90]], tags: [[0, 90]], ring: [47, g] }) }),

    K.ask({ left: `<h2>Say the rule, one piece at a time.</h2>${K.table(["in words", "in symbols"], [["how warm it is", "T"], ["how fast that changes, right now", "T′"], ["the gap to the room", "T − 20"], ["2% of that, a minute", "0.02 × (T − 20)"]])}<p class="soft part">The signs stand for plain numbers, so the units are agreed beforehand: T counts degrees, and time is in minutes.</p>`,
      right: `<p class="soft">One thing is missing. The coffee is above the room, so the gap is a number above zero. But the coffee is cooling.</p>`,
      q: { ask: "Which line is the coffee?", right: "T′ = −0.02 (T − 20)", text: "The minus sign says “downhill, towards the room”. And it takes care of iced tea too: below 20° the gap is negative, two minuses make a plus, and it warms.",
        others: [["T′ = 0.02 (T − 20)", "At 90° this gives +1.4° a minute. Which way does the coffee go?"], ["T = −0.02 (T − 20)", "This speaks of how warm it is. Where is “how fast it changes”?"]] } }),

    K.ask({ left: `<h2>Now solve it, from what you know.</h2><p>Look only at the gap, and call it G. The room stands still, so the gap changes exactly as fast as the coffee does: G′ = T′.</p><p>Then the rule becomes shorter:</p><p class="formula">G′ = −0.02 <b>G</b></p><p class="soft">In words: the slope is −0.02 times its own height.</p>`,
      right: `<p class="soft">You don't have to calculate. You've met a curve like that.</p>`,
      q: { ask: "Which curve has −0.02 times its own height as its slope, and starts at 70°?", right: "G = 70 e<sup>−0.02t</sup>", text: "It shrinks like itself. Put the room back, and you have the whole future of the cup: T = 20 + 70 e<sup>−0.02t</sup>.",
        others: [["G = 70 − 0.02t", "Its slope is −0.02° a minute all the way: a straight line. Does it slow down as the gap shrinks?"], ["G = 70 e<sup>0.02t</sup>", "That one grows, at 2% a minute. Which way should the gap go?"]] } }),

    { left: `<div class="plot"></div>${K.slider("time", "Check it at", range(0, 60, 1))}`,
      right: `<h2>Don't take it on trust. A solution must obey the rule at every moment.</h2><div id="read"></div>${K.found}`,
      wire({ $, memory, ready }) {
        let t;
        const seen = new Set();
        const look = v => {
          t = v; seen.add(t);
          const T = smooth(t), measured = (smooth(t + 1e-4) - T) / 1e-4;
          $("#read").innerHTML = K.table([`after ${t} min`, ""], [["T, from your curve", T.toFixed(1) + "°"], ["how steep your curve is", num(measured, 2) + "° a minute"], ["what the rule demands, −0.02 (T − 20)", num(-RATE * (T - 20), 2) + "° a minute"]]);
          C.redraw();
          if (seen.has(47)) { $(".found").textContent = `At 47 minutes: ${smooth(47).toFixed(1)}°, without a single step.${memory.guess == null ? "" : ` You guessed ${memory.guess}°.`} And wherever you look, the curve does what the rule demands.`; ready(); }
          else $(".found").textContent = "Try a few moments, and then 47 minutes.";
        };
        look(K.slide($, "time", range(0, 60, 1), 0, v => `${v} min`, look));
        C.graph($(".plot"), () => C.coffee({ label: "The solution, with a ruler against it", minutes: 60, under: true, lines: [{ f: v => smooth(v) }, { pts: [[t - 14, smooth(t) + 14 * RATE * (smooth(t) - 20)], [t + 14, smooth(t) - 14 * RATE * (smooth(t) - 20)]], look: "thin" }], dots: [[t, smooth(t)]], ring: memory.guess == null ? null : [47, memory.guess] }));
      } },

    K.paper({ given: ["A new cup starts at 60°, in the same 20° room, and cools at the same 2% of its gap a minute.", "You may use that e<sup>−1</sup> is about 0.37."], question: "Write its solution in one line. How warm is it after 50 minutes?",
      hint: "What is the gap at the start? It takes the place of the 70°. Then put 50 in for t: 0.02 a minute × 50 minutes is 1, a plain number. So you need e<sup>−1</sup>.",
      q: { ask: "What did you get?", right: "T = 20 + 40 e<sup>−0.02t</sup>, about 35°", others: [["T = 20 + 60 e<sup>−0.02t</sup>, about 42°", "Put in t = 0. Does it start at 60°?"], ["T = 60 e<sup>−0.02t</sup>, about 22°", "Wait a very long time. Where does this one end up? And the coffee?"], ["T = 40 e<sup>−0.02t</sup>, about 15°", "That's the gap, and it's right. How warm is the coffee itself?"]] },
      yes: "Yes. You've solved a differential equation.", head: ["step", "working", "result"], rows: [["the gap at the start", "60° − 20°", "40°"], ["the solution", "", "T = 20 + 40 e<sup>−0.02t</sup>"], ["after 50 minutes", "20 + 40 × 0.37", "34.8°"], ["check the start", "20 + 40 × 1", "60°"]],
      after: "Always check the start: at t = 0, e<sup>0</sup> is 1, and the line must give back what you were told." }),

    K.name({ saw: "The curve that obeys the rule at every moment, and begins where you say.", word: "solution", text: "Not a number, but a whole curve. The rule has one for every start, and the start picks out yours.",
      lead: "For any cup, in any room:", formula: `T = <b>room</b> + (<b>start</b> − <b>room</b>) e<sup>−kt</sup>`, meaning: [["room", "where it's heading"], ["start", "where it begins"], ["k", "the share, a minute: how leaky the cup is"], ["e<sup>−kt</sup>", "what's left of the gap, from 1 down towards 0"]],
      note: "The three sliders from lesson 1 are all here." }),

    K.elsewhere({ q: { ask: "At every moment, a body clears a painkiller at 20% an hour of what's still there. It starts with 400 mg. Which line says how many mg are left after t hours?", right: "400 e<sup>−0.2t</sup>", text: "The place it's heading is zero, so there's no room to add. After five hours e<sup>−1</sup> is left, about 0.37 × 400 = 148 mg.",
        others: [["20 + 400 e<sup>−0.2t</sup>", "The 20° was the room. Where is the painkiller heading?"], ["400 − 0.2t", "That takes off the same little bit every hour. Does it clear most at the start?"]] },
      lead: "One solution, many worlds:", head: ["in", "start", "heading for", "k"], rows: [["coffee", "90°", "20°", "0.02 a minute"], ["painkiller", "400 mg", "0 mg", "0.2 an hour"], ["iced tea", "5°", "20°", "0.02 a minute"]] }),

    K.explain({ title: `<span class="signs">T′ = −0.02 (T − 20)</span>, and it starts at 90°.`, ask: "Say it aloud, to someone who has never seen a symbol: what does this line say, and what do you get out of it?",
      own: "At every moment the coffee cools at 2% a minute of the gap it has right then, and it starts at 90°. That's all you need to know how warm it is at any moment: the gap shrinks like e, on top of a room at 20°.",
      keep: "Say how it changes, say where it starts, and the whole curve follows.", next: "That was month 1. Now comes a week with nothing planned. If you feel like it, explain the coffee to somebody, with only a pen." })
  ] };

  const list = [cup, steps, now, hills, adding, back, like, line];
  return { list, sketch, sums: { after, inSteps, smooth, fallen, average, tide, tideSlope, hill, hillSlope, boxed, speed, total, SLICE, grown } };
})();
if (typeof module !== "undefined") module.exports = Month1;

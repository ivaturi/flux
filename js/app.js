// Home, a lesson page by page, the course, the notebook, activity, settings, sync and versions. The lessons are in month1.js, and quiz.js plays the quizzes.
(() => {
  const app = document.getElementById("app");
  const VERSION = "0.13.0";
  const $ = q => app.querySelector(q), all = q => [...app.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // js/theme.js adds the app's name and the sun to every header.
  const top = title => `<header class="top"></header><h1 class="heading">${title}</h1>`;
  const BACK = `<header class="top"><a href="#settings">‹ settings</a></header>`;   // on the pages that settings opens
  const when = date => new Date(date + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const written = Lessons.list.length;
  const monthOf = n => Math.ceil(n / 8);
  // Where to read more. At the end of the lesson, while you're still curious, and in activity and the notebook to find again.
  const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const readings = ({ book: [title, url, note], sources }) => `<div class="readings"><p class="note">In Calculus Made Easy: ${link(url, title)}${note ? `<br>${note}` : ""}</p>${sources.map(([name, to]) => `<p class="note">${link(to, name)}</p>`).join("")}</div>`;

  function home() {
    const f = Store.finished(), next = Lessons.list.findIndex((_, i) => !f[i + 1]) + 1, started = next && Store.placeIn(next).page > 0, quiz = Quiz.suggest();
    app.innerHTML = `<header class="top"></header>
      <div class="home"><p class="brand">flux <small>flow</small></p><p class="note">learn how change works</p>
        ${next ? `<a class="start" href="#lesson-${next}"><small>month ${monthOf(next)} · ${Lessons.months[monthOf(next) - 1][0].toLowerCase()}</small><b>lesson ${next}</b><span>${started ? "carry on where you left off" : Lessons.list[next - 1].about}</span></a>`
          : `<a class="start" href="#notebook"><small>month ${monthOf(written)} · ${Lessons.months[monthOf(written) - 1][0].toLowerCase()}</small><b>done</b><span>Now a week with nothing planned. Your notebook has what you found, and month ${monthOf(written) + 1} is being written.</span></a>`}
        ${quiz ? `<a class="quiet" href="#quiz-${quiz.id}">quiz on ${quiz.set.name}: ${Quizzes.STEPS[quiz.step - 1]}</a>` : ""}<a class="quiet" href="#course">all 24 lessons</a></div>
      <nav class="bottom quietly"><span><a href="#notebook">notebook</a><a href="#quizzes">quiz</a><a href="#activity">activity</a></span></nav>`;
  }

  // One page of a lesson. Your place is kept, so you can stop on any page.
  function lesson(n, page = Store.placeIn(n).page) {
    const { pages } = Lessons.list[n - 1], { memory } = Store.placeIn(n);
    page = Math.min(page, pages.length - 1);
    const s = pages[page], last = page === pages.length - 1;
    app.innerHTML = `<header class="top"><span>month ${monthOf(n)} · lesson ${(n - 1) % 8 + 1}</span></header>
      <div class="ticks" role="img" aria-label="Page ${page + 1} of ${pages.length}">${pages.map((_, i) => `<i class="${i <= page ? "on" : ""}"></i>`).join("")}</div>
      ${!page && n > 1 ? `<p class="soft recap">Last time: ${Lessons.list[n - 2].keep}</p>` : ""}<div class="bench"><div>${s.left}</div><div>${s.right}</div></div>
      <nav class="bottom"><button class="back">back</button><button id="next">${last ? "done" : "next"}</button></nav>`;
    if (last) $("#own").insertAdjacentHTML("beforeend", readings(Lessons.list[n - 1]));  // it opens once you've said it aloud
    const next = $("#next");
    if (s.wire) {
      next.style.visibility = "hidden";
      s.wire({ $, all, memory, ready: () => { next.style.visibility = "visible"; } });
    }
    $(".back").onclick = () => { if (!page) return location.hash = "#home"; Store.leftAt(n, page - 1, memory); lesson(n, page - 1); };
    next.onclick = () => {
      if (last) { Store.finish(n); location.hash = "#home"; }
      else { Store.leftAt(n, page + 1, memory); lesson(n, page + 1); }
    };
    scrollTo(0, 0);
  }

  // Every lesson, a line each, as in Agora and Bora. Each month says what you can do at the end of it.
  function course() {
    const f = Store.finished(), next = Lessons.list.findIndex((_, i) => !f[i + 1]) + 1;
    const row = ([title, idea], n) => {
      const text = `<span class="n">${(n - 1) % 8 + 1}</span><span>${title}<small>${idea}</small></span><span class="n">${f[n] ? when(f[n]) : n === next ? "next" : ""}</span>`;
      return `<li>${n <= written ? `<a href="#lesson-${n}">${text}</a>` : `<div>${text}</div>`}</li>`;
    };
    app.innerHTML = `${top("lessons")}
      <div class="columns">${Lessons.months.map(([name, about, end, list], m) => `<section class="level"><h2>month ${m + 1} · ${name.toLowerCase()}</h2>
        <p class="note">${about}</p><ol class="lessons">${list.map((l, i) => row(l, m * 8 + i + 1)).join("")}</ol><p class="note">At the end: ${end[0].toLowerCase()}${end.slice(1)}</p></section>`).join("")}</div>
      <p class="note">Eight lessons in three weeks, then a week with nothing planned: for the experiment, for catching up, or for rest. Month ${monthOf(written)} is ready; the others are being written.</p>`;
  }

  // The ideas you've met, each with the sentence worth keeping. One line per lesson, folded, as in Agora and Bora. The newest starts open.
  function notebook() {
    const f = Store.finished(), met = Lessons.list.map((l, i) => ({ ...l, n: i + 1 })).filter(l => f[l.n]).reverse();
    app.innerHTML = `<div class="page">${top("notebook")}${met.length ? met.map((l, i) => `<details class="entry" ${i ? "" : "open"}><summary><span class="n">${l.n}</span><span>${l.idea[0]}</span></summary>
        <p>${l.idea[1]}</p><p class="soft">${l.keep}</p>
        <p class="note"><a href="#lesson-${l.n}">lesson ${l.n}, ${l.title.toLowerCase()}</a> <span style="white-space: nowrap">· ${when(f[l.n])}</span></p>${readings(l)}</details>`).join("")
      : `<p class="lead">Nothing here yet. Each idea lands here, in plain words, when you finish its lesson.</p>`}</div>`;
  }

  // ---- Activity: the days you worked, and what you did. A record, not a score, so nothing here counts days in a row. ----
  function activity(month = Store.today().slice(0, 7), picked) {
    const days = Store.days(), f = Store.finished(), today = Store.today(), first = Object.keys(days).sort()[0] || today;
    picked = picked || Object.keys(days).filter(d => d.startsWith(month)).sort().at(-1);
    const [y, m] = month.split("-").map(Number), blank = (new Date(y, m - 1, 1).getDay() + 6) % 7, count = new Date(y, m, 0).getDate();
    const cells = [...Array(blank).fill(""), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
    const cell = d => !d ? "<td></td>" : `<td class="${d === today ? "today" : ""}">${days[d] ? `<button data-day="${d}" aria-pressed="${d === picked}" aria-label="${when(d)}">${Number(d.slice(8))}</button>` : Number(d.slice(8))}</td>`;
    const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7));
    const turn = by => { const d = new Date(y, m - 1 + by, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
    const did = n => { const q = Quizzes.get(n); if (q) return `<div class="part"><h2>${Quiz.title(q)}</h2><p class="soft">quiz, ${Store.passed()[n] === picked ? "every question right" : "worked on"}</p></div>`; const l = Lessons.list[n - 1]; return l ? `<div class="part"><h2>${l.title}</h2><p class="soft">lesson ${n}, ${f[n] === picked ? "finished this day" : "worked on"}</p>${f[n] && f[n] <= picked ? `<p class="hot">${l.keep}</p>${readings(l)}` : ""}</div>` : ""; };
    app.innerHTML = `${top("activity")}<div class="bench diary">
      <div><div class="turn"><button data-turn="-1" aria-label="Earlier month">←</button><h2>${new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2><button data-turn="1" aria-label="Later month">→</button></div>
        <table class="calendar"><thead><tr>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<th scope="col">${d}</th>`).join("")}</tr></thead>
        <tbody>${weeks.map(w => `<tr>${w.map(cell).join("")}</tr>`).join("")}</tbody></table></div>
      <div>${picked ? `<p class="soft">${when(picked)}</p>${days[picked].map(did).join("")}` : `<p class="soft">Nothing here this month. Days you work on a lesson or a quiz are marked, and tapping one shows what you did.</p>`}</div></div>`;
    $("[data-turn='-1']").disabled = month <= first.slice(0, 7);
    $("[data-turn='1']").disabled = month >= today.slice(0, 7);
    all("[data-turn]").forEach(b => b.onclick = () => activity(turn(Number(b.dataset.turn))));
    all("[data-day]").forEach(b => b.onclick = () => activity(month, b.dataset.day));
  }

  // What went wrong, in plain words.
  function why(e) {
    if (e.status === 401) return "GitHub didn't accept that token. Check that you copied all of it, and that it hasn't expired.";
    if (e.open) return "Your learning repo is public, so anyone could read your progress. Make it private on GitHub first, then connect.";
    if (e.status === 403 || e.status === 404) return "That token can't save in a private repo called learning. Check that you have one, and that the token has access to it, with Contents: read and write.";
    if (e.status === 0) return "Couldn't reach GitHub. Check that you're online and try again.";
    return `That didn't work (${e.message}).`;
  }

  // Settings, laid out as in every app: customize, sync and launchpad; what only Flux has; version and sources. The look is /settings.css, on the launchpad's site.
  const row = (to, text, note = "") => `<a class="s-row" href="${to}"><span>${text}</span><span class="s-note">${note} &nbsp;→</span></a>`;
  // The theme, the texture and the typeface have a page of their own, filled by /looks.js. The row is hidden where the themes can't be loaded.
  function customize() {
    if (!FluxTheme.available) return settings();
    app.innerHTML = `<div class="settings">${BACK}<h1 class="heading">customize</h1><div id="looks"></div></div>`;
    Looks.show($("#looks"), FluxTheme);
  }
  function settings() {
    app.innerHTML = `<div class="settings">${top("settings")}
      ${FluxTheme.available ? `<div class="s-group">${row("#customize", "customize", Looks.name(FluxTheme))}</div>` : ""}
      <div class="s-group">${row("#sync", "github sync", { repo: "connected", gist: "ready to move", "": "not connected" }[Store.savesTo()])}${row("/", "launchpad", "your other apps")}</div>
      <div class="s-group">${row("#versions", `flux ${VERSION}`, "release notes")}${row("#sources", "sources")}</div></div>`;
  }
  function sources() {
    app.innerHTML = `<div class="settings">${BACK}<h1 class="heading">sources</h1>
      <p class="s-print">The course is in Flux's own words. From month 2 it follows the order of ${link("https://www.jirka.org/diffyqs", "Notes on Diffy Qs")} by Jiří Lebl. Month 1 rebuilds the calculus you need, in the spirit of ${link("https://gutenberg.org/ebooks/33283", "Calculus Made Easy")} by Silvanus P. Thompson, first published in 1910. Neither is connected with Flux.</p>
      <p class="s-print">The numbers in the experiments are made up to be easy to work with on paper. A real cup, or a real painkiller, has numbers of its own.</p>
      <p class="s-print">Every lesson ends with something to read: a chapter of Calculus Made Easy, as put online by ${link("https://calculusmadeeasy.org", "calculusmadeeasy.org")}, and pages by others. You'll find them again in activity and the notebook.</p>
      <p class="s-print">The ${link("https://github.com/ivaturi/flux", "code")} is MIT licensed. The typefaces are ${link("/fonts/Lora-OFL.txt", "Lora")}, ${link("/fonts/SpaceGrotesk-OFL.txt", "Space Grotesk")} and ${link("fonts/Inter-OFL.txt", "Inter")} (SIL Open Font License).</p>
      <p class="s-print">Nothing you do here is counted, or sent anywhere except to your own GitHub.</p></div>`;
  }

  function syncScreen(message = "", paste = false) {
    const to = Store.savesTo(), on = to === "repo", last = Store.lastSync();
    const reuse = !on && !paste && Store.canReuse();   // another learning app here has a token for the same repository
    app.innerHTML = `<form id="connect" class="page" action="#" method="post" autocomplete="on">${BACK}
        <h1 class="title">${on ? "Saved in your learning repo" : "Save in your learning repo"}</h1>
        <div class="body">${on ? `<p>Your lessons, quizzes, activity and place are saved in the differential equations folder of <a href="${Store.url()}" target="_blank" rel="noopener">learning</a>, your private repo on GitHub. Flux syncs when you open it, and shortly after you turn a page or answer a question.</p>
            <p>${last ? `Last synced ${new Date(last).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.` : "Not synced yet."}</p>`
          : `<p>${to === "gist" ? "Flux still saves in your gist. Connect the learning repo and everything moves along." : "Your progress is only on this device. To keep it safe and see it on your other devices, connect your learning repo."}</p>
            ${reuse ? `<p>Another app on this device already has a token for it, so there's nothing to paste.</p>` : `<ol class="how"><li>If you don't have it yet, <a href="${Store.newRepoUrl}" target="_blank" rel="noopener">create a private repo called learning</a>.</li><li><a href="${Store.tokenUrl}" target="_blank" rel="noopener">Create a token on GitHub</a>, or use the one you made for another learning app.</li><li>For a new token: under “Repository access”, pick “Only select repositories”, then learning.</li><li>Copy it and paste it here, once on each device.</li></ol>
            <input class="vh" type="text" name="username" autocomplete="username" value="Flux" readonly tabindex="-1" aria-hidden="true">
            <input id="token" name="password" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" aria-label="GitHub token">`}`}
          <p class="message" role="status">${esc(message)}</p></div>
        <nav class="bottom">${to ? `<button type="button" id="off" class="back">disconnect</button>` : "<span></span>"}${on ? `<button type="button" id="now">sync now</button>` : `<button type="submit">connect &nbsp;→</button>`}</nav></form>`;
    const busy = text => { app.querySelectorAll(".bottom button").forEach(b => b.disabled = true); $(".message").textContent = text; };
    const stay = (text, paste) => { if (location.hash === "#sync") syncScreen(text, paste); };
    const done = text => stay(Store.foundOld() ? text : "Connected, but no earlier progress was found. If you had some in a gist, connect Fairbairn to your gists in the launchpad, then come back and tap sync now.");
    $("#connect").onsubmit = e => {
      e.preventDefault();
      if (on) return;
      const token = reuse ? "" : $("#token").value.trim();
      if (!reuse && !token) return $("#token").focus();
      busy("Connecting…");
      const connected = () => done("Done. Your progress is in your learning repo.");
      // If the other app's token doesn't work after all, there is a box to paste one.
      const failed = e => stay(why(e), reuse && e.status !== 0);
      Store.connect(token).then(plan => plan ? location.hash === "#sync" && keepScreen(plan, connected, failed) : connected()).catch(failed);
    };
    if (to) $("#off").onclick = () => { Store.disconnect(); syncScreen("Disconnected. Everything is still on this device."); };
    if (!on) return;
    $("#now").onclick = () => { busy("Syncing…"); Store.syncNow().then(() => done("Synced."), e => stay(why(e) + " Everything is still on this device.")); };
  }

  // This device has something that isn't saved on GitHub: one of them stays.
  function keepScreen(plan, connected, failed) {
    const row = (which, text, note) => `<li><button type="button" data-keep="${which}"><span>${text}<small>${note}</small></span><span class="right-note">→</span></button></li>`;
    app.innerHTML = `<div class="page">${BACK}<h1 class="title">There's progress on this device</h1>
        <div class="body"><p>Some of it isn't saved on GitHub. Which do you want to keep?</p></div>
        <ul class="rows keep">${row("here", "keep what's here", "replaces what's saved on GitHub")}${row("saved", "keep what's saved", "replaces what's on this device")}</ul>
        <p class="message" role="status"></p></div>`;
    app.querySelectorAll("[data-keep]").forEach(b => b.onclick = () => {
      app.querySelectorAll("[data-keep]").forEach(b => b.disabled = true);
      $(".message").textContent = "Connecting…";
      plan.keep(b.dataset.keep).then(connected).catch(failed);
    });
  }

  // The versions are read straight from CHANGELOG.md, so the history is written once.
  function parseLog(md) {
    return md.split(/^## /m).slice(1).map(part => {
      const [, number, name, date] = part.match(/^(\S+) · (.+?)(?: \((\d{4}-\d\d-\d\d)\))?\s*\n/) || [];
      const news = (part.split(/^\*\*.+\*\*\s*$/m)[1] || "").split("\n").filter(l => l.startsWith("- ")).map(l => l.slice(2));
      return { number, name, date, news };
    });
  }
  function versions() {
    const head = `<div class="page">${BACK}<h1 class="heading">versions</h1>`;
    app.innerHTML = head + "</div>";
    fetch(`CHANGELOG.md?v=${VERSION}`).then(r => r.ok ? r.text() : Promise.reject()).then(md =>
      head + `<div>${parseLog(md).map(v => `<section class="version"><h2><span class="v-number">${esc(v.number)}</span><span>${esc(v.name)}</span><span class="v-date">${v.date ? when(v.date) : ""}</span></h2>
        <ul>${v.news.map(n => `<li>${esc(n)}</li>`).join("")}</ul></section>`).join("")}</div></div>`,
      () => head + `<p class="part soft">Couldn't load it. Check that you're online and try again.</p></div>`
    ).then(html => { if (location.hash === "#versions") app.innerHTML = html; });
  }

  function route() {
    const name = location.hash.slice(1), n = Number((name.match(/^lesson-(\d+)$/) || [])[1]);
    scrollTo(0, 0);
    if (Lessons.list[n - 1]) return lesson(n);
    const quiz = Quizzes.get(name.replace(/^quiz-/, ""));
    if (quiz && Quiz.isOpen(quiz)) return Quiz.open(app, quiz);
    if (quiz) return location.replace("#quizzes");
    ({ course, notebook, quizzes: () => Quiz.menu(app), activity: () => activity(), settings, customize, sync: () => syncScreen(), versions, sources }[name] || home)();
  }
  addEventListener("hashchange", route);
  route();
  // Another device may have moved on: pull quietly, and redraw only a screen that shows progress.
  const refresh = () => Store.sync().then(() => { if (/^#?(home|course|notebook|quizzes|activity)?$/.test(location.hash)) route(); }).catch(() => {});
  if (Store.hasToken()) refresh();
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Store.hasToken()) refresh(); });
})();

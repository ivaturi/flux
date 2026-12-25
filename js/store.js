// Progress: this browser always, plus your private repository "learning" when a token for it is set (/learning.js, on the launchpad's site), or, on a device
// that hasn't been moved there yet, a private GitHub gist.
// Stored shape: { finished: { "1": "YYYY-MM-DD" }, passed: { "lesson-1.1": "YYYY-MM-DD" }, days: { "YYYY-MM-DD": [1, "lesson-1.1"] },
// place: { lesson, page, memory, at }, quiz: { id, left, again, at } }: the date each lesson was first finished and each quiz first answered all right
// (quizzes.js explains the names), what you worked on each day, and where you left off in a lesson and in a quiz.
const Store = (() => {
  const NS = "flux.";
  const KEY = NS + "progress.v1", TOKEN = NS + "gist.token", GIST = NS + "gist.id", SYNCED = NS + "synced";
  const FILE = "flux-progress.json";

  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} };
  const normal = p => Object.fromEntries(["finished", "passed", "days", "place", "quiz"].map(k => [k, { ...(p && p[k]) }]));
  const load = () => normal(read(KEY, null));
  const today = () => new Date().toLocaleDateString("sv-SE");  // YYYY-MM-DD, local

  // Both devices' lessons and quizzes with their earliest date, every day either of them saw, and the latest places, so neither can wipe the other.
  function merge(a, b) {
    const all = normal(a), more = normal(b);
    for (const k of ["finished", "passed"]) for (const [n, date] of Object.entries(more[k])) if (!all[k][n] || date < all[k][n]) all[k][n] = date;
    for (const [day, work] of Object.entries(more.days)) all.days[day] = [...new Set([...(all.days[day] || []), ...work])].sort((x, y) => String(x).localeCompare(String(y), "en", { numeric: true }));
    for (const k of ["place", "quiz"]) if ((more[k].at || 0) > (all[k].at || 0)) all[k] = more[k];
    return all;
  }
  const text = p => JSON.stringify([p.finished, p.passed, p.days].map(o => Object.entries(o).sort((x, y) => x[0] < y[0] ? -1 : 1)).concat(p.place.at || 0, p.quiz.at || 0));

  // ---- Gist ----
  const token = () => localStorage.getItem(TOKEN);
  async function gh(path, method = "GET", body) {
    const fail = (status, message) => Object.assign(new Error(message), { status, method });
    let res;
    try {
      res = await fetch("https://api.github.com" + path, { method, cache: "no-store", body: body && JSON.stringify(body),
        headers: { Authorization: "Bearer " + token(), Accept: "application/vnd.github+json" } });
    } catch (e) { throw fail(0, "offline"); }
    if (!res.ok) throw fail(res.status, "GitHub " + res.status);
    return res.json();
  }
  const files = p => ({ [FILE]: { content: JSON.stringify(p, null, 2) } });

  async function findGist() {
    for (let page = 1; page <= 10; page++) {
      const list = await gh(`/gists?per_page=100&page=${page}`);
      const hit = list.find(g => g.files[FILE]);
      if (hit) return hit.id;
      if (list.length < 100) return null;
    }
    return null;
  }

  async function pullMergePush() {
    let id = localStorage.getItem(GIST) || await findGist();
    if (!id) id = (await gh("/gists", "POST", { description: "Flux progress", public: false, files: files(load()) })).id;
    let gist;
    try { gist = await gh("/gists/" + id); }
    catch (e) { if (e.status === 404) localStorage.removeItem(GIST); throw e; }  // deleted: look again next time
    localStorage.setItem(GIST, id);
    const file = gist.files[FILE];
    const remote = normal(file ? JSON.parse(file.content || "{}") : null);
    const merged = merge(load(), remote);  // read again here: a lesson may have been finished while waiting
    write(KEY, merged);
    if (!file || text(merged) !== text(remote)) await gh("/gists/" + id, "PATCH", { files: files(merged) });
    localStorage.setItem(SYNCED, new Date().toISOString());
  }

  // Lessons are written for the screen. As plain text, what is raised or lowered keeps a sign for it.
  const plain = html => html.replace(/<sup>(.*?)<\/sup>/g, "^$1").replace(/<sub>(.*?)<\/sub>/g, "_$1").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  // ---- The learning repository ----
  // Without /learning.js (it couldn't be loaded, or this runs locally) everything stays on this device, and is saved another time.
  const alone = () => {
    const has = name => !!localStorage.getItem(NS + name), offline = async () => { throw Object.assign(new Error("offline"), { status: 0 }); };
    return { sync: async () => {}, later() {}, connect: offline, syncNow: offline, url: () => "https://github.com", newRepoUrl: "https://github.com/new", tokenUrl: "https://github.com/settings/personal-access-tokens",
      savesTo: () => has("repo.token") ? "repo" : has("gist.token") ? "gist" : "", canReuse: () => false, lastSync: () => localStorage.getItem(SYNCED), foundOld: () => true,
      disconnect() { ["repo.token", "repo.name", "repo.moved", "gist.token", "gist.id", "synced"].forEach(name => localStorage.removeItem(NS + name)); } };
  };
  const repo = (typeof Learning === "undefined" ? alone : Learning)({
    app: "flux", name: "Flux", ns: NS, folder: "math/differential-equations/", key: KEY, places: [], gistFile: FILE,
    load, save: p => write(KEY, p), merge, text, syncGist: pullMergePush,
    notebook: p => Lessons.list.map((l, i) => ({ ...l, n: i + 1 })).filter(l => p.finished[l.n]).reverse().map(l =>
      `## ${l.n}. ${plain(l.title)}\n\n*${p.finished[l.n]}*\n\n**${plain(l.idea[0])}**: ${plain(l.idea[1])}\n\n> ${plain(l.keep)}`)
  }), sync = repo.sync;

  // Turning a page or answering a question counts as working today. GitHub hears of it once you've paused for a few seconds, or at once when something is done.
  function save(news, now) {
    write(KEY, merge(load(), news));
    if (now) sync().catch(() => {}); else repo.later();
  }

  return {
    merge, today,
    hasToken: () => !!repo.savesTo(),
    finished: () => load().finished,
    passed: () => load().passed,
    days: () => load().days,
    placeIn(n) { const p = load().place; return p.lesson === n ? { page: p.page, memory: p.memory || {} } : { page: 0, memory: {} }; },
    leftAt: (n, page, memory) => save({ days: { [today()]: [n] }, place: { lesson: n, page, memory, at: Date.now() } }),
    finish: n => save({ finished: { [n]: today() }, days: { [today()]: [n] }, place: { at: Date.now() } }, true),
    // Where you are in a quiz of `size` questions, if you're in the middle of this one
    quizPlace(id, size) { const p = load().quiz; return p.id === id && Array.isArray(p.left) && p.left.length && p.left.every(i => i < size) ? { left: p.left, again: p.again || [] } : null; },
    quizLeftAt: (id, { left, again }) => save({ days: { [today()]: [id] }, quiz: { id, left, again, at: Date.now() } }),
    pass: id => save({ passed: { [id]: today() }, days: { [today()]: [id] }, quiz: { at: Date.now() } }, true),
    ...repo
  };
})();
if (typeof module !== "undefined") module.exports = Store;

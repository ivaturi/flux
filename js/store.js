// Progress: this browser always, plus a private GitHub gist when a token is set (as in Agora, Bora, Fika and Fairbairn).
// Stored shape: { finished: { "1": "YYYY-MM-DD" }, days: { "YYYY-MM-DD": [1] } }: the date each lesson was first finished, and the lessons
// worked on each day. Where you left off in a lesson, and what it remembers of your answers, stays on this device only.
const Store = (() => {
  const NS = "flux.";
  const KEY = NS + "progress.v1", PLACE = NS + "place.v1", TOKEN = NS + "gist.token", GIST = NS + "gist.id", SYNCED = NS + "synced";
  const FILE = "flux-progress.json";

  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} };
  const normal = p => ({ finished: { ...(p && p.finished) }, days: { ...(p && p.days) } });
  const load = () => normal(read(KEY, null));
  const today = () => new Date().toLocaleDateString("sv-SE");  // YYYY-MM-DD, local

  // Both devices' lessons with their earliest date, and every day either of them saw, so neither can wipe the other.
  function merge(a, b) {
    const all = normal(a), more = normal(b);
    for (const [n, date] of Object.entries(more.finished)) if (!all.finished[n] || date < all.finished[n]) all.finished[n] = date;
    for (const [day, lessons] of Object.entries(more.days)) all.days[day] = [...new Set([...(all.days[day] || []), ...lessons])].sort((x, y) => x - y);
    return all;
  }
  const text = p => JSON.stringify([p.finished, p.days].map(o => Object.entries(o).sort((x, y) => x[0] < y[0] ? -1 : 1)));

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

  // One sync at a time, so two can't each create a gist.
  let last = Promise.resolve();
  const sync = () => last = last.catch(() => {}).then(() => token() ? pullMergePush() : undefined);

  return {
    merge, sync, today,
    hasToken: () => !!token(),
    lastSync: () => localStorage.getItem(SYNCED),
    finished: () => load().finished,
    days: () => load().days,
    placeIn(n) { const p = read(PLACE, {}); return p.lesson === n ? { page: p.page, memory: p.memory || {} } : { page: 0, memory: {} }; },
    leftAt(n, page, memory) { write(PLACE, { lesson: n, page, memory }); },
    worked(n) { write(KEY, merge(load(), { days: { [today()]: [n] } })); },
    finish(n) {
      write(KEY, merge(load(), { finished: { [n]: today() }, days: { [today()]: [n] } }));
      write(PLACE, {});
      sync().catch(() => {});
    },
    async connect(value) {
      localStorage.setItem(TOKEN, value.trim());
      localStorage.removeItem(GIST);
      try { await sync(); }
      catch (e) { localStorage.removeItem(TOKEN); throw e; }
    },
    disconnect() { [TOKEN, GIST, SYNCED].forEach(k => localStorage.removeItem(k)); }
  };
})();
if (typeof module !== "undefined") module.exports = Store;

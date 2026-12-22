// The one chart the lessons share: temperature against time. get() returns what to draw, so a slider only has to call redraw().
// minutes: how far it reaches; low: the lowest temperature shown; room: the dashed line; points, drops, curve: what's on it;
// guess: a ring at the right edge; tag or tags: points that show their number; under: put the room's label below its line.
const Chart = (() => {
  let current = null;
  function plot(el, get) {
    const draw = () => {
      const o = get(), w = el.clientWidth, h = Math.min(w * (w < 420 && innerWidth < 700 ? .62 : .78), 430), L = 40, R = 46, T = 14, B = 30, low = o.low ?? 0;
      const x = min => L + (w - L - R) * min / o.minutes, y = deg => T + (h - T - B) * (100 - deg) / (100 - low);
      const line = pts => "M" + pts.map(([a, b]) => `${x(a).toFixed(1)} ${y(b).toFixed(1)}`).join("L");
      const times = o.minutes > 60 ? [[0, "0"], [60, "1 hour"], [120, "2 hours"]] : [[0, "0"], [30, "30 min"], [60, "1 hour"]];
      const degs = [0, 20, 40, 60, 80, 100].filter(d => d !== o.room);
      const tag = o.tag ?? o.points?.at(-1);
      el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="height:${h}px" role="img" aria-label="${o.label}">
        <path d="M${L} ${T}V${h - B}H${w - R}" stroke="#c8c6c0"/>
        ${degs.map(d => `<text x="${L - 9}" y="${y(d) + 5}" text-anchor="end">${d}</text>`).join("")}
        ${times.map(([m, t]) => `<text x="${x(m)}" y="${h - 8}" text-anchor="middle">${t}</text>`).join("")}
        <path d="M${L} ${y(o.room)}H${w - R}" stroke="#8b8983" stroke-dasharray="2 6"/>
        <text x="${L + 8}" y="${y(o.room) + (o.under ? 19 : -8)}">the room, ${o.room}°</text>
        ${(o.drops || []).map(([m, from, to]) => `<path d="M${x(m)} ${y(from)}V${y(to)}" stroke="#2b6a55" stroke-width="7" stroke-linecap="butt" opacity=".28"/>`).join("")}
        ${o.curve ? `<path d="${line(o.curve)}" stroke="#2b6a55" stroke-width="2.4"/>` : ""}
        ${(o.points || []).map(([m, d]) => `<circle cx="${x(m)}" cy="${y(d)}" r="4.5" fill="#2b6a55"/>`).join("")}
        ${o.guess != null ? `<circle cx="${x(120)}" cy="${y(o.guess)}" r="7" fill="#f6f5f1" stroke="#1b1b1b" stroke-width="1.5"/>` : ""}
        ${(o.tags || (tag ? [tag] : [])).map(([m, d]) => `<text class="big" x="${x(m) + 9}" y="${y(d) - (m >= o.minutes ? -6 : 9)}">${Math.round(d)}°</text>`).join("")}</svg>`;
    };
    current = { el, draw };
    draw();
  }
  const redraw = () => { if (current && current.el.isConnected) current.draw(); };
  addEventListener("resize", redraw);
  return { plot, redraw };
})();

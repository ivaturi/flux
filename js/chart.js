// The charts. graph() draws any curve on any axes; coffee() fills in the axes for temperature against time.
// get() returns what to draw, so a slider only has to call Chart.redraw().
//   x, y: [from, to]; xt, yt: [[value, text]] along the axes; name: what the vertical axis measures; hi: height as a share of the width
//   lines: { f or pts, look: main (default, green), thin (in ink), dash }; areas: { f, from, to, look }; bars: [from, to, height]; drops: [x, from, to]
// The colors are the theme's, so text says "the green line" and "the thin line": ink is black in light and nearly white in dark.
//   dots: [x, y]; ring: [x, y], a guess; tags: [x, y, text] in green; notes: [x, y, text] in grey
const Chart = (() => {
  const LOOK = { main: `stroke="var(--accent)" stroke-width="2.4"`, thin: `stroke="var(--ink)" stroke-width="1.3"`, dash: `stroke="var(--faint)" stroke-width="1.3" stroke-dasharray="2 6"` };
  let charts = [], clips = 0;

  function graph(el, get) {
    const clip = `clip${++clips}`;
    const draw = () => {
      const o = get(), phone = innerWidth < 700, w = el.clientWidth, h = Math.min(w * (o.hi ?? .78) * (phone ? .8 : 1), 430);
      const L = 40, R = 46, T = o.name ? 30 : 14, B = 30, [x0, x1] = o.x, [y0, y1] = o.y;
      const x = v => L + (w - L - R) * (v - x0) / (x1 - x0), y = v => T + (h - T - B) * (y1 - v) / (y1 - y0);
      const at = (a, b) => `${x(a).toFixed(1)} ${y(b).toFixed(1)}`;
      const sample = (f, from = x0, to = x1) => Array.from({ length: 121 }, (_, i) => { const v = from + (to - from) * i / 120; return [v, f(v)]; });
      const path = pts => "M" + pts.map(([a, b]) => at(a, b)).join("L");
      const inside = [
        ...(o.areas || []).map(a => `<path d="${path(sample(a.f, a.from, a.to))}L${at(a.to, 0)}L${at(a.from, 0)}Z" fill="var(--accent)" opacity="${a.look === "strong" ? .75 : "var(--wash)"}"/>`),
        ...(o.bars || []).map(([a, b, v]) => `<path d="M${at(a, 0)}L${at(a, v)}L${at(b, v)}L${at(b, 0)}Z" fill="var(--accent)" fill-opacity="var(--wash)" stroke="var(--accent)" stroke-width="${b - a > (x1 - x0) / 40 ? 1 : 0}"/>`),
        ...(o.drops || []).map(([v, from, to]) => `<path d="M${at(v, from)}L${at(v, to)}" stroke="var(--accent)" stroke-width="7" stroke-linecap="butt" opacity=".28"/>`),
        ...(o.lines || []).map(l => `<path d="${path(l.pts || sample(l.f))}" ${LOOK[l.look || "main"]}/>`)
      ];
      el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="height:${h}px" role="img" aria-label="${o.label}">
        <clipPath id="${clip}"><path d="M${L} ${T - 4}H${w - R + 2}V${h - B}H${L}Z"/></clipPath>
        <path d="M${L} ${T}V${h - B}H${w - R}" stroke="var(--ghost)"/>
        ${o.name ? `<text x="${L}" y="14">${o.name}</text>` : ""}
        ${(o.yt || []).map(([v, t]) => `<text x="${L - 9}" y="${y(v) + 5}" text-anchor="end">${t ?? v}</text>`).join("")}
        ${(o.xt || []).map(([v, t]) => `<text x="${x(v)}" y="${h - 8}" text-anchor="middle">${t ?? v}</text>`).join("")}
        <g clip-path="url(#${clip})">${inside.join("")}</g>
        ${(o.dots || []).map(([a, b]) => `<circle cx="${x(a)}" cy="${y(b)}" r="4.5" fill="var(--accent)"/>`).join("")}
        ${o.ring ? `<circle cx="${x(o.ring[0])}" cy="${y(o.ring[1])}" r="7" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/>` : ""}
        ${(o.notes || []).map(([a, b, t, down]) => `<text x="${x(a) + 8}" y="${y(b) + (down ? 19 : -8)}">${t}</text>`).join("")}
        ${(o.tags || []).map(([a, b, t]) => `<text class="big" x="${x(a) + 9}" y="${y(b) - (a >= x1 ? -6 : 9)}">${t}</text>`).join("")}</svg>`;
    };
    charts = charts.filter(c => c.el.isConnected);
    charts.push({ el, draw });
    draw();
  }

  // Temperature against time. minutes: how far it reaches; low: the lowest temperature; room: the dashed line, with its label under or over it.
  const coffee = ({ minutes, low = 0, room = 20, under, lines = [], tags = [], ...rest }) => ({
    x: [0, minutes], y: [low, 100], room,
    xt: minutes > 60 ? [[0], [60, "1 hour"], [120, "2 hours"]] : [[0], [30, "30 min"], [60, "1 hour"]],
    yt: [0, 20, 40, 60, 80, 100].filter(d => d !== room).map(d => [d, d + "°"]),
    lines: [{ pts: [[0, room], [minutes, room]], look: "dash" }, ...lines], notes: [[0, room, `the room, ${room}°`, under]],
    tags: tags.map(([m, d]) => [m, d, Math.round(d) + "°"]), ...rest
  });

  const redraw = () => charts.forEach(c => { if (c.el.isConnected) c.draw(); });
  if (typeof addEventListener !== "undefined") addEventListener("resize", redraw);
  return { graph, coffee, redraw };
})();
if (typeof module !== "undefined") module.exports = Chart;

/* Charts for the Materials First site. Every exhibit is redrawn at real pixel size from the figures
   in the capstone's research notes (notes-data.js, written by build.py) or from the report's own tables. */
{
const D = window.MF_NOTES;
const NS = "http://www.w3.org/2000/svg";
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const num = (v, d = 1) => (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d});
const lin = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
const T = (x, y, s, cls = "", anchor = "start") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" class="${cls}">${esc(s)}</text>`;
const L = (x1, x2, y1, y2, cls = "grid", extra = "") => `<line class="${cls}" x1="${x1.toFixed(1)}" x2="${x2.toFixed(1)}" y1="${y1.toFixed(1)}" y2="${y2.toFixed(1)}" ${extra}/>`;
const every = (W, n) => W < 420 ? (n > 10 ? 4 : 2) : W < 640 ? (n > 10 ? 2 : 1) : 1;
const shown = (i, n, k) => (n - 1 - i) % k === 0;

function mount(el, draw) {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("role", "img");
  if (el.dataset.label) s.setAttribute("aria-label", el.dataset.label);
  const tip = document.createElement("div");
  tip.className = "tip";
  el.append(s, tip);
  const go = () => {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    s.setAttribute("viewBox", `0 0 ${W} ${H}`);
    s.innerHTML = draw(W, H, el);
  };
  const observer = new ResizeObserver(go);
  observer.observe(el);
  el.addEventListener("pointermove", e => {
    const t = e.target.closest("[data-tip]");
    if (!t) { tip.style.display = "none"; return; }
    const r = el.getBoundingClientRect();
    tip.textContent = t.dataset.tip;
    tip.style.display = "block";
    tip.style.left = Math.max(110, Math.min(r.width - 110, e.clientX - r.left)) + "px";
    tip.style.top = (e.clientY - r.top) + "px";
  });
  el.addEventListener("pointerleave", () => { tip.style.display = "none"; });
  return go;
}

/* a panel of columns on one value axis */
function cols(o) {
  const n = o.rows.length, band = (o.x1 - o.x0) / n, bw = Math.min(band * (o.fill || .64), 48);
  const y = lin(o.lo, o.hi, o.y1, o.y0);
  let s = "";
  for (const t of o.ticks) s += L(o.x0, o.x1, y(t), y(t), t === 0 ? "axis" : "grid") + T(o.x0 - 8, y(t) + 4.5, o.tf ? o.tf(t) : num(t, 0), "m", "end");
  o.rows.forEach((r, i) => {
    const cx = o.x0 + band * i + band / 2;
    if (r.v == null) {
      s += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${(y(0) - 18).toFixed(1)}" width="${bw.toFixed(1)}" height="18" rx="2" fill="none" stroke="var(--quiet)" stroke-dasharray="3 3" data-tip="${esc(r.tip)}"/>`;
    } else {
      const y0 = y(0), yv = y(r.v), top = Math.min(y0, yv), h = Math.max(Math.abs(yv - y0), 1.2);
      s += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${r.c || "var(--c1)"}" data-tip="${esc(r.tip)}"/>`;
      if (o.lab && o.lab(i, r)) s += T(cx, r.v >= 0 ? yv - 7 : yv + 17, o.vf ? o.vf(r.v) : num(r.v), r.v < 0 && !o.plain ? "neg" : "k", "middle");
    }
    if (o.xl && shown(i, n, every(o.x1 - o.x0 + 60, n))) s += T(cx, o.xl, r.k, "m", "middle");
  });
  return s;
}

const yrs = D.long_run;
const EX = {};

EX.E1 = {svg(W, H) {
  const x0 = W < 520 ? 44 : 56, x1 = W - 6, mid = Math.round(H * .46);
  let s = T(x0, 16, "Revenue", "k");
  s += cols({x0, x1, y0: 38, y1: mid - 8, lo: 0, hi: 800, ticks: [0, 400, 800], lab: i => [0, 4, 10, 15].includes(i),
    rows: yrs.map(r => ({k: String(r.year), v: r.revenue, tip: `${r.year}: revenue $${num(r.revenue)}M`}))});
  s += T(x0, mid + 22, "Net income (loss)", "k");
  s += cols({x0, x1, y0: mid + 40, y1: H - 34, lo: -1600, hi: 100, ticks: [0, -500, -1000, -1500], tf: t => num(t, 0), xl: H - 8,
    lab: i => [5, 10, 15].includes(i),
    rows: yrs.map(r => ({k: String(r.year), v: r.net, c: r.net < 0 ? "var(--neg)" : "var(--c1)", tip: `${r.year}: net income $${num(r.net)}M`}))});
  return s;
}, label: "Stratasys revenue and net income, 2010 to 2025"};

EX.E2 = {svg(W, H) {
  const rows = yrs.filter(r => r.goodwill != null), x0 = W < 520 ? 46 : 58, x1 = W - 6, y0 = 34, y1 = H - 34;
  const y = lin(0, 1500, y1, y0), n = rows.length, band = (x1 - x0) / n, bw = Math.min(band * .64, 48);
  let s = `<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--neg)" stroke-width="2"/></pattern></defs>`;
  for (const t of [0, 500, 1000, 1500]) s += L(x0, x1, y(t), y(t), t ? "grid" : "axis") + T(x0 - 8, y(t) + 4.5, num(t, 0), "m", "end");
  rows.forEach((r, i) => {
    const cx = x0 + band * i + band / 2, x = (cx - bw / 2).toFixed(1);
    s += `<rect x="${x}" y="${y(r.goodwill).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y1 - y(r.goodwill)).toFixed(1)}" rx="2" fill="var(--c1)" data-tip="${r.year}: goodwill $${num(r.goodwill)}M at year end"/>`;
    if (r.impaired) {
      const top = y(r.goodwill + r.impaired);
      s += `<rect x="${x}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(r.goodwill) - top).toFixed(1)}" fill="url(#hatch)" stroke="var(--neg)" stroke-width="1.5" data-tip="${r.year}: $${num(r.impaired)}M written off in the year"/>`;
      s += T(cx, top - 8, "−" + num(r.impaired), "neg", "middle");
    }
    if ([1, 14].includes(i)) s += T(cx, y(r.goodwill) - 8, num(r.goodwill), "k", "middle");
    if (shown(i, n, every(W, n))) s += T(cx, H - 10, String(r.year), "m", "middle");
  });
  return s;
}, label: "Stratasys goodwill at each year end, 2011 to 2025, and the write-offs"};

EX.E3 = {svg(W, H) {
  const x0 = W < 520 ? 52 : 62, x1 = W - 6, rows = D.makers;
  let s = cols({x0, x1, y0: 30, y1: H - 62, lo: -2200, hi: 200, ticks: [0, -1000, -2000], tf: t => num(t, 0), xl: H - 32,
    lab: i => [2, 5, 12, 15].includes(i), vf: v => (v > 0 ? "+" : "") + num(v),
    rows: rows.map(r => ({k: String(r.year), v: r.operating, c: r.operating < 0 ? "var(--neg)" : "var(--c1)",
      tip: `${r.year}: ${num(r.operating)}M combined, ${r.makers} makers reporting`}))});
  const band = (x1 - x0) / rows.length;
  s += T(x0 - 8, H - 8, "Makers", "m", "end");
  rows.forEach((r, i) => { if (shown(i, rows.length, every(W, rows.length))) s += T(x0 + band * i + band / 2, H - 8, String(r.makers), "m", "middle"); });
  return s;
}, label: "Operating income or loss of the listed makers added together, 2010 to 2025"};

const bars = (rows, o = {}) => {
  const hi = o.hi || Math.max(...rows.map(r => r.v)), lo = o.lo || 0, z = (0 - lo) / (hi - lo) * 100;
  return `<div class="bars${lo < 0 ? " div" : ""}" style="--z:${z}%">` + rows.map(r => {
    const a = (Math.min(r.v, 0) - lo) / (hi - lo) * 100, b = (Math.max(r.v, 0) - lo) / (hi - lo) * 100;
    return `<div class="bar${r.dim ? " dim" : ""}" title="${esc(r.tip || "")}"><span class="l">${esc(r.l)}</span><span class="t"><span class="b" style="left:${a.toFixed(2)}%;width:${Math.max(b - a, .4).toFixed(2)}%;${r.c ? "--c:" + r.c : ""}"></span></span><span class="v">${esc(r.f || num(r.v))}</span></div>`;
  }).join("") + `</div>`;
};

EX.E4 = {html() {
  const S = D.size, mk = [551.1 + 386.9 + 46.0 + 102.4, 77.3 + 65.0 + 10.7 + 30.1];
  const grp = (j, title, hi) => `<h4 class="bh">${title}, US$ millions</h4>` + bars([
    {l: "HP", v: S["HP Inc."][j]}, {l: "GE Aerospace", v: S["General Electric Company (GE Aerospace)"][j]},
    {l: "Align Technology", v: S["Align Technology"][j]}, {l: "Four listed makers together", v: mk[j], c: "var(--neg)"}
  ].map(r => ({...r, f: num(r.v, r.v < 1000 ? 1 : 0)})), {hi});
  return grp(0, "Revenue", 55295) + grp(1, "Research and development", 1602);
}};

EX.E5 = {html() {
  return bars(D.deals.map(([l, v, done]) => ({l, v, f: num(v) + "×", dim: !done, tip: done ? "" : "Agreed, never completed"})), {hi: 32});
}};

EX.E6 = {svg(W, H) {
  const rows = D.prices, x0 = W < 520 ? 40 : 50, x1 = W - 14, y0 = 26, y1 = H - 34, n = rows.length;
  const y = lin(0, 150, y1, y0), band = (x1 - x0) / n, X = i => x0 + band * i + band / 2;
  let s = "";
  for (const t of [0, 50, 100, 150]) s += L(x0, x1, y(t), y(t), t ? "grid" : "axis") + T(x0 - 8, y(t) + 4.5, "$" + t, "m", "end");
  s += `<path d="${rows.map((r, i) => (i ? "L" : "M") + X(i).toFixed(1) + "," + y(r[1]).toFixed(1)).join("")}" fill="none" stroke="var(--c1)" stroke-width="2.5"/>`;
  rows.forEach((r, i) => {
    const sec = r[2] !== "PRIMARY";
    s += `<circle cx="${X(i).toFixed(1)}" cy="${y(r[1]).toFixed(1)}" r="5.5" fill="${sec ? "var(--bg)" : "var(--c1)"}" stroke="var(--c1)" stroke-width="2" data-tip="${r[0]} year-end close: $${r[1].toFixed(2)}${sec ? " (secondary series)" : " (Nasdaq)"}"/>`;
    if ([0, 1, 3, 9, 13].includes(i)) s += T(X(i), y(r[1]) - 12, "$" + r[1].toFixed(2), "k", i === 13 ? "end" : "middle");
    if (shown(i, n, every(W, n))) s += T(X(i), H - 10, String(r[0]), "m", "middle");
  });
  return s;
}, label: "Stratasys closing share price at each year end, 2012 to 2025"};

EX.E7 = {svg(W, H) {
  const rows = D.cash, x0 = W < 520 ? 44 : 52, x1 = W - 6, y1 = H - 34, y = lin(0, 550, y1, 26);
  let s = cols({x0, x1, y0: 26, y1, lo: 0, hi: 550, ticks: [0, 250, 500], xl: H - 10, lab: () => true, fill: .58,
    rows: rows.map(([k, v]) => ({k: k.replace("30 ", ""), v, tip: `${k}: cash and deposits $${num(v)}M`}))});
  s += L(x0, x1, y(95), y(95), "", `stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="6 4"`);
  s += T(x1, y(95) - 8, "Kept in hand: about $95M", "k", "end");
  return s;
}, label: "Stratasys cash and short-term deposits, 2021 to 30 September 2026"};

EX.E8 = {html() {
  return bars(D.shipments.map(([l, v]) => ({l, v, f: (v > 0 ? "+" : "−") + Math.abs(v) + "%", c: v < 0 ? "var(--neg)" : "var(--c1)"})), {lo: -20, hi: 30});
}};

EX.E9 = {svg(W, H) {
  const d = D.sys_cons, ys = ["2023", "2024", "2025"], x0 = W < 520 ? 40 : 50, x1 = W - 6, y1 = H - 34, y = lin(0, 300, y1, 30);
  const band = (x1 - x0) / 3, bw = Math.min(band * .34, 70);
  let s = "";
  for (const t of [0, 100, 200, 300]) s += L(x0, x1, y(t), y(t), t ? "grid" : "axis") + T(x0 - 8, y(t) + 4.5, String(t), "m", "end");
  ys.forEach((k, i) => {
    const cx = x0 + band * i + band / 2;
    [["systems", "var(--c3)", cx - bw - 2], ["consumables", "var(--c1)", cx + 2]].forEach(([kind, c, x]) => {
      const v = d[kind][k];
      s += `<rect x="${x.toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y1 - y(v)).toFixed(1)}" rx="2" fill="${c}" data-tip="${k}: ${kind} $${num(v)}M"/>` + T(x + bw / 2, y(v) - 8, num(v), "k", "middle");
    });
    s += T(cx, H - 10, k, "m", "middle");
  });
  return s;
}, label: "Stratasys revenue from systems and from consumables, 2023 to 2025"};

EX.E10 = {svg(W, H) {
  const rows = D.industry, x0 = W < 520 ? 40 : 50, x1 = W - 6, mid = Math.round(H * .56), n = rows.length;
  let s = T(x0, 16, "Revenue, US$ billions", "k");
  s += cols({x0, x1, y0: 40, y1: mid - 6, lo: 0, hi: 25, ticks: [0, 10, 20], lab: (i, r) => r.v != null,
    rows: rows.map(([yr, v]) => ({k: String(yr), v, tip: v == null ? `${yr}: no dollar total published` : `${yr}: $${num(v)}bn`}))});
  s += T(x0, mid + 22, "Growth on the year", "k");
  const y = lin(0, 30, H - 34, mid + 38), band = (x1 - x0) / n, X = i => x0 + band * i + band / 2;
  for (const t of [0, 10, 20, 30]) s += L(x0, x1, y(t), y(t), t ? "grid" : "axis") + T(x0 - 8, y(t) + 4.5, t + "%", "m", "end");
  let path = "";
  rows.forEach(([yr, , g], i) => {
    if (g == null) { path += " "; return; }
    path += (path.endsWith(" ") || !path ? "M" : "L") + X(i).toFixed(1) + "," + y(g).toFixed(1);
  });
  s += `<path d="${path.trim()}" fill="none" stroke="var(--c2)" stroke-width="2"/>`;
  rows.forEach(([yr, , g], i) => {
    if (g != null) s += `<circle cx="${X(i).toFixed(1)}" cy="${y(g).toFixed(1)}" r="5" fill="var(--c2)" data-tip="${yr}: growth ${g}%"/>` + T(X(i), y(g) - 10, g + "%", "m", "middle");
    if (shown(i, n, every(W, n))) s += T(X(i), H - 10, String(yr), "m", "middle");
  });
  return s;
}, label: "Worldwide additive manufacturing revenue and growth, 2015 to 2025"};

EX.E11 = {html() {
  const M = 33, p = m => (m / M * 100).toFixed(2) + "%", min = 9;
  const rows = [
    ["Shift R&D toward materials", "within the budget", 0, 33, "var(--ink)", [[3, "Decided"]]],
    ["Qualification, wave 1", "2 or 3 of the 6 to 8; up to $20M in all", 3, 33, "var(--c1)", [[3, "Start"], [12, "Earliest finish"]], 12],
    ["Qualification, wave 2", "2 or 3, after gate 1", 12, 33, "var(--c1)", [[12, "Start"], [21, "Earliest finish"]], 21],
    ["Qualification, wave 3", "2 or 3, after gate 2", 24, 33, "var(--c1)", [[24, "Start"], [33, "Earliest finish", "lo"]], 33],
    ["Partnerships and licenses", "little cash", 0, 12, "var(--c3)", [[12, "First signed"]]],
    ["Small materials stakes", "up to $15M", 0, 24, "var(--c3)", [[6, "Screen"], [18, "1 or 2 deals"]]],
    ["New-application pilot", "up to $10M", 0, 33, "var(--c3)", [[9, "Chosen"], [18, "Launched"], [33, "Scale or stop"]]]
  ];
  const head = `<div class="tl-row tl-head"><span></span><span class="tl-track">${[[0, "2027"], [12, "2028"], [24, "2029"]].map(([m, t]) => `<i style="left:${p(m)}">${t}</i>`).join("")}<i class="end" style="left:100%">Sep 2029</i></span></div>`;
  const body = rows.map(([n, c, a, b, col, marks, solid]) => {
    const pale = solid != null && solid < b;
    return `<div class="tl-row"><span class="tl-l"><b>${esc(n)}</b><small>${esc(c)}</small></span><span class="tl-track">` +
      (pale ? `<span class="tl-bar" style="left:${p(a)};width:${p(b - a)};--c:${col};opacity:.28"></span><span class="tl-bar g" style="left:${p(a)};width:${p(solid - a)};--c:${col}"></span><em style="left:${p((solid + b) / 2)}">may run on</em>`
            : `<span class="tl-bar g" style="left:${p(a)};width:${p(b - a)};--c:${col}"></span>`) +
      marks.map(([m, t, k]) => `<span class="tl-dot" style="left:${p(m)}"></span><span class="tl-t${m >= 30 ? " r" : m <= 3 ? " s" : ""}${k ? " " + k : ""}" style="left:${p(m)}">${esc(t)}</span>`).join("") + `</span></div>`;
  }).join("");
  const gates = `<div class="tl-row"><span class="tl-l"><b>Stage gates</b><small>below 11%, the money goes back</small></span><span class="tl-track">${[[12, "Gate 1"], [24, "Gate 2"]].map(([m, t]) => `<span class="tl-gate" style="left:${p(m)}"></span><span class="tl-t" style="left:${p(m)}">${t}</span>`).join("")}</span></div>`;
  return `<div class="tl">${head}${body}${gates}</div>`;
}};

const PLAYERS = D.canvas.players, FACT = ["Price level", "Materials range", "Certified pairs", "Technology breadth", "Application expertise", "Channel and service", "Installed base, units", "Volume fit", "US defense eligible", "R&D scale", "Certified packages (new)"];
const PCOL = ["var(--ink)", "var(--c1)", "#8a7f72", "#3f7fbf", "#c2185b", "#5f8f3a"];
EX.E12 = {svg(W, H, el) {
  const focus = +(el.dataset.focus || 0), lw = W < 520 ? 128 : 178, x0 = lw + 14, x1 = W - 16, top = 34, rowH = (H - top - 8) / FACT.length;
  const x = lin(1, 5, x0, x1), Y = i => top + rowH * i + rowH / 2;
  let s = "";
  for (let v = 1; v <= 5; v++) s += L(x(v), x(v), top - 6, H - 6, v === 1 ? "axis" : "grid") + T(x(v), top - 14, String(v), "m", "middle");
  FACT.forEach((f, i) => { s += T(lw, Y(i) + 4.5, f, i === 2 || i === 10 ? "k" : "", "end"); });
  const order = [2, 3, 4, 5, 0, 1].filter(p => !focus || p !== focus + 1).concat(focus ? [focus + 1] : []);
  for (const p of order) {
    const on = p < 2 || p === focus + 1, col = PCOL[p], wide = p === 1 ? 4 : p === 0 ? 2.2 : on ? 3 : 1.4;
    const pts = D.canvas.ratings.map((r, i) => [x(r[p][0]) + (p - 2.5) * 1.2, Y(i), r[p][0], r[p][1]]);
    s += `<path d="${pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + "," + q[1].toFixed(1)).join("")}" fill="none" stroke="${col}" stroke-width="${wide}" ${p === 0 ? 'stroke-dasharray="5 4"' : ""} opacity="${on ? 1 : .22}"/>`;
    for (const [cx, cy, v, j] of pts) s += `<rect x="${(cx - 5).toFixed(1)}" y="${(cy - 5).toFixed(1)}" width="10" height="10" rx="${p === 1 ? 5 : 1.5}" fill="${j ? "var(--bg)" : col}" stroke="${col}" stroke-width="2" opacity="${on ? 1 : .22}" data-tip="${PLAYERS[p]}: ${v}${j ? " (author's judgment)" : ""}"/>`;
  }
  return s;
}, label: "Strategy canvas: Stratasys today and under the plan against rivals", controls: true};

/* ---- report charts that are not numbered exhibits ---- */
const R = {};
R.deals5 = {html() {
  const rows = [["Stratasys – Objet", "Dec 2012", 2.8, 3.1, "2015, $537.1M on the Stratasys-Objet unit"], ["Stratasys – MakerBot", "Aug 2013", 1.4, 1.4, "Q4 2014, $102.5M"],
    ["Stratasys – Solid Concepts", "Jul 2014", 1.2, 1.5, "2015, $105.2M on the unit"], ["Stratasys – Harvest", "Aug 2014", 1.2, 1.4, "2015, with Solid Concepts"],
    ["Desktop Metal – EnvisionTEC", "Feb 2021", 1.4, 1.4, "2022, $498.8M"], ["Desktop Metal – ExOne", "Nov 2021", .6, .6, "2022, with EnvisionTEC"],
    ["Nikon – SLM Solutions", "Jan 2023", 2.9, 2.9, "Q4 2025, goodwill in full"], ["Stratasys – Covestro materials", "Apr 2023", null, 3.6, "none to the cut-off; open to Apr 2028"],
    ["Nano Dimension – Desktop Metal", "Apr 2025", .2, .2, "Q2 2025, $139.4M"], ["Nano Dimension – Markforged", "Apr 2025", .9, .9, "Q1 2026, $40.4M"]];
  const p = v => (v / 5.5 * 100).toFixed(2) + "%";
  return `<div class="ft"><div class="ft-axis"><span></span><span class="ft-track">${[0, 1, 2, 3, 4, 5].map(v => `<i style="left:${p(v)}">${v}${v === 5 ? " years" : ""}</i>`).join("")}</span></div>` +
    rows.map(([n, c, a, b, note], i) => `<div class="ft-row" style="--d:${i * 70}ms"><span class="ft-l"><b>${esc(n)}</b><small>closed ${c}</small></span><span class="ft-track"><span class="ft-five"></span>` +
      (a == null ? `<span class="ft-bar open" style="width:${p(b)}" title="${esc(note)}"></span><span class="ft-end open" style="left:${p(b)}">open</span>`
        : `<span class="ft-bar" style="width:${p(b)}" title="${esc(note)}"></span>${a !== b ? `<span class="ft-range" style="left:${p(a)};width:${p(b - a)}"></span>` : ""}<span class="ft-x" style="left:${p(b)}"></span><span class="ft-end" style="left:${p(b)}">${a === b ? a : a + " to " + b} yrs</span>`) +
      `</span></div>`).join("") + `</div>`;
}};

R.exits = {html() {
  const g = (t, rows) => `<h4 class="bh">${t}</h4>` + bars(rows.map(([l, v, f, tip, c]) => ({l, v: Math.min(v, 100), f, tip, c: c || (v > 100 ? "var(--c1)" : "var(--neg)")})), {hi: 100});
  return g("Printing businesses sold from 2021 on", [["MakerBot, at the hand-over to Ultimaker (2022)", 11.3, "11.3¢", "No cash; the stake was carried at $0 by the end of 2025"], ["EnvisionTEC, ExOne and A.I.D.R.O.", 1.1, "1.1¢", "Sold together out of Desktop Metal's Chapter 11"],
      ["Three dental laboratories", 16.9, "16.9¢", ""], ["Adaptive 3D", 11.3, "11.3¢", "Sold with Desktop Metal's own binder-jet line"], ["Figur", 7.1, "7.1¢", "Sold with Desktop Metal Operating"],
      ["NanoFabrica, cash at closing", 3.6, "3.4–3.6¢", "Up to 22.8¢ if every deferred payment arrives"]]) +
    g("Software and simulation businesses", [["Simbionix", 251, "251¢", "Medical simulation", "var(--c1)"], ["Geomagic", 227, "227¢", "Scanning and design software", "var(--c1)"], ["Cimatron", 82, "82¢", "Software"], ["Oqton", 5.5, "5.5¢", "Software"]]);
}};

R.makerbot = {html() {
  const r = [["Price as recorded, with the earn-out at what was paid (2013)", 476.2, "$476.2M"], ["Cash put into Ultimaker at the merger (2022, derived)", 49.8, "$49.8M"], ["More cash into Ultimaker (2024)", 4.5, "$4.5M"]];
  return `<h4 class="bh">Put in, 2013 to 2025: $530.5M</h4>` + bars(r.map(([l, v, f]) => ({l, v, f, c: "var(--c1)"})), {hi: 530.5}) +
    `<h4 class="bh">Came back, by the end of 2025</h4>` + bars([{l: "Cash back from MakerBot or Ultimaker", v: 0, f: "$0"}, {l: "The Ultimaker stake, carried at", v: 0, f: "$0"}], {hi: 530.5});
}};

R.hurdle = {svg(W, H) {
  // tick labels sit just under the axis, the goodwill bar under them, and the
  // point labels in lanes above (1, 2) and below (-1, -2) clear of both
  const x0 = 18, x1 = W - 18, x = lin(-15, 20, x0, x1), base = Math.round(H * .44);
  const lane = l => l > 0 ? base - 30 * l + 4 : base + 30 - 30 * l;
  const pts = [[-12.2, "Stratasys ROIC, 2025", "neg", 1], [7.7, "Machinery cost of capital", "", -1], [9.3, "Cost of equity, Machinery beta 0.96", "", 2],
    [11, "Hurdle, 11%", "k", -2], [11.1, "Two-year beta 1.37", "", 1, "start"], [16.5, "Five-year beta 1.83", "", -1]];
  let s = `<rect x="${x(9.3).toFixed(1)}" y="${base - 10}" width="${(x(13.5) - x(9.3)).toFixed(1)}" height="20" rx="3" fill="var(--c1)" opacity=".28" data-tip="The hurdle is tested from 9.3% to 13.5%"/>`;
  s += `<rect x="${x(12).toFixed(1)}" y="${base + 30}" width="${(x(14) - x(12)).toFixed(1)}" height="6" rx="3" fill="var(--ink2)" data-tip="Discount rates in Stratasys's own goodwill tests, 12.0% to 14.0%"/>`;
  s += L(x0, x1, base, base, "axis");
  for (let t = -15; t <= 20; t += 5) s += L(x(t), x(t), base - 4, base + 4, "axis") + T(x(t), base + 21, t + "%", "m", "middle");
  pts.forEach(([v, t, c, lvl, at]) => {
    const ly = lane(lvl);
    s += L(x(v), x(v), base, lvl > 0 ? ly + 5 : ly - 13, "", `stroke="var(--ink3)"`);
    s += `<circle cx="${x(v).toFixed(1)}" cy="${base}" r="${c === "k" ? 7 : 5}" fill="${c === "neg" ? "var(--neg)" : c === "k" ? "var(--c1)" : "var(--ink)"}" data-tip="${t}: ${num(v)}%"/>`;
    const anchor = at || (x(v) < x0 + 90 ? "start" : x(v) > x1 - 90 ? "end" : "middle");
    s += T(x(v), ly, W < 560 && c !== "k" && c !== "neg" ? num(v) + "%" : t, c, anchor);
  });
  return s;
}};


R.twin = {svg(W, H) {
  const ind = D.industry, mk = D.makers.filter(r => r.year >= 2015), x0 = W < 520 ? 50 : 62, x1 = W - 6, mid = Math.round(H * .5), sm = W < 560;
  let s = T(x0, 16, sm ? "Industry revenue, US$ billions" : "Worldwide additive manufacturing revenue, US$ billions", "k");
  s += cols({x0, x1, y0: 40, y1: mid - 8, lo: 0, hi: 25, ticks: [0, 10, 20], lab: (i, r) => r.v != null,
    rows: ind.map(([y, v]) => ({k: String(y), v, tip: v == null ? `${y}: no dollar total published` : `${y}: $${num(v)}bn worldwide`}))});
  s += T(x0, mid + 22, sm ? "Listed makers' operating result, US$ millions" : "The listed printer makers' combined operating result, US$ millions", "k");
  s += cols({x0, x1, y0: mid + 42, y1: H - 32, lo: -2200, hi: 200, ticks: [0, -1000, -2000], xl: H - 8, lab: i => [0, 5, 7, 10].includes(i),
    rows: mk.map(r => ({k: String(r.year), v: r.operating, c: r.operating < 0 ? "var(--neg)" : "var(--c1)", tip: `${r.year}: ${num(r.operating)}M across ${r.makers} makers`}))});
  return s;
}, label: "Industry revenue rising from 2015 to 2025 while the listed makers' combined operating result stays negative"};

R.mix = {html() {
  const parts = [["Printing services", 48, "var(--c1)"], ["Systems", 26, "color-mix(in srgb,var(--c1) 50%,var(--bg))"], ["Materials", 20, "var(--ch-certified)"], ["Software", 6, "var(--quiet)"]];
  return `<div class="mix">${parts.map(([l, v, c]) => `<span style="flex-basis:${v}%;background:${c}" title="${l}: ${v}%">${v >= 15 ? v + "%" : ""}</span>`).join("")}</div>` +
    `<div class="key" style="margin-top:10px">${parts.map(([l, v, c]) => `<span><i style="--c:${c}"></i>${l} ${v}%</span>`).join("")}</div>`;
}};

R.cases = {html() {
  const lo = -25, hi = 125, p = v => ((v - lo) / (hi - lo) * 100).toFixed(2) + "%";
  const row = (l, a, b, f, c, extra = "") => `<div class="rg"><span class="l">${l}</span><span class="t"><span class="z" style="left:${p(0)}"></span>${extra}<span class="b" style="left:${p(a)};width:calc(${p(b)} - ${p(a)});--c:${c}"></span></span><span class="v">${f}</span></div>`;
  const caps = [[0, 20, "var(--c1)", "Qualification, up to $20M"], [20, 35, "color-mix(in srgb,var(--c1) 62%,var(--bg))", "Materials stakes, up to $15M"], [35, 45, "color-mix(in srgb,var(--c1) 35%,var(--bg))", "New-application pilot, up to $10M"]];
  return `<div class="rgs"><div class="rg ax"><span></span><span class="t">${[0, 50, 100].map(v => `<i style="left:${p(v)}">$${v}M</i>`).join("")}</span><span></span></div>` +
    row("Stress case", -22, -1, "below zero", "var(--neg)") +
    row("Base case", 31.5, 46.5, "$31.5–46.5M", "var(--c1)") +
    row("Upside case, if 2025's cash flow repeats", 100.7, 115.7, "$100.7–115.7M", "var(--quiet)") +
    `<div class="rg"><span class="l"><b>The plan's cash caps</b></span><span class="t"><span class="z" style="left:${p(0)}"></span>${caps.map(([a, b, c, t]) => `<span class="b" title="${t}" style="left:${p(a)};width:calc(${p(b)} - ${p(a)});--c:${c}"></span>`).join("")}</span><span class="v">about $45M</span></div></div>` +
    `<div class="key" style="margin-top:12px">${caps.map(([, , c, t]) => `<span><i style="--c:${c}"></i>${t}</span>`).join("")}</div>`;
}};

const OPT = [["A", "Materials for qualified pairs, built", [5, 4, 5, 2, 4], "Product development"], ["D", "Partnerships and licensing", [3, 5, 4, 3, 5], "Product development"],
  ["B", "New applications, printers as the vehicle", [5, 3, 5, 1, 3], "Market development"], ["C", "Small materials stakes", [4, 3, 3, 4, 3], "Product development"],
  ["F", "Software acquisition", [2, 2, 3, 3, 3], "Product development"], ["G", "Owning services", [2, 2, 2, 4, 2], "Forward integration"],
  ["H", "Metal printing, built", [2, 1, 3, 1, 3], "Related diversification"], ["E", "Metal by acquisition", [2, 1, 1, 3, 1], "Related diversification"]];
const CRIT = ["Strategic fit", "Financial fit", "Integration (5 = low risk)", "Time to value", "Reversibility"];
R.options = {html() {
  return `<div class="opt"><div class="optw"><p class="bh">Weight each criterion</p>${CRIT.map((c, i) => `<label class="ow"><span>${c}</span><input type="range" min="0" max="3" step="1" value="1" id="w${i}" data-i="${i}"><b id="wv${i}">×1</b></label>`).join("")}
    <div class="row" style="margin-top:8px"><button type="button" data-p="1,1,1,1,1" aria-pressed="true">Equal, as in the report</button><button type="button" data-p="1,1,1,2,1" aria-pressed="false">Time counts double</button></div></div>
    <div class="optr"><p class="bh" id="optsum"></p><div class="bars" id="optbars"></div><p class="small" id="optnote"></p></div></div>`;
}, init(el) {
  const ins = [...el.querySelectorAll("input")], btns = [...el.querySelectorAll("button")];
  const run = () => {
    const w = ins.map(i => +i.value), max = 5 * w.reduce((a, b) => a + b, 0) || 1;
    ins.forEach((inp, i) => { el.querySelector("#wv" + i).textContent = "×" + w[i]; });
    const rows = OPT.map(([k, n, sc, an]) => ({k, n, an, v: sc.reduce((a, b, i) => a + b * w[i], 0), fit: sc[0]})).sort((a, b) => b.v - a.v || b.fit - a.fit);
    el.querySelector("#optsum").textContent = `Weighted total, out of ${max}`;
    el.querySelector("#optbars").outerHTML = `<div class="bars" id="optbars">${rows.map((r, i) => `<div class="bar${i > 1 ? " dim" : ""}"><span class="l"><b>${r.k}.</b> ${esc(r.n)}</span><span class="t"><span class="b" style="width:${(r.v / max * 100).toFixed(1)}%"></span></span><span class="v">${r.v}</span></div>`).join("")}</div>`;
    const [a, b] = rows;
    el.querySelector("#optnote").textContent = a.v === b.v ? `${a.k} and ${b.k} tie at ${a.v}; ${a.k} leads on strategic fit, which is where the report rests the choice.` : `${a.k} leads ${b.k} by ${a.v - b.v}.`;
    btns.forEach(bt => bt.setAttribute("aria-pressed", String(bt.dataset.p === w.join(","))));
  };
  ins.forEach(i => i.addEventListener("input", run));
  btns.forEach(bt => bt.addEventListener("click", () => { bt.dataset.p.split(",").forEach((v, i) => { ins[i].value = v; }); run(); }));
  run();
}};

R.coupons = {html() {
  let h = "";
  for (let i = 0; i < 132; i++) h += `<i class="cp${i < 96 ? " on" : ""}" style="--d:${(i * 11)}ms"></i>`;
  return `<div class="coupons" role="img" aria-label="132 test coupons, 96 of them filled: the share of test conditions other machines passed against the qualified process">${h}</div>`;
}};

const reg = {...EX, ...R};
function draw(el) {
  const spec = reg[el.dataset.ex];
  if (!spec) return;
  el.style.setProperty("--c1", el.style.getPropertyValue("--c1") || "var(--hue)");
  if (spec.html) { el.classList.remove("fig"); el.classList.add("figh"); el.innerHTML = spec.html(); if (spec.init) spec.init(el); return; }
  if (!el.dataset.label && spec.label) el.dataset.label = spec.label;
  const go = mount(el, spec.svg);
  if (spec.controls) {
    const row = document.createElement("div");
    row.className = "row canvas-pick";
    row.innerHTML = `<span class="small">Set a rival against Stratasys:</span>` + PLAYERS.slice(2).map((p, i) => `<button type="button" data-i="${i + 1}" aria-pressed="false">${esc(p)}</button>`).join("");
    el.before(row);
    row.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      row.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", String(on));
      el.dataset.focus = on ? b.dataset.i : "0";
      go();
    });
  }
}
window.MFCharts = {draw, bars, num, esc};
document.querySelectorAll("[data-ex]").forEach(draw);
}

/* ============================================================
   Luke — Mobile Overview · charts + interactions
   ============================================================ */
(function () {
  "use strict";

  /* ---------- palette (resolved from CSS custom props) ---------- */
  const C = {
    slate: "oklch(55% 0.045 235)",
    slateGhost: "oklch(94% 0.012 235)",
    amber: "oklch(65% 0.10 65)",
    amberDeep: "oklch(48% 0.10 55)",
    moss: "oklch(52% 0.075 150)",
    mossSoft: "oklch(86% 0.03 145)",
    rust: "oklch(53% 0.16 30)",
    ink: "#1a1f2b",
    ink3: "#6c7180",
    rule: "#d6cfbe",
  };
  const SVGNS = "http://www.w3.org/2000/svg";
  const el = (n, a) => { const e = document.createElementNS(SVGNS, n); if (a) for (const k in a) e.setAttribute(k, a[k]); return e; };
  const md = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).getTime(); };
  const fmtDate = (s) => { const [y, m, d] = s.split("-").map(Number); return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m-1] + " " + d + " ’" + String(y).slice(2); };

  /* ---------- weight series ---------- */
  const WEIGHT = [
    ["2016-04-22",68.5],["2016-05-25",58.0,"?"],["2016-06-24",73.4],["2016-09-01",77.2],
    ["2016-11-15",75.8],["2017-01-26",82.6],["2017-08-04",78.9],["2017-08-29",77.8],
    ["2018-01-16",78.5],["2018-05-15",72.5],["2018-06-22",73.0],["2018-09-10",73.0],
    ["2018-11-16",75.0],["2019-01-08",77.1],["2020-02-05",79.4],["2020-07-16",82.0],
    ["2020-08-17",80.0],["2020-10-21",85.0],["2022-04-11",73.3],["2022-04-19",76.0],
    ["2023-03-20",79.5],["2023-04-03",84.0],["2023-05-23",80.4],["2023-08-23",86.3],
    ["2023-09-06",88.5],["2023-10-30",87.0],["2023-12-18",83.0],["2024-01-08",88.6],
    ["2024-02-21",90.1],["2024-03-14",87.5],["2024-05-07",87.5],["2024-12-02",89.3],
    ["2025-05-14",98.0,"H"],["2025-06-25",90.0],["2025-08-01",89.0],["2025-09-11",87.4],
    ["2026-03-04",79.1,"now"]
  ];

  /* ---------- kidney markers ---------- */
  const KIDNEY = {
    crea: { series: [["2018-11-16",0.9],["2020-10-13",0.7],["2023-09-06",0.8],["2024-02-21",0.8],["2024-09-20",1.0],["2025-03-27",1.2],["2025-09-11",1.8,"H"],["2026-03-09",1.6]], lo:0.5, hi:1.5, axisLo:0.4, axisHi:2.0 },
    bun:  { series: [["2018-11-16",17],["2020-10-13",17],["2023-09-06",11],["2024-02-21",11],["2024-09-20",19],["2025-03-27",31,"H"],["2025-09-11",43,"H"],["2026-03-09",35,"H"]], lo:9, hi:31, axisLo:8, axisHi:46 },
    sdma: { series: [["2020-10-13",5],["2023-09-06",8],["2024-09-20",11],["2025-09-11",13]], lo:0, hi:14, axisLo:0, axisHi:16 },
    phos: { series: [["2018-11-16",4.1],["2020-10-13",3.5],["2023-09-06",4.4],["2024-02-21",5.4],["2024-09-20",4.3],["2025-03-27",5.2],["2025-09-11",5.1],["2026-03-09",2.9]], lo:2.5, hi:6.1, target:4.6, axisLo:2.2, axisHi:6.3 },
  };

  /* ============================================================
     WEIGHT CHART
     ============================================================ */
  function drawWeight() {
    const host = document.getElementById("weight-chart");
    if (!host) return;
    const W = 424, H = 250, padL = 30, padR = 14, padT = 18, padB = 26;
    const yLo = 55, yHi = 100;
    const pts = WEIGHT.map(d => ({ t: md(d[0]), v: d[1], flag: d[2], raw: d[0] }));
    const tMin = pts[0].t, tMax = pts[pts.length - 1].t;
    const X = t => padL + (t - tMin) / (tMax - tMin) * (W - padL - padR);
    const Y = v => padT + (yHi - v) / (yHi - yLo) * (H - padT - padB);

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Weight over time" });

    // gridlines + y labels
    [60,70,80,90,100].forEach(v => {
      svg.appendChild(el("line", { x1: padL, y1: Y(v), x2: W - padR, y2: Y(v), stroke: C.rule, "stroke-width": v===80?0:1, "stroke-dasharray": "2 3" }));
      const tx = el("text", { x: padL - 5, y: Y(v) + 3, "text-anchor": "end", "font-family": "IBM Plex Mono, monospace", "font-size": 9, fill: C.ink3 });
      tx.textContent = v; svg.appendChild(tx);
    });
    // ideal band 78-82
    svg.appendChild(el("rect", { x: padL, y: Y(82), width: W - padL - padR, height: Y(78) - Y(82), fill: C.moss, "fill-opacity": 0.10 }));
    svg.appendChild(el("line", { x1: padL, y1: Y(80), x2: W - padR, y2: Y(80), stroke: C.moss, "stroke-width": 1, "stroke-dasharray": "1 4", "stroke-opacity": 0.6 }));
    const bl = el("text", { x: W - padR, y: Y(82) - 4, "text-anchor": "end", "font-family": "IBM Plex Mono, monospace", "font-size": 8, fill: C.moss, "letter-spacing": "0.06em" });
    bl.textContent = "IDEAL 78–82"; svg.appendChild(bl);

    // area + line
    let dLine = "", dArea = `M${X(pts[0].t)},${H - padB} `;
    pts.forEach((p, i) => { const cmd = i === 0 ? "M" : "L"; dLine += `${cmd}${X(p.t).toFixed(1)},${Y(p.v).toFixed(1)} `; dArea += `L${X(p.t).toFixed(1)},${Y(p.v).toFixed(1)} `; });
    dArea += `L${X(pts[pts.length-1].t)},${H - padB} Z`;
    const grad = el("linearGradient", { id: "wgrad", x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.appendChild(el("stop", { offset: "0%", "stop-color": C.slate, "stop-opacity": 0.18 }));
    grad.appendChild(el("stop", { offset: "100%", "stop-color": C.slate, "stop-opacity": 0 }));
    const defs = el("defs"); defs.appendChild(grad); svg.appendChild(defs);
    svg.appendChild(el("path", { d: dArea, fill: "url(#wgrad)" }));
    svg.appendChild(el("path", { d: dLine, fill: "none", stroke: C.slate, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));

    // x axis years
    [["2016",md("2016-04-22")],["2018",md("2018-06-01")],["2020",md("2020-06-01")],["2022",md("2022-04-15")],["2024",md("2024-01-01")],["2026",md("2026-03-04")]].forEach(([lab,t]) => {
      const tx = el("text", { x: X(t), y: H - 6, "text-anchor": "middle", "font-family": "IBM Plex Mono, monospace", "font-size": 9, fill: C.ink3 });
      tx.textContent = lab; svg.appendChild(tx);
    });

    // dots + tap targets
    pts.forEach(p => {
      let fill = C.slate, r = 2.6;
      if (p.flag === "H") { fill = C.rust; r = 4.5; }
      if (p.flag === "now") { fill = C.moss; r = 4.5; }
      if (p.flag === "?") { fill = C.amber; r = 3; }
      svg.appendChild(el("circle", { cx: X(p.t), cy: Y(p.v), r, fill, stroke: "#fbf9f3", "stroke-width": p.flag ? 1.2 : 0 }));
      const hit = el("circle", { cx: X(p.t), cy: Y(p.v), r: 13, fill: "transparent", style: "cursor:pointer" });
      hit.dataset.v = p.v; hit.dataset.d = p.raw; hit.dataset.cx = X(p.t); hit.dataset.cy = Y(p.v);
      svg.appendChild(hit);
    });

    // annotations
    const peak = pts.find(p => p.flag === "H");
    const at = el("text", { x: X(peak.t), y: Y(peak.v) - 9, "text-anchor": "end", "font-family": "IBM Plex Mono, monospace", "font-size": 8.5, fill: C.rust });
    at.textContent = "98 · May ’25 peak"; svg.appendChild(at);
    const now = pts[pts.length - 1];
    const nt = el("text", { x: X(now.t) , y: Y(now.v) + 16, "text-anchor": "end", "font-family": "IBM Plex Mono, monospace", "font-size": 8.5, fill: C.moss });
    nt.textContent = "79.1 now"; svg.appendChild(nt);

    host.appendChild(svg);
    wireTaps(host, svg, (ds) => `<b>${ds.v} lb</b><span class="d">${fmtDate(ds.d)}</span>`, W, H);
  }

  /* ============================================================
     KIDNEY SPARK CARDS
     ============================================================ */
  function drawKidney(id, cfg, unit) {
    const host = document.getElementById(id);
    if (!host) return;
    const W = 196, H = 64, padL = 4, padR = 4, padT = 8, padB = 8;
    const pts = cfg.series.map(d => ({ t: md(d[0]), v: d[1], flag: d[2], raw: d[0] }));
    const tMin = pts[0].t, tMax = pts[pts.length - 1].t;
    const X = t => padL + (t - tMin) / (tMax - tMin) * (W - padL - padR);
    const Y = v => padT + (cfg.axisHi - v) / (cfg.axisHi - cfg.axisLo) * (H - padT - padB);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none" });

    // reference band (clamped to axis)
    const bandTop = Y(Math.min(cfg.hi, cfg.axisHi)), bandBot = Y(Math.max(cfg.lo, cfg.axisLo));
    svg.appendChild(el("rect", { x: 0, y: bandTop, width: W, height: bandBot - bandTop, fill: C.moss, "fill-opacity": 0.10 }));
    // IRIS target line (phosphorus)
    if (cfg.target) {
      svg.appendChild(el("line", { x1: 0, y1: Y(cfg.target), x2: W, y2: Y(cfg.target), stroke: C.amberDeep, "stroke-width": 1, "stroke-dasharray": "3 2" }));
    }
    // line
    let d = "";
    pts.forEach((p, i) => { d += `${i===0?"M":"L"}${X(p.t).toFixed(1)},${Y(p.v).toFixed(1)} `; });
    svg.appendChild(el("path", { d, fill: "none", stroke: C.slate, "stroke-width": 1.6, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    // dots
    pts.forEach((p, i) => {
      const last = i === pts.length - 1;
      let fill = C.slate, r = 2;
      if (last) { r = 3.4; fill = p.flag === "H" ? C.rust : (cfg.target && p.v > cfg.target ? C.amberDeep : C.moss); }
      else if (p.flag === "H") { fill = C.rust; r = 2.6; }
      svg.appendChild(el("circle", { cx: X(p.t), cy: Y(p.v), r, fill }));
      const hit = el("circle", { cx: X(p.t), cy: Y(p.v), r: 12, fill: "transparent", style: "cursor:pointer" });
      hit.dataset.v = p.v; hit.dataset.d = p.raw; hit.dataset.cx = X(p.t); hit.dataset.cy = Y(p.v);
      svg.appendChild(hit);
    });
    host.appendChild(svg);
    wireTaps(host.closest(".kcard"), svg, (ds) => `<b>${ds.v} ${unit}</b><span class="d">${fmtDate(ds.d)}</span>`, W, H, host);
  }

  /* ============================================================
     TAP / HOVER TOOLTIPS
     ============================================================ */
  function wireTaps(container, svg, render, vbW, vbH, measureEl) {
    container.style.position = "relative";
    const tip = document.createElement("div");
    tip.className = "tip";
    container.appendChild(tip);
    const place = (target) => {
      const box = (measureEl || svg).getBoundingClientRect();
      const cont = container.getBoundingClientRect();
      const sx = box.width / vbW, sy = box.height / vbH;
      const cx = parseFloat(target.dataset.cx) * sx + (box.left - cont.left);
      const cy = parseFloat(target.dataset.cy) * sy + (box.top - cont.top);
      tip.style.left = Math.max(34, Math.min(cont.width - 34, cx)) + "px";
      tip.style.top = cy + "px";
      tip.innerHTML = render(target.dataset);
      tip.classList.add("on");
    };
    let hideT;
    svg.querySelectorAll("[data-v]").forEach(t => {
      const show = (e) => { e.preventDefault(); clearTimeout(hideT); place(t); hideT = setTimeout(() => tip.classList.remove("on"), 2200); };
      t.addEventListener("click", show);
      t.addEventListener("touchstart", show, { passive: false });
      t.addEventListener("mouseenter", () => { clearTimeout(hideT); place(t); });
      t.addEventListener("mouseleave", () => { hideT = setTimeout(() => tip.classList.remove("on"), 400); });
    });
  }

  /* ============================================================
     DIAGNOSIS EXPAND
     ============================================================ */
  function wireExpand() {
    document.querySelectorAll(".dxcard").forEach(card => {
      const head = card.querySelector(".head");
      head.addEventListener("click", () => card.classList.toggle("open"));
    });
  }

  /* ============================================================
     CHIP NAV — active section highlight + smooth scroll
     ============================================================ */
  function wireNav() {
    const chips = [...document.querySelectorAll(".chipnav a")];
    chips.forEach(a => a.addEventListener("click", (e) => {
      e.preventDefault();
      const t = document.querySelector(a.getAttribute("href"));
      if (t) window.scrollTo({ top: t.offsetTop - 84, behavior: "smooth" });
    }));
    const map = {};
    chips.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) map[s.id] = a; });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          chips.forEach(c => c.classList.remove("on"));
          const a = map[en.target.id]; if (a) { a.classList.add("on"); a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(id => obs.observe(document.getElementById(id)));
  }

  /* ---------- boot ---------- */
  function boot() {
    drawWeight();
    drawKidney("k-crea", KIDNEY.crea, "mg/dL");
    drawKidney("k-bun", KIDNEY.bun, "mg/dL");
    drawKidney("k-sdma", KIDNEY.sdma, "µg/dL");
    drawKidney("k-phos", KIDNEY.phos, "mg/dL");
    wireExpand();
    wireNav();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

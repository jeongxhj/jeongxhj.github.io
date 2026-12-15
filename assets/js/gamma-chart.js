// Worst-case error ratio vs. the 1/m bound (thesis Table: N = 20 simulation).
(function () {
  const root = document.querySelector("[data-gamma-chart]");
  if (!root) return;

  // Labels follow <html lang> (ko / en).
  const TEXT = {
    en: { axis: "Number of predecessors m", bound: "bound 1/m", simulated: "simulated" },
    ko: { axis: "참조하는 선행 차량 수 m", bound: "상한 1/m", simulated: "시뮬레이션" },
  };
  const T = TEXT[document.documentElement.lang] || TEXT.en;

  // [m, simulated gamma_max]
  const DATA = [
    [1, 0.9403], [2, 0.4838], [3, 0.326], [4, 0.2459], [5, 0.1974],
    [6, 0.1648], [7, 0.1415], [8, 0.124], [9, 0.1103], [10, 0.0994],
  ];
  const NS = "http://www.w3.org/2000/svg";
  const plot = root.querySelector(".viz-plot");
  const tip = root.querySelector(".viz-tip");
  let geom = null;
  let current = null;

  const el = (name, attrs, parent, text) => {
    const node = document.createElementNS(NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  };

  function draw() {
    const W = plot.clientWidth;
    if (!W) return;
    const H = Math.round(Math.max(240, Math.min(360, W * 0.72)));
    const mL = 40, mR = 16, mT = 12, mB = 46;
    const x = (m) => mL + ((m - 1) / 9) * (W - mL - mR);
    const y = (v) => mT + (1 - v) * (H - mT - mB);

    const old = plot.querySelector("svg");
    if (old) old.remove();
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, height: H, "aria-hidden": "true" });
    plot.insertBefore(svg, tip);

    [0.25, 0.5, 0.75, 1].forEach((v) => el("line", { class: "grid", x1: mL, x2: W - mR, y1: y(v), y2: y(v) }, svg));
    [0, 0.25, 0.5, 0.75, 1].forEach((v) => el("text", { class: "tick", x: mL - 10, y: y(v) + 4, "text-anchor": "end" }, svg, v.toFixed(2)));
    el("line", { class: "axis", x1: mL, x2: W - mR, y1: y(0), y2: y(0) }, svg);
    DATA.forEach(([m]) => el("text", { class: "tick", x: x(m), y: y(0) + 18, "text-anchor": "middle" }, svg, String(m)));
    el("text", { class: "axis-title", x: (mL + W - mR) / 2, y: H - 6, "text-anchor": "middle" }, svg, T.axis);

    const cross = el("line", { class: "cross", y1: mT, y2: y(0), visibility: "hidden" }, svg);

    // The bound 1/m is a formula, so it is drawn as a continuous reference curve.
    let d = "";
    for (let m = 1; m <= 10.0001; m += 0.1) d += (d ? "L" : "M") + x(m).toFixed(1) + " " + y(1 / m).toFixed(1);
    el("path", { class: "bound", d: d }, svg);
    el("text", { class: "bound-label", x: x(3) + 12, y: y(1 / 3) - 16 }, svg, T.bound);

    const dots = DATA.map(([m, g]) => el("circle", { class: "dot", cx: x(m), cy: y(g), r: 4.5 }, svg));
    geom = { x, y, W, mL, mR, cross, dots };
    show(current);
  }

  function show(i) {
    current = i;
    if (!geom) return;
    geom.dots.forEach((dot, k) => dot.setAttribute("r", k === i ? 6.5 : 4.5));
    if (i === null) {
      geom.cross.setAttribute("visibility", "hidden");
      tip.hidden = true;
      return;
    }
    const [m, g] = DATA[i];
    const px = geom.x(m);
    geom.cross.setAttribute("x1", px);
    geom.cross.setAttribute("x2", px);
    geom.cross.setAttribute("visibility", "visible");

    tip.textContent = "";
    const title = document.createElement("div");
    title.className = "t";
    title.textContent = "m = " + m;
    tip.appendChild(title);
    [["key-dot", g.toFixed(4), T.simulated], ["key-dash", (1 / m).toFixed(4), T.bound]].forEach(([key, value, name]) => {
      const row = document.createElement("div");
      row.className = "row";
      const k = document.createElement("span");
      k.className = key;
      const v = document.createElement("span");
      v.className = "v";
      v.textContent = value;
      const n = document.createElement("span");
      n.className = "n";
      n.textContent = name;
      row.append(k, v, n);
      tip.appendChild(row);
    });
    tip.hidden = false;
    const tw = tip.offsetWidth;
    const left = px + 14 + tw > geom.W ? px - 14 - tw : px + 14;
    tip.style.left = Math.max(0, left) + "px";
    tip.style.top = Math.max(0, geom.y(1 / m) - 76) + "px";
  }

  function nearest(evt) {
    const rect = plot.getBoundingClientRect();
    const px = evt.clientX - rect.left;
    const m = Math.round(1 + ((px - geom.mL) / (geom.W - geom.mL - geom.mR)) * 9);
    return Math.min(9, Math.max(0, m - 1));
  }

  plot.addEventListener("pointermove", (evt) => geom && show(nearest(evt)));
  plot.addEventListener("pointerleave", () => show(null));
  plot.addEventListener("focus", () => show(current === null ? 0 : current));
  plot.addEventListener("blur", () => show(null));
  plot.addEventListener("keydown", (evt) => {
    if (evt.key !== "ArrowLeft" && evt.key !== "ArrowRight") return;
    evt.preventDefault();
    const base = current === null ? 0 : current;
    show(Math.min(9, Math.max(0, base + (evt.key === "ArrowRight" ? 1 : -1))));
  });

  let lastW = 0;
  new ResizeObserver(() => {
    if (plot.clientWidth !== lastW) {
      lastW = plot.clientWidth;
      draw();
    }
  }).observe(plot);
  draw();
})();

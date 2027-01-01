import { nodes, edges, cells, districts, sites, river, trace } from "./city.mjs";

const round = (x) => Math.round(x * 10) / 10;
const point = ({ x, y }) => round(x) + "," + round(y);
const segment = (a, b) => "M" + point(a) + "L" + point(b);
const mid = (a, b, f = 0.5) => ({ x: a.x * (1 - f) + b.x * f, y: a.y * (1 - f) + b.y * f });
const shape = (arr) => "M" + arr.map(point).join("L") + "Z";
const points = (...list) => list.map((i) => nodes[i]);
function halfBlock(cell, u, v) {
  const [a, b, c, d] = cell;
  return mid(mid(a, b, u), mid(d, c, u), v);
}
function parcel(cell, x, y, w, h) {
  const at = (u, v) => halfBlock(cell, u, v);
  return shape([at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)]);
}
function scenery() {
  const banks = [],
    lots = nodes.map(() => ({ land: "", houses: "" }));
  let parks = "",
    trees = "",
    major = "",
    minor = "",
    line = "",
    borders = "";
  for (let y = -10; y < 600; y += 5) banks.push({ x: river(y), y });
  let seed = 2178;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const ids of cells) {
    const c = points(...ids),
      { i, j } = c[0];
    const green =
      (i < 2 && j < 3) ||
      (i > 18 && j > 10) ||
      (i === 3 && j === 11) ||
      (i === 15 && j === 5) ||
      (i === 6 && j === 9) ||
      rand() < 0.065;
    if (green) {
      parks += shape(c);
      for (let t = 0; t < 12; t++) {
        const { x, y } = halfBlock(c, 0.1 + 0.8 * rand(), 0.1 + 0.8 * rand());
        trees += "M" + round(x) + "," + round(y) + "a2,2 0 1,0 .01,0";
      }
    }
    for (let k = 0; k < 4; k++) {
      const lot = lots[ids[k]],
        u = k === 1 || k === 2 ? 0.5 : 0,
        v = k >= 2 ? 0.5 : 0;
      lot.land += parcel(c, u, v, 0.5, 0.5);
      if (green || rand() < 0.06) continue;
      const left = u + (u ? 0.025 : 0.105),
        top = v + (v ? 0.025 : 0.095),
        h = 0.22 + 0.14 * rand(),
        w = 0.24 + 0.13 * rand();
      if (rand() < 0.4) lot.houses += parcel(c, left, top, w, h);
      else if (rand() < 0.5)
        lot.houses += parcel(c, left, top, 0.14, h) + parcel(c, left + 0.19, top, 0.155, h * 0.85);
      else
        lot.houses += parcel(c, left, top, w, 0.145) + parcel(c, left, top + 0.19, w * 0.86, 0.13);
    }
    if (j === 4 || j === 9) borders += segment(mid(c[0], c[3]), mid(c[1], c[2]));
  }
  for (const { a, b, bridge } of edges) {
    if (bridge) continue;
    const A = nodes[a],
      B = nodes[b],
      path = segment(A, B);
    if (
      (A.i === B.i && [3, 8, 12, 17].includes(A.i)) ||
      (A.j === B.j && [2, 7, 12].includes(A.j))
    ) {
      major += path;
      if (rand() > 0.15) line += path;
    } else minor += path;
  }
  const bank = shape([
    ...banks.map((p) => ({ ...p, x: p.x - 30 })),
    ...banks
      .slice()
      .reverse()
      .map((p) => ({ ...p, x: p.x + 30 })),
  ]);
  const staticMap = `<rect width="900" height="570" fill="#efeee6"/>
    <path d="${parks}" fill="#d2dfc1"/><path d="${trees}" fill="#b9cfab"/>
    <path d="${bank}" fill="#b5d8e6" stroke="#90bcca" stroke-width="1.5"/>
    <path d="M${banks.map(point).join("L")}" stroke="#e1eff4" fill="none" stroke-width="1.1" stroke-dasharray="9 9"/>
    <path d="${minor}" stroke="#fefdf8" stroke-width="3.3"/>
    <path d="${major}" stroke="#e1dccc" stroke-width="8"/>
    <path d="${major}" stroke="#fffefb" stroke-width="6.8"/>
    <path d="${line}" stroke="#edeadf" stroke-width="1.2"/>`;
  return { staticMap, lots, borders };
}
const { staticMap, lots, borders } = scenery();
const labels = [
  [218, 85],
  [704, 68],
  [218, 323],
  [684, 324],
  [179, 510],
  [693, 499],
];
const palette = {
  inside: ["#97d8c4", "#389580"],
  outside: ["#eeeadf", "#bdb8ae"],
  lost: ["#f5bb94", "#bd602b"],
  gained: ["#88d2bc", "#187660"],
  same: ["#eeece4", "#bbb9b0"],
};
export function drawMap(active, change, diff, origin = null) {
  const { plan, combo } = active,
    limit = plan.minutes * plan.speed;
  let art = staticMap;
  const classes = nodes.map(({ n }) =>
    diff
      ? change.changes[n] > 0
        ? "gained"
        : change.changes[n] < 0
          ? "lost"
          : "same"
      : combo.distances[n] <= limit
        ? "inside"
        : "outside",
  );
  for (const key of new Set(classes)) {
    const blocks = lots.filter((_, k) => classes[k] === key),
      [land, house] = palette[key];
    art += `<path d="${blocks.map((b) => b.land).join("")}" fill="${land}" fill-opacity="${["same", "outside"].includes(key) ? 0.08 : 0.63}"/>
      <path d="${blocks.map((b) => b.houses).join("")}" fill="${house}" fill-opacity=".72"/>`;
  }
  let outline = "";
  for (const { a, b, bridge } of edges) {
    const p = nodes[a],
      q = nodes[b];
    if (bridge) {
      const on = bridge !== plan.closed,
        m = mid(p, q),
        d = segment(p, q);
      art += `<path d="${d}" stroke="#758887" stroke-width="10"/><path d="${d}" stroke="#fffefa" stroke-width="7"/>
        <path d="${d}" stroke="${on ? "#818d85" : "#ae4f25"}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
      if (!on)
        art += `<g transform="translate(${point(m)})"><circle r="13" fill="#a84924" stroke="white" stroke-width="2"/><path d="M-5-5L5 5M5-5L-5 5" stroke="white" stroke-width="3"/></g>`;
    } else if (!diff && classes[a] !== classes[b]) {
      const [x, y] = [p.i === q.i ? 1 : 22, p.i === q.i ? 10 : 14];
      const index = x === 1 ? p.i % 11 : p.j;
      const c = mid(p, q);
      if (index > 0) outline += segment(c, mid(c, mid(nodes[a - x], nodes[b - x])));
      if (index < y) outline += segment(c, mid(c, mid(nodes[a + x], nodes[b + x])));
    }
  }
  art += `<path d="${outline}" stroke="#177d69" stroke-width="1.6" fill="none"/>
    <path d="${borders}" fill="none" stroke="#364a48" opacity=".62" stroke-width="1.5" stroke-dasharray="6 5"/>
    <g text-anchor="middle" fill="#334344" stroke="#fffffb" stroke-width="4" paint-order="stroke" font-size="16" font-weight="650">${labels.map(([x, y], i) => `<text x="${x}" y="${y}">${districts[i]}</text>`).join("")}</g>
    <g font-size="13" fill="#354445"><path d="M27 537v6h78.125v-6" fill="none" stroke="#354445" stroke-width="2"/><text x="45" y="533">250 m</text>
      <g transform="translate(867,36)" text-anchor="middle"><text y="-10" font-weight="bold">N</text><path d="M0 -5L-7 14L0 10L7 14Z"/></g></g>`;
  if (origin !== null) {
    const walk = trace(plan, combo, origin),
      d = "M" + walk.path.map((n) => point(nodes[n])).join("L");
    art += `<path d="${d}" fill="none" stroke="white" stroke-width="10" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#27385d" stroke-width="6" stroke-linejoin="round"/>
      <g transform="translate(${point(nodes[origin])})"><circle r="9" stroke="white" stroke-width="3" fill="#27385d"/></g>`;
  }
  for (const site of [...sites].sort(
    (a, b) => Number(combo.key.includes(a.letter)) - Number(combo.key.includes(b.letter)),
  )) {
    const on = combo.key.includes(site.letter),
      pin = site.letter === plan.required;
    art += `<g data-site="${site.letter}" transform="translate(${point(nodes[site.n])})" style="cursor:pointer">
       <title>${site.letter} · ${site.name} · ${pin ? "Release" : "Require"} this site</title>
       ${on ? `<circle r="25" fill="#0b403a" opacity=".13"/><path d="M-8 13L0 25L8 13" fill="#143e38"/>` : ""}
       ${pin ? '<circle r="24" fill="none" stroke="#a64721" stroke-width="3"/>' : ""}
       <circle r="${on ? 19 : 13.5}" stroke="${on ? "white" : "#646f68"}" fill="${on ? "#0c453c" : "#fffefa"}" stroke-width="${on ? 3 : 1.55}"/>
       <text y="${on ? 6 : 5}" fill="${on ? "white" : "#42534c"}" text-anchor="middle" font-size="${on ? 18 : 14}" font-weight="700">${site.letter}</text>
     </g>`;
  }
  return art;
}

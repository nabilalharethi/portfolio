// Linden is a reproducible toy city. One drawing unit represents 3.2 m.
export const scale = 3.2;
export const districts = [
  "Highwood",
  "North Quay",
  "West End",
  "Old Town",
  "South Park",
  "Docklands",
];
export const crossings = ["north", "central", "south"];
export const goals = {
  reach: "Reach the most residents",
  floor: "Help the least served district",
  mean: "Minimize average walk",
};
export const initial = Object.freeze({
  libraries: 2,
  minutes: 10,
  speed: 75,
  goal: "reach",
  closed: "none",
  required: "none",
});
export const id = (i, j) => j * 22 + i;
export const river = (y) => 450 + 38 * Math.sin(y / 90 + 0.4) + 12 * Math.cos(y / 48);
export const nodes = [],
  edges = [],
  cells = [];
const pops = [0, 0, 0, 0, 0, 0];
export const names = [
  "Pine Hill",
  "North Archive",
  "Quarry",
  "The Foundry",
  "West Market",
  "The Exchange",
  "Canal Square",
  "East Gate",
  "Rose Garden",
  "Orchard",
  "Shipyard",
  "South Pier",
];
const centers = [
  [2, 2, 63],
  [8, 3, 95],
  [15, 2, 50],
  [18, 4, 125],
  [5, 7, 280],
  [13, 7, 195],
  [18, 8, 145],
  [4, 12, 65],
  [9, 11, 45],
  [16, 12, 85],
];
for (let j = 0; j < 15; j++) {
  const y0 = 33 + 36 * j,
    x0 = river(y0);
  for (let i = 0; i < 22; i++) {
    const t = (i % 11) / 10,
      east = i >= 11,
      d = 2 * Math.floor(j / 5) + Number(east);
    const x =
      (east ? (x0 + 52) * (1 - t) + 868 * t : 32 * (1 - t) + (x0 - 52) * t) +
      Math.sin(j * 0.52 + i * 0.48) * 7 +
      Math.sin(j * 0.87) * 5;
    const y = y0 + Math.sin(0.6 * i + 0.25 * j) * 10 + Math.cos(i * 0.9 - j * 0.6) * 4;
    const density = centers.reduce(
      (a, [cx, cy, w]) => a + w * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / 5.5),
      12,
    );
    const pop = Math.round(density * (1 + 0.19 * Math.sin(i * 28.3 + j * 50.5)));
    pops[d] += pop;
    nodes.push({ i, j, x, y, d, pop, n: id(i, j) });
  }
}
function connect(a, b, bridge = null) {
  const u = nodes[a],
    v = nodes[b];
  edges.push({ a, b, m: Math.round(scale * Math.hypot(u.x - v.x, u.y - v.y)), bridge });
}
for (const { n, i, j } of nodes) {
  if (j < 14) connect(n, n + 22);
  if (i < 21 && i !== 10) {
    connect(n, n + 1);
    if (j < 14) cells.push([n, n + 1, n + 23, n + 22]);
  }
  if (i === 10 && j % 5 === 2) connect(n, n + 1, crossings[(j - 2) / 5]);
}
export const sites = [
  [2, 2],
  [8, 3],
  [13, 2],
  [18, 3],
  [3, 7],
  [8, 6],
  [11, 7],
  [17, 6],
  [2, 11],
  [7, 12],
  [14, 11],
  [19, 12],
].map(([i, j], k) => ({ letter: "ABCDEFGHIJKL"[k], name: names[k], n: id(i, j) }));
export const population = pops.reduce((a, b) => a + b, 0);
export const districtPop = Object.freeze(pops);
export function validPlan(p) {
  return (
    !!p &&
    typeof p === "object" &&
    Object.keys(p).length === 6 &&
    [1, 2, 3].includes(p.libraries) &&
    Number.isInteger(p.minutes) &&
    p.minutes >= 5 &&
    p.minutes <= 20 &&
    [60, 75, 90].includes(p.speed) &&
    typeof p.goal === "string" &&
    Object.hasOwn(goals, p.goal) &&
    ["none", ...crossings].includes(p.closed) &&
    (p.required === "none" || sites.some((s) => s.letter === p.required))
  );
}

// Compute all shortest paths once per bridge scenario. Distances use integer metres.
const cache = new Map();
export function routes(closed) {
  if (cache.has(closed)) return cache.get(closed);
  const links = nodes.map(() => []);
  for (const { a, b, m, bridge } of edges) {
    if (bridge === closed) continue;
    links[a].push([b, m]);
    links[b].push([a, m]);
  }
  const paths = sites.map((site) => {
    const distance = nodes.map(() => Infinity),
      next = nodes.map(() => -1),
      done = new Set();
    distance[site.n] = 0;
    for (;;) {
      let u = -1;
      for (let i = 0; i < nodes.length; i++)
        if (!done.has(i) && (u < 0 || distance[i] < distance[u])) u = i;
      if (u < 0 || !Number.isFinite(distance[u])) break;
      done.add(u);
      for (const [v, m] of links[u]) {
        if (distance[u] + m < distance[v]) {
          distance[v] = distance[u] + m;
          next[v] = u;
        }
      }
    }
    return { distance, next };
  });
  cache.set(closed, paths);
  return paths;
}
export function trace(plan, combo, n) {
  const paths = routes(plan.closed);
  const best = combo.indices.reduce((a, b) =>
    paths[a].distance[n] <= paths[b].distance[n] ? a : b,
  );
  const path = [];
  for (let i = n; i >= 0; i = paths[best].next[i]) path.push(i);
  return { path, site: sites[best], metres: paths[best].distance[n] };
}
function evaluate(indices, paths, p) {
  const key = indices.map((i) => sites[i].letter).join("");
  const served = districts.map(() => 0),
    distances = [];
  let total = 0,
    walk = 0;
  for (const { n, d, pop } of nodes) {
    let m = Infinity;
    for (const i of indices) m = Math.min(m, paths[i].distance[n]);
    distances.push(m);
    if (m <= p.minutes * p.speed) {
      served[d] += pop;
      total += pop;
    }
    walk += m * pop;
  }
  const shares = served.map((v, i) => v / pops[i]);
  return {
    indices,
    key,
    served,
    shares,
    distances,
    total,
    walk,
    mean: walk / population / p.speed,
    fraction: total / population,
    floor: Math.min(...shares),
  };
}
export function solve(p) {
  if (!validPlan(p)) throw new Error("Invalid scenario");
  const paths = routes(p.closed);
  const choices = [];
  function choose(indices, start) {
    if (indices.length === p.libraries) {
      if (p.required === "none" || indices.some((i) => sites[i].letter === p.required))
        choices.push(evaluate(indices, paths, p));
      return;
    }
    for (let i = start; i <= sites.length - (p.libraries - indices.length); i++)
      choose([...indices, i], i + 1);
  }
  choose([], 0);
  choices.sort(
    (a, b) =>
      (p.goal === "mean" ? a.walk - b.walk : p.goal === "floor" ? b.floor - a.floor : 0) ||
      b.total - a.total ||
      b.floor - a.floor ||
      a.walk - b.walk ||
      (a.key < b.key ? -1 : 1),
  );
  return choices;
}
export function movement(old, now) {
  let gained = 0,
    lost = 0;
  const changes = nodes.map(({ n, pop }) => {
    const after = now.combo.distances[n] <= now.plan.speed * now.plan.minutes;
    const before = old.combo.distances[n] <= old.plan.speed * old.plan.minutes;
    if (after && !before) gained += pop;
    if (!after && before) lost += pop;
    return Number(after) - Number(before);
  });
  return { gained, lost, changes };
}
export function frontier(choices) {
  return choices
    .filter(
      (a) =>
        !choices.some(
          (b) =>
            b.total >= a.total && b.floor >= a.floor && (b.total > a.total || b.floor > a.floor),
        ),
    )
    .sort((a, b) => a.total - b.total);
}

// Share structured choices only. Never put a written brief or API response in a link.
export function encodeScenario(s) {
  const { libraries, minutes, speed, goal, closed, required } = s.plan;
  return [libraries, minutes, speed, goal, closed, required, s.combo.key].join(".");
}
export function decodeScenario(text) {
  if (typeof text !== "string" || text.length > 64) return null;
  const [libraries, minutes, speed, goal, closed, required, key] = text.split(".");
  const plan = {
    libraries: Number(libraries),
    minutes: Number(minutes),
    speed: Number(speed),
    goal,
    closed,
    required,
  };
  if (!validPlan(plan) || !key || !/^[A-L]{1,3}$/.test(key)) return null;
  const all = solve(plan),
    combo = all.find((c) => c.key === key);
  if (!combo || encodeScenario({ plan, combo }) !== text) return null;
  return { plan, all, combo };
}

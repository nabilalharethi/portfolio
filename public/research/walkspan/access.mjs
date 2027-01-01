// Access is evaluated on a filtered, bidirectional OSM graph. Distances are
// integer decimetres and population weights retain fractions until display.
export const defaults = Object.freeze({
  libraries: 1,
  minutes: 15,
  speed: 75,
  goal: "reach",
  closed: "none",
  required: "none",
});
export const codes = "ABCDEFGHIJKL";
export function valid(p) {
  return (
    p &&
    typeof p === "object" &&
    Object.keys(p).length === 6 &&
    [1, 2, 3].includes(p.libraries) &&
    Number.isInteger(p.minutes) &&
    p.minutes >= 5 &&
    p.minutes <= 30 &&
    [60, 75, 90].includes(p.speed) &&
    ["reach", "mean", "tail"].includes(p.goal) &&
    ["none", "city", "hovshaga", "teleborg"].includes(p.closed) &&
    (p.required === "none" || (typeof p.required === "string" && /^[A-L]$/.test(p.required)))
  );
}
export function shortest(graph, start) {
  const dist = new Float64Array(graph.length).fill(Infinity),
    next = new Int32Array(graph.length).fill(-1);
  const heap = [[0, start]];
  dist[start] = 0;
  while (heap.length) {
    const [d, u] = heap[0],
      last = heap.pop();
    if (heap.length) {
      let i = 0;
      while (i * 2 + 1 < heap.length) {
        let j = i * 2 + 1;
        if (j + 1 < heap.length && heap[j + 1][0] < heap[j][0]) j++;
        if (last[0] <= heap[j][0]) break;
        heap[i] = heap[j];
        i = j;
      }
      heap[i] = last;
    }
    if (dist[u] !== d) continue;
    for (const [v, w] of graph[u]) {
      const cost = d + w;
      if (cost >= dist[v]) continue;
      dist[v] = cost;
      next[v] = u;
      let k = heap.length;
      while (k > 0 && heap[(k - 1) >> 1][0] > cost) {
        heap[k] = heap[(k - 1) >> 1];
        k = (k - 1) >> 1;
      }
      heap[k] = [cost, v];
    }
  }
  return { dist, next };
}
export function createStudy(data) {
  const graph = Array.from({ length: data.nodes.length / 2 }, () => []);
  for (const [u, v, w] of data.links) {
    graph[u].push([v, w]);
    graph[v].push([u, w]);
  }
  const sites = [...data.branches, ...data.schools].map(([name, n], i) => ({
    name,
    n,
    code: i < 3 ? ["city", "hovshaga", "teleborg"][i] : codes[i - 3],
    ...shortest(graph, n),
  }));
  const population = data.cells.reduce((a, c) => a + c[2], 0);
  const samples = [false, true].map((center) => {
    const counts = new Map();
    for (const [, , pop, node, origins] of data.cells) {
      const points = center ? [node] : origins;
      for (const n of points) counts.set(n, (counts.get(n) || 0) + pop / points.length);
    }
    return [...counts];
  });
  const opened = sites.slice(0, 3);
  function nearest(list, n) {
    let best = list[0];
    for (let j = 1; j < list.length; j++) if (list[j].dist[n] < best.dist[n]) best = list[j];
    return best;
  }
  function route(list, n) {
    const to = nearest(list, n),
      path = [];
    for (let i = n; i >= 0; i = to.next[i]) path.push(i);
    return { path, name: to.name, m: to.dist[n] / 10, code: to.code };
  }
  function calculate(plan, center = false) {
    if (!valid(plan)) throw Error("Invalid settings");
    const points = samples[Number(center)],
      budget = plan.minutes * plan.speed * 10;
    function score(list, key) {
      let sum = 0,
        count = 0,
        plus = 0,
        minus = 0;
      const walks = [];
      for (const [n, pop] of points) {
        const d = nearest(list, n).dist[n],
          base = nearest(opened, n).dist[n];
        sum += d * pop;
        if (d <= budget) {
          count += pop;
          if (base > budget) plus += pop;
        } else if (base <= budget) minus += pop;
        walks.push([d, pop]);
      }
      walks.sort((a, b) => b[0] - a[0]);
      let rest = population / 10,
        tail = 0;
      for (const [d, pop] of walks) {
        tail += d * Math.min(pop, rest);
        rest -= pop;
        if (rest <= 0) break;
      }
      return {
        key,
        list,
        count,
        plus,
        minus,
        mean: sum / population / 10 / plan.speed,
        tail: tail / population / plan.speed,
      };
    }
    const all = [],
      existing = score(opened, "");
    const walk = (chosen, start) => {
      if (chosen.length === plan.libraries) {
        const key = chosen.map((s) => s.code).join("");
        if (plan.required === "none" || key.includes(plan.required))
          all.push(score([...opened.filter((s) => s.code !== plan.closed), ...chosen], key));
        return;
      }
      for (let i = start; i <= sites.length - (plan.libraries - chosen.length); i++)
        walk([...chosen, sites[i]], i + 1);
    };
    walk([], 3);
    const cmp = (v) => (Math.abs(v) < 1e-8 ? 0 : v);
    all.sort(
      (a, b) =>
        (plan.goal === "reach" ? 0 : cmp(a[plan.goal] - b[plan.goal])) ||
        cmp(b.count - a.count) ||
        cmp(a.mean - b.mean) ||
        cmp(a.tail - b.tail) ||
        a.key.localeCompare(b.key),
    );
    return { all, existing, plan, budget, center };
  }
  function nearestNode(x, y) {
    let best = 0,
      d = Infinity;
    for (let i = 0; i < data.nodes.length; i += 2) {
      let r = (data.nodes[i] - x) ** 2 + (data.nodes[i + 1] - y) ** 2;
      if (r < d) {
        best = i / 2;
        d = r;
      }
    }
    return best;
  }
  return { calculate, sites, population, nearest, nearestNode, route };
}
export function encode(p, center, key, view) {
  return [
    p.libraries,
    p.minutes,
    p.speed,
    p.goal,
    p.closed,
    p.required,
    center ? 1 : 0,
    key,
    view,
  ].join("/");
}
export function decode(s) {
  if (typeof s !== "string" || s.length > 88) return;
  const [n, m, v, goal, closed, required, c, key, view] = s.split("/");
  const p = { libraries: +n, minutes: +m, speed: +v, goal, closed, required };
  if (
    !valid(p) ||
    !["centre", "all", "library", "castle", "cathedral", "proposal", "north"].includes(view) ||
    !/^[A-L]{1,3}$/.test(key) ||
    key.length !== p.libraries ||
    [...new Set(key)].sort().join("") !== key ||
    (required !== "none" && !key.includes(required)) ||
    encode(p, c === "1", key, view) !== s
  )
    return;
  return { p, center: c === "1", key, view };
}

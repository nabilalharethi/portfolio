import { test } from "node:test";
import assert from "node:assert/strict";
import {
  solve,
  initial,
  validPlan,
  trace,
  edges,
  nodes,
  sites,
  frontier,
  population,
  districtPop,
  movement,
  goals,
} from "../public/research/walkspan/city.mjs";
import { drawMap } from "../public/research/walkspan/cartography.mjs";

const scenario = (p) => ({ ...initial, ...p });
function result(p) {
  const plan = scenario(p);
  return { plan, combo: solve(plan)[0] };
}
test("Linden uses 330 weighted origins and 12 distinct sites", () => {
  assert.equal(nodes.length, 330);
  assert.equal(new Set(sites.map((s) => s.n)).size, 12);
  assert.equal(
    districtPop.reduce((a, b) => a + b),
    population,
  );
  assert.equal(population, 23316);
  assert.ok(nodes.every((n) => n.pop > 0));
});
test("A compulsory site reduces the candidate space exactly", () => {
  for (const [libraries, n, m] of [
    [1, 12, 1],
    [2, 66, 11],
    [3, 220, 55],
  ]) {
    const choices = solve(scenario({ libraries }));
    assert.equal(new Set(choices.map((c) => c.key)).size, n);
    const locked = solve(scenario({ libraries, required: "K" }));
    assert.equal(locked.length, m);
    assert.ok(locked.every((c) => c.key.includes("K") && c.key.length === libraries));
  }
});
test("Every route follows an open edge and matches independently relaxed shortest distances", () => {
  for (const closed of ["none", "north", "central", "south"]) {
    const plan = scenario({ libraries: 1, closed });
    const roads = edges.filter((e) => e.bridge !== closed);
    const cost = new Map();
    for (const { a, b, m } of roads) {
      cost.set(a + "," + b, m);
      cost.set(b + "," + a, m);
    }
    for (const combo of solve(plan)) {
      const dest = sites[combo.indices[0]].n;
      const dist = nodes.map((n) => (n.n === dest ? 0 : Infinity));
      for (let i = 0; i < nodes.length - 1; i++) {
        let changed = false;
        for (const { a, b, m } of roads) {
          if (dist[b] > dist[a] + m) {
            dist[b] = dist[a] + m;
            changed = true;
          }
          if (dist[a] > dist[b] + m) {
            dist[a] = dist[b] + m;
            changed = true;
          }
        }
        if (!changed) break;
      }
      assert.deepEqual(dist, combo.distances);
      for (const { n } of nodes) {
        const { path, metres } = trace(plan, combo, n);
        assert.equal(path[0], n);
        assert.equal(path.at(-1), dest);
        assert.equal(
          path.slice(1).reduce((s, k, j) => s + cost.get(path[j] + "," + k), 0),
          metres,
        );
      }
    }
  }
});
test("Reproduces the small net difference and the much larger individual change", () => {
  const reach = result({}),
    floor = result({ goal: "floor" });
  const m = movement(reach, floor);
  assert.equal(reach.combo.key, "FH");
  assert.equal(floor.combo.key, "EH");
  assert.deepEqual(
    [reach.combo.total, floor.combo.total, m.gained, m.lost],
    [15680, 15655, 2386, 2411],
  );
  assert.equal(m.gained - m.lost, floor.combo.total - reach.combo.total);
  assert.equal(result({ closed: "central" }).combo.key, "EH");
  assert.deepEqual(
    frontier(solve(initial)).map((c) => c.key),
    ["EH", "FH"],
  );
});
test("All three objectives select the optimum with larger budgets, walking constraints and a pin", () => {
  for (const goal of Object.keys(goals))
    for (const overrides of [
      { libraries: 3 },
      { minutes: 5, required: "I" },
      { closed: "north", minutes: 20, speed: 90 },
    ]) {
      const all = solve(scenario({ goal, ...overrides })),
        winner = all[0];
      for (const c of all) {
        assert.ok(
          goal === "mean"
            ? c.mean >= winner.mean
            : goal === "floor"
              ? c.floor <= winner.floor
              : c.total <= winner.total,
        );
        assert.equal(
          c.total,
          c.served.reduce((a, b) => a + b),
        );
        assert.ok(c.mean >= 0 && c.total <= population && c.floor <= c.fraction + 1e-10);
      }
    }
});
test("Larger walking budgets never reduce access at fixed sites", () => {
  const a = solve(initial),
    b = solve(scenario({ minutes: 11 }));
  for (const c of a) {
    const other = b.find((x) => x.key === c.key);
    assert.ok(other.total >= c.total);
    assert.equal(other.mean, c.mean);
    assert.equal(
      movement({ plan: initial, combo: c }, { plan: scenario({ minutes: 11 }), combo: other }).lost,
      0,
    );
  }
});
test("Map generation is deterministic, including routes, differences and a closed bridge", () => {
  const now = result({ closed: "central" }),
    m = movement(result({}), now);
  const a = drawMap(now, m, true, 45);
  assert.equal(a, drawMap(now, m, true, 45));
  assert.equal((a.match(/data-site/g) || []).length, 12);
  assert.doesNotMatch(a, /NaN|Infinity|undefined|<script/);
});
test("Out-of-range or unsolicited proposal fields fail closed", () => {
  for (const patch of [
    { minutes: 5.5 },
    { goal: "constructor" },
    { libraries: 8 },
    { speed: 20 },
    { closed: "both" },
    { required: "Z" },
    { residents: 99 },
  ]) {
    assert.equal(validPlan(scenario(patch)), false);
    assert.throws(() => solve(scenario(patch)));
  }
});
test("Shared links preserve manual selections and cannot add arbitrary input", async () => {
  const { encodeScenario, decodeScenario } = await import("../public/research/walkspan/city.mjs");
  const plan = scenario({ libraries: 3, required: "L", closed: "north", speed: 60 });
  const code = encodeScenario({ plan, combo: solve(plan)[5], brief: "private words" });
  assert.ok(!code.includes("private"));
  assert.equal(encodeScenario(decodeScenario(code)), code);
  assert.equal(decodeScenario(code).combo.key, solve(plan)[5].key);
  for (const s of [
    null,
    code + ".extra",
    code.replace(/\.[A-L]+$/, ".ABC"),
    code.replace("north", "all"),
    "2.10.75.reach.none.none.HH",
    "2.10.75.reach.none.none.EZ",
    "1".repeat(90),
  ])
    assert.equal(decodeScenario(s), null);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  createStudy,
  defaults,
  shortest,
  encode,
  decode,
  valid,
} from "../public/research/walkspan/access.mjs";
import { elevation, camera } from "../public/research/walkspan/model.mjs";
const get = (name) =>
  JSON.parse(
    gunzipSync(
      readFileSync(new URL("../public/research/walkspan/" + name + ".bin", import.meta.url)),
    ),
  );
const data = get("vaxjo"),
  study = createStudy(data);
test("The SCB sampling models preserve 55 grid totals and every node stays in its cell", () => {
  assert.equal(data.cells.length, 55);
  assert.equal(study.population, 74347);
  for (const [x, y, pop, center, samples] of data.cells) {
    assert.ok(pop >= 100 && samples.length > 0);
    for (const n of [center, ...samples]) {
      assert.ok(data.nodes[2 * n] >= x - 0.5 && data.nodes[2 * n] <= x + 1000);
      assert.ok(data.nodes[2 * n + 1] >= y - 0.5 && data.nodes[2 * n + 1] <= y + 1000);
    }
  }
});
test("Routes from all 31,287 nodes to all 15 sites use shortest paths on mapped links", () => {
  const n = data.nodes.length / 2;
  assert.equal(n, 31287);
  assert.equal(study.sites.length, 15);
  for (const s of study.sites) {
    const reached = new Uint8Array(n);
    reached[s.n] = 1;
    assert.equal(s.dist[s.n], 0);
    assert.equal(s.next[s.n], -1);
    for (const [a, b, d] of data.links) {
      assert.ok(Math.abs(s.dist[a] - s.dist[b]) <= d);
      if (s.next[a] === b && s.dist[a] === s.dist[b] + d) reached[a] = 1;
      if (s.next[b] === a && s.dist[b] === s.dist[a] + d) reached[b] = 1;
    }
    assert.ok(reached.every(Boolean));
  }
});
test("The priority queue updates a route and preserves disconnected nodes", () => {
  const path = shortest(
    [
      [
        [1, 12],
        [2, 4],
      ],
      [
        [0, 12],
        [2, 1],
      ],
      [
        [0, 4],
        [1, 1],
      ],
      [],
    ],
    0,
  );
  assert.deepEqual([...path.dist], [0, 5, 4, Infinity]);
  assert.deepEqual([...path.next], [-1, 2, 0, -1]);
});
test("Distributed and cell-centre assumptions have different leading sites", () => {
  const spread = study.calculate(defaults),
    center = study.calculate(defaults, true);
  assert.equal(spread.all[0].key, "C");
  assert.equal(center.all[0].key, "F");
  assert.equal(Math.round(spread.existing.count), 23733);
  assert.equal(Math.round(spread.all[0].count), 32189);
  assert.equal(Math.round(spread.all[0].plus), 8456);
  assert.ok(spread.all.every((a) => a.minus === 0 && a.tail >= a.mean));
});
test("Checks full combinations, pins, closures and conservation of coverage", () => {
  for (const [libraries, required, n] of [
    [1, "none", 12],
    [2, "none", 66],
    [3, "none", 220],
    [3, "B", 55],
  ]) {
    const run = study.calculate({ ...defaults, libraries, required, closed: "city", goal: "tail" });
    assert.equal(run.all.length, n);
    for (const c of run.all) {
      assert.ok(!c.list.some((s) => s.code === "city"));
      assert.ok(required === "none" || c.key.includes(required));
      assert.ok(Math.abs(c.count - run.existing.count - c.plus + c.minus) < 1e-6);
      assert.ok(c.tail >= run.all[0].tail - 1e-8);
    }
  }
});
test("Map links only accept a valid site set, current scenario and named preset", () => {
  const code = encode(defaults, false, "C", "cathedral");
  assert.deepEqual(decode(code), { p: defaults, center: false, key: "C", view: "cathedral" });
  for (const v of [
    code + "/more",
    code.replace("cathedral", "alert"),
    code.replace("C", "M"),
    code.replace("C", "ABC"),
    code.replace("none/0", "F/0"),
  ])
    assert.ok(!decode(v));
  for (const v of [{ minutes: 31 }, { goal: "floor" }, { required: "XY" }, { closed: "north" }])
    assert.ok(!valid({ ...defaults, ...v }));
});
test("Landmark geometry, roof indices and elevation grid", () => {
  const blocks = get("buildings"),
    grid = get("relief");
  assert.equal(blocks.length, 17919);
  assert.equal(grid.length, 270 * 270);
  assert.deepEqual(
    blocks
      .filter((b) => b[3] !== 0)
      .map((b) => b[3])
      .sort(),
    [1, 2, 3, 4],
  );
  for (const [, , h, , pts, ends, idx] of blocks) {
    assert.ok(h > 0 && ends.at(-1) * 2 === pts.length);
    assert.ok(idx.length % 3 === 0 && idx.every((i) => i >= 0 && i * 2 < pts.length));
  }
});
test("Projecting a street point and clicking it returns the same place", () => {
  const z = elevation(get("relief"));
  for (const angle of [0, 0.5, -0.88]) {
    const cam = camera(840, 600, { span: 1500, x: 5240, y: 5100, angle, tilt: 1 }, z);
    for (const [x, y] of [
      [5320, 5120],
      [5540, 5240],
      [4910, 5020],
    ]) {
      const [u, v] = cam.ground(...cam.project(x, y));
      assert.ok(Math.hypot(u - x, v - y) < 1);
    }
  }
});

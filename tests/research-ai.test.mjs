import assert from "node:assert/strict";
import test from "node:test";
import { createResearchService } from "../src/lib/research-ai.server.ts";

const model = "deepseek/deepseek-v4.1-flash-1214-free";
const origin = "https://www.nabil.se";
const url = origin + "/api/research/ai";
const clay = { task: "clayform", prompt: "Taller, in jade" };
const plot = {
  task: "plotwitness",
  question: "Vilket språk ökade mest?",
  columns: ["Layout 1", "Layout 4"],
  rows: ["Swedish", "French"],
  previous: "gain",
};
const edit = { steps: [2, 0, 0, 0, 0], finish: "Jade" };
const plan = { op: "gain", columns: plot.columns, rows: [] };
const send = (d, headers = {}) =>
  new Request(url, {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    body: JSON.stringify(d),
  });
function mock(answer, price = { request: "0.000000" }, status = 200) {
  const calls = [];
  const go = createResearchService("test-only-value", async (url, init) => {
    calls.push({ url, init });
    if (url.endsWith("/models")) return Response.json({ data: [{ id: model, pricing: price }] });
    return Response.json(
      {
        choices: [{ finish_reason: "stop", message: { content: JSON.stringify(answer) } }],
        detail: "upstream-private",
      },
      { status },
    );
  });
  return { calls, go };
}
for (const [data, answer] of [
  [clay, edit],
  [plot, plan],
])
  test(data.task + " shares only selected input and returns a constrained proposal", async () => {
    const { calls, go } = mock(answer);
    const res = await go(send(data));
    assert.equal(res.status, 200);
    assert.match(res.headers.get("cache-control"), /no-store/);
    assert.deepEqual(await res.json(), answer);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].init.headers, undefined);
    const { url, init } = calls[1];
    assert.equal(url, "https://api.orcarouter.ai/v1/chat/completions");
    assert.equal(init.redirect, "error");
    assert.equal(init.headers.Authorization, "Bearer test-only-value");
    const payload = JSON.parse(init.body);
    assert.deepEqual(payload.model, model);
    assert.ok(!payload.models);
    const { task, ...fields } = data;
    assert.deepEqual(JSON.parse(payload.messages[1].content), fields);
  });
test("keyless deployment, malformed, oversized, untrusted or extraneous inputs cannot invoke the provider", async () => {
  const noKey = createResearchService(undefined, () => assert.fail());
  assert.equal((await noKey(send(plot))).status, 503);
  assert.equal((await (await noKey(new Request(url))).json()).configured, false);
  const { go, calls } = mock(edit);
  for (const request of [
    send(clay, { origin: "https://example.com" }),
    send(clay, { "sec-fetch-site": "cross-site" }),
    send(clay, { "content-type": "text/plain" }),
    send({ ...plot, values: [1] }),
    send({ ...clay, log: [] }),
    send({ ...plot, columns: ["A", "A"] }),
    send({ ...plot, previous: "unknown" }),
    send({ ...clay, prompt: "x".repeat(15000) }),
    send({ ...plot, model: "paid" }),
    send({ ...clay, prompt: " " }),
  ]) {
    assert.ok((await go(request)).status >= 400);
  }
  assert.equal(calls.length, 0);
});
test("rejects unknown edits, arbitrary text, invented labels, duplicates and extra fields", async () => {
  for (const a of [
    { ...edit, finish: "<script>" },
    { steps: [6, 0, 0, 0, 0], finish: null },
    { ...edit, steps: [0] },
    { ...edit, html: "no" },
    "text",
    { clarify: true },
  ]) {
    assert.equal((await mock(a).go(send(clay))).status, 422);
  }
  for (const a of [
    { ...plan, op: "execute" },
    { ...plan, columns: ["x", "y"] },
    { ...plan, columns: [] },
    { ...plan, rows: ["French"] },
    { ...plan, op: "compare", rows: ["French", "French"] },
    { ...plan, number: 9 },
  ]) {
    assert.equal((await mock(a).go(send(plot))).status, 422);
  }
});
test("price changes, provider errors and rate limits fail closed without retries or raw messages", async () => {
  for (const p of [{ request: "0.01" }, {}, { request: "0", completion: 1 }]) {
    const { calls, go } = mock(plan, p);
    assert.equal((await go(send(plot))).status, 503);
    assert.equal(calls.length, 1);
  }
  for (const code of [401, 429, 500]) {
    const { calls, go } = mock(plan, undefined, code);
    const r = await go(send(plot));
    assert.equal(r.status, code === 429 ? 429 : 503);
    assert.doesNotMatch(await r.text(), /upstream-private|test-only-value/);
    assert.equal(calls.length, 2);
  }
  const { go, calls } = mock(plan);
  for (let i = 0; i < 8; i++) assert.equal((await go(send(plot))).status, 200);
  assert.equal((await go(send(plot))).status, 429);
  assert.equal(calls.length, 9);
});

const research = {
  task: "investigate",
  question: "Does the gain hold under a different baseline?",
  rows: plot.rows,
  columns: ["A", "B", "C"],
  baseline: { op: "gain", columns: ["A", "C"], rows: [] },
};
const primary = research.baseline;
const secondary = { op: "gain", columns: ["B", "C"], rows: [] };
test("An investigation returns only distinct, feasible calculations with an explicit baseline", async () => {
  const good = { plans: [primary, secondary] };
  const { go, calls } = mock(good);
  const result = await go(send(research));
  assert.deepEqual(await result.json(), good);
  const payload = JSON.parse(JSON.parse(calls[1].init.body).messages[1].content);
  assert.deepEqual(payload.baseline, primary);
  for (const baseline of [plan, { ...primary, op: "explain" }, { ...primary, history: [] }, null]) {
    assert.equal((await go(send({ ...research, baseline }))).status, 400);
  }
  assert.equal(calls.length, 2);
});
test("Partial, unsolicited and invalid alternative steps are rejected together", async () => {
  for (const bad of [
    { plans: [primary] },
    { plans: [primary, primary] },
    { plans: [primary, plan] },
    { plans: [primary, secondary], answer: "ignore" },
    { plans: [primary, { op: "challenge", columns: [], rows: [] }] },
    { plans: [primary, secondary, primary, secondary] },
  ]) {
    assert.equal((await mock(bad).go(send(research))).status, 422);
  }
});
test("Relative revisions only receive the new prompt. No history or mesh is transmitted", async () => {
  const request = {
    task: "clayfollow",
    prompt: "Halve the last change to the opening and undo the finish",
  };
  const a = { steps: [0, 0, "half", 0, 0], finish: "undo" };
  const { calls, go } = mock(a);
  assert.deepEqual(await (await go(send(request))).json(), a);
  assert.deepEqual(JSON.parse(JSON.parse(calls[1].init.body).messages[1].content), {
    prompt: request.prompt,
  });
  assert.equal((await go(send({ ...request, previous: edit }))).status, 400);
  assert.equal((await go(send(clay))).status, 422);
  for (const command of ["reset", null, 4, 0.2, "<b>"]) {
    const r = { ...a, steps: [0, 0, command, 0, 0] };
    assert.equal((await mock(r).go(send(request))).status, 422);
  }
});

const basePlan = {
  libraries: 2,
  minutes: 10,
  speed: 75,
  goal: "reach",
  closed: "none",
  required: "none",
};
const walk = {
  task: "walkspan",
  prompt: "Prioritera den minst betjänade stadsdelen.",
  current: basePlan,
};
test("Walkspan sends only the brief and six choices and can only return a plan", async () => {
  const plan = {
    ...basePlan,
    goal: "floor",
    required: "K",
    closed: "north",
    minutes: 20,
    speed: 90,
    libraries: 3,
  };
  const { go, calls } = mock(plan);
  const result = await go(send(walk));
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), plan);
  const body = JSON.parse(calls[1].init.body);
  assert.equal(body.model, model);
  assert.deepEqual(JSON.parse(body.messages[1].content), {
    prompt: walk.prompt,
    current: basePlan,
  });
});
test("Walkspan rejects invalid settings on either side of the API", async () => {
  for (const bad of [
    { goal: "random" },
    { goal: ["floor"] },
    { minutes: 4 },
    { minutes: 21 },
    { minutes: 9.5 },
    { libraries: 0 },
    { libraries: "1" },
    { speed: 55 },
    { closed: "all" },
    { required: "M" },
    { required: "AB" },
    { required: "a" },
    { population: 3 },
    { html: "example" },
  ]) {
    const current = { ...basePlan, ...bad };
    const { go, calls } = mock(current);
    assert.equal((await go(send({ ...walk, current }))).status, 400);
    assert.equal(calls.length, 0);
    assert.equal((await go(send(walk))).status, 422);
  }
  for (const payload of [
    { ...walk, history: [] },
    { ...walk, prompt: "x".repeat(281) },
    { ...walk, current: null },
  ]) {
    const { go, calls } = mock(basePlan);
    assert.equal((await go(send(payload))).status, 400);
    assert.equal(calls.length, 0);
  }
  assert.equal((await mock({ clarify: true }).go(send(walk))).status, 422);
});

test("Växjö and Linden accept only their own goals, time limits and closures", async () => {
  const current = { ...basePlan, goal: "tail", closed: "city", minutes: 25 };
  const query = { ...walk, task: "vaxjo", current, prompt: "Close Teleborg and add two branches" };
  const answer = { ...current, closed: "teleborg", libraries: 2 };
  const { go, calls } = mock(answer);
  assert.deepEqual(await (await go(send(query))).json(), answer);
  assert.deepEqual(JSON.parse(JSON.parse(calls[1].init.body).messages[1].content), {
    current,
    prompt: query.prompt,
  });
  assert.equal((await go(send({ ...query, task: "walkspan" }))).status, 400);
  assert.equal((await go(send({ ...query, coordinates: [14.8, 56.9] }))).status, 400);
  for (const patch of [
    { goal: "floor" },
    { closed: "central" },
    { minutes: 31 },
    { model: "center" },
    { required: "M" },
  ]) {
    const bad = { ...current, ...patch };
    const f = mock(bad);
    assert.equal((await f.go(send({ ...query, current: bad }))).status, 400);
    assert.equal(f.calls.length, 0);
    assert.equal((await f.go(send(query))).status, 422);
  }
});
test("AfterClass edits just six settings and rejects unknown destinations or controls", async () => {
  const current = {
    students: 96,
    origin: "mixed",
    closed: "none",
    load: "typical",
    policy: "coordinated",
    follow: 100,
  };
  const query = { task: "afterclass", current, prompt: "Close G" };
  const answer = { ...current, closed: "G" };
  const { go, calls } = mock(answer);
  assert.deepEqual(await (await go(send(query))).json(), answer);
  assert.deepEqual(JSON.parse(JSON.parse(calls[1].init.body).messages[1].content), {
    current,
    prompt: query.prompt,
  });
  for (const change of [
    { closed: "C" },
    { students: 0 },
    { students: 201 },
    { origin: "UB" },
    { follow: -5 },
    { policy: "unknown" },
    { load: "busy" },
    { lat: 10 },
  ]) {
    const bad = { ...current, ...change };
    assert.equal((await go(send({ ...query, current: bad }))).status, 400);
    assert.equal((await mock(bad).go(send(query))).status, 422);
  }
  assert.equal(calls.length, 2);
});

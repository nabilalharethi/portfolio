import {
  nodes,
  sites,
  initial,
  validPlan,
  encodeScenario,
  decodeScenario,
  solve,
  population,
  districts,
  districtPop,
  goals,
  trace,
  frontier,
  movement,
} from "./city.mjs";
import { drawMap } from "./cartography.mjs";

const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString("en-US");
const pct = (f) => (100 * f).toFixed(1) + "%";
const letters = (c) => [...c.key].join(" + ");
const choices = {
  goal: goals,
  speed: { 60: "60 m/min", 75: "75 m/min", 90: "90 m/min" },
  closed: { none: "All open", north: "North", central: "Central", south: "South" },
  required: {
    none: "Any combination",
    ...Object.fromEntries(sites.map((s) => [s.letter, s.letter + " · " + s.name])),
  },
};
const fields = {
  libraries: "Libraries",
  goal: "Planning goal",
  minutes: "Walking limit",
  speed: "Pace",
  closed: "Bridge closed",
  required: "Required site",
};
const examples = [
  $("brief").value,
  "Keep the central bridge closed and minimize average walking time.",
  "Open three libraries, include West Market and reach the most people in 12 minutes.",
  "Välj två bibliotek och prioritera stadsdelen med lägst täckning.",
  "افتح ثلاث مكتبات وقلّل متوسط وقت المشي.",
];
let example = 0;
function snapshot(plan, key) {
  const all = solve(plan);
  return { plan, all, combo: all.find((c) => c.key === key) ?? all[0] };
}
let active = snapshot(initial),
  reference = snapshot({ ...initial, goal: "floor" }),
  diff = false,
  origin = null;
let zoom = 1,
  cx = 450,
  cy = 285;
let controller = null;
function shareLink() {
  const url = new URL(location.pathname, location.origin);
  url.hash = [
    "v1",
    encodeScenario(active),
    encodeScenario(reference),
    diff ? "changes" : "access",
  ].join("/");
  return url.href;
}
function restore() {
  const parts = location.hash.slice(1).split("/");
  if (parts.length !== 4 || parts[0] !== "v1" || !["changes", "access"].includes(parts[3]))
    return false;
  const a = decodeScenario(parts[1]),
    r = decodeScenario(parts[2]);
  if (!a || !r) return false;
  abortPending();
  active = a;
  reference = r;
  diff = parts[3] === "changes";
  origin = null;
  zoom = 1;
  $("pin").checked = false;
  sync();
  render();
  return true;
}
function modal(title, body, actions = []) {
  $("dialogTitle").textContent = title;
  $("dialogBody").innerHTML = body;
  $("actions").replaceChildren();
  for (const [text, fn, style = "solid"] of actions) {
    const btn = document.createElement("button");
    btn.textContent = text;
    btn.className = style;
    btn.onclick = fn;
    $("actions").append(btn);
  }
  $("dialog").showModal();
  $("dialog").scrollTop = 0;
}
const close = () => $("dialog").close();
$("close").onclick = close;
function controls(parent, plan, onChange) {
  let state = { ...plan };
  const select = (key) =>
    `<label>${fields[key]}<select name="${key}">${Object.entries(choices[key])
      .map(
        ([value, label]) =>
          `<option value="${value}" ${String(state[key]) === value ? "selected" : ""}>${label}</option>`,
      )
      .join("")}</select></label>`;
  parent.innerHTML = `
    <div class="group"><div class="label">Number of libraries</div>
      <div role="group" aria-label="Number of libraries" class="seg">${[1, 2, 3].map((n) => `<button data-count="${n}" aria-pressed="${n === state.libraries}">${n}</button>`).join("")}</div>
    </div>
    ${select("goal")}
    <label><span class="limit"><span>Walk limit</span><output>${state.minutes} min</output></span>
    <input type="range" min="5" max="20" name="minutes" value="${state.minutes}" aria-label="Walk limit in minutes"></label>
    <div class="two">${select("speed")}${select("closed")}</div>${select("required")}`;
  function update(key, value) {
    state = { ...state, [key]: value };
    onChange(state);
  }
  for (const btn of parent.querySelectorAll("button")) {
    btn.onclick = () => {
      for (const b of parent.querySelectorAll("button"))
        b.setAttribute("aria-pressed", String(btn === b));
      update("libraries", Number(btn.dataset.count));
    };
  }
  for (const sel of parent.querySelectorAll("select")) {
    sel.onchange = () => update(sel.name, sel.name === "speed" ? Number(sel.value) : sel.value);
  }
  const input = parent.querySelector("input");
  input.oninput = () => (parent.querySelector("output").textContent = input.value + " min");
  input.onchange = () => update("minutes", Number(input.value));
}
function sync() {
  controls($("settings"), active.plan, (p) => install(snapshot(p), false));
}
function abortPending() {
  controller?.abort();
  controller = null;
  $("send").disabled = false;
  $("status").textContent = "";
}
function stripLink() {
  if (location.hash.startsWith("#v1/"))
    history.replaceState(null, "", location.pathname + location.search);
}
function install(next, refresh = true, swap = false) {
  stripLink();
  abortPending();
  if (swap || !$("pin").checked) reference = active;
  active = next;
  if (refresh) sync();
  render();
}
function reset() {
  stripLink();
  abortPending();
  active = snapshot(initial);
  reference = snapshot({ ...initial, goal: "floor" });
  $("pin").checked = false;
  diff = false;
  origin = null;
  zoom = 1;
  cx = 450;
  cy = 285;
  example = 0;
  $("brief").value = examples[example];
  sync();
  render();
}
function choose(key) {
  const combo = active.all.find((c) => c.key === key);
  if (!combo || combo.key === active.combo.key) return;
  install({ ...active, combo }, false);
}
function inspect(n) {
  origin = n;
  if (n !== null && zoom > 1) {
    cx = nodes[n].x;
    cy = nodes[n].y;
  }
  paint();
}
function viewport() {
  const w = 900 / zoom,
    h = 570 / zoom;
  cx = Math.min(900 - w / 2, Math.max(w / 2, cx));
  cy = Math.min(570 - h / 2, Math.max(h / 2, cy));
  $("map").setAttribute("viewBox", [cx - w / 2, cy - h / 2, w, h].join(" "));
  $("map").classList.toggle("magnified", zoom > 1);
  $("minus").disabled = zoom === 1;
  $("plus").disabled = zoom >= 3;
}
function paint() {
  const { plan, combo } = active,
    change = movement(reference, active);
  $("map").innerHTML = drawMap(active, change, diff, origin);
  $("mapTitle").textContent = diff
    ? reference.combo.key + " → " + combo.key
    : plan.minutes + " min · " + letters(combo);
  $("changes").setAttribute("aria-pressed", String(diff));
  $("access").setAttribute("aria-pressed", String(!diff));
  $("legend").innerHTML =
    (diff
      ? `<span><i class="gained"></i>Gained</span><span><i class="lost"></i>Lost</span><span><i class="house"></i>Unchanged</span>`
      : `<span><i></i>Within ${plan.minutes} min</span><span><i class="house"></i>Outside limit</span>`) +
    '<span><i class="chosen"></i>Library</span><span><i class="option"></i>Candidate</span>';
  if (origin !== null) {
    const walk = trace(plan, combo, origin),
      n = nodes[origin];
    $("route").innerHTML =
      `<span><strong>${districts[n.d]} → ${walk.site.letter}</strong> · ${fmt(walk.metres)} m · ${(walk.metres / plan.speed).toFixed(1)} min · ${fmt(n.pop)} residents here</span><button id="clear" class="link">Clear route</button>`;
    $("clear").onclick = () => inspect(null);
  } else
    $("route").textContent =
      zoom > 1
        ? "Drag to pan. Select a street to trace its route."
        : "Select a letter to require that site, or a street to trace a walk.";
  viewport();
}
function summary(s) {
  const { combo: c, plan: p } = s;
  return `${letters(c)} · ${p.minutes} min · ${p.speed} m/min · ${p.closed === "none" ? "all bridges open" : p.closed + " bridge closed"}`;
}
function render() {
  const { plan: p, combo: c, all } = active,
    ref = reference.combo;
  const { gained, lost } = movement(reference, active);
  const rank = all.indexOf(c) + 1;
  $("compact").textContent =
    fmt(c.total) + " reached · " + pct(c.fraction) + " · " + c.mean.toFixed(1) + " min average";
  $("stats").innerHTML = `<h2>${rank === 1 ? "Recommended sites" : "Selected sites"}</h2>
    <div class="metric">${fmt(c.total)} <small>${pct(c.fraction)}</small></div>
    <p>residents within ${p.minutes} minutes</p>
    <div class="sites">${c.indices.map((i) => `<div class="site"><b>${sites[i].letter}</b>${sites[i].name}${sites[i].letter === p.required ? " · fixed" : ""}</div>`).join("")}</div>
    <div class="pair"><div><b>${c.mean.toFixed(1)} min</b>Average walk</div><div><b>${pct(c.floor)}</b>Lowest district</div></div>`;
  $("bars").innerHTML = districts
    .map(
      (
        d,
        i,
      ) => `<button data-d="${i}" title="${fmt(c.served[i])} of ${fmt(districtPop[i])} residents. Comparison ${pct(ref.shares[i])}"><span>${d}</span>
    <b>${pct(c.shares[i])}</b><span class="track"><i style="width:${100 * c.shares[i]}%"></i><em style="left:calc(${100 * ref.shares[i]}% - 1px)"></em></span></button>`,
    )
    .join("");
  for (const button of $("bars").children)
    button.onclick = () => {
      const district = nodes.filter((n) => n.d === Number(button.dataset.d));
      inspect(district.reduce((a, b) => (c.distances[a.n] >= c.distances[b.n] ? a : b)).n);
      if (innerWidth < 1031) $("map").scrollIntoView({ block: "center" });
    };
  const worst = c.shares.map((s, i) => (s === c.floor ? i : -1)).filter((i) => i >= 0);
  $("finding").innerHTML =
    `<h3>Lowest access</h3><p>${worst.map((i) => districts[i]).join(", ")}${worst.length === 1 ? " · " + fmt(districtPop[worst[0]] - c.served[worst[0]]) + " residents outside the limit." : " · " + pct(c.floor) + " covered in each district."}</p>`;
  const delta = gained - lost;
  const differentRule = reference.plan.minutes !== p.minutes || reference.plan.speed !== p.speed;
  $("comparison").innerHTML =
    `<div class="turnover"><span class="positive"><strong>+${fmt(gained)}</strong> gained</span><span class="negative"><strong>−${fmt(lost)}</strong> lost</span><span><strong>${delta > 0 ? "+" : ""}${fmt(delta)}</strong> net</span></div>
    <p>From <b>${letters(ref)}</b> to <b>${letters(c)}</b>, ${fmt(gained + lost)} residents change access status.${differentRule ? " The walking assumptions also changed." : ""}</p>
    <p>Comparison · ${summary(reference)}</p>`;
  $("rankText").textContent =
    `Rank ${rank} of ${all.length} · ${goals[p.goal]}. Lowest means the smallest share covered in any district.`;
  $("optimal").disabled = rank === 1;
  $("ranked").innerHTML = all
    .map(
      (a, i) =>
        `<tr data-key="${a.key}" class="${a === c ? "current" : ""}"><td>${i + 1}</td><td><button aria-pressed="${a === c}">${letters(a)}</button></td><td>${fmt(a.total)}</td><td>${pct(a.floor)}</td><td>${a.mean.toFixed(1)} min</td></tr>`,
    )
    .join("");
  const wrapper = $("ranked").parentNode.parentNode;
  wrapper.scrollTop = Math.max(0, (rank - 3) * $("ranked").children[0].offsetHeight);
  scatter();
  paint();
}
function scatter() {
  const { all, combo } = active,
    pf = frontier(all);
  const maxY = Math.max(10, Math.ceil(Math.max(...all.map((x) => x.floor)) * 10) * 10);
  const x = (c) => 60 + 465 * c.fraction;
  const y = (c) => 199 - (c.floor * 17000) / maxY;
  let chart = "";
  for (let i = 0; i < 5; i++) {
    const u = 60 + (465 * i) / 4,
      v = 199 - (170 * i) / 4;
    chart += `<path d="M${u} 29V199M60 ${v}H525" stroke="#dee6e1"/>
      <text x="${u}" y="218" text-anchor="middle">${i * 25}%</text>
      <text x="50" y="${v + 4}" text-anchor="end">${(maxY * i) / 4}%</text>`;
  }
  chart +=
    '<text x="60" y="15">Least served district</text><text x="290" y="245" text-anchor="middle">Citywide coverage</text>';
  chart += `<path d="M${pf.map((a) => [x(a), y(a)].join(",")).join("L")}" fill="none" stroke="#18765f" stroke-width="1.6"/>`;
  const ordered = [...all.filter((a) => !pf.includes(a)), ...pf].filter((a) => a !== combo);
  for (const a of [...ordered, combo]) {
    const on = a === combo;
    chart += `<circle data-key="${a.key}" cx="${x(a)}" cy="${y(a)}" r="${on ? 6.6 : pf.includes(a) ? 5 : 4}" fill="${on ? "#aa4a1f" : pf.includes(a) ? "#18765f" : "#a6b8b2"}" stroke="white" stroke-width="1"/>`;
  }
  $("scatter").innerHTML = `<g font-size="12" fill="#43534e">${chart}</g>`;
  $("hover").textContent = "Select a point or a table row to inspect that plan.";
}
$("ranked").onclick = (e) => {
  const key = e.target.closest("tr")?.dataset.key;
  if (!key) return;
  choose(key);
  $("ranked").querySelector(".current button").focus({ preventScroll: true });
};
$("scatter").onclick = (e) => choose(e.target.dataset.key);
$("scatter").onpointermove = (e) => {
  const c = active.all.find((c) => c.key === e.target.dataset.key);
  $("hover").textContent = c
    ? `${letters(c)} · ${fmt(c.total)} residents · ${pct(c.floor)} lowest coverage · ${c.mean.toFixed(1)} min average`
    : "Select a point or a table row to inspect that plan.";
};
$("swap").onclick = () => install(reference, true, true);
$("optimal").onclick = () => choose(active.all[0].key);
$("access").onclick = () => {
  stripLink();
  diff = false;
  paint();
};
$("changes").onclick = () => {
  stripLink();
  diff = true;
  paint();
};
$("plus").onclick = () => {
  zoom += 0.5;
  if (origin !== null) {
    cx = nodes[origin].x;
    cy = nodes[origin].y;
  }
  viewport();
};
$("minus").onclick = () => {
  zoom -= 0.5;
  viewport();
};
let drag;
$("map").onpointerdown = (e) => {
  if (e.button !== 0) return;
  drag = {
    x: e.clientX,
    y: e.clientY,
    cx,
    cy,
    site: e.target.closest("[data-site]")?.dataset.site,
    moved: false,
  };
  $("map").setPointerCapture(e.pointerId);
};
$("map").onpointercancel = () => {
  drag = null;
};
$("map").onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 6) drag.moved = true;
  if (zoom === 1 || !drag.moved) return;
  const k = 900 / $("map").getBoundingClientRect().width / zoom;
  cx = drag.cx - dx * k;
  cy = drag.cy - dy * k;
  viewport();
};
$("map").onpointerup = (e) => {
  const hit = drag;
  drag = null;
  if (!hit || hit.moved) return;
  if (hit.site) {
    const p = active.plan;
    install(snapshot({ ...p, required: hit.site === p.required ? "none" : hit.site }));
    return;
  }
  const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    $("map").getScreenCTM().inverse(),
  );
  const dist = (t) => Math.hypot(t.x - x, t.y - y);
  inspect(nodes.reduce((a, b) => (dist(a) < dist(b) ? a : b)).n);
};
$("toPlan").onclick = () => document.querySelector(".settings").scrollIntoView({ block: "start" });
$("toAsk").onclick = () => {
  $("brief").focus({ preventScroll: true });
  document.querySelector(".ask").scrollIntoView({ block: "center" });
};
$("toResults").onclick = () => $("stats").scrollIntoView({ block: "start" });
$("reset").onclick = reset;
$("cityPop").textContent = fmt(population);
function value(key, p) {
  return choices[key]?.[p[key]] ?? p[key] + (key === "minutes" ? " min" : "");
}
function table(a, b) {
  const pair = (name, u, v) => `<tr><td>${name}</td><td>${u}</td><td>${v}</td></tr>`;
  return `<table><thead><tr><th>Measure</th><th>Comparison</th><th>Current</th></tr></thead><tbody>
  ${pair("Sites", letters(a.combo), letters(b.combo))}
  ${Object.keys(fields)
    .map((k) => pair(fields[k], value(k, a.plan), value(k, b.plan)))
    .join("")}
  ${pair("Reached", fmt(a.combo.total), fmt(b.combo.total))}
  ${pair("Mean walk", a.combo.mean.toFixed(2) + " min", b.combo.mean.toFixed(2) + " min")}
  ${pair("Lowest district", pct(a.combo.floor), pct(b.combo.floor))}
  ${districts.map((d, i) => pair(d, pct(a.combo.shares[i]), pct(b.combo.shares[i]))).join("")}
  </tbody></table>`;
}
$("details").onclick = () =>
  modal("Compare plans", table(reference, active), [
    [
      "Swap plans",
      () => {
        close();
        install(reference, true, true);
      },
    ],
  ]);
$("example").onclick = () => {
  abortPending();
  example = (example + 1) % examples.length;
  $("brief").value = examples[example];
  $("brief").focus();
};
$("brief").oninput = abortPending;
function review(answer) {
  let candidate = snapshot(answer);
  const old = active.plan;
  modal(
    "Review DeepSeek’s proposal",
    `<p>Check how your brief was interpreted. Edit any setting to recalculate the proposed sites.</p>
    <div class="form" id="draft"></div><div id="draftSummary" role="status"></div>`,
    [
      ["Discard", close, "outline"],
      [
        "Apply plan",
        () => {
          close();
          install(candidate);
          $("status").textContent = "Plan applied. You can adjust any setting.";
          if (innerWidth < 781) $("map").scrollIntoView({ block: "center" });
        },
      ],
    ],
  );
  const preview = () => {
    const changes = Object.keys(fields).filter((k) => candidate.plan[k] !== old[k]);
    const c = candidate.combo;
    const { gained, lost } = movement(active, candidate);
    $("draftSummary").innerHTML =
      `<strong>${letters(c)} · ${fmt(c.total)} residents · ${pct(c.floor)} lowest coverage</strong><p>Compared with the current plan, ${fmt(gained)} gain access and ${fmt(lost)} lose it.</p><p>${changes.length ? changes.map((k) => fields[k] + " · " + value(k, old) + " → " + value(k, candidate.plan)).join("<br>") : "Settings unchanged. Applying selects the highest-ranked combination."}</p>`;
  };
  controls($("draft"), answer, (p) => {
    candidate = snapshot(p);
    preview();
  });
  preview();
}
$("request").onsubmit = async (e) => {
  e.preventDefault();
  const prompt = $("brief").value.replace(/\s+/gu, " ").trim();
  if (!prompt) {
    $("status").textContent = "Describe a change first.";
    return;
  }
  abortPending();
  const pending = new AbortController();
  controller = pending;
  const timer = setTimeout(() => pending.abort(), 30000);
  $("status").textContent = "Waiting for DeepSeek…";
  $("send").disabled = true;
  const fallback = "DeepSeek is unavailable. You can still change all settings manually.";
  try {
    const response = await fetch("/api/research/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task: "walkspan", current: active.plan, prompt }),
      signal: pending.signal,
      redirect: "error",
      cache: "no-store",
    });
    if (controller !== pending) return;
    const result = response.ok ? await response.json() : null;
    if (controller !== pending) return;
    if (!validPlan(result)) {
      $("status").textContent =
        response.status === 429
          ? "Free request limit reached. Try later or use the controls."
          : response.status === 422
            ? "Try a specific change to the goal, number of sites, walking conditions or bridge."
            : fallback;
      return;
    }
    $("status").textContent = "";
    review(result);
  } catch {
    if (controller === pending) $("status").textContent = fallback;
  } finally {
    clearTimeout(timer);
    if (controller === pending) {
      controller = null;
      $("send").disabled = false;
    }
  }
};
const method = `<h3>One city, two kinds of access</h3>
<p>Linden has ${fmt(population)} simulated residents at ${nodes.length} street intersections in six districts. A resident is covered when the shortest walk to any chosen library is at or below the time limit. Selecting a street uses the nearest intersection. Each colored patch represents an intersection’s status.</p>
<h3>Try the 25-person difference</h3>
<p>Reset and choose Changes. Switch between E + H and F + H. One pair serves 25 more people citywide, but 4,797 residents switch between being inside and outside the ten-minute limit. Close the central bridge to see if the best pair changes.</p>
<h3>How the scores work</h3>
<p>Every eligible set of one to three sites is evaluated using shortest paths on the street network. Distances are rounded to the nearest metre per street. Walking pace is constant. The mean includes all residents, even those beyond the time limit.</p>
<p>The three goals maximize total reach, maximize the lowest district coverage rate, or minimize mean walking time. Ties use higher total reach, higher minimum coverage, shorter average walk, then alphabetical site codes. The chart highlights plans where neither coverage measure can improve without making the other worse.</p>
<p>Changes compare the current map with the preceding plan. Select <b>Keep comparison fixed</b> to hold that reference while you explore. Different time limits and walking speeds can change coverage even if sites stay the same.</p>
<h3>What the model sees</h3>
<p>Only Ask DeepSeek sends the text and six settings to the server for translation. You can edit the proposal. The browser calculates routes, scores and exports. No population data or history is sent to the model.</p>
<h3>Scope and research</h3>
<p>All locations, streets and populations are fictional. This experiment omits capacity, terrain and building costs. Its research question is whether a map of individual changes helps people notice trade-offs hidden by a total. A human study would be needed to answer it.</p>
<p>Background reading includes <a href="https://doi.org/10.1111/j.1435-5597.1974.tb00902.x" target="_blank" rel="noopener noreferrer">the maximal covering location problem</a>, <a href="https://doi.org/10.1287/opre.12.3.450" target="_blank" rel="noopener noreferrer">graph medians</a> and <a href="https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/" target="_blank" rel="noopener noreferrer">guidelines for human–AI interaction</a>.</p>`;
$("method").onclick = () => modal("How Walkspan works", method, [["Close", close]]);
function save(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
  close();
}
function report() {
  const m = movement(reference, active),
    c = active.combo;
  const map = (changes) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 570" role="img" aria-label="${changes ? "Gained and lost access" : "Walking access"}">${drawMap(active, m, changes)}</svg>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Walkspan · ${letters(c)} in Linden</title>
  <style>body{max-width:820px;margin:32px auto;padding:0 16px;color:#16332d;font:15px/1.55 system-ui}h1,h2{line-height:1.2}small{color:#48655b}svg{display:block;width:100%;margin:12px auto}table{width:100%;border-collapse:collapse;font-size:14px}td,th{padding:7px;border-bottom:1px solid #d5deda;text-align:left}th{background:#e2eee9}section,table{break-inside:avoid} @media print{svg{max-height:53vh}}</style>
  <small>WALKSPAN &nbsp; / &nbsp; Synthetic city · ${fmt(population)} residents · Nabil Al-Harethi</small>
  <h1>Library access in Linden</h1><p>Plan ${letters(c)} reaches <strong>${fmt(c.total)} residents (${pct(c.fraction)})</strong>. It ranks ${active.all.indexOf(c) + 1} of ${active.all.length} eligible plans for the selected goal.</p>
  <section><h2>Walking access · ${letters(c)}</h2><p>Green areas are within ${active.plan.minutes} minutes on foot. Dark markers show ${c.indices.map((i) => sites[i].letter + " · " + sites[i].name).join(", ")}.</p>${map(false)}</section>
  <section><h2>What changed from ${letters(reference.combo)} to ${letters(c)}?</h2>
  <p>Green shows ${fmt(m.gained)} residents gaining access. Orange shows ${fmt(m.lost)} losing access. The net change is ${fmt(m.gained - m.lost)}. Each plan uses its own travel settings.</p>${map(true)}</section>
  <h2>Planning assumptions and results</h2>${table(reference, active)}
  <p>All data are fictional. Each resident uses the closest selected library by street distance. The model uses a constant pace with no capacity constraints. District shares use each district’s population. Average walking time includes everyone.</p>
  <small>Walkspan · Library access lab · Independent research prototype</small></html>`;
}
function csv() {
  const rows = [
    [
      "rank",
      "sites",
      ...Object.keys(fields),
      "residents_reached",
      "residents_total",
      "lowest_district_pct",
      "mean_minutes",
      ...districts.map((d) => d.toLowerCase().replace(" ", "_") + "_pct"),
    ],
  ];
  active.all.forEach((c, i) =>
    rows.push([
      i + 1,
      c.key,
      ...Object.keys(fields).map((k) => active.plan[k]),
      c.total,
      population,
      (100 * c.floor).toFixed(4),
      c.mean.toFixed(4),
      ...c.shares.map((f) => (100 * f).toFixed(4)),
    ]),
  );
  return rows.map((r) => r.join(",")).join("\r\n") + "\r\n";
}
$("export").onclick = () => {
  modal(
    "Export results",
    "<p>The offline report includes both maps, the comparison and district results. The spreadsheet lists every eligible combination for the current settings. The link restores both plans and the map layer. Your written brief stays out of all exports.</p><div class='share'><input readonly id='shareUrl' aria-label='Link to these plans'><button id='copyLink' class='outline'>Copy link</button></div><p role='status' id='copyStatus'></p>",
    [
      [
        "All plans · CSV",
        () => save("Walkspan-Plans.csv", csv(), "text/csv;charset=utf-8"),
        "outline",
      ],
      ["Report · HTML", () => save("Walkspan-Linden.html", report(), "text/html;charset=utf-8")],
    ],
  );
  $("shareUrl").value = shareLink();
  $("copyLink").onclick = async () => {
    $("shareUrl").select();
    try {
      await navigator.clipboard.writeText($("shareUrl").value);
      if ($("copyStatus")) $("copyStatus").textContent = "Link copied.";
    } catch {
      if ($("copyStatus"))
        $("copyStatus").textContent = "Copy the selected link using your device’s copy command.";
    }
  };
};
if (!restore()) reset();
window.addEventListener("hashchange", () => {
  if (!restore()) reset();
});

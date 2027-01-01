import { createStudy, defaults, valid, encode, decode } from "./access.mjs";
import { setupMap } from "./map.mjs";
const $ = (n) => document.getElementById(n),
  num = (x) => Math.round(x).toLocaleString("en-US");
const notice =
  "produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.";
const examples = [
  "Add two sites and reduce the longest walks.",
  "Include Araby and assume a slow walk of 60 metres per minute.",
  "Lägg till två bibliotek och minimera den genomsnittliga gångtiden.",
  "أضف فرعين واجعل مدة المشي عشر دقائق.",
];
let model,
  data,
  map,
  settings = defaults,
  center = false,
  run,
  selected,
  example = 0,
  request;
const close = () => $("dialog").close();
$("close").onclick = close;
$("city").onchange = () => {
  if ($("city").selectedIndex === 1) {
    $("city").selectedIndex = 0;
    location.assign("linden.html");
  }
};
function dialog(title, content, actions = []) {
  $("title").textContent = title;
  $("body").innerHTML = content;
  $("actions").replaceChildren();
  for (const [text, fn] of actions) {
    const btn = document.createElement("button");
    btn.textContent = text;
    btn.onclick = fn;
    $("actions").append(btn);
  }
  if (!$("dialog").open) $("dialog").showModal();
  $("dialog").scrollTop = 0;
}
const sources = `<h3>What is being compared?</h3>
<p>Three existing public libraries in the study area (Stadsbiblioteket, Hovshaga and Teleborg) versus the same network with proposed sites and an optional closure. Twelve school locations serve as hypothetical library sites. No school or municipality has proposed these changes.</p>
<h3>Population and uncertainty</h3>
<p>Source: <a target="_blank" rel="noopener" href="https://www.scb.se/vara-tjanster/oppna-data/oppna-geodata/statistik-pa-rutor/">Statistics Sweden, 31 December 2025</a>. The study covers 55 one-kilometre squares with at least 100 residents in a 10 × 10 km window. Their combined population is 74,347. This is a local study area, not the municipality total.</p>
<p>The default model spreads each square’s count evenly among 100 m samples with evidence of housing or local streets. Each sample uses the nearest mapped network point in that square. Select “Grid centre” to place everyone at the network point nearest each square’s centre. A change in the best site indicates sensitivity to these assumptions.</p>
<h3>Walking network</h3>
<p>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, January 2027, under the <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>. Each site uses the nearest node on a filtered, bidirectional street and path network. Routes use shortest network distance, a constant pace and no wait time. Entrances, slopes and temporary barriers can change actual walks. For planning experiments only.</p>
<p>“Longest walks” minimizes average time for the 10% of residents with the longest journeys. Reach counts anyone within the chosen time limit. Equal scores use reach, mean time, longest walks and finally site code. Select a letter on the map to require the site or release it. Green streets remain in reach. Blue streets gain access and rust marks a loss. Click a street to trace the nearest route.</p>
<h3>3D model</h3>
<p>17,919 building footprints. 339 had a height or level count in the source. Other heights, roof forms, colours, trees and landmark details are approximations. The twin spires and castle towers are simplified. Elevation uses a smoothed 40 m grid from a surface model. This is an illustration, not a survey.</p>
<p class="small">${notice} The licensors and Copernicus programme bodies accept no liability for use of these data.</p>
<h3>DeepSeek</h3><p>Only Review changes submits your brief and six planning settings. You can edit the interpretation before applying it. Distances, coverage, your map position and exports stay on this device.</p>
<p><a href="linden.html">Open the fictional Linden experiment</a></p>`;
$("source").onclick =
  $("dem").onclick =
  $("about").onclick =
    () => dialog("Data and method", sources, [["Close", close]]);
const fields = {
  libraries: ["New sites", { 1: "1", 2: "2", 3: "3" }],
  goal: [
    "Goal",
    { reach: "Most residents", mean: "Shortest average", tail: "Shorter longest walks" },
  ],
  minutes: [
    "Walk limit",
    Object.fromEntries(Array.from({ length: 26 }, (_, i) => [i + 5, i + 5 + " minutes"])),
  ],
  speed: ["Pace", { 60: "60 m/min", 75: "75 m/min", 90: "90 m/min" }],
  required: ["Include", { none: "Any site" }],
  closed: [
    "Closure",
    { none: "Keep all open", city: "Stadsbiblioteket", hovshaga: "Hovshaga", teleborg: "Teleborg" },
  ],
  model: ["Population", { spread: "Distributed", center: "Grid centre" }],
};
function form(el, plan, showModel, update) {
  el.innerHTML = Object.entries(fields)
    .filter(([k]) => showModel || k !== "model")
    .map(
      ([k, [name, options]]) =>
        `<label class="field">${name}<select name="${k}">${Object.entries(options)
          .map(
            ([v, text]) =>
              `<option value="${v}" ${v === String(k === "model" ? (center ? "center" : "spread") : plan[k]) ? "selected" : ""}>${text}</option>`,
          )
          .join("")}</select></label>`,
    )
    .join("");
  el.onchange = () => {
    const p = { ...plan };
    for (const k in plan) {
      const val = el.querySelector('[name="' + k + '"]').value;
      p[k] = typeof plan[k] === "number" ? Number(val) : val;
    }
    if (showModel) center = el.querySelector("[name=model]").value === "center";
    update(p);
  };
}
const place = (a) =>
  a.list
    .filter((s) => s.code.length === 1)
    .map((s) => s.name)
    .join(" + ");
function stop() {
  request?.abort();
  request = null;
  $("status").textContent = "";
  $("send").disabled = false;
}
function change(p, key = "", redraw = true) {
  stop();
  settings = p;
  if (location.hash.startsWith("#v2/") && !key) history.replaceState(null, "", location.pathname);
  run = model.calculate(settings, center);
  selected = run.all.find((a) => a.key === key) || run.all[0];
  if (redraw) form($("settings"), p, true, (next) => change(next, "", false));
  show();
}
function show() {
  const a = selected,
    b = run.existing;
  const row = (name, total) =>
    `<div class="row"><span>${name}</span><span>${num(total)} &nbsp; <b>${((total / model.population) * 100).toFixed(1)}%</b></span></div>`;
  $("summary").innerHTML = `<h2>${place(a)}</h2>
  ${row("Existing", b.count)}${row("Proposed", a.count)}
  <div class="meter"><i style="width:${(100 * (a.count - a.plus)) / model.population}%"></i><i style="width:${(100 * a.plus) / model.population}%"></i></div>
  <p><b class="gain">+${num(a.plus)}</b> gain access${a.minus > 0.5 ? ", " + num(a.minus) + " lose access" : ""} within ${settings.minutes} minutes.</p>
  <p class="muted">Estimate for ${num(model.population)} residents in the study area.</p>`;
  map.update(run, a);
  if ($("view").value === "proposal") map.go("proposal");
}
function reset() {
  center = false;
  $("layer").value = "plan";
  map.clear();
  change(defaults);
  map.go("centre");
  $("prompt").value = examples[(example = 0)];
}
function rank() {
  const other = model.calculate(settings, !center).all[0];
  dialog(
    "Compare sites",
    `<p>Ranked by ${fields.goal[1][settings.goal].toLowerCase()}. “Longest” is the mean for the 10% with the longest walks.</p>
 <p><b>Check the assumption.</b> Using ${center ? "distributed samples" : "one point per grid square"}, ${place(other)} ranks first, reaching about ${num(other.count)} residents.</p>
 <table><thead><tr><th>Sites</th><th>Reached</th><th>Mean</th><th>Longest</th></tr></thead><tbody>${run.all.map((r, i) => `<tr class="${r === selected ? "active" : ""}"><td><button class="link" data-rank="${i}">${place(r)}</button></td><td>${num(r.count)}</td><td>${r.mean.toFixed(1)} min</td><td>${r.tail.toFixed(1)} min</td></tr>`).join("")}</tbody></table>`,
    [["Close", close]],
  );
  for (const t of $("body").querySelectorAll("[data-rank]"))
    t.onclick = () => {
      stop();
      history.replaceState(null, "", location.pathname);
      selected = run.all[Number(t.dataset.rank)];
      close();
      $("layer").value = "plan";
      show();
      map.go("proposal");
    };
}
function proposal(p) {
  let draft = p;
  dialog(
    "Review changes",
    '<p>Check the settings and correct any misunderstanding before applying.</p><div id="draft" class="draft"></div><div id="preview"></div>',
    [
      ["Discard", close],
      [
        "Apply",
        () => {
          close();
          $("layer").value = "plan";
          change(draft);
          map.go("proposal");
          $("viewer").scrollIntoView({ block: "nearest" });
        },
      ],
    ],
  );
  function preview(q) {
    draft = q;
    const a = model.calculate(q, center).all[0];
    const changed = Object.keys(settings)
      .filter((k) => settings[k] !== q[k])
      .map((k) => fields[k][0] + ": " + fields[k][1][q[k]]);
    $("preview").innerHTML =
      `<p>${changed.join(" · ") || "No settings changed."}</p><b>${place(a)}</b> · about ${num(a.count)} reached in ${q.minutes} min.`;
  }
  form($("draft"), p, false, preview);
  preview(p);
}
$("prompt").oninput = stop;
$("example").onclick = () => {
  stop();
  $("prompt").value = examples[(example = (example + 1) % examples.length)];
};
$("ask").onsubmit = async (e) => {
  e.preventDefault();
  if (!map) return;
  const prompt = $("prompt").value.replace(/\s+/gu, " ").trim();
  if (!prompt) return;
  stop();
  const current = (request = new AbortController());
  const timeout = setTimeout(() => current.abort(), 29000);
  $("send").disabled = true;
  $("status").textContent = "Waiting for DeepSeek…";
  try {
    const res = await fetch("/api/research/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: current.signal,
      body: JSON.stringify({ task: "vaxjo", current: settings, prompt }),
    });
    const result = res.ok ? await res.json() : null;
    if (request !== current) return;
    if (!valid(result)) {
      $("status").textContent =
        res.status === 422
          ? "Try a specific change to the number of sites or walk limit."
          : res.status === 429
            ? "Request limit reached. Try later."
            : "DeepSeek unavailable. Use the settings above.";
      return;
    }
    $("status").textContent = "";
    proposal(result);
  } catch {
    if (request === current)
      $("status").textContent = "DeepSeek unavailable. Use the settings above.";
  } finally {
    clearTimeout(timeout);
    if (request === current) {
      request = null;
      $("send").disabled = false;
    }
  }
};
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
function report() {
  const a = selected,
    b = run.existing;
  const label = $("layer").selectedOptions[0].textContent;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Växjö library access</title>
 <style>body{margin:28px auto;font:15px/1.5 system-ui;color:#172125;max-width:970px;padding:0 12px}img{width:100%;max-height:70vh;object-fit:contain}h1{font-size:23px}h3{font-size:15px}p{margin:8px 0}small,.small{font-size:12px}a{color:#174eae}</style>
 <h1>Växjö · ${place(a)}</h1>
 <p>About ${num(a.count)} residents within ${settings.minutes} minutes, compared with ${num(b.count)} for the three existing branches. About ${num(a.plus)} gain access and ${num(a.minus)} lose it.</p>
 <p>${Object.keys(fields)
   .map(
     (k) =>
       fields[k][0] +
       " · " +
       fields[k][1][k === "model" ? (center ? "center" : "spread") : settings[k]],
   )
   .join(" / ")}</p>
 <p>Rank ${run.all.indexOf(a) + 1} of ${run.all.length}. Mean walk ${a.mean.toFixed(1)} minutes. Longest 10% average ${a.tail.toFixed(1)} minutes.</p>
 <img src="${map.image()}" alt="Växjö street model"><p>${label} · ${$("legend")
   .textContent.replace(/access/g, "access ")
   .replace("Gained", "Gained ")} · © OpenStreetMap contributors. Source: Statistics Sweden.</p>
 ${sources.replace(/<p><a href="linden.html".*?<\/p>/, "")}</html>`;
}
function save() {
  const url = new URL(location.pathname, location.origin);
  url.hash = "v2/" + encode(settings, center, selected.key, $("view").value);
  dialog(
    "Export",
    '<p>Save the current view as an offline report or download all ranked options. The link restores the plan and location preset without the written brief.</p><input readonly id="url" aria-label="Share link"><button class="link" id="copy">Copy link</button>',
    [
      [
        "All options (CSV)",
        () => {
          const keys = Object.keys(settings);
          const rows = [
            [
              "rank",
              "sites",
              "selected",
              ...keys,
              "population_model",
              "reached_estimate",
              "gain",
              "loss",
              "mean_min",
              "longest_decile_mean_min",
            ],
            ...run.all.map((r, i) => [
              i + 1,
              place(r),
              r === selected,
              ...keys.map((k) => settings[k]),
              center ? "center" : "spread",
              Math.round(r.count),
              Math.round(r.plus),
              Math.round(r.minus),
              r.mean.toFixed(3),
              r.tail.toFixed(3),
            ]),
          ];
          download(
            "Walkspan-Vaxjo.csv",
            "\ufeff" + rows.map((row) => row.join(",")).join("\r\n"),
            "text/csv;charset=utf-8",
          );
        },
      ],
      ["Report (HTML)", () => download("Walkspan-Vaxjo.html", report(), "text/html;charset=utf-8")],
    ],
  );
  $("url").value = url.href;
  $("copy").onclick = async () => {
    $("url").select();
    try {
      await navigator.clipboard.writeText(url.href);
      $("copy").textContent = "Copied";
    } catch {
      $("copy").textContent = "Copy the selected link";
    }
  };
}
async function load(file) {
  const res = await fetch(file + ".bin");
  if (!res.ok) throw Error(file);
  return new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).json();
}
function restore() {
  if (location.hash.startsWith("#v1/")) {
    location.replace("linden.html" + location.hash);
    return;
  }
  const state = location.hash.startsWith("#v2/") && decode(location.hash.slice(4));
  if (!state) return reset();
  center = state.center;
  map.clear();
  change(state.p, state.key);
  map.go(state.view);
}
async function start() {
  for (const id of ["save", "reset", "rank", "send", "show"]) $(id).disabled = true;
  const [network, buildings, grid] = await Promise.all(["vaxjo", "buildings", "relief"].map(load));
  data = network;
  model = createStudy(data);
  for (const site of model.sites.slice(3))
    fields.required[1][site.code] = site.code + " · " + site.name;
  map = setupMap(data, buildings, grid, model, (letter) =>
    change({ ...settings, required: settings.required === letter ? "none" : letter }),
  );
  $("reset").onclick = reset;
  $("rank").onclick = rank;
  $("save").onclick = save;
  $("show").onclick = () => {
    $("layer").value = "plan";
    map.update(run, selected);
    map.go("proposal");
    $("viewer").scrollIntoView({ block: "nearest" });
  };
  window.addEventListener("hashchange", restore);
  restore();
  $("loading").hidden = true;
  for (const id of ["save", "reset", "rank", "send", "show"]) $(id).disabled = false;
}
start().catch((e) => {
  console.error(e);
  $("loading").textContent = "Map failed to load. Reload the page or open the Linden example.";
});

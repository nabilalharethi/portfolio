import { elevation, camera, renderer } from "./model.mjs";
import { streetMap } from "./streets.mjs";
const $ = (n) => document.getElementById(n);
const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
export function setupMap(data, blocks, grid, study, onSite) {
  let canvas = $("canvas"),
    labels = $("labels"),
    ctx = labels.getContext("2d");
  const z = elevation(grid),
    ground = streetMap(data, blocks, study);
  let gl;
  try {
    gl = renderer(canvas, blocks, z, ground.trees);
  } catch {
    const fallbackCanvas = canvas.cloneNode();
    canvas.replaceWith(fallbackCanvas);
    canvas = fallbackCanvas;
  }
  const fallback = !gl && canvas.getContext("2d");
  if (!gl) {
    for (const id of ["flat", "left", "right", "north"]) $(id).disabled = true;
    $("flat").textContent = "2D";
  }
  const base = document.createElement("canvas"),
    local = document.createElement("canvas");
  let state,
    site,
    walk = null,
    origin = null,
    cam,
    w,
    h,
    dpr,
    frame = 0,
    lastPatch = null,
    timer;
  const c = { x: 5000, y: 5000, angle: 0, tilt: 0, span: 3000 };
  const xy = (n) => [data.nodes[n * 2], data.nodes[n * 2 + 1]];
  const tips = "Drag to pan · Shift + drag to rotate · Click a street for a route";
  const initTip = () => {
    $("tip").textContent = !gl
      ? "2D fallback · Select a street for a walk"
      : innerWidth < 781
        ? "Tap a street for a walk · Pinch to zoom"
        : tips;
  };
  const presets = () => ({
    centre: [5170, 4980, 2170, 0.98, -0.21],
    all: [5000, 5000, 10600, 0.24, 0],
    proposal: [...xy(site.list.find((s) => s.code.length === 1).n), 1800, 0.9, -0.15],
    cathedral: [5540, 5240, 425, 1.06, -0.88],
    castle: [6888, 7505, 450, 1.02, -0.45],
    library: [4846, 4902, 800, 0.97, 0.32],
    north: [4667, 1630, 1750, 0.9, 0.13],
  });
  function resize() {
    const s = $("stage");
    w = s.clientWidth;
    h = s.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(2, Math.max(1, window.devicePixelRatio));
    for (const a of [canvas, labels]) {
      a.width = Math.round(w * dpr);
      a.height = Math.round(h * dpr);
    }
    schedule(true);
  }
  function go(name) {
    const [x, y, width, tilt, angle] = presets()[name];
    c.x = x;
    c.y = y;
    c.span =
      name === "all" ? width * Math.max(1, w / h) : width * Math.min(1, Math.max(0.62, w / h));
    c.angle = gl ? angle : 0;
    c.tilt = gl ? tilt : 0;
    $("view").value = name;
    schedule(true);
  }
  let targets = [];
  function annotate() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const covered = [];
    function text(label, x, y, color, font, required = false) {
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const length = ctx.measureText(label).width + 11;
      if (
        !required &&
        (x < length * 0.5 ||
          y < 50 ||
          x > w - length * 0.5 ||
          y > h - 21 ||
          covered.some(([u, v, l]) => Math.abs(u - x) < (l + length) / 2 && Math.abs(v - y) < 23))
      )
        return;
      ctx.lineWidth = 3.4;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(255,255,255,.92)";
      ctx.strokeText(label, x, y);
      ctx.fillStyle = color;
      ctx.fillText(label, x, y);
      covered.push([x, y, length]);
    }
    function pin(x, y, color, label, letter) {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 20);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      if (letter) ctx.arc(x, y - 22, 10, 0, 2 * Math.PI);
      else ctx.rect(x - 7.5, y - 26, 15, 15);
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.stroke();
      if (letter) {
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "white";
        ctx.fillText(letter, x, y - 21);
      }
      if (label) text(label, x, y - 41, color, "bold 13px Arial", true);
      covered.push([x, y - 19, 25]);
    }
    targets = [];
    const layer = $("layer").value;
    if (layer !== "plain" && layer !== "pop") {
      for (const s of study.sites) {
        const isNew = s.code.length === 1;
        const [a, b] = xy(s.n),
          [x, y] = cam.project(a, b);
        if (x < 0 || x > w || y < 0 || y > h + 30) continue;
        if (isNew && layer === "today") continue;
        if (isNew && !site.key.includes(s.code)) {
          if (c.span < 1000) continue;
          targets.push([x, y, s]);
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, 2 * Math.PI);
          ctx.fillStyle = "white";
          ctx.fill();
          ctx.strokeStyle = "#5c6363";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "bold 10px Arial";
          ctx.fillStyle = "#333";
          ctx.fillText(s.code, x, y);
          covered.push([x, y, 18]);
          continue;
        }
        const closed = s.code === state.plan.closed && layer === "plan";
        pin(
          x,
          y,
          closed ? "#a03816" : isNew ? "#154cb0" : "#084b40",
          s.name + (closed ? " (closed)" : ""),
          isNew ? s.code : null,
        );
        if (isNew) targets.push([x, y - 20, s]);
      }
    }
    if (walk) {
      const [x, y] = cam.project(...xy(origin));
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#211a29";
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (layer === "pop") {
      for (const [x, y, pop] of data.cells)
        text(
          pop.toLocaleString("en-US"),
          ...cam.project(x + 500, y + 500),
          "#482262",
          "bold 12px Arial",
        );
    } else {
      for (const [name, x, y] of [
        ["Växjö domkyrka", 5542, 5244],
        ["Teleborgs slott", 6890, 7503],
        ["Växjö C", 5216, 5301],
        ["Stortorget", 5335, 5090],
        ["Smålands museum", 5228, 5452],
      ]) {
        if (c.span > 4200) continue;
        const [u, v] = cam.project(x, y, z(x, y) + (name.includes("domkyrka") ? 68 : 32));
        text(name, u, v - 10, "#363b39", "600 12px Arial");
      }
      for (const [name, x, y] of [
        ["Växjösjön", 5410, 6100],
        ["Trummen", 6630, 6920],
        ["Södra Bergundasjön", 3400, 8070],
        ["Norra Bergundasjön", 2200, 5810],
        ["Helgasjön", 1740, 700],
      ]) {
        text(name, ...cam.project(x, y), "#27536a", "italic 14px Georgia");
      }
      if (c.span > 1050)
        for (const [name, x, y] of data.names)
          if (!site.list.some((s) => s.name === name))
            text(name, ...cam.project(x, y), "#404740", "12px Arial");
    }
    const len =
      [10, 20, 50, 100, 200, 500, 1000, 2000]
        .filter((n) => n * cam.scale <= Math.min(w * 0.22, 115))
        .pop() || 10;
    $("scale").textContent = len >= 1000 ? len / 1000 + " km" : len + " m";
    $("scale").style.width = len * cam.scale + "px";
    $("north").firstElementChild.style.transform = "rotate(" + c.angle + "rad)";
    $("flat").textContent = c.tilt ? "2D" : gl ? "3D" : "2D";
  }
  function paint() {
    if (!w || !state) return;
    cam = camera(w, h, c, z, !gl);
    if (gl) gl.draw(c, cam, w, h);
    else {
      fallback.setTransform(
        dpr * cam.scale,
        0,
        0,
        dpr * cam.scale,
        dpr * (w / 2 - c.x * cam.scale),
        dpr * (h / 2 - c.y * cam.scale),
      );
      fallback.fillStyle = "#e9ece8";
      fallback.fillRect(-50000, -50000, 100000, 100000);
      fallback.drawImage(base, -400, -400, 10800, 10800);
      if (lastPatch) fallback.drawImage(local, ...lastPatch, lastPatch[2]);
    }
    annotate();
  }
  function surface(t, x, y, size, res) {
    ground(
      t,
      x,
      y,
      size,
      res,
      $("layer").value === "pop" ? "plain" : $("layer").value,
      site,
      state,
      $("layer").value === "pop" ? null : walk,
      $("layer").value === "pop",
    );
  }
  function detail() {
    if (c.span >= 4600 || !state) return;
    const size = Math.round(c.span * Math.max(1.7, (h / w) * 2.15));
    if (size > 8400) return;
    if (
      lastPatch &&
      Math.abs(lastPatch[2] - size) < size * 0.16 &&
      Math.hypot(lastPatch[0] + lastPatch[2] / 2 - c.x, lastPatch[1] + lastPatch[2] / 2 - c.y) <
        0.13 * size
    )
      return;
    lastPatch = [c.x - size / 2, c.y - size / 2, size];
    surface(local, ...lastPatch, w < 650 ? 1280 : 1920);
    gl?.texture(1, local);
    gl?.setPatch(lastPatch);
    paint();
  }
  function schedule(immediate = false) {
    clearTimeout(timer);
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    timer = setTimeout(detail, immediate ? 40 : 190);
  }
  function rebuild() {
    const layer = $("layer").value;
    $("legend").innerHTML =
      layer === "plain"
        ? "Approximate heights"
        : layer === "pop"
          ? "Residents per 1 km² · SCB 2025"
          : '<span><i class="swatch"></i>Existing access</span>' +
            (layer === "today"
              ? ""
              : '<span><i class="swatch new"></i>Gained</span>' +
                (site.minus > 0 ? '<span><i class="swatch lost"></i>Lost</span>' : ""));
    lastPatch = null;
    surface(base, -400, -400, 10800, w < 650 ? 1536 : 2048);
    if (gl) {
      gl.texture(0, base);
      if (local.width === 300) gl.texture(1, local);
      gl.setPatch([-20000, -20000, 1]);
    }
    schedule(true);
  }
  function updateRoute() {
    if (origin === null || $("layer").value === "pop" || $("layer").value === "plain") {
      walk = null;
      initTip();
      return;
    }
    walk = study.route($("layer").value === "today" ? state.existing.list : site.list, origin);
    const mins = walk.m / state.plan.speed;
    $("tip").innerHTML =
      `To ${walk.name} · ${Math.round(walk.m)} m · ${mins.toFixed(1)} min <button class="link">Clear</button>`;
    $("tip").querySelector("button").onclick = () => {
      origin = null;
      updateRoute();
      rebuild();
    };
  }
  function update(s, a) {
    state = s;
    site = a;
    updateRoute();
    rebuild();
  }
  function click(x, y) {
    const hit = targets.find(([u, v]) => Math.hypot(x - u, y - v) < 12);
    if (hit) {
      onSite(hit[2].code);
      return;
    }
    const [a, b] = cam.ground(x, y);
    if (a < -400 || a > 10400 || b < -400 || b > 10400) return;

    const n = study.nearestNode(a, b);
    if (Math.hypot(data.nodes[n * 2] - a, data.nodes[n * 2 + 1] - b) > 110) {
      $("tip").textContent = "Select a point closer to a mapped street.";
      return;
    }
    if ($("layer").value === "pop" || $("layer").value === "plain") $("layer").value = "plan";
    origin = n;
    updateRoute();
    rebuild();
  }
  function zoom(f, x = w / 2, y = h / 2) {
    if (!cam) return;
    const before = cam.ground(x, y);
    c.span = clamp(c.span * f, 300, Math.max(12900, (w / h) * 11500));
    const after = camera(w, h, c, z, !gl).ground(x, y);
    c.x = clamp(c.x + before[0] - after[0], 100, 9900);
    c.y = clamp(c.y + before[1] - after[1], 100, 9900);
    schedule();
  }
  function pan(dx, dy) {
    const [x, y] = cam.ground(w / 2 - dx, h / 2 - dy);
    c.x = clamp(x, 50, 9950);
    c.y = clamp(y, 50, 9950);
    schedule();
  }
  const contacts = new Map();
  let moved = false;
  function span() {
    const [a, b] = [...contacts.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  labels.oncontextmenu = (e) => e.preventDefault();
  labels.onpointerdown = (e) => {
    if (!cam) return;
    labels.setPointerCapture(e.pointerId);
    contacts.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      rotate: e.shiftKey || e.button === 2,
    });
    moved = contacts.size > 1;
  };
  labels.onpointermove = (e) => {
    const prev = contacts.get(e.pointerId);
    if (!prev) return;
    const old = contacts.size === 2 ? span() : 0,
      dx = e.clientX - prev.x,
      dy = e.clientY - prev.y;
    prev.x = e.clientX;
    prev.y = e.clientY;
    if (old) {
      zoom(old / Math.max(1, span()));
      return;
    }
    if (Math.hypot(prev.x - prev.startX, prev.y - prev.startY) > 4) moved = true;
    if (!moved) return;
    if (prev.rotate && gl) {
      c.angle += dx * 0.009;
      c.tilt = clamp(c.tilt + dy * 0.006, 0, 1.12);
      schedule();
    } else pan(dx, dy);
  };
  labels.onpointerup = (e) => {
    if (contacts.has(e.pointerId) && !moved) click(e.offsetX, e.offsetY);
    contacts.delete(e.pointerId);
  };
  labels.onpointercancel = (e) => contacts.delete(e.pointerId);
  labels.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(Math.exp(clamp(e.deltaY * 0.0018, -0.4, 0.4)), e.offsetX, e.offsetY);
    },
    { passive: false },
  );
  labels.onkeydown = (e) => {
    if (!cam) return;
    const fn = {
      ArrowLeft: () => pan(70, 0),
      ArrowRight: () => pan(-70, 0),
      ArrowUp: () => pan(0, 70),
      ArrowDown: () => pan(0, -70),
      Enter: () => click(w / 2, h / 2),
      "+": () => zoom(0.7),
      "-": () => zoom(1.4),
      q: () => $("left").click(),
      e: () => $("right").click(),
    }[e.key];
    if (fn) {
      fn();
      e.preventDefault();
    }
  };
  $("zoomIn").onclick = () => zoom(0.65);
  $("zoomOut").onclick = () => zoom(1.54);
  $("flat").onclick = () => {
    if (c.tilt) {
      c.tilt = 0;
      c.angle = 0;
    } else {
      c.tilt = 0.88;
      c.span = Math.min(c.span, 5200);
    }
    schedule();
  };
  for (const [id, d] of [
    ["left", -1],
    ["right", 1],
  ])
    $(id).onclick = () => {
      c.angle += d * 0.35;
      schedule();
    };
  $("north").onclick = () => {
    c.angle = 0;
    schedule();
  };
  $("view").onchange = () => go($("view").value);
  $("layer").onchange = () => {
    updateRoute();
    rebuild();
  };
  resize();
  new ResizeObserver(resize).observe($("stage"));
  function image() {
    paint();
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const g = out.getContext("2d");
    g.drawImage(canvas, 0, 0);
    g.drawImage(labels, 0, 0);
    return out.toDataURL("image/jpeg", 0.9);
  }
  return {
    go,
    update,
    image,
    clear() {
      origin = null;
      walk = null;
    },
    has3D: !!gl,
  };
}

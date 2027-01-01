// The same projected paths drive both the 3D terrain material and flat mode.
export function streetMap(data, blocks, study) {
  const xy = (n) => [data.nodes[n * 2], data.nodes[n * 2 + 1]];
  const lines = (parts, close) => {
    const p = new Path2D();
    for (const a of parts) {
      p.moveTo(a[0], a[1]);
      for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]);
      if (close) p.closePath();
    }
    return p;
  };
  const res = lines(data.land, true),
    parks = lines(data.parks, true),
    water = lines(data.water, true),
    rail = lines(data.rail, false);
  const streets = [0, 1, 2].map(() => new Path2D());
  for (const [a, b, , k] of data.links) {
    const line = streets[k];
    line.moveTo(...xy(a));
    line.lineTo(...xy(b));
  }
  let seed = 2178;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees = [];
  const mask = document.createElement("canvas");
  mask.width = mask.height = 2160;
  const temp = mask.getContext("2d");
  temp.scale(0.2, 0.2);
  temp.translate(400, 400);
  temp.fillStyle = "#633";
  temp.fill(parks, "evenodd");
  temp.fillStyle = "#416";
  temp.fill(res, "evenodd");
  temp.fillStyle = "#233";
  temp.fill(water, "evenodd");
  temp.strokeStyle = "#233";
  temp.lineWidth = 13;
  for (const road of streets) temp.stroke(road);
  for (const [, , , , pts] of blocks) {
    temp.beginPath();
    for (let i = 0; i < pts.length; i += 2) temp.lineTo(pts[i], pts[i + 1]);
    temp.closePath();
    temp.fill();
    temp.lineWidth = 7;
    temp.stroke();
  }

  const pixels = temp.getImageData(0, 0, 2160, 2160).data;
  for (let i = 0; i < 700000; i++) {
    const x = rand() * 10800 - 400,
      y = rand() * 10800 - 400;
    const n = pixels[4 * (Math.floor((x + 400) / 5) + 2160 * Math.floor((y + 400) / 5))];
    const dense = n === 102;
    if (dense || (n === 68 && rand() < 0.25) || (n === 0 && rand() < 0.095))
      trees.push([x, y, 3 + rand() * (dense ? 5 : 3), Math.floor(rand() * 5)]);
  }
  const choices = ["#779261", "#849f68", "#809862", "#6e8962", "#91a673"];
  const cached = new WeakMap();
  function surface(target, x, y, size, px, show, curr, studyResult, route, popGrid) {
    if (target.width !== px || target.height !== px) target.width = target.height = px;
    const g = target.getContext("2d", { alpha: false }),
      unit = size / px;
    const inside = (a, b) => a > x - 100 && a < x + size + 100 && b > y - 100 && b < y + size + 100;
    const fill = (p, c) => {
      g.fillStyle = c;
      g.fill(p, "evenodd");
    };
    const stroke = (p, c, w) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke(p);
    };
    g.resetTransform();
    const old = cached.get(target),
      id = [x, y, size, px].join(",");
    if (old?.id === id) {
      g.drawImage(old.texture, 0, 0);
      g.scale(1 / unit, 1 / unit);
      g.translate(-x, -y);
    } else {
      g.fillStyle = "#d8dec9";
      g.fillRect(0, 0, px, px);
      g.scale(1 / unit, 1 / unit);
      g.translate(-x, -y);
      g.lineJoin = "round";
      g.lineCap = "round";
      fill(res, "#e8e4d8");
      fill(parks, "#94ac7e");
      for (const [a, b, r, k] of trees) {
        if (!inside(a, b)) continue;
        if (unit > 3) {
          g.fillStyle = choices[k];
          g.fillRect(a - r, b - r, r * 2, r * 2);
          continue;
        }
        g.fillStyle = "rgba(34,58,43,.23)";
        g.beginPath();
        g.arc(a + 5, b + 3, r, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = choices[k];
        g.beginPath();
        g.arc(a, b, r, 0, Math.PI * 2);
        g.fill();
      }
      stroke(water, "#b5c3a5", 17);
      fill(water, "#87b8c5");
      stroke(water, "#79acb8", 5);
      stroke(rail, "#b6aea2", 7);
      stroke(rail, "#6b6962", 2);
      g.setLineDash([6, 7]);
      stroke(rail, "#eee9df", 1.3);
      g.setLineDash([]);
      for (let k = 0; k < 3; k++) {
        const w = [2.5, 5.3, 9][k];
        stroke(streets[k], "#acaca4", w + Math.max(1.7, unit * 0.7));
        stroke(streets[k], k === 0 ? "#f6f2e7" : "#fffdf9", w);
      }
      let shade = new Path2D(),
        roofs = new Path2D(),
        count = 0;
      function flush() {
        fill(shade, "rgba(39,44,52,.37)");
        stroke(roofs, "rgba(58,58,51,.13)", 3);
        fill(roofs, "#b4afa4");
        shade = new Path2D();
        roofs = new Path2D();
        count = 0;
      }
      for (const [a, b, dm, , pts, ends] of blocks) {
        if (!inside(a, b)) continue;
        if (++count > 120) flush();
        let start = 0;
        for (const n of ends) {
          for (const [p, dx, dy] of [
            [shade, dm * 0.065, dm * 0.043],
            [roofs, 0, 0],
          ]) {
            p.moveTo(pts[start * 2] + dx, pts[start * 2 + 1] + dy);
            for (let i = start + 1; i < n; i++) p.lineTo(pts[i * 2] + dx, pts[i * 2 + 1] + dy);
            p.closePath();
          }
          start = n;
        }
      }
      flush();
      const texture = old?.texture ?? document.createElement("canvas");
      texture.width = texture.height = px;
      texture.getContext("2d", { alpha: false }).drawImage(target, 0, 0);
      cached.set(target, { id, texture });
    }
    if (popGrid) {
      for (const [a, b, pop] of data.cells) {
        g.fillStyle = "rgba(89,52,124," + (0.05 + 0.38 * Math.sqrt(pop / 7204)) + ")";
        g.fillRect(a, b, 1000, 1000);
        g.strokeStyle = "#604678";
        g.lineWidth = 1.2 * unit;
        g.strokeRect(a, b, 1000, 1000);
      }
    }
    if (show !== "plain") {
      const paths = [new Path2D(), new Path2D(), new Path2D()];
      const limit = studyResult.budget;
      const before = studyResult.existing.list,
        now = curr.list;
      for (const [a, b, len] of data.links) {
        const [xa, ya] = xy(a),
          [xb, yb] = xy(b);
        if (!inside(xa, ya) && !inside(xb, yb)) continue;
        const marks = [0, 1];
        // Split each edge at the exact catchment threshold from both directions.
        const ds = [];
        for (const list of [before, now]) {
          const ma = study.nearest(list, a).dist[a],
            mb = study.nearest(list, b).dist[b];
          ds.push([ma, mb]);
          for (const q of [(limit - ma) / len, 1 - (limit - mb) / len])
            if (q > 0 && q < 1) marks.push(q);
        }
        marks.sort((a, b) => a - b);
        for (let i = 1; i < marks.length; i++) {
          const l = marks[i - 1],
            r = marks[i],
            m = (l + r) / 2;
          const [cur, pro] = ds.map(([u, v]) => Math.min(u + len * m, v + len * (1 - m)) <= limit);
          const k = show === "today" ? (cur ? 0 : -1) : pro ? (cur ? 0 : 1) : cur ? 2 : -1;
          if (k === -1 || l === r) continue;
          paths[k].moveTo(xa + (xb - xa) * l, ya + (yb - ya) * l);
          paths[k].lineTo(xa + (xb - xa) * r, ya + (yb - ya) * r);
        }
      }
      for (let i = 0; i < 3; i++) {
        const width = Math.min(11, Math.max(3, unit * 2.7));
        stroke(paths[i], ["#198069", "#185ada", "#c3441c"][i], width);
      }
    }
    if (route) {
      const p = lines([route.path.flatMap(xy)], false);
      const width = Math.max(6, unit * 5);
      stroke(p, "#fff", width * 1.7);
      stroke(p, "#27172e", width);
    }
    return target;
  }
  surface.trees = trees;
  return surface;
}

// North-up SWEREF coordinates in metres, with positive y towards the south.
// Geometry is kept in local tiles so camera motion never rebuilds the city.
export function elevation(grid) {
  return (x, y) => {
    const u = Math.max(0, Math.min(268.99, (x + 380) / 40)),
      v = Math.max(0, Math.min(268.99, (y + 380) / 40));
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j,
      n = j * 270 + i;
    return (
      ((1 - b) * ((1 - a) * grid[n] + a * grid[n + 1]) +
        b * ((1 - a) * grid[n + 270] + a * grid[n + 271])) /
        10 -
      160
    );
  };
}
export function camera(w, h, c, height, flat = false) {
  const scale = w / c.span,
    co = Math.cos(c.angle),
    si = Math.sin(c.angle),
    ct = Math.cos(c.tilt),
    st = Math.sin(c.tilt);
  const z0 = height(c.x, c.y),
    dist = (c.span * 2.35) / Math.max(0.4, Math.min(1, w / h));
  const k = flat ? 0 : 1 / dist;
  function project(x, y, z = height(x, y)) {
    const u = co * (x - c.x) - si * (y - c.y),
      v = si * (x - c.x) + co * (y - c.y),
      dz = z - z0;
    const f = scale / (1 - k * (v * st + dz * ct));
    return [w / 2 + u * f, h / 2 + (v * ct - dz * st) * f];
  }
  function ground(px, py) {
    const X = (px - w / 2) / scale,
      Y = (py - h / 2) / scale;
    let dz = 0,
      x,
      y;
    for (let i = 0; i < 5; i++) {
      const v = (Y * (1 - k * ct * dz) + dz * st) / (ct + Y * k * st),
        u = X * (1 - k * (v * st + dz * ct));
      x = c.x + co * u + si * v;
      y = c.y - si * u + co * v;
      dz = flat ? 0 : height(x, y) - z0;
    }
    return [x, y];
  }
  return { project, ground, co, si, ct, st, k, z0, scale };
}
function geometry() {
  let array = new Float32Array(9 * 8192),
    i = 0;
  function vertex(x, y, z, col, lit, u = 0, v = 0, kind = 1) {
    if (i + 9 > array.length) {
      const a = new Float32Array(array.length * 2);
      a.set(array);
      array = a;
    }
    array[i++] = x;
    array[i++] = y;
    array[i++] = z;
    array[i++] = ((col >> 16) * lit) / 255;
    array[i++] = (((col >> 8) & 255) * lit) / 255;
    array[i++] = ((col & 255) * lit) / 255;
    array[i++] = u;
    array[i++] = v;
    array[i++] = kind;
  }
  return { vertex, get: () => array.subarray(0, i) };
}
function tile(blocks, z) {
  const { vertex: v, get } = geometry();
  function top(p, t, rgb, lit = 1) {
    for (const [x, y] of p) v(x, y, t, rgb, lit);
  }
  function wall(x, y, u, w, b, t, color, windows = true, sign = 1) {
    const len = Math.hypot(u - x, w - y) || 1;
    let lum = 0.82 + ((0.17 * ((u - x) * 0.47 - (w - y) * 0.88)) / len) * sign;
    const kind = windows ? 2 : 1,
      wide = Math.max(1, Math.round(len / 3.6)),
      hi = Math.max(1, Math.round((t - b) / 3.3));
    v(x, y, t, color, lum, 0, 0, kind);
    v(u, w, t, color, lum, wide, 0, kind);
    v(u, w, b, color, lum * 0.7, wide, hi, kind);
    v(x, y, t, color, lum, 0, 0, kind);
    v(x, y, b, color, lum * 0.7, 0, hi, kind);
    v(u, w, b, color, lum * 0.7, wide, hi, kind);
  }
  function turret(x, y, r, b, shoulder, summit, wallColor, roof, n = 8) {
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        a1 = ((i + 1) * Math.PI * 2) / n;
      const x1 = x + r * Math.cos(a),
        y1 = y + r * Math.sin(a),
        x2 = x + r * Math.cos(a1),
        y2 = y + r * Math.sin(a1);
      wall(x1, y1, x2, y2, b, shoulder, wallColor, false);
      const l = 0.84 - 0.3 * Math.cos(a + 0.6);
      top(
        [
          [x1, y1],
          [x2, y2],
        ],
        shoulder,
        roof,
        l,
      );
      v(x, y, summit, roof, l);
    }
  }
  function ridge(A, B, C, D, h, peak, col) {
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const p = mid(A, B),
      q = mid(C, D);
    for (const [s, t, m, n, r] of [
      [A, D, p, q, 0.84],
      [C, B, q, p, 1.08],
    ]) {
      top([s, t], h, col, r);
      top([m], peak, col, r);
      top([m, n], peak, col, r);
      top([t], h, col, r);
    }
    top([A, B], h, col);
    top([p], peak, col);
    top([C, D], h, col);
    top([q], peak, col);
  }
  for (const [x, y, dm, s, pts, ends, tris] of blocks) {
    const seed = Math.abs(Math.sin(x * 9.39 + y * 7.33) * 1728) % 1;
    const h = dm / 10,
      base = z(x, y),
      t = base + h;
    const r =
      s === 4
        ? 0x606666
        : s === 1
          ? 0x564f49
          : s === 2
            ? 0x47535d
            : s === 3
              ? 0x526d65
              : h > 9
                ? [0x878a88, 0x646e73, 0x9b9790, 0x985e48, 0xb9b5ac][Math.floor(seed * 5)]
                : [0x9c5037, 0xb86343, 0x724b41, 0x4d565a, 0x747573, 0xc17b59][
                    Math.floor(seed * 6)
                  ];
    const color =
      s === 4
        ? 0x9cadab
        : s === 1
          ? 0xcc694d
          : s === 2
            ? 0xead8ae
            : [0xf5ebd7, 0xe4c191, 0xeeeeeb, 0xd78e6a, 0xf2e5cc, 0xe9d2b7][
                Math.floor(seed * 29) % 6
              ];
    let start = 0;
    for (const end of ends) {
      for (let i = start; i < end; i++) {
        const j = i === end - 1 ? start : i + 1;
        wall(
          pts[2 * i],
          pts[2 * i + 1],
          pts[2 * j],
          pts[2 * j + 1],
          base - 3,
          t,
          color,
          h > 4 && s !== 1,
        );
      }
      start = end;
    }
    for (const k of tris) v(pts[k * 2], pts[2 * k + 1], t, r, 1);
    if (pts.length === 8 && h < 10 && h > 4 && seed < 0.92) {
      let a = Array.from({ length: 4 }, (_, i) => pts.slice(i * 2, i * 2 + 2));
      const side = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (side(a[0], a[1]) > side(a[1], a[2])) a.push(a.shift());
      if (side(a[0], a[1]) < 21) ridge(...a, t, t + Math.min(3.2, side(a[0], a[1]) * 0.28), r);
    }
    if (s === 1) {
      ridge([5523, 5228], [5523, 5260], [5569, 5263], [5569, 5230], t, t + 10, 0x545450);
      for (const ty of [5237, 5252]) {
        turret(5529, ty, 8.6, t, base + 32, base + 35, 0xd27050, 0x375850, 4);
        turret(5529, ty, 6.6, base + 32, base + 35, base + 63, 0x527a71, 0x385d58);
      }
      for (let i = 0; i < 5; i++) {
        const x = 5538 + 6 * i;
        wall(
          x,
          5262 + 0.065 * (x - 5545),
          x + 2.6,
          5262.2 + 0.065 * (x - 5545),
          t - 12,
          t - 4,
          0x384849,
          false,
        );
        wall(
          x - 1,
          5263 + 0.065 * (x - 5545),
          x - 0.3,
          5263 + 0.065 * (x - 5545),
          base,
          t + 1,
          0xedd3a6,
          false,
        );
      }
      for (const ty of [5237, 5252]) {
        turret(5529, ty, 1, base + 62, base + 63, base + 66, 0xe7b549, 0xebca6a);
      }
    } else if (s === 2) {
      turret(6886, 7493, 5, t - 5, t + 7, t + 16, color, r);
      turret(6898, 7510, 4, t - 5, t + 4, t + 11, color, r);
      turret(6888, 7509, 5.5, t - 4, t + 10, t + 24, color, r, 4);
    } else if (s === 4) {
      for (let j = 0; j < 4; j++) {
        const x = 5174 + j * 26;
        ridge(
          [x, 5283 + j * 3],
          [x + 26, 5286 + j * 3],
          [x + 23, 5311 + j * 3],
          [x - 3, 5308 + j * 3],
          t,
          t + 6,
          0x9a7850,
        );
      }
    } else if (s === 3) turret(4821, 4900, 14, t, t + 2, t + 3, 0x588380, 0x688d87, 24);
  }
  return get();
}
const vs = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 color;
layout(location=2) in vec3 data;
uniform vec3 center;
uniform vec4 turn;
uniform vec3 scal;
uniform float pixels;
out vec3 rgb;
out vec2 uv;
out float kind;
out float fog;
void main(){
 vec3 d=position-center;
 vec2 p=vec2(dot(d.xy,turn.xy*vec2(1.,-1.)),dot(d.xy,turn.yx));
 float depth=p.y*turn.w+d.z*turn.z;
 float denom=1.-scal.z*depth;
 gl_Position=vec4(p.x*scal.x,(d.z*turn.w-p.y*turn.z)*scal.y,-.32*scal.z*depth,denom);
 gl_PointSize=clamp(data.x*pixels/denom,1.,180.);
 rgb=color;uv=data.xy;kind=data.z;
 fog=clamp(-depth*scal.z*.32,0.,.20);
}`;
const fs = `#version 300 es
precision highp float;
in vec3 rgb;
in vec2 uv;
in float kind;
in float fog;
uniform sampler2D basemap;
uniform sampler2D detail;
uniform vec3 region;
out vec4 outColor;
void main(){
 vec3 c=rgb;
 if(kind<.5){
   vec2 local=(uv-region.xy)/region.z;
   vec3 base=texture(basemap,(uv+400.)/10800.).rgb;
   vec3 finer=texture(detail,local).rgb;
   vec2 weight=smoothstep(vec2(0.),vec2(.035),min(local,1.-local));
   c*=mix(base,finer,weight.x*weight.y);
   c+=.018*(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.233)))*43758.54)-.5);
 }else if(kind>2.5){
    vec2 p=gl_PointCoord*2.-1.;
    float fleck=fract(sin(dot(floor(gl_PointCoord*uv.y),vec2(57.34,81.79)))*764.31);
    float l=dot(p,p);if(l>.85+.2*fleck)discard;
    c*=clamp(.97-.31*p.x-.21*p.y-.27*l+fleck*.19,.48,1.31);
 }else if(kind>1.5){
    vec2 win=abs(fract(uv)-.5);
    float pane=(1.-smoothstep(.15,.21,win.x))*(1.-smoothstep(.21,.26,win.y));
    c=mix(c,vec3(.21,.28,.32),pane*.8*(1.-smoothstep(.25,1.5,fwidth(uv.x))));
 }
 outColor=vec4(mix(c,vec3(.87,.9,.93),fog),1.);
}`;
function program(gl) {
  const pg = gl.createProgram();
  function attach(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(pg, s);
  }
  attach(gl.VERTEX_SHADER, vs);
  attach(gl.FRAGMENT_SHADER, fs);
  gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pg));
  gl.useProgram(pg);
  return (name) => gl.getUniformLocation(pg, name);
}
export function renderer(canvas, blocks, z, trees) {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const loc = program(gl);
  gl.clearColor(0.92, 0.93, 0.91, 1);
  gl.enable(gl.DEPTH_TEST);
  const buffers = new Map();
  function upload(array) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
    return { buf, n: array.length / 9 };
  }
  for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
  function paint({ buf, n }, mode = gl.TRIANGLES) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, 12 * i);
    gl.drawArrays(mode, 0, n);
  }
  const mesh = geometry();
  function ground(x, y) {
    const lum = 1 + (z(x + 38, y) - z(x - 38, y) + z(x, y + 38) - z(x, y - 38)) * 0.008;
    mesh.vertex(x, y, z(x, y), 0xffffff, lum, x, y, 0);
  }
  for (let x = -400; x < 10400; x += 40)
    for (let y = -400; y < 10400; y += 40) {
      ground(x, y);
      ground(x + 40, y);
      ground(x + 40, y + 40);
      ground(x, y);
      ground(x + 40, y + 40);
      ground(x, y + 40);
    }
  const soil = upload(mesh.get());
  const foliage = geometry();
  for (const [x, y, r, k] of trees) {
    const col = [0x638445, 0x809952, 0x78914d, 0x52754a, 0x93a95e][k];
    foliage.vertex(x, y, z(x, y) + r * 1.12, col, 1, r * 2, r * 3, 3);
  }
  const leaves = upload(foliage.get());
  const tileSet = new Map();
  for (const b of blocks) {
    const x = Math.floor(b[0] / 400) * 400 + 200,
      y = Math.floor(b[1] / 400) * 400 + 200,
      k = x + 20000 * y;
    if (!tileSet.has(k)) tileSet.set(k, { x, y, items: [] });
    tileSet.get(k).items.push(b);
  }
  const textures = [gl.createTexture(), gl.createTexture()];
  function texture(index, canvas) {
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, textures[index]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(loc(index ? "detail" : "basemap"), index);
  }
  let region = [-20000, -20000, 1];
  function draw(c, cam, w, h) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(loc("pixels"), canvas.width / c.span);
    gl.uniform3f(loc("center"), c.x, c.y, cam.z0);
    gl.uniform4f(loc("turn"), cam.co, cam.si, cam.ct, cam.st);
    gl.uniform3f(loc("scal"), 2 / c.span, (2 * w) / h / c.span, cam.k);
    gl.uniform3fv(loc("region"), region);
    paint(soil);
    if (c.tilt === 0 || c.span > 7100) return;
    for (const [id, t] of tileSet) {
      const [u, v] = cam.project(t.x, t.y),
        margin = cam.scale * 650;
      if (
        u < -margin ||
        v < -margin ||
        u > w + margin ||
        v > h + margin ||
        Math.hypot(t.x - c.x, t.y - c.y) > c.span * (1.9 + h / w)
      )
        continue;
      if (!buffers.has(id)) buffers.set(id, upload(tile(t.items, z)));
      paint(buffers.get(id));
    }
    paint(leaves, gl.POINTS);
  }
  return { draw, texture, setPatch: (p) => (region = p) };
}

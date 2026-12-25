/* Live preview: the real UBVFX render engine (WebAssembly) on two short clips. What you see here is what the timeline renders. */
(function () {
  var E = window.UVFX = { ready: false, list: [], byId: {}, W: 320, H: 180, FPS: 25 }, x, A = [], B = [];
  function b64(s) { var b = atob(s), n = b.length, u = new Uint8Array(n); while (n--) u[n] = b.charCodeAt(n); return u; }
  function img(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function cut(im, n, cols) { var c = document.createElement("canvas"), g, o = [], i; c.width = E.W; c.height = E.H; g = c.getContext("2d", { willReadFrequently: true }); for (i = 0; i < n; i++) { g.drawImage(im, (i % cols) * 320, Math.floor(i / cols) * 180, 320, 180, 0, 0, E.W, E.H); o.push(g.getImageData(0, 0, E.W, E.H).data); } return o; }
  function str(p) { var m = new Uint8Array(x.memory.buffer), s = ""; while (m[p]) s += String.fromCharCode(m[p++]); return s; }
  E.CATS = ["Flash", "Zoom", "Whip", "Spin", "Warp", "Wipe", "Impact", "Look"];
  E.load = function () {
    var nop = new Proxy({}, { get: function () { return function () { return 0; }; } });
    return WebAssembly.instantiate(b64(window.UVFX_WASM), { wasi_snapshot_preview1: nop, env: nop }).catch(function () { return WebAssembly.instantiate(b64(window.UVFX_WASM_BASE), { wasi_snapshot_preview1: nop, env: nop }); }).then(function (r) {
      x = r.instance.exports; if (x._initialize) x._initialize(); var n = x.uv_count(), i, d;
      for (i = 0; i < n; i++) { d = { fx: i + 1, id: str(x.uv_id(i)), name: str(x.uv_name(i)), cat: x.uv_num(i, 0), pre: x.uv_num(i, 1), post: x.uv_num(i, 2), cut: !!x.uv_num(i, 10), v: { shake: x.uv_num(i, 3), flash: x.uv_num(i, 4), glow: x.uv_num(i, 5), rgb: x.uv_num(i, 6), grain: x.uv_num(i, 7), angle: x.uv_num(i, 8), color: x.uv_num(i, 9), intensity: 100, snap: 50, blur: 50, cx: 50, cy: 50, edge: 1, seed: 1, ei: 1, ix1: .5, iy1: 0, ix2: .75, iy2: 0, eo: 1, ox1: .25, oy1: 1, ox2: .5, oy2: 1, flip: 1 } }; d.look = d.cat === 7; E.list.push(d); E.byId[d.id] = d; }
      return Promise.all([img(window.UVFX_CLIPS[0]), img(window.UVFX_CLIPS[1])]);
    }).then(function (r) { A = cut(r[0], 13, 8); B = cut(r[1], 31, 8); E.ready = true; });
  };
  E.setClips = function (a, b) { A = a; B = b; };                                            // other preview pictures: frames of 320 x 180, RGBA
  E.ease = function () { return x.uv_ease.apply(null, arguments); };
  E.frames = function (d, speed, fps) { var k = fps * 100 / speed; return { pre: d.look ? 0 : Math.max(1, Math.round(d.pre * k)), post: Math.max(1, Math.round(d.post * k)) }; };
  // f = frame relative to the hit; out = ImageData-sized canvas context of any size (rendered at its own size, max 480 px)
  E.draw = function (ctx, d, v, f, fr) {
    var w = ctx.canvas.width, h = ctx.canvas.height, src, i, P, dP; if (d.cut && f < 0) src = A[Math.max(0, A.length - 1 + Math.max(f + 1, 1 - A.length))]; else { i = d.cut ? f : f + fr.pre; i = Math.abs(i) % (2 * B.length - 2); src = B[i < B.length ? i : 2 * B.length - 2 - i]; }
    var p = x.uv_alloc(w, h), m = new Uint8ClampedArray(x.memory.buffer, p, w * h * 4), X, Y, a, b; if (w === E.W && h === E.H) m.set(src); else { var sx = E.W / w, sy = E.H / h; if (w > E.W) { for (Y = 0, a = 0; Y < h; Y++) { var fy = Math.max(0, (Y + .5) * sy - .5), y0 = fy | 0, y1 = Math.min(E.H - 1, y0 + 1), wy = fy - y0; for (X = 0; X < w; X++) { var fx = Math.max(0, (X + .5) * sx - .5), x0 = fx | 0, x1 = Math.min(E.W - 1, x0 + 1), wx = fx - x0, p0 = (y0 * E.W + x0) * 4, p1 = (y0 * E.W + x1) * 4, p2 = (y1 * E.W + x0) * 4, p3 = (y1 * E.W + x1) * 4, u0 = (1 - wx) * (1 - wy), u1 = wx * (1 - wy), u2 = (1 - wx) * wy, u3 = wx * wy; m[a] = src[p0] * u0 + src[p1] * u1 + src[p2] * u2 + src[p3] * u3; m[a + 1] = src[p0 + 1] * u0 + src[p1 + 1] * u1 + src[p2 + 1] * u2 + src[p3 + 1] * u3; m[a + 2] = src[p0 + 2] * u0 + src[p1 + 2] * u1 + src[p2 + 2] * u2 + src[p3 + 2] * u3; m[a + 3] = 255; a += 4; } } } else for (Y = 0, a = 0; Y < h; Y++) for (X = 0; X < w; X++) { b = ((Y * sy | 0) * E.W + (X * sx | 0)) * 4; m[a++] = src[b]; m[a++] = src[b + 1]; m[a++] = src[b + 2]; m[a++] = 255; } }
    if (d.look) { P = 0; dP = .02; } else { P = f < 0 ? f / fr.pre : f / fr.post; dP = f < 0 ? 1 / fr.pre : 1 / fr.post; }
    if (P >= -1 && P < 1) x.uv_render(d.fx, P, dP, f + fr.pre, (f + fr.pre) / E.FPS, v.intensity, v.snap, v.blur, v.shake, v.flash, v.glow, v.rgb, v.grain, v.angle, v.color, v.cx / 100, v.cy / 100, v.edge, v.seed, v.ei, v.ix1, v.iy1, v.ix2, v.iy2, v.eo, v.ox1, v.oy1, v.ox2, v.oy2, (v.flip || 1) - 1);
    m = new Uint8ClampedArray(x.memory.buffer, p, w * h * 4); ctx.putImageData(new ImageData(new Uint8ClampedArray(m), w, h), 0, 0);
  };
})();

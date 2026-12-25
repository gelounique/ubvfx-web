/* Beat finder: listens to the song (mono samples) and returns tempo, beats, bars and the strongest hits. No library, runs in the panel. */
(function (root) {
  "use strict";
  function fft(re, im) { var n = re.length, i, j, k, l; for (i = 1, j = 0; i < n; i++) { k = n >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { var a = re[i]; re[i] = re[j]; re[j] = a; a = im[i]; im[i] = im[j]; im[j] = a; } }
    for (l = 2; l <= n; l <<= 1) { var w = -2 * Math.PI / l, cr = Math.cos(w), ci = Math.sin(w), h = l >> 1; for (i = 0; i < n; i += l) { var x = 1, y = 0; for (k = 0; k < h; k++) { var p = i + k, q = p + h, tr = re[q] * x - im[q] * y, ti = re[q] * y + im[q] * x; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; var nx = x * cr - y * ci; y = x * ci + y * cr; x = nx; } } } }
  // onset strength at ~100 frames per second, all bands and the bass alone
  function onsets(x, sr) {
    var dec = Math.max(1, Math.round(sr / 22050)), r = sr / dec, N = 1024, hop = Math.round(r / 100), n = Math.floor(x.length / dec), i, b, f, F = Math.max(0, Math.floor((n - N) / hop)), re = new Float64Array(N), im = new Float64Array(N), win = new Float64Array(N), edge = [], NB = 26, prev = new Float64Array(NB), all = new Float32Array(F), low = new Float32Array(F), en = new Float32Array(F);
    for (i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); for (b = 0; b <= NB; b++) edge.push(Math.max(b + 1, Math.round(35 * Math.pow(9500 / 35, b / NB) * N / r)));
    for (f = 0; f < F; f++) { for (i = 0; i < N; i++) { var s = 0, k = (f * hop + i) * dec; for (b = 0; b < dec; b++) s += x[k + b]; re[i] = s / dec * win[i]; im[i] = 0; } fft(re, im); var A = 0, L = 0, E = 0; for (b = 0; b < NB; b++) { var m = 0, c = Math.max(1, edge[b + 1] - edge[b]); for (i = edge[b]; i < edge[b] + c; i++) m += re[i] * re[i] + im[i] * im[i]; E += m; var g = Math.log(1 + 40 * Math.sqrt(m / c)), d = g - prev[b]; prev[b] = g; if (d > 0) { A += d; if (b < 7) L += d; } } if (f) { all[f] = A / NB; low[f] = L / 7; } en[f] = Math.sqrt(E); }
    return { fps: r / hop, off: N / 2 / r + .0092, all: all, low: low, en: en };                  // time of frame f = f / fps + off
  }
  function norm(a, w) { var n = a.length, o = new Float32Array(n), s = 0, q = 0, i, c = 0, mx = 0; for (i = 0; i < Math.min(n, w); i++) { s += a[i]; c++; } for (i = 0; i < n; i++) { if (i + w < n) { s += a[i + w]; c++; } if (i - w - 1 >= 0) { s -= a[i - w - 1]; c--; } o[i] = Math.max(0, a[i] - 1.15 * s / c); q += o[i] * o[i]; mx = Math.max(mx, a[i]); } q = Math.sqrt(q / n) || 1; for (i = 0; i < n; i++) o[i] = Math.min(5, o[i] / q); return o; }
  function comb(e, T, ph) { var s = 0, c = 0, t; for (t = ph; t < e.length - 2; t += T) { var i = t | 0, f = t - i; s += Math.max(e[i] * (1 - f) + e[i + 1] * f, i ? e[i - 1] * .7 : 0, e[i + 1] * .7); c++; } return c ? s / c : 0; }
  function analyse(x, sr) {
    var o = onsets(x, sr), fps = o.fps, a = norm(o.all, Math.round(fps * .6)), l = norm(o.low, Math.round(fps * .8)), n = a.length, e = new Float32Array(n), i, k; for (i = 0; i < n; i++) e[i] = a[i] + .8 * l[i]; if (n < fps * 2) return null;
    // tempo: spectrum of the onset curve over the whole song (songs from a DAW hold their tempo), harmonics vote with
    function mag(bpm) { var w = 2 * Math.PI * bpm / 60 / fps, c = Math.cos(w), s = Math.sin(w), x1 = 1, y1 = 0, R = 0, I = 0, j; for (j = 0; j < n; j++) { R += e[j] * x1; I += e[j] * y1; var q = x1 * c - y1 * s; y1 = x1 * s + y1 * c; x1 = q; } return Math.sqrt(R * R + I * I) / n; }
    var step = Math.max(.02, 60 / (n / fps) * .28), cache = {}, M = function (b) { var key = Math.round(b / step); return cache[key] === undefined ? (cache[key] = mag(key * step)) : cache[key]; }, best = [0, 0], b;
    for (b = 66; b <= 184; b += step) { var sc = (M(b) + .75 * M(2 * b) + .35 * M(4 * b) + .30 * M(b / 2) + .15 * M(b / 4)) * Math.exp(-.5 * Math.pow(Math.log(b / 112) / Math.LN2 / .55, 2)); if (sc > best[0]) best = [sc, b]; }
    var c0 = best[1], w = step; for (k = 0; k < 5; k++) { var bb = c0, bs = -1; for (i = -4; i <= 4; i++) { b = c0 + i * w / 4; var m2 = mag(b) + .75 * mag(2 * b) + .35 * mag(4 * b); if (m2 > bs) { bs = m2; bb = b; } } c0 = bb; w /= 3; } var bpm = c0, near = Math.round(bpm * 2) / 2; if (Math.abs(bpm - near) < Math.max(.05, step * .25)) bpm = near;
    // phase: where the grid collects most of the onsets, the bass decides between beat and off-beat
    var T = 60 / bpm * fps, ph = 0, ps = -1; for (i = 0; i < 96; i++) { b = i / 96 * T; var v = comb(a, T, b) + 1.5 * comb(l, T, b); if (v > ps) { ps = v; ph = b; } } for (k = T / 96, i = -6; i <= 6; i++) { b = ph + i * k / 6; if (b >= 0) { v = comb(a, T, b) + 1.5 * comb(l, T, b); if (v > ps) { ps = v; ph = b; } } }
    // bar: bass counts for a beat, a bright snare against it (that one sits on 2 and 4)
    var bar = 0, br = -99; for (i = 0; i < 4; i++) { v = comb(l, 4 * T, ph + i * T) - .7 * comb(a, 4 * T, ph + i * T); if (v > br + .04) { br = v; bar = i; } }
    var beats = [], t; for (t = ph; t < n; t += T) beats.push(t / fps + o.off); while (beats.length && beats[0] - 60 / bpm > -.02) { beats.unshift(Math.max(0, beats[0] - 60 / bpm)); bar = (bar + 1) % 4; }
    // hits: local peaks, pulled onto the beginning of the sound, sorted by strength
    var hits = [], gap = Math.round(fps * .11); for (i = 2; i < n - 2; i++) { if (e[i] < 1.4 || e[i] < e[i - 1] || e[i] <= e[i + 1]) continue; var top = true; for (k = Math.max(0, i - gap); k <= Math.min(n - 1, i + gap); k++) if (e[k] > e[i]) { top = false; break; } if (top) hits.push({ t: i / fps + o.off, s: e[i] + .6 * l[i] }); }
    var pts = 600, wave = [], W = n / pts, mx = 0; for (i = 0; i < pts; i++) { v = 0; for (k = Math.floor(i * W); k < Math.floor((i + 1) * W); k++) v = Math.max(v, o.en[k]); wave.push(v); mx = Math.max(mx, v); } for (i = 0; i < pts; i++) wave[i] = Math.sqrt(wave[i] / (mx || 1));
    return { bpm: Math.round(bpm * 100) / 100, beats: beats, bar: bar, hits: hits, wave: wave, len: x.length / sr };
  }
  // the grid the panel works with: tempo and first beat may be corrected by hand
  function grid(r, bpm, shift) { var o = [], p = 60 / bpm, t0 = r.beats[0] + shift, t; while (t0 - p > -.02) t0 -= p; for (t = t0; t < r.len; t += p) if (t > -.02) o.push(Math.max(0, t)); return o; }
  root.UBBeat = { analyse: analyse, grid: grid };
})(typeof window !== "undefined" ? window : module.exports);

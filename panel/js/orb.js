/* The UBVFX particle orb, small and live: a sphere of red particles with waves running over it (the same formula as brand/orb.py). hit() blows it apart, then it pulls itself together again. */
(function () {
  function h(i, s) { var v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); }
  var PAL = []; (function () { for (var i = 0; i < 40; i++) { var e = i / 39 * 2.6, r = 1 - Math.exp(-1.8 * e), g = 1 - Math.exp(-1.25 * (.055 * e + .36 * Math.pow(Math.max(e - .8, 0), 1.35))), b = 1 - Math.exp(-1.25 * (.085 * e + .27 * Math.pow(Math.max(e - .9, 0), 1.4))), m = Math.max(r, .001); PAL.push("rgba(" + (r / m * 255 | 0) + "," + (g / m * 255 | 0) + "," + (b / m * 255 | 0) + "," + m.toFixed(3) + ")"); } })();
  window.UBOrb = function (cv) {
    var g = cv.getContext("2d"), S = cv.width, tiny = S < 150, N = tiny ? 900 : 2600, P = [], i, on = true, last = 0, t = 7.3, burst = 0, spin = 0, to = 0, half = document.createElement("canvas"), hg = half.getContext("2d"), low = document.createElement("canvas"), lg = low.getContext("2d"), still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; half.width = half.height = Math.ceil(S / 2.5); low.width = low.height = Math.ceil(S / 6);
    for (i = 0; i < N; i++) { var y = 1 - 2 * (i + .5) / N, a = (i + .5) * 2.399963229728653, r = Math.sqrt(1 - y * y); P.push([Math.cos(a) * r, y, Math.sin(a) * r, h(i, 1), h(i, 2), h(i, 3)]); }
    function frame() {
      var c = S / 2, R = c * (tiny ? .60 : .56), an = .35 + t * .2 + spin, ca = Math.cos(an), sa = Math.sin(an), ct = Math.cos(.42), st = Math.sin(.42), sz = tiny ? S / 100 : S / 175; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, S, S); g.globalCompositeOperation = "lighter";
      for (i = 0; i < N; i++) {
        var q = P[i], x = q[0], y = q[1], z = q[2], A = 2.9 * x + 1.9 * y + .8 * t, B = 4.3 * y - 2.6 * z - .9 * t + 1.1, C = 3.7 * z + 3.1 * x + .6 * t + 2.3, a = .42 * Math.cos(A), b = .30 * Math.cos(B), d = .22 * Math.cos(C), gx = 2.9 * a + 3.1 * d, gy = 1.9 * a + 4.3 * b, gz = -2.6 * b + 3.7 * d, k = gx * x + gy * y + gz * z;
        x += .13 * (gx - k * x); y += .13 * (gy - k * y); z += .13 * (gz - k * z); k = 1 / Math.sqrt(x * x + y * y + z * z); x *= k; y *= k; z *= k;
        var f = .42 * Math.sin(2.9 * x + 1.9 * y + .8 * t) + .30 * Math.sin(4.3 * y - 2.6 * z - .9 * t + 1.1) + .22 * Math.sin(3.7 * z + 3.1 * x + .6 * t + 2.3), free = q[3] < .17, l = 0, rad = 1 + .10 * f + burst * (.12 + .8 * q[4] * q[4] * q[4]); if (free) { l = (q[4] + t * .06 * (.6 + q[5])) % 1; rad += .04 + .55 * Math.pow(l, 1.4); }
        var X = x * ca + z * sa, Z = z * ca - x * sa, Y = X * st + y * ct; X = X * ct - y * st; k = rad / (1 - .16 * Z * rad); var px = X * k, py = Y * k, rp = Math.sqrt(px * px + py * py), cl = Math.max(0, Math.min(1, (rp - .40) / .44)), rim = Math.pow(1 - Math.abs(Z), 1.6), cr = Math.max(0, Math.min(1, (f + .15) / .75)); cl *= cl * (3 - 2 * cl);
        var E = (.12 + 1.15 * rim + (Z > -.2 ? .55 * cr * cr : 0)) * (.55 + .45 * Z) * (.05 + .95 * cl) * (free ? .8 * (1 - l) : 1) * (.55 + .9 * q[5]) * (tiny ? 1.55 : 1.35), w = sz * (.7 + 1.5 * q[5] * q[5] * q[5] * q[5]) * (free ? .8 : 1); if (E < .03) continue; g.fillStyle = PAL[Math.min(39, E / 2.6 * 39 | 0)]; g.fillRect(c + px * R - w / 2, c + py * R - w / 2, w, w);
      }
      hg.globalCompositeOperation = lg.globalCompositeOperation = "copy"; hg.imageSmoothingQuality = lg.imageSmoothingQuality = g.imageSmoothingQuality = "high"; hg.drawImage(cv, 0, 0, half.width, half.width); lg.drawImage(half, 0, 0, low.width, low.width); g.drawImage(low, 0, 0, S, S); g.globalAlpha = .6; g.drawImage(half, 0, 0, S, S); g.globalAlpha = 1;      // bloom
    }
    function draw(now) { if (!on) return; requestAnimationFrame(draw); if (now - last < 33 || document.hidden || !cv.offsetParent) return; var dt = Math.min(.1, (now - last) / 1000); last = now; t += dt; burst *= Math.exp(-dt * 3.4); spin += (to - spin) * (1 - Math.exp(-dt * 5)); frame(); }
    if (still) frame(); else requestAnimationFrame(draw); return { hit: function () { burst = 1; to += 1.3; }, stop: function () { on = false; } };
  };
})();

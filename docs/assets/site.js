/* QuickCap website demos. Motion and layout numbers come from the app source
   (Shelf/ShelfItem.swift Metrics, Shelf/CardNode+Motion.swift, Capture/*). */
(function () {
"use strict";
var L = window.QC || {};
var PX = 2; // scene canvases are drawn at 2x, like a Retina display
var FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif';
var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function copy(s) { try { navigator.clipboard && navigator.clipboard.writeText(s); } catch (e) {} }

/* ---------- icons (drawn to match the SF Symbols the app uses) ---------- */
function ic(d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.7) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
var ICON = {
  xfill: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m8.6 8.6 6.8 6.8m0-6.8-6.8 6.8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  screen: ic('<rect x="3" y="5" width="18" height="14" rx="2.5"/><rect x="6" y="8" width="12" height="8" rx="1" fill="currentColor" stroke="none"/>'),
  window: ic('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18"/><circle cx="6" cy="7" r=".4" fill="currentColor"/><circle cx="8" cy="7" r=".4" fill="currentColor"/>'),
  area: ic('<rect x="3.5" y="5.5" width="17" height="13" rx="1.5" stroke-dasharray="2.6 2.4"/>'),
  scan: ic('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM13.5 13.5h1M15.5 15.5h.5"/>'),
  chev: ic('<path d="m6 9 6 6 6-6"/>', 2.6),
  arrow: ic('<path d="M7 17 17 7M9 7h8v8"/>'),
  rect: ic('<rect x="4" y="6" width="16" height="12" rx="2"/>'),
  pen: ic('<path d="M3.5 16c2.5-5 4.5-6 5-4s-1.5 5 .5 5 3-7 5.5-7-1 6 1 6 2-3 5-4"/>'),
  text: '<svg viewBox="0 0 24 24" fill="currentColor"><text x="12" y="17" text-anchor="middle" font-size="14" font-weight="600" font-family=\'-apple-system,sans-serif\'>Aa</text></svg>',
  hl: ic('<path d="m14.5 4.5 5 5-7.5 7.5H7v-5z"/><path d="M5 20h14"/>'),
  blur: ic('<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16" stroke-width="1"/><path d="M4.5 4.5h4.8v4.8H4.5zM14.7 4.5h4.8v4.8h-4.8zM9.3 9.3h5.4v5.4H9.3zM4.5 14.7h4.8v4.8H4.5zM14.7 14.7h4.8v4.8h-4.8z" fill="currentColor" stroke="none" opacity=".75"/>'),
  num: ic('<circle cx="12" cy="12" r="8.5"/><path d="M10.8 9.2 12.6 8v8"/>'),
  bg: ic('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><rect x="7" y="8" width="10" height="8" rx="1"/>'),
  undo: ic('<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H15a5 5 0 0 1 0 10h-3"/>'),
  pin: ic('<path d="M9 3.5h6M10 3.5v6l-3 3.5h10l-3-3.5v-6M12 13v7.5"/>'),
  pinfill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6v1.5h-1v5l3 3.5v1H7v-1l3-3.5v-5H9z"/><path d="M11.2 14h1.6l-.3 7h-1z"/></svg>',
  pencil: ic('<path d="M15 4.5 19.5 9 9 19.5H4.5V15z"/><path d="m13 6.5 4.5 4.5"/>'),
  copy: ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  ctext: ic('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 10h8M8 14h5"/>'),
  folder: ic('<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5H10l2 2h6.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
  trash: ic('<path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 12.5h9l1-12.5"/>', 2),
  check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 2.6),
  globe: ic('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>'),
  x: ic('<path d="m6 6 12 12M18 6 6 18"/>', 3),
  qc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"/><path d="M7.5 12h9" stroke-width="2.4"/></svg>'
};
var CLIP_SVG = '<svg class="clip" viewBox="0 0 12 24" aria-hidden="true"><defs><linearGradient id="qcTab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7c7c7"/><stop offset="1" stop-color="#8f8f8f"/></linearGradient></defs>' +
  '<circle cx="6" cy="3" r="2.6" fill="none" stroke="#66666b" stroke-width="1.4"/><path d="M6 5.6V17.5" stroke="#66666b" stroke-width="1.2" stroke-linecap="round"/>' +
  '<rect x="2.5" y="17" width="7" height="5.5" rx="1.6" fill="url(#qcTab)" stroke="rgba(77,77,77,.5)" stroke-width=".5"/><path d="M3.9 18h4.2" stroke="rgba(255,255,255,.55)" stroke-width=".5"/></svg>';

/* ---------- canvas drawing ---------- */
function canvas(w, hgt, px) { var c = document.createElement("canvas"); c.width = Math.round(w * px); c.height = Math.round(hgt * px); var x = c.getContext("2d"); x.scale(px, px); return { c: c, x: x, w: w, h: hgt }; }
function rr(x, a, b, w, hh, r) { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, hh, r); else x.rect(a, b, w, hh); }
function font(x, size, weight) { x.font = (weight || 400) + " " + size + "px " + FONT; }
function wallpaper(x, w, hgt) {
  var g = x.createLinearGradient(0, 0, w, hgt); g.addColorStop(0, "#a7bbd6"); g.addColorStop(1, "#e9d8c4");
  x.fillStyle = g; x.fillRect(0, 0, w, hgt);
  var r = x.createRadialGradient(w * .8, 0, 0, w * .8, 0, 420); r.addColorStop(0, "rgba(255,255,255,.28)"); r.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = r; x.fillRect(0, 0, w, hgt);
}
function menubar(x, w) {
  x.fillStyle = "rgba(255,255,255,.34)"; x.fillRect(0, 0, w, 26);
  x.fillStyle = "rgba(0,0,0,.86)"; font(x, 13, 700); x.textBaseline = "middle";
  x.fillText("Finder", 34, 13.5); font(x, 13, 400);
  var mx = 34 + x.measureText("Finder").width + 22;
  ["File", "Edit", "View", "Go", "Window", "Help"].forEach(function (s) { x.fillText(s, mx, 13.5); mx += x.measureText(s).width + 20; });
  // apple logo stand-in
  x.beginPath(); x.arc(17, 13.5, 5.5, 0, Math.PI * 2); x.fill();
  x.textAlign = "right"; x.fillText("Wed 24 Dec  9:41", w - 14, 13.5); x.textAlign = "left";
  // QuickCap menu bar icon
  var ix = w - 14 - x.measureText("Wed 24 Dec  9:41").width - 34;
  x.save(); x.translate(ix, 5); x.strokeStyle = "rgba(0,0,0,.86)"; x.lineWidth = 1.5; x.lineCap = "round";
  x.beginPath(); x.moveTo(1, 5.5); x.lineTo(1, 3); x.quadraticCurveTo(1, 1, 3, 1); x.lineTo(5.5, 1);
  x.moveTo(10.5, 1); x.lineTo(13, 1); x.quadraticCurveTo(15, 1, 15, 3); x.lineTo(15, 5.5);
  x.moveTo(15, 10.5); x.lineTo(15, 13); x.quadraticCurveTo(15, 15, 13, 15); x.lineTo(10.5, 15);
  x.moveTo(5.5, 15); x.lineTo(3, 15); x.quadraticCurveTo(1, 15, 1, 13); x.lineTo(1, 10.5);
  x.moveTo(4.5, 8); x.lineTo(11.5, 8); x.stroke(); x.restore();
  x.textBaseline = "alphabetic";
  return { x: ix - 5, y: 0, w: 26, h: 26 };
}
function lights(x, a, b) { [["#ff5f57"], ["#febc2e"], ["#28c840"]].forEach(function (c, i) { x.fillStyle = c[0]; x.beginPath(); x.arc(a + i * 20, b, 6, 0, Math.PI * 2); x.fill(); }); }
function windowFrame(x, r) {
  x.save(); x.shadowColor = "rgba(0,0,0,.22)"; x.shadowBlur = 28; x.shadowOffsetY = 8;
  rr(x, r.x, r.y, r.w, r.h, 10); x.fillStyle = "#fff"; x.fill(); x.restore();
  x.save(); rr(x, r.x + .25, r.y + .25, r.w - .5, r.h - .5, 10); x.strokeStyle = "rgba(0,0,0,.16)"; x.lineWidth = .5; x.stroke(); x.restore();
}
var BARS = [38, 55, 48, 72, 64, 92, 68];
function barsAt(x, a, b, w, hh, gap, rad) {
  var bw = (w - gap * (BARS.length - 1)) / BARS.length, out = [];
  BARS.forEach(function (v, i) {
    var bh = hh * v / 100, bx = a + i * (bw + gap), by = b + hh - bh;
    var g = x.createLinearGradient(0, by, 0, by + bh);
    if (i === 5) { g.addColorStop(0, "#ffc061"); g.addColorStop(1, "#f5901e"); } else { g.addColorStop(0, "#8fb1ff"); g.addColorStop(1, "#5b84f5"); }
    x.fillStyle = g; rr(x, bx, by, bw, bh, [rad, rad, 2, 2]); x.fill();
    out.push({ x: bx, y: by, w: bw, h: bh });
  });
  return out;
}
/* The "Weekly Overview" window. Returns snap rects and text lines (for Scan). */
function chartWindow(x, r) {
  var snaps = [r], lines = [];
  windowFrame(x, r);
  x.save(); rr(x, r.x, r.y, r.w, r.h, 10); x.clip();
  var sw = Math.round(r.w * .23);
  x.fillStyle = "#f3f3f6"; x.fillRect(r.x, r.y, sw, r.h);
  x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(r.x + sw, r.y, .5, r.h);
  lights(x, r.x + 20, r.y + 20);
  var items = [["Overview", "#3d7bf7"], ["Visitors", "#f0883e"], ["Revenue", "#3fb950"], ["Campaigns", "#a371f7"], ["Settings", "#8b8b93"]];
  items.forEach(function (it, i) {
    var iy = r.y + 52 + i * 30;
    if (i === 0) { x.fillStyle = "rgba(0,0,0,.07)"; rr(x, r.x + 10, iy - 2, sw - 20, 26, 7); x.fill(); }
    x.fillStyle = it[1]; rr(x, r.x + 20, iy + 5, 13, 13, 4); x.fill();
    x.fillStyle = "#3a3a3c"; font(x, 13, 400); x.fillText(it[0], r.x + 42, iy + 16);
    lines.push({ t: it[0], x: r.x + 42, y: iy + 3, w: 80, h: 16 });
  });
  var mx = r.x + sw + 32, mw = r.x + r.w - 32 - mx, my = r.y + 40;
  x.fillStyle = "#1d1d1f"; font(x, 24, 700); x.fillText("Weekly Overview", mx, my + 22);
  lines.push({ t: "Weekly Overview", x: mx, y: my, w: x.measureText("Weekly Overview").width, h: 28 });
  x.fillStyle = "#86868b"; font(x, 12.5, 400); x.fillText("Nov 17 – 23, 2026", mx, my + 44);
  lines.push({ t: "Nov 17 – 23, 2026", x: mx, y: my + 32, w: 110, h: 16 });
  var ty = my + 66, gap = 16, tw = (mw - gap * 2) / 3, th = 92;
  [["Visitors", "12,840", "▲ 8.2%"], ["Sign-ups", "1,284", "▲ 12.5%"], ["Revenue", "$9,420", "▲ 4.1%"]].forEach(function (s, i) {
    var tx = mx + i * (tw + gap);
    x.fillStyle = "#f5f5f7"; rr(x, tx, ty, tw, th, 12); x.fill(); snaps.push({ x: tx, y: ty, w: tw, h: th });
    x.fillStyle = "#86868b"; font(x, 12, 400); x.fillText(s[0], tx + 16, ty + 24);
    x.fillStyle = "#1d1d1f"; font(x, 27, 700); x.fillText(s[1], tx + 16, ty + 56);
    x.fillStyle = "#34c759"; font(x, 12, 600); x.fillText(s[2], tx + 16, ty + 77);
    lines.push({ t: s[0] + " " + s[1] + " " + s[2], x: tx + 16, y: ty + 12, w: tw - 32, h: 70 });
  });
  var cy = ty + th + gap, ch = r.y + r.h - 28 - cy;
  x.fillStyle = "#f5f5f7"; rr(x, mx, cy, mw, ch, 12); x.fill(); snaps.push({ x: mx, y: cy, w: mw, h: ch });
  x.fillStyle = "#1d1d1f"; font(x, 13, 600); x.fillText("Daily visits", mx + 20, cy + 28);
  lines.push({ t: "Daily visits", x: mx + 20, y: cy + 16, w: 80, h: 16 });
  barsAt(x, mx + 20, cy + 46, mw - 40, ch - 66, 12, 6).forEach(function (b) { snaps.push(b); });
  x.restore();
  return { snaps: snaps, lines: lines };
}
function qrPattern(n) {
  var s = 7, cells = [], rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  function finder(ox, oy) { for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) if (x === 0 || x === 6 || y === 0 || y === 6 || (x > 1 && x < 5 && y > 1 && y < 5)) cells.push([ox + x, oy + y]); }
  finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
    var res = (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
    if (!res && rnd() < .47) cells.push([x, y]);
  }
  return cells;
}
var QR = qrPattern(25);
/* Preview window with an event flyer. */
function flyerWindow(x, r) {
  var snaps = [r], lines = [];
  windowFrame(x, r);
  x.save(); rr(x, r.x, r.y, r.w, r.h, 10); x.clip();
  x.fillStyle = "#f6f6f6"; x.fillRect(r.x, r.y, r.w, 40);
  x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(r.x, r.y + 40, r.w, .5);
  lights(x, r.x + 20, r.y + 20);
  x.fillStyle = "#1d1d1f"; font(x, 13, 600); x.textAlign = "center"; x.fillText("meetup-flyer.pdf", r.x + r.w / 2, r.y + 25); x.textAlign = "left";
  x.fillStyle = "#e4e4e7"; x.fillRect(r.x, r.y + 40.5, r.w, r.h - 40);
  var p = { x: r.x + 26, y: r.y + 62, w: r.w - 52, h: r.h - 84 };
  x.save(); x.shadowColor = "rgba(0,0,0,.18)"; x.shadowBlur = 10; x.shadowOffsetY = 2; x.fillStyle = "#fbf6ee"; x.fillRect(p.x, p.y, p.w, p.h); x.restore();
  snaps.push(p);
  x.save(); x.beginPath(); x.rect(p.x, p.y, p.w, p.h); x.clip();
  var g = x.createRadialGradient(p.x + p.w - 40, p.y + 30, 10, p.x + p.w - 40, p.y + 30, 130);
  g.addColorStop(0, "#ffd88a"); g.addColorStop(.6, "#ff8a3d"); g.addColorStop(1, "#e2552b");
  x.fillStyle = g; x.beginPath(); x.arc(p.x + p.w - 30, p.y + 20, 110, 0, Math.PI * 2); x.fill();
  x.restore();
  var px = p.x + 28, py = p.y + 40, k = clamp(p.w / 390, .8, 1.15);
  function line(t, size, wt, col, yy) { x.fillStyle = col; font(x, size, wt); x.fillText(t, px, yy); var w = x.measureText(t).width; lines.push({ t: t, x: px, y: yy - size * .85, w: w, h: size * 1.1 }); }
  x.save(); x.fillStyle = "#b4441c"; font(x, 12 * k, 700); if ("letterSpacing" in x) x.letterSpacing = "1.5px"; x.fillText("QUICKCAP MEETUP", px, py);
  lines.push({ t: "QuickCap Meetup", x: px, y: py - 11, w: 140 * k, h: 14 }); x.restore();
  line("Make it", 54 * k, 800, "#2a1a12", py + 64 * k);
  line("snappy.", 54 * k, 800, "#2a1a12", py + 116 * k);
  line("Fri 16 Jan · 7 PM", 17 * k, 600, "#3b2a20", py + 158 * k);
  line("Hall B, 88 Market Street", 17 * k, 600, "#3b2a20", py + 182 * k);
  line("Bring a laptop. We’ll capture, annotate", 14 * k, 400, "#6b5444", py + 222 * k);
  line("and scan everything in sight.", 14 * k, 400, "#6b5444", py + 242 * k);
  var qs = Math.round(88 * k), qx = px, qy = p.y + p.h - qs - 28;
  x.setLineDash([3, 3]); x.strokeStyle = "rgba(90,60,40,.3)"; x.beginPath(); x.moveTo(px, qy - 20); x.lineTo(p.x + p.w - 28, qy - 20); x.stroke(); x.setLineDash([]);
  x.fillStyle = "#fff"; x.fillRect(qx - 4, qy - 4, qs + 8, qs + 8);
  x.fillStyle = "#2a1a12"; var u = qs / 25; QR.forEach(function (c) { x.fillRect(qx + c[0] * u, qy + c[1] * u, u + .3, u + .3); });
  x.fillStyle = "#6b5444"; font(x, 13, 600); x.fillText("Scan for the agenda", qx + qs + 18, qy + qs / 2 + 4);
  lines.push({ t: "Scan for the agenda", x: qx + qs + 18, y: qy + qs / 2 - 8, w: 140, h: 16 });
  x.restore();
  return { snaps: snaps, lines: lines, qr: { x: qx - 4, y: qy - 4, w: qs + 8, h: qs + 8 } };
}

/* ---------- thumbnails for the cards already on the Shelf ---------- */
function thumb(w, hgt, draw, text) { var c = canvas(w, hgt, 2); c.x.fillStyle = "#fff"; c.x.fillRect(0, 0, w, hgt); draw(c.x, w, hgt); return { url: c.c.toDataURL("image/png"), pw: w * 2, ph: hgt * 2, text: text, canvas: c.c }; }
var THUMBS = [
  function () { return thumb(300, 186, function (x) { x.fillStyle = "#86868b"; font(x, 15, 400); x.fillText("Sign-ups", 26, 46); x.fillStyle = "#1d1d1f"; font(x, 54, 700); x.fillText("1,284", 24, 110); x.fillStyle = "#34c759"; font(x, 16, 600); x.fillText("▲ 12.5%", 26, 146); }, "Sign-ups\n1,284\n▲ 12.5%"); },
  function () { return thumb(400, 290, function (x, w, hh) { x.fillStyle = "#1d1d1f"; font(x, 17, 600); x.fillText("Daily visits", 26, 42); barsAt(x, 26, 70, w - 52, hh - 96, 14, 7); }, "Daily visits"); },
  function () { return thumb(360, 240, function (x, w, hh) {
      var g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, "#ff9a62"); g.addColorStop(.55, "#ffd0a0"); g.addColorStop(.56, "#7a8cc4"); g.addColorStop(1, "#4a5a96"); x.fillStyle = g; x.fillRect(0, 0, w, hh);
      var s = x.createRadialGradient(w * .66, hh * .52, 4, w * .66, hh * .52, 60); s.addColorStop(0, "#fffbe8"); s.addColorStop(.35, "#ffe08a"); s.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = s; x.fillRect(0, 0, w, hh);
      x.fillStyle = "#38457a"; x.beginPath(); x.ellipse(w * .2, hh * 1.05, w * .55, hh * .33, 0, 0, Math.PI * 2); x.fill(); }, ""); },
  function () { return thumb(280, 330, function (x, w) {
      function bub(t, me, y) { font(x, 17, 400); var tw = x.measureText(t).width + 30, bx = me ? w - 20 - tw : 20; x.fillStyle = me ? "#0a84ff" : "#e9e9eb"; rr(x, bx, y, tw, 40, 20); x.fill(); x.fillStyle = me ? "#fff" : "#1d1d1f"; x.fillText(t, bx + 15, y + 26); }
      bub("Lunch at 1?", false, 30); bub("Sure.", true, 86); bub("Send the menu", true, 134); bub("Here it is.", false, 196); bub("Perfect", true, 252); }, "Lunch at 1?\nSure.\nSend the menu\nHere it is.\nPerfect"); },
  function () { return thumb(320, 250, function (x) {
      x.fillStyle = "#1d1d1f"; font(x, 19, 700); x.fillText("Launch list", 26, 44);
      [["Write release notes", 1], ["Update appcast", 1], ["Record a demo", 0], ["Post the website", 0]].forEach(function (r, i) {
        var y = 84 + i * 40; x.beginPath(); x.arc(36, y - 6, 9, 0, Math.PI * 2);
        if (r[1]) { x.fillStyle = "#ff9500"; x.fill(); } else { x.strokeStyle = "#c7c7cc"; x.lineWidth = 1.6; x.stroke(); }
        x.fillStyle = r[1] ? "#86868b" : "#3a3a3c"; font(x, 16, 400); x.fillText(r[0], 56, y);
        if (r[1]) { x.fillRect(56, y - 6, x.measureText(r[0]).width, 1.2); }
      }); }, "Launch list\nWrite release notes\nUpdate appcast\nRecord a demo\nPost the website"); }
];

window.QCKit = { L: L, PX: PX, FONT: FONT, clamp: clamp, reduce: reduce, h: h, copy: copy, ICON: ICON, CLIP_SVG: CLIP_SVG,
  canvas: canvas, rr: rr, font: font, wallpaper: wallpaper, menubar: menubar, chartWindow: chartWindow, flyerWindow: flyerWindow, THUMBS: THUMBS, windowFrame: windowFrame };
})();

/* ---------- Shelf (port of ShelfView + CardNode) ---------- */
(function () {
"use strict";
var K = window.QCKit, clamp = K.clamp, h = K.h, ICON = K.ICON;
var M = { clipRopeY: 3, clipGripY: 21, cardMax: [156, 116], cardMin: [72, 52], corner: 12, slot: 172, edge: 120,
  ropeTop: 10, sagRatio: .009, freq: .85, damp: .4, maxAngle: .26, hard: .45, inertia: .09, hoverGain: .8, hoverMax: .07,
  flightLift: 26, flightDur: .55, landing: .11, rise: 22, fall: 11, spring: { k: 150, c: 20 }, tbGap: 9 };
var W = 2 * Math.PI * M.freq;
function cardSize(pw, ph) {
  var a = Math.max(pw, 1) / Math.max(ph, 1), w = M.cardMax[0], hh = w / a;
  if (hh > M.cardMax[1]) { hh = M.cardMax[1]; w = hh * a; }
  return [Math.round(Math.max(w, M.cardMin[0])), Math.round(Math.max(hh, M.cardMin[1]))];
}
var TB = [["pencil", "Annotate", "⌥-click"], ["copy", "Copy Image"], ["ctext", "Copy Text"], ["folder", "Show in Finder"]];

function Shelf(opts) {
  this.root = opts.root; this.screenW = opts.width; this.side = "right"; this.cards = []; this.hovered = null;
  this.onDropOut = opts.onDropOut; this.onAction = opts.onAction; this.tip = opts.tip; this.dropTarget = opts.dropTarget;
  var self = this;
  this.layer = h("div", "shelf"); this.root.appendChild(this.layer);
  this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); this.svg.setAttribute("class", "rope");
  this.svg.setAttribute("width", this.screenW); this.svg.setAttribute("height", 200);
  this.svg.innerHTML = '<path fill="none" stroke="rgba(0,0,0,.16)" stroke-width="2.6" transform="translate(0,1)"/><path fill="none" stroke="rgba(112,112,117,.95)" stroke-width="1.8"/><path fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".6" transform="translate(0,-.5)"/>';
  this.layer.appendChild(this.svg); this.ropePaths = this.svg.querySelectorAll("path");
  this.tb = h("div", "qc-tb"); TB.forEach(function (t, i) { var b = h("button", "", ICON[t[0]]); b.dataset.i = i; self.tb.appendChild(b); });
  this.layer.appendChild(this.tb);
  this.tb.addEventListener("mouseover", function (e) { var b = e.target.closest("button"); if (b) self.showTip(b, TB[+b.dataset.i]); });
  this.tb.addEventListener("mouseleave", function () { self.tip.classList.remove("on"); });
  this.tb.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && self.tbCard) self.onAction && self.onAction(TB[+b.dataset.i][1], self.tbCard); });
  this.tb.addEventListener("mouseenter", function () { if (self.tbCard) { self.tbCard.hoverT = 1; self.hovered = self.tbCard; } });
  this.drawRope(); this.last = performance.now(); this.running = false;
}
Shelf.prototype.ropeY = function (x) { var u = x / this.screenW, sag = this.screenW * M.sagRatio * 1.7 + 6; return 26 + M.ropeTop + 4 * sag * u * (1 - u); };
Shelf.prototype.drawRope = function () {
  var w = this.screenW, m = this.ropeY(w / 2), e = this.ropeY(0), d = "M-4 " + e + " Q" + w / 2 + " " + (2 * m - e) + " " + (w + 4) + " " + e;
  this.ropePaths.forEach(function (p) { p.setAttribute("d", d); });
};
Shelf.prototype.slotX = function (i) { return this.screenW - M.edge - i * M.slot; };
Shelf.prototype.add = function (t, from) {
  var self = this, s = cardSize(t.pw, t.ph), el = h("div", "qc-card");
  el.style.width = s[0] + "px"; el.style.height = (M.clipGripY - M.clipRopeY + s[1]) + "px";
  el.innerHTML = K.CLIP_SVG + '<div class="body" style="width:' + s[0] + "px;height:" + s[1] + 'px"><img alt="" draggable="false"><div class="shade"></div><span class="cb trash">' + ICON.trash + '</span><span class="cb pin">' + ICON.pinfill + "</span></div>";
  el.querySelector("img").src = t.url;
  this.layer.appendChild(el);
  var c = { el: el, body: el.querySelector(".body"), shade: el.querySelector(".shade"), cbs: el.querySelectorAll(".cb"), t: t, w: s[0], hgt: s[1],
    len: (M.clipGripY - M.clipRopeY) + s[1] / 2, phase: "hanging", hang: { x: 0, y: 0 }, bob: null, bobPrev: null, angle: 0, lastHD: 0, dt: 1 / 240,
    slide: { x: 0, v: 0, target: 0 }, hover: 0, hoverT: 0, pinned: false, opacity: 1 };
  this.cards.unshift(c);
  this.cards.forEach(function (k, i) { k.slide.target = self.slotX(i); });
  if (from) {
    c.phase = "flying"; c.fT = 0; c.from = from.p; c.fScale = from.scale; c.pos = { x: from.p.x, y: from.p.y }; c.scale = from.scale; c.slide.x = c.slide.target;
  } else { c.slide.x = c.slide.target; this.hangNow(c); }
  if (from) this.cards.slice(1).forEach(function (k, i) { if (k.phase === "hanging") self.push(k, -.05 * Math.pow(.7, i)); });
  this.bind(c); this.wake();
  return c;
};
Shelf.prototype.hangPoint = function (c) { var x = c.slide.x; return { x: x, y: this.ropeY(x) - M.clipRopeY + 3 }; };
Shelf.prototype.hangNow = function (c) {
  var p = this.hangPoint(c); c.phase = "hanging"; c.hang = p; c.scale = 1; c.angle = 0;
  c.bob = { x: p.x, y: p.y + c.len }; c.bobPrev = { x: p.x, y: p.y + c.len }; c.lastHD = 0;
};
Shelf.prototype.nudge = function (c, speed, maxA) {
  if (c.phase !== "hanging" || K.reduce) return;
  maxA = maxA == null ? M.maxAngle : maxA;
  var hdt = Math.max(c.dt, 1 / 480), cur = (c.bob.x - c.bobPrev.x) / hdt;
  var lim = Math.max(maxA * W * c.len, Math.abs(cur)), next = clamp(cur + speed, -lim, lim);
  c.bobPrev.x = c.bob.x - next * hdt;
};
Shelf.prototype.push = function (c, a) { this.nudge(c, a * W * c.len); };
Shelf.prototype.stepFlight = function (c, dt) {
  var hp = this.hangPoint(c); c.fT = Math.min(c.fT + dt / M.flightDur, 1);
  var t = c.fT, k = .12, e = (1 - k) * (1 - (1 - t) * (1 - t)) + k * t;
  var ctl = { x: hp.x, y: Math.min(c.from.y, hp.y) - M.flightLift }, u = 1 - e;
  c.pos = { x: u * u * c.from.x + 2 * u * e * ctl.x + e * e * hp.x, y: u * u * c.from.y + 2 * u * e * ctl.y + e * e * hp.y };
  var se = 1 - Math.pow(1 - t, 3); c.scale = c.fScale + (1 - c.fScale) * se;
  var dir = hp.x >= c.from.x ? 1 : -1; c.angle = K.reduce ? 0 : dir * .08 * Math.sin(Math.PI * t);
  if (t >= 1) { this.hangNow(c); this.push(c, dir * M.landing); }
};
Shelf.prototype.step = function (dt) {
  var self = this, busy = false;
  this.cards.forEach(function (c) {
    // slot spring (stiffness 150, damping 20)
    var s = c.slide, a = M.spring.k * (s.target - s.x) - M.spring.c * s.v; s.v += a * dt; s.x += s.v * dt;
    if (Math.abs(s.target - s.x) < .05 && Math.abs(s.v) < .05) { s.x = s.target; s.v = 0; } else busy = true;
    if (c.phase === "flying") { self.stepFlight(c, dt); busy = true; }
    else if (c.phase === "hanging") {
      self.swing(c, dt, self.hangPoint(c));
      if (Math.abs(c.bob.x - c.bobPrev.x) + Math.abs(c.bob.y - c.bobPrev.y) > .004 || Math.abs(c.angle) > .003) busy = true;
    } else if (c.phase === "falling") {
      c.fage += dt; c.vel.y += 2600 * dt; c.pos.x += c.vel.x * dt; c.pos.y += c.vel.y * dt; c.angle += c.spin * dt;
      if (c.fage > .35) c.opacity = Math.max(c.opacity - dt * 2.6, 0);
      busy = true; if (c.opacity <= 0) { c.el.remove(); c.dead = true; }
    }
    var rate = c.hoverT > c.hover ? M.rise : M.fall; c.hover += (c.hoverT - c.hover) * (1 - Math.exp(-rate * dt));
    if (Math.abs(c.hoverT - c.hover) < .002) c.hover = c.hoverT; else busy = true;
    self.apply(c);
  });
  this.cards = this.cards.filter(function (c) { return !c.dead; });
  this.placeToolbar();
  return busy;
};
/* CardNode.stepSwing: Verlet pendulum in the hang point's frame. Only the change of the
   hang point's step (acceleration) feeds inertia, so sliding at constant speed doesn't swing. */
Shelf.prototype.swing = function (c, dt, hp) {
  var hd = hp.x - c.hang.x;
  var rel = { x: c.bob.x - c.hang.x, y: c.bob.y - c.hang.y }, relP = { x: c.bobPrev.x - c.hang.x, y: c.bobPrev.y - c.hang.y };
  rel.x -= (hd - c.lastHD) * (K.reduce ? 0 : M.inertia);
  c.lastHD = hd; c.hang = hp; c.dt = dt;
  var g = W * W * c.len, keep = Math.exp(-2 * M.damp * W * dt), maxStep = M.maxAngle * W * c.len * dt;
  var vx = clamp((rel.x - relP.x) * keep, -maxStep, maxStep), vy = (rel.y - relP.y) * keep;
  relP = { x: rel.x, y: rel.y }; rel.x += vx; rel.y += vy + g * dt * dt;
  var d = Math.max(Math.hypot(rel.x, rel.y), .001); rel.x = rel.x / d * c.len; rel.y = rel.y / d * c.len;
  c.bob = { x: hp.x + rel.x, y: hp.y + rel.y }; c.bobPrev = { x: hp.x + relP.x, y: hp.y + relP.y };
  c.angle = Math.atan2(-rel.x, rel.y);
  if (Math.abs(c.angle) > M.hard) {
    var a = c.angle > 0 ? M.hard : -M.hard, v = { x: c.bob.x - c.bobPrev.x, y: c.bob.y - c.bobPrev.y };
    c.bob = { x: hp.x - Math.sin(a) * c.len, y: hp.y + Math.cos(a) * c.len }; c.bobPrev = { x: c.bob.x - v.x * .5, y: c.bob.y - v.y * .5 }; c.angle = a;
  }
};
Shelf.prototype.apply = function (c) {
  var p = c.phase === "hanging" ? c.hang : c.pos, settled = c.phase === "hanging" && Math.abs(c.angle) < .003 && Math.abs(c.bob.x - c.bobPrev.x) < .004;
  var ang = settled ? 0 : c.angle;
  c.el.style.transform = "translate(" + (p.x - c.w / 2) + "px," + (p.y - (M.clipRopeY)) + "px) rotate(" + ang + "rad) scale(" + (c.scale || 1) + ")";
  c.el.style.opacity = c.opacity;
  var e = c.hover * c.hover * (3 - 2 * c.hover);
  c.body.style.boxShadow = "0 " + (3 + 4 * e) + "px " + (12 + 12 * e) + "px rgba(0,0,0," + (.2 + .1 * e).toFixed(3) + ")";
  c.shade.style.opacity = e;
  var ct = clamp((c.hover - .15) / .85, 0, 1), bo = 1 - Math.pow(1 - ct, 3);
  c.cbs[0].style.opacity = bo; c.cbs[1].style.opacity = c.pinned ? 1 : bo;
};
Shelf.prototype.placeToolbar = function () {
  var c = this.tbCard && !this.tbCard.dead ? this.tbCard : null, tb = this.tb;
  if (!c || c.phase !== "hanging") { tb.style.opacity = 0; tb.style.pointerEvents = "none"; return; }
  var t = clamp((c.hover - .3) / .7, 0, 1), te = 1 - Math.pow(1 - t, 3);
  var x = c.hang.x - 144 / 2, y = c.hang.y - M.clipRopeY + (M.clipGripY - M.clipRopeY) + c.hgt + M.tbGap;
  x = clamp(x, 8, this.screenW - 152);
  tb.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y - 5 * (1 - te)) + "px)";
  tb.style.opacity = te; tb.style.pointerEvents = te > .5 ? "auto" : "none";
  if (te === 0 && c.hoverT === 0) this.tbCard = null;
};
Shelf.prototype.showTip = function (b, t) {
  var r = b.getBoundingClientRect(), root = this.root.getBoundingClientRect(), s = this.scale || 1;
  this.tip.innerHTML = t[1] + (t[2] ? "<kbd>" + t[2] + "</kbd>" : "");
  this.tip.classList.add("on");
  var tw = this.tip.offsetWidth;
  this.tip.style.left = ((r.left - root.left) / s + r.width / s / 2 - tw / 2) + "px";
  this.tip.style.top = ((r.bottom - root.top) / s + 6) + "px";
};
Shelf.prototype.local = function (e) { var r = this.root.getBoundingClientRect(), s = this.scale || 1; return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }; };
Shelf.prototype.bind = function (c) {
  var self = this, last = null;
  c.el.addEventListener("pointerenter", function () { if (self.hovered && self.hovered !== c) self.hovered.hoverT = 0; self.hovered = c; c.hoverT = 1; self.tbCard = c; self.wake(); });
  c.el.addEventListener("pointerleave", function (e) {
    var to = e.relatedTarget; if (to && to.closest && to.closest(".qc-tb")) return;
    c.hoverT = 0; if (self.hovered === c) self.hovered = null; last = null; self.wake();
  });
  c.el.addEventListener("pointermove", function (e) {
    if (self.drag) return; var p = self.local(e);
    if (last) { var dx = p.x - last.x; if (Math.abs(dx) > .5) { self.nudge(c, dx * M.hoverGain, M.hoverMax); self.wake(); } }
    last = p;
  });
  c.cbs[0].addEventListener("click", function (e) { e.stopPropagation(); self.remove(c); });
  c.cbs[1].addEventListener("click", function (e) { e.stopPropagation(); c.pinned = !c.pinned; c.el.classList.toggle("pinned", c.pinned); self.push(c, .05); self.wake(); });
  c.el.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".cb")) return;
    e.preventDefault(); var p0 = self.local(e), ghost = null, moved = false;
    (function(){try{c.el.setPointerCapture(e.pointerId)}catch(_){}})();
    function mv(ev) {
      var p = self.local(ev);
      if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) > 6) {
        moved = true; self.drag = c; c.hoverT = 0; self.tip.classList.remove("on");
        ghost = h("div", "ghost"); ghost.style.width = c.w + "px"; ghost.style.height = c.hgt + "px"; ghost.innerHTML = '<img alt="" src="' + c.t.url + '">';
        self.root.appendChild(ghost); c.el.style.visibility = "hidden";
      }
      if (ghost) {
        ghost.style.transform = "translate(" + (p.x - c.w / 2) + "px," + (p.y - c.hgt / 2) + "px)";
        self.dropTarget && self.dropTarget.hover(p);
      }
    }
    function up(ev) {
      c.el.removeEventListener("pointermove", mv); c.el.removeEventListener("pointerup", up); c.el.removeEventListener("pointercancel", up);
      if (!moved) { self.push(c, .05); self.wake(); self.onAction && self.onAction("Open", c); return; }
      var p = self.local(ev); self.drag = null;
      var ok = self.dropTarget && self.dropTarget.drop(p, c);
      ghost.remove(); c.el.style.visibility = "";
      if (!ok) self.push(c, .16 * (p.x < c.hang.x ? -1 : 1));
      self.wake();
    }
    c.el.addEventListener("pointermove", mv); c.el.addEventListener("pointerup", up); c.el.addEventListener("pointercancel", up);
  });
};
Shelf.prototype.remove = function (c) {
  var self = this, i = this.cards.indexOf(c);
  c.phase = "falling"; c.pos = { x: c.hang.x, y: c.hang.y }; c.fage = 0; c.hoverT = 0;
  var sv = (c.bob.x - c.bobPrev.x) / Math.max(c.dt, 1 / 480);
  c.vel = { x: sv * .4 + (Math.random() * 120 - 60), y: -(120 + Math.random() * 80) }; c.spin = K.reduce ? 0 : (1.2 + Math.random() * 1.2) * (Math.random() < .5 ? 1 : -1);
  c.el.style.zIndex = 5; this.tbCard = null;
  setTimeout(function () { var live = self.cards.filter(function (k) { return k.phase !== "falling"; }); live.forEach(function (k, j) { k.slide.target = self.slotX(j); }); self.wake(); }, 160);
  this.wake();
};
Shelf.prototype.wake = function () {
  if (this.running) return; this.running = true; var self = this; this.last = performance.now();
  requestAnimationFrame(function loop(now) {
    var dt = Math.min((now - self.last) / 1000, 1 / 30); self.last = now;
    var steps = Math.max(1, Math.round(dt / (1 / 240))), sdt = dt / steps, busy = false;
    for (var i = 0; i < steps; i++) busy = self.step(sdt) || busy;
    if (busy || (self.tbCard && self.tbCard.hover !== self.tbCard.hoverT)) requestAnimationFrame(loop); else self.running = false;
  });
};
window.QCShelf = Shelf;
})();

/* ---------- Scene: a scaled Mac display with the capture UI ---------- */
(function () {
"use strict";
var K = window.QCKit, clamp = K.clamp, h = K.h, I = K.ICON, PX = K.PX;
var COLORS = ["#ff3b30", "#ff9500", "#ffcc00", "#33c759", "#0a84ff", "#1c1c1f", "#ffffff"], WIDTHS = [2, 4, 7];
var TOOLS = [["arrow", "Arrow", "A"], ["rect", "Rectangle", "R"], ["pen", "Pen", "P"], ["text", "Text", "T"], ["hl", "Highlighter", "H"], ["blur", "Pixelate", "B"], ["num", "Counter", "N"]];
var MODES = [["screen", "Capture Screen", "F"], ["window", "Capture Window", "W"], ["area", "Capture Area", "A"], ["scan", "Scan Text & QR", "S"]];
var BG = [["sunset", "Sunset", ["#FF9A6B", "#FF6AA8", "#8A7BFF"]], ["ocean", "Ocean", ["#7AD3FF", "#4A6BFF"]], ["mint", "Mint", ["#A8F0C6", "#3BB08F"]],
  ["graphite", "Graphite", ["#2B2E3A", "#565B6E"]], ["wallpaper", "Desktop Wallpaper", null], ["light", "Light", null], ["clear", "Transparent", null]];
var active = null; // scene that owns the keyboard

function Scene(wrap, kind, opts) {
  var self = this; this.wrap = wrap; this.kind = kind; this.auto = !!(opts && opts.auto);
  this.screen = h("div", "screen"); wrap.appendChild(this.screen);
  this.tip = h("div", "tip"); this.screen.appendChild(this.tip);
  this.color = 0; this.width = 1; this.tool = null; this.mode = kind === "scan" ? "scan" : "area"; this.timer = 0;
  this.beauty = { on: false, bg: 0, pad: 1, ratio: 0 };
  this.layout(); this.draw(); this.buildUI();
  wrap.addEventListener("pointerdown", function () { if (self.isOpen) active = self; }, true);
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (self.screen.isConnected) self.fit(); }, 80); });
  this.fit();
  if (this.auto) this.screen.classList.add("auto");
  else if (kind === "scan") this.open();
}
Scene.prototype.layout = function () {
  var narrow = window.innerWidth < 700; this.narrow = narrow;
  this.W = narrow ? 900 : 1280; this.H = this.kind === "scan" ? (narrow ? 900 : 760) : (narrow ? 1040 : 800);
  var W = this.W, H = this.H;
  if (this.kind === "hero") {
    this.chartR = narrow ? { x: 40, y: 230, w: 820, h: 470 } : { x: 80, y: 236, w: 720, h: 460 };
    this.mailR = narrow ? { x: 40, y: 726, w: 820, h: 200 } : { x: 836, y: 262, w: 370, h: 420 };
  } else {
    var fw = narrow ? 640 : 600; this.flyR = { x: (W - fw) / 2, y: 70, w: fw, h: H - 190 };
  }
};
Scene.prototype.fit = function () {
  var s = this.wrap.clientWidth / this.W; this.scale = s;
  this.screen.style.width = this.W + "px"; this.screen.style.height = this.H + "px"; this.screen.style.transform = "scale(" + s + ")";
  this.wrap.style.height = Math.round(this.H * s) + "px";
  if (this.shelf) this.shelf.scale = s;
};
Scene.prototype.local = function (e) { var r = this.screen.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.scale, y: (e.clientY - r.top) / this.scale }; };
Scene.prototype.draw = function () {
  var c = K.canvas(this.W, this.H, PX), x = c.x; this.base = c;
  K.wallpaper(x, this.W, this.H); this.iconR = K.menubar(x, this.W);
  this.snaps = [{ x: 0, y: 0, w: this.W, h: this.H }]; this.lines = []; this.windows = [];
  var self = this;
  function add(r) { self.snaps = self.snaps.concat(r.snaps); self.lines = self.lines.concat(r.lines); }
  if (this.kind === "hero") {
    add(K.chartWindow(x, this.chartR)); this.windows.push(this.chartR);
    K.windowFrame(x, this.mailR); this.drawMail(x, this.mailR); this.windows.push(this.mailR); this.snaps.push(this.mailR);
  } else {
    var f = K.flyerWindow(x, this.flyR); add(f); this.qr = f.qr; this.windows.push(this.flyR);
  }
  c.c.className = "layer"; c.c.style.width = this.W + "px"; c.c.style.height = this.H + "px";
  this.screen.insertBefore(c.c, this.screen.firstChild);
};
Scene.prototype.drawMail = function (x, r) {
  x.save(); K.rr(x, r.x, r.y, r.w, r.h, 10); x.clip();
  x.fillStyle = "#f6f6f6"; x.fillRect(r.x, r.y, r.w, 46); x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(r.x, r.y + 46, r.w, .5);
  [["#ff5f57"], ["#febc2e"], ["#28c840"]].forEach(function (c, i) { x.fillStyle = c[0]; x.beginPath(); x.arc(r.x + 20 + i * 20, r.y + 23, 6, 0, 7); x.fill(); });
  x.fillStyle = "#1d1d1f"; K.font(x, 13, 600); x.textAlign = "center"; x.fillText("New Message", r.x + r.w / 2, r.y + 28); x.textAlign = "left";
  var rows = [["To:", "Mia Chen"], ["Subject:", "This week’s numbers"]];
  rows.forEach(function (rw, i) { var y = r.y + 47 + i * 38; x.fillStyle = "#86868b"; K.font(x, 13, 400); x.fillText(rw[0], r.x + 20, y + 24); x.fillStyle = "#1d1d1f"; x.fillText(rw[1], r.x + 86, y + 24); x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(r.x + 20, y + 37.5, r.w - 20, .5); });
  x.fillStyle = "#1d1d1f"; K.font(x, 13.5, 400); x.fillText("Hi Mia,", r.x + 20, r.y + 152); x.fillText("Here’s the chart from this morning.", r.x + 20, r.y + 174);
  x.restore();
  var d = h("div", "drops"); d.style.cssText = "position:absolute;z-index:6;left:" + (r.x + 20) + "px;top:" + (r.y + 188) + "px;width:" + (r.w - 40) + "px;";
  this.screen.appendChild(d); this.mailDrops = d;
  var o = h("div", ""); o.style.cssText = "position:absolute;z-index:6;pointer-events:none;border-radius:0 0 10px 10px;left:" + r.x + "px;top:" + (r.y + 123) + "px;width:" + r.w + "px;height:" + (r.h - 123) + "px;transition:box-shadow .15s"; this.screen.appendChild(o); this.mailHi = o;
};

/* ---------- UI elements ---------- */
Scene.prototype.buildUI = function () {
  var self = this, S = this.screen;
  this.dim = K.canvas(this.W, this.H, 1); this.dim.c.className = "dim"; this.dim.c.style.width = this.W + "px"; this.dim.c.style.height = this.H + "px"; this.dim.c.style.display = "none"; S.appendChild(this.dim.c);
  this.ann = K.canvas(this.W, this.H, PX); this.ann.c.className = "layer"; this.ann.c.style.cssText = "z-index:14;pointer-events:none;width:" + this.W + "px;height:" + this.H + "px"; S.appendChild(this.ann.c);
  this.bframe = h("div", "bframe"); this.bframe.style.display = "none"; S.appendChild(this.bframe);
  this.bshot = h("div", "bshot"); this.bshot.style.display = "none"; S.appendChild(this.bshot);
  this.selbox = h("div", "selbox"); this.selbox.style.display = "none"; S.appendChild(this.selbox);
  this.badge = h("div", "badge glass"); this.badge.style.display = "none"; S.appendChild(this.badge);
  this.winhl = h("div", "winhl"); S.appendChild(this.winhl);
  this.glow = h("div", "glow", "<i class='b'></i><i></i>"); S.appendChild(this.glow);
  this.toastEl = h("div", "toast glass"); S.appendChild(this.toastEl);
  this.countEl = h("div", "count glass"); S.appendChild(this.countEl);
  this.catcher = h("div", ""); this.catcher.style.cssText = "position:absolute;inset:0;z-index:16;display:none;cursor:crosshair;touch-action:none"; S.appendChild(this.catcher);
  // selection bar
  var sb = h("div", "gbar glass"); this.selBar = sb;
  sb.appendChild(this.btn(I.xfill, "Close", "Esc", "x", function () { self.close(); }));
  sb.appendChild(h("span", "sep"));
  this.modeBtns = {};
  MODES.forEach(function (m) { var b = self.btn(I[m[0]], m[1], m[2], "", function () { self.setMode(m[0]); }); self.modeBtns[m[0]] = b; sb.appendChild(b); });
  sb.appendChild(h("span", "sep"));
  var ob = this.btn("Options" + I.chev, null, null, "txt", function () { self.toggleOptions(ob); }); sb.appendChild(ob);
  S.appendChild(sb);
  // action bar
  var ab = h("div", "gbar glass"); this.actBar = ab; this.toolBtns = {};
  ab.appendChild(this.btn(I.xfill, "Cancel Selection", "Esc", "x", function () { self.close(); }));
  ab.appendChild(h("span", "sep"));
  TOOLS.forEach(function (t) { var b = self.btn(I[t[0]], t[1], t[2], "", function () { self.setTool(self.tool === t[0] ? null : t[0]); }); self.toolBtns[t[0]] = b; ab.appendChild(b); });
  ab.appendChild(h("span", "sep"));
  this.bgBtn = this.btn(I.bg, "Background", "G", "", function () { self.toggleBeauty(); }); ab.appendChild(this.bgBtn);
  this.undoBtn = this.btn(I.undo, "Undo", "⌘Z", "", function () { self.undo(); }); ab.appendChild(this.undoBtn);
  this.pinBtn = this.btn(I.pin, "Pin to Desktop", null, "", function () { self.pin(); }); ab.appendChild(this.pinBtn);
  var cap = h("button", "primary", "Capture"); cap.onclick = function () { self.capture(); }; ab.appendChild(cap); this.capBtn = cap;
  S.appendChild(ab);
  // color bar
  var cb = h("div", "gbar glass small"); this.colBar = cb; this.colBtns = []; this.wBtns = [];
  COLORS.forEach(function (c, i) { var b = h("button", "sw", "<i style='background:" + c + "'></i>"); b.onclick = function () { self.color = i; self.refreshCol(); }; self.colBtns.push(b); cb.appendChild(b); });
  this.colSep = h("span", "sep"); cb.appendChild(this.colSep);
  WIDTHS.forEach(function (w, i) { var b = h("button", "bb wd", "<i style='height:" + w + "px'></i>"); b.onclick = function () { self.width = i; self.refreshCol(); }; self.wBtns.push(b); cb.appendChild(b); });
  S.appendChild(cb);
  // beauty bar
  var bb = h("div", "gbar glass small"); this.bBar = bb; this.bgBtns = []; this.padBtns = []; this.ratioBtns = [];
  BG.forEach(function (g, i) { var b = h("button", "bsw", "<i style='background:" + self.bgCss(i, true) + "'></i>"); b.onclick = function () { self.beauty.bg = i; self.refreshBeauty(); }; b.onmouseenter = function () { self.showTip(b, g[1]); }; b.onmouseleave = function () { self.tip.classList.remove("on"); }; self.bgBtns.push(b); bb.appendChild(b); });
  bb.appendChild(h("span", "sep"));
  ["S", "M", "L"].forEach(function (t, i) { var b = h("button", "bb", t); b.onclick = function () { self.beauty.pad = i; self.refreshBeauty(); }; self.padBtns.push(b); bb.appendChild(b); });
  bb.appendChild(h("span", "sep"));
  ["Auto", "16:9", "4:3", "1:1"].forEach(function (t, i) { var b = h("button", "bb", t); b.onclick = function () { self.beauty.ratio = i; self.refreshBeauty(); }; self.ratioBtns.push(b); bb.appendChild(b); });
  S.appendChild(bb);
  // result bar (QR)
  var rb = h("div", "gbar glass rbar"); this.resBar = rb; S.appendChild(rb);
  // options menu
  var m = h("div", "menu glass"); this.optMenu = m; S.appendChild(m);
  // menu bar menu
  var mm = h("div", "menu glass"); this.mbMenu = mm; mm.style.transformOrigin = "100% 0"; S.appendChild(mm);
  // pointer handling
  this.catcher.addEventListener("pointerdown", function (e) { self.down(e); });
  this.catcher.addEventListener("pointermove", function (e) { self.move(e); });
  this.catcher.addEventListener("pointerup", function (e) { self.up(e); });
  this.catcher.addEventListener("pointercancel", function (e) { self.up(e); });
  this.catcher.addEventListener("pointerleave", function () { self.winhl.classList.remove("on"); });
  S.addEventListener("pointerdown", function (e) {
    if (!e.target.closest(".menu") && !e.target.closest(".gbar")) { self.optMenu.classList.remove("on"); }
    if (!e.target.closest(".menu")) self.mbMenu.classList.remove("on");
  }, true);
  if (this.kind === "hero") this.buildMenuBar();
};
Scene.prototype.btn = function (icon, title, key, cls, fn) {
  var self = this, b = h("button", "bb " + (cls || ""), icon);
  b.onclick = function (e) { e.stopPropagation(); self.tip.classList.remove("on"); fn(); };
  if (title) { b.onmouseenter = function () { self.showTip(b, title, key); }; b.onmouseleave = function () { self.tip.classList.remove("on"); }; }
  return b;
};
Scene.prototype.showTip = function (b, title, key) {
  var r = b.getBoundingClientRect(), sr = this.screen.getBoundingClientRect(), s = this.scale;
  this.tip.innerHTML = title + (key ? "<kbd>" + key + "</kbd>" : ""); this.tip.style.zIndex = 60; this.tip.classList.add("on");
  var tw = this.tip.offsetWidth, x = (r.left - sr.left) / s + r.width / s / 2 - tw / 2, y = (r.top - sr.top) / s - 30;
  this.tip.style.left = clamp(x, 6, this.W - tw - 6) + "px"; this.tip.style.top = y + "px";
};
Scene.prototype.place = function (el, x, y) { el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px"; };
Scene.prototype.toast = function (msg, icon, ms) {
  var t = this.toastEl; t.innerHTML = (icon || I.check) + "<span>" + msg + "</span>"; t.classList.add("on");
  clearTimeout(this.toastT); this.toastT = setTimeout(function () { t.classList.remove("on"); }, ms || 1600);
};

/* ---------- menu bar ---------- */
Scene.prototype.buildMenuBar = function () {
  var self = this, ir = this.iconR, hot = h("button", ""); hot.style.cssText = "position:absolute;z-index:8;left:" + ir.x + "px;top:0;width:" + ir.w + "px;height:26px;border-radius:5px";
  hot.setAttribute("aria-label", "QuickCap menu");
  this.screen.appendChild(hot);
  var items = [["All-In-One", "⇧⌘2", function () { self.open("area"); }], ["Capture Area", "", function () { self.open("area"); }], ["Capture Window", "", function () { self.open("window"); }],
    ["Capture Screen", "", function () { self.open("screen"); }], ["Scan Text & QR", "⇧⌘1", function () { document.getElementById("scan").scrollIntoView({ behavior: "smooth", block: "center" }); }], null,
    ["Show Shelf", "", null], ["Open Screenshots Folder", "", null], null, ["Settings…", "⌘,", null], ["Quit QuickCap", "⌘Q", null]];
  items.forEach(function (it) {
    if (!it) { self.mbMenu.appendChild(h("hr")); return; }
    var d = h("div", "it", "<span style='flex:1'>" + it[0] + "</span><span style='opacity:.5'>" + it[1] + "</span>");
    if (!it[2]) d.style.opacity = ".45";
    d.onclick = function () { self.mbMenu.classList.remove("on"); hot.style.background = ""; if (it[2]) it[2](); };
    self.mbMenu.appendChild(d);
  });
  hot.onclick = function (e) {
    e.stopPropagation(); var on = !self.mbMenu.classList.contains("on");
    self.mbMenu.classList.toggle("on", on); hot.style.background = on ? "rgba(0,0,0,.12)" : "";
    self.place(self.mbMenu, Math.min(ir.x, self.W - 250), 30);
  };
  this.mbHot = hot;
};

/* ---------- open / close ---------- */
Scene.prototype.open = function (mode) {
  if (active && active !== this && active.kind !== "scan" && this.kind !== "scan") active.close(true);
  active = this; this.isOpen = true; this.mbMenu.classList.remove("on"); if (this.mbHot) this.mbHot.style.background = "";
  this.setMode(mode || this.mode); this.catcher.style.display = "block";
  this.dim.c.style.display = "block"; this.paintDim(null);
  this.place(this.selBar, 0, 0); this.selBar.classList.add("on");
  var w = this.selBar.offsetWidth; this.place(this.selBar, (this.W - w) / 2, this.H - 48 - 30);
  if (this.onOpen) this.onOpen();
};
Scene.prototype.close = function (silent) {
  if (this.kind === "scan" && !silent) { this.resetSel(); return; }
  this.isOpen = false; if (active === this) active = null;
  this.resetSel(); this.selBar.classList.remove("on"); this.catcher.style.display = "none"; this.dim.c.style.display = "none"; this.optMenu.classList.remove("on");
  if (this.onClose) this.onClose();
};
Scene.prototype.resetSel = function () {
  this.sel = null; this.state = "choose"; this.items = []; this.cur = null; this.setTool(null); this.beauty.on = false;
  [this.actBar, this.colBar, this.bBar, this.resBar].forEach(function (b) { b.classList.remove("on"); });
  this.selbox.style.display = "none"; this.badge.style.display = "none"; this.bframe.style.display = "none"; this.bshot.style.display = "none";
  this.glow.classList.remove("on"); this.clearText(); this.redraw(); if (this.isOpen) this.paintDim(null);
  if (this.isOpen && this.kind === "scan") this.selBar.classList.add("on");
};
Scene.prototype.setMode = function (m) {
  if (this.kind === "scan") m = "scan";
  this.mode = m; for (var k in this.modeBtns) this.modeBtns[k].classList.toggle("sel", k === m);
  this.catcher.style.cursor = m === "window" ? "default" : "crosshair";
  if (this.sel && this.isOpen) this.resetSel();
};
Scene.prototype.paintDim = function (hole) {
  var x = this.dim.x; x.clearRect(0, 0, this.W, this.H); x.fillStyle = "rgba(0,0,0,.28)"; x.fillRect(0, 0, this.W, this.H);
  if (hole) { x.save(); x.globalCompositeOperation = "destination-out"; K.rr(x, hole.x, hole.y, hole.w, hole.h, hole.r || 0); x.fill(); x.restore(); }
};
Scene.prototype.toggleOptions = function (b) {
  var self = this, m = this.optMenu, on = !m.classList.contains("on");
  m.innerHTML = "<div class='hd'>Timer</div>";
  [[0, "None"], [3, "3 Seconds"], [5, "5 Seconds"], [10, "10 Seconds"]].forEach(function (t) {
    var d = h("div", "it", "<i>" + (self.timer === t[0] ? "✓" : "") + "</i>" + t[1]); d.onclick = function () { self.timer = t[0]; m.classList.remove("on"); self.capBtn.textContent = self.timer ? "Capture in " + self.timer + "s" : "Capture"; }; m.appendChild(d);
  });
  m.appendChild(h("hr"));
  ["Snap to Edges", "Show Magnifier", "Freeze the Screen"].forEach(function (t, i) { m.appendChild(h("div", "it", "<i>" + (i !== 1 ? "✓" : "") + "</i>" + t)); });
  m.classList.toggle("on", on);
  var br = this.selBar; this.place(m, parseFloat(br.style.left) + br.offsetWidth - 236, parseFloat(br.style.top) - m.offsetHeight - 10);
};

/* ---------- selecting ---------- */
Scene.prototype.snapV = function (v, axis) {
  var best = v, bd = 8; this.snaps.forEach(function (r) { [axis ? r.y : r.x, axis ? r.y + r.h : r.x + r.w].forEach(function (a) { var d = Math.abs(a - v); if (d < bd) { bd = d; best = a; } }); }); return best;
};
Scene.prototype.inSel = function (p) { var s = this.sel; return s && p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h; };
Scene.prototype.winAt = function (p) { for (var i = this.windows.length - 1; i >= 0; i--) { var r = this.windows[i]; if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return r; } return null; };
Scene.prototype.down = function (e) {
  if (this.optMenu.classList.contains("on")) { this.optMenu.classList.remove("on"); return; }
  var p = this.local(e); (function(){try{this.catcher.setPointerCapture(e.pointerId)}catch(_){}})(); this.tip.classList.remove("on");
  this.commitText();
  if (this.state === "selected" && this.tool && this.inSel(p)) { this.startDraw(p); return; }
  if (this.state === "selected" && !this.tool && this.inSel(p)) { this.moving = { p: p, s: Object.assign({}, this.sel) }; return; }
  if (this.mode === "window") { var r = this.winAt(p); if (r) this.select({ x: r.x, y: r.y, w: r.w, h: r.h, r: 10 }, true); return; }
  if (this.mode === "screen") { this.select({ x: 0, y: 0, w: this.W, h: this.H }, true); return; }
  this.resetSel(); this.state = "selecting"; this.start = { x: this.snapV(p.x, 0), y: this.snapV(p.y, 1) }; this.setSel({ x: this.start.x, y: this.start.y, w: 0, h: 0 });
};
Scene.prototype.move = function (e) {
  var p = this.local(e);
  if (this.mode === "window" && this.state !== "selected") { var r = this.winAt(p); if (r) { this.place(this.winhl, r.x, r.y); this.winhl.style.width = r.w + "px"; this.winhl.style.height = r.h + "px"; } this.winhl.classList.toggle("on", !!r); }
  if (this.state === "selecting") {
    var x2 = this.snapV(clamp(p.x, 0, this.W), 0), y2 = this.snapV(clamp(p.y, 0, this.H), 1), a = this.start;
    this.setSel({ x: Math.min(a.x, x2), y: Math.min(a.y, y2), w: Math.abs(x2 - a.x), h: Math.abs(y2 - a.y) });
  } else if (this.drawing) { this.extendDraw(p); }
  else if (this.moving) { var m = this.moving, s = m.s; this.setSel({ x: clamp(s.x + p.x - m.p.x, 0, this.W - s.w), y: clamp(s.y + p.y - m.p.y, 0, this.H - s.h), w: s.w, h: s.h }); this.placeBars(); }
  else if (this.state === "selected") this.catcher.style.cursor = this.inSel(p) ? (this.tool ? (this.tool === "text" ? "text" : "crosshair") : "move") : "crosshair";
};
Scene.prototype.up = function () {
  if (this.state === "selecting") {
    if (!this.sel || this.sel.w < 8 || this.sel.h < 8) { this.resetSel(); return; }
    this.state = "selected"; this.afterSelect();
  } else if (this.drawing) this.endDraw();
  this.moving = null;
};
Scene.prototype.select = function (r, done) { this.resetSel(); this.winhl.classList.remove("on"); this.setSel(r); this.state = "selected"; if (done) this.afterSelect(); };
Scene.prototype.setSel = function (r) {
  this.sel = r; this.paintDim(r);
  var b = this.selbox; b.style.display = "block"; this.place(b, r.x, r.y); b.style.width = r.w + "px"; b.style.height = r.h + "px"; b.style.borderRadius = (r.r || 0) + "px";
  b.innerHTML = this.mode === "area" ? [[0, 0], [.5, 0], [1, 0], [0, .5], [1, .5], [0, 1], [.5, 1], [1, 1]].map(function (q) { return "<i class='h' style='left:" + q[0] * 100 + "%;top:" + q[1] * 100 + "%'></i>"; }).join("") : "";
  var g = this.badge; g.style.display = r.w > 0 ? "flex" : "none";
  var lbl = this.mode === "window" ? "<b>" + (r === this.mailR || (r.x === (this.mailR || {}).x) ? "Mail" : this.kind === "scan" ? "Preview" : "Numbers") + "</b>" : "";
  if (this.mode === "screen") lbl = "<b>Built-in Display</b>";
  g.innerHTML = lbl + "<span>" + Math.round(r.w * 2) + "</span><u>×</u><span>" + Math.round(r.h * 2) + "</span>";
  var by = r.y - 26 - 8; if (by < 30) by = r.y + 8;
  this.place(g, r.x + (by > r.y ? 8 : 0), by);
};
Scene.prototype.afterSelect = function () {
  if (this.mode === "scan") { this.scan(); return; }
  this.selBar.classList.remove("on"); this.placeBars(); this.actBar.classList.add("on"); this.refreshUndo();
  if (this.onSelect) this.onSelect();
};
Scene.prototype.placeBars = function () {
  var s = this.sel, ab = this.actBar; if (!s) return;
  ab.style.left = "0px"; var w = ab.offsetWidth || 560, bh = 48;
  var ref = this.beauty.on ? this.frameRect() : s;
  var x = clamp(ref.x + ref.w / 2 - w / 2, 10, this.W - w - 10), y = ref.y + ref.h + 12, below = true;
  if (y + bh + 56 > this.H) { y = ref.y - bh - 12; below = false; }
  if (y < 34) { y = ref.y + ref.h - bh - 14; }
  this.place(ab, x, y); this.barPos = { x: x, y: y, below: below };
  var sub = this.beauty.on ? this.bBar : this.colBar;
  if (sub.classList.contains("on")) { var sw = sub.offsetWidth, sx = clamp(x + w / 2 - sw / 2, 10, this.W - sw - 10); this.place(sub, sx, below ? y + bh + 8 : y - 36 - 8); }
};

/* ---------- annotate ---------- */
Scene.prototype.setTool = function (t) {
  this.commitText(); this.tool = t;
  for (var k in this.toolBtns) this.toolBtns[k].classList.toggle("sel", k === t);
  if (t && this.beauty.on) this.toggleBeauty();
  this.colBar.classList.toggle("on", !!t); this.refreshCol(); this.placeBars();
};
Scene.prototype.refreshCol = function () {
  var self = this, blur = this.tool === "blur";
  this.colBtns.forEach(function (b, i) { b.classList.toggle("sel", i === self.color); b.style.display = blur ? "none" : ""; });
  this.colSep.style.display = blur ? "none" : "";
  this.wBtns.forEach(function (b, i) { b.classList.toggle("sel", i === self.width); });
  this.placeBars();
};
Scene.prototype.startDraw = function (p) {
  var c = COLORS[this.color], w = WIDTHS[this.width];
  if (this.tool === "text") { this.addText(p); return; }
  if (this.tool === "num") { var n = this.items.filter(function (i) { return i.t === "num"; }).length + 1; this.items.push({ t: "num", a: p, c: c, w: w, n: n }); this.redraw(); this.refreshUndo(); return; }
  this.drawing = { t: this.tool, a: p, b: p, c: c, w: w, pts: [p] };
};
Scene.prototype.extendDraw = function (p) { var s = this.sel; p = { x: clamp(p.x, s.x, s.x + s.w), y: clamp(p.y, s.y, s.y + s.h) }; this.drawing.b = p; this.drawing.pts.push(p); this.redraw(); };
Scene.prototype.endDraw = function () { var d = this.drawing; this.drawing = null; if (Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) > 4 || d.pts.length > 3) this.items.push(d); this.redraw(); this.refreshUndo(); };
Scene.prototype.undo = function () { this.commitText(); this.items.pop(); this.redraw(); this.refreshUndo(); };
Scene.prototype.refreshUndo = function () { var on = this.items && this.items.length > 0; this.undoBtn.style.opacity = on ? 1 : .35; };
function arrowPath(x, a, b, w) {
  var dx = b.x - a.x, dy = b.y - a.y, len = Math.max(Math.hypot(dx, dy), .001), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  var hl = Math.min(len * .6, w * 3.4 + 9), hw = w * 2.4 + 7, se = w * 1.1, ss = w * .35, base = { x: b.x - ux * hl, y: b.y - uy * hl };
  function p(c, s) { return [c.x + nx * s, c.y + ny * s]; }
  x.beginPath(); x.moveTo.apply(x, p(a, ss / 2)); x.lineTo.apply(x, p(base, se / 2)); x.lineTo.apply(x, p(base, hw / 2)); x.lineTo(b.x, b.y);
  x.lineTo.apply(x, p(base, -hw / 2)); x.lineTo.apply(x, p(base, -se / 2)); x.lineTo.apply(x, p(a, -ss / 2)); x.closePath();
}
Scene.prototype.paintItem = function (x, it) {
  var shadow = it.c === "#ffffff" ? "rgba(0,0,0,.45)" : "rgba(0,0,0,.3)";
  x.save(); x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = it.c; x.fillStyle = it.c;
  if (it.t !== "hl" && it.t !== "blur") { x.shadowColor = shadow; x.shadowBlur = 3; x.shadowOffsetY = 1; }
  if (it.t === "arrow") { arrowPath(x, it.a, it.b, it.w); x.fill(); }
  else if (it.t === "rect") { x.lineWidth = it.w; var r = { x: Math.min(it.a.x, it.b.x), y: Math.min(it.a.y, it.b.y), w: Math.abs(it.b.x - it.a.x), h: Math.abs(it.b.y - it.a.y) }; K.rr(x, r.x, r.y, r.w, r.h, Math.min(4, it.w)); x.stroke(); }
  else if (it.t === "pen" || it.t === "hl") {
    x.lineWidth = it.t === "hl" ? it.w * 4 + 8 : it.w; if (it.t === "hl") { x.globalAlpha = .4; x.globalCompositeOperation = "multiply"; }
    var pts = it.pts; x.beginPath(); x.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length - 1; i++) { var m = { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 }; x.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y); }
    if (pts.length > 1) x.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y); x.stroke();
  } else if (it.t === "blur") {
    var r2 = { x: Math.min(it.a.x, it.b.x), y: Math.min(it.a.y, it.b.y), w: Math.abs(it.b.x - it.a.x), h: Math.abs(it.b.y - it.a.y) };
    if (r2.w > 2 && r2.h > 2) { var cell = 8, tw = Math.max(1, Math.round(r2.w / cell)), th = Math.max(1, Math.round(r2.h / cell)), t = document.createElement("canvas"); t.width = tw; t.height = th;
      t.getContext("2d").drawImage(this.base.c, r2.x * PX, r2.y * PX, r2.w * PX, r2.h * PX, 0, 0, tw, th); x.imageSmoothingEnabled = false; x.drawImage(t, r2.x, r2.y, r2.w, r2.h); }
  } else if (it.t === "num") {
    var rad = 9 + it.w * 1.6; x.beginPath(); x.arc(it.a.x, it.a.y, rad, 0, 7); x.fill(); x.shadowColor = "transparent";
    x.fillStyle = it.c === "#ffffff" || it.c === "#ffcc00" ? "#1c1c1f" : "#fff"; K.font(x, rad * 1.15, 700); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(it.n, it.a.x, it.a.y + .5);
  } else if (it.t === "text") { K.font(x, it.size, 600); x.textBaseline = "top"; it.text.split("\n").forEach(function (ln, i) { x.fillText(ln, it.a.x, it.a.y + i * it.size * 1.2); }); }
  x.restore();
};
Scene.prototype.redraw = function () {
  var x = this.ann.x, self = this; x.clearRect(0, 0, this.W, this.H);
  if (!this.sel) return;
  x.save(); x.beginPath(); x.rect(this.sel.x, this.sel.y, this.sel.w, this.sel.h); x.clip();
  (this.items || []).forEach(function (it) { self.paintItem(x, it); }); if (this.drawing) this.paintItem(x, this.drawing);
  x.restore();
};
Scene.prototype.addText = function (p) {
  var self = this, w = WIDTHS[this.width], size = w <= 2 ? 15 : w <= 4 ? 20 : 28, t = h("div", "cap-text"); t.contentEditable = "true"; t.spellcheck = false;
  t.style.cssText += ";left:" + p.x + "px;top:" + (p.y - size * .6) + "px;font-size:" + size + "px;color:" + COLORS[this.color];
  this.screen.appendChild(t); this.editing = { el: t, a: { x: p.x, y: p.y - size * .6 }, c: COLORS[this.color], size: size };
  setTimeout(function () { t.focus(); }, 0);
  t.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey)) { e.preventDefault(); self.commitText(); } });
};
Scene.prototype.commitText = function () {
  var e = this.editing; if (!e) return; this.editing = null; var s = e.el.innerText.replace(/\n$/, ""); e.el.remove();
  if (s.trim()) { this.items.push({ t: "text", a: e.a, c: e.c, size: e.size, text: s }); this.redraw(); this.refreshUndo(); }
};
Scene.prototype.clearText = function () { if (this.editing) { this.editing.el.remove(); this.editing = null; } };

/* ---------- background (Beautify) ---------- */
Scene.prototype.bgCss = function (i, swatch) {
  var g = BG[i];
  if (g[2]) return "linear-gradient(135deg," + g[2].join(",") + ")";
  if (g[0] === "wallpaper") return "linear-gradient(135deg,#a7bbd6,#e9d8c4)";
  if (g[0] === "light") return "#f2f2f4";
  return "repeating-conic-gradient(#dbdbdb 0 25%,#fff 0 50%) 0 0/" + (swatch ? "8px 8px" : "16px 16px");
};
Scene.prototype.frameRect = function () {
  var s = this.sel, b = this.beauty, f = [.05, .09, .14][b.pad], mn = [24, 44, 72][b.pad], p = Math.round(Math.max(Math.max(s.w, s.h) * f, mn));
  var w = s.w + p * 2, hh = s.h + p * 2, r = [null, 16 / 9, 4 / 3, 1][b.ratio];
  if (r) { if (w / hh < r) w = hh * r; else hh = w / r; }
  return { x: s.x + s.w / 2 - w / 2, y: s.y + s.h / 2 - hh / 2, w: w, h: hh };
};
Scene.prototype.toggleBeauty = function () {
  this.beauty.on = !this.beauty.on; if (this.beauty.on && this.tool) this.setTool(null);
  this.bgBtn.classList.toggle("sel", this.beauty.on); this.bBar.classList.toggle("on", this.beauty.on); this.refreshBeauty();
};
Scene.prototype.refreshBeauty = function () {
  var self = this, b = this.beauty, s = this.sel;
  this.bgBtns.forEach(function (x, i) { x.classList.toggle("sel", i === b.bg); });
  this.padBtns.forEach(function (x, i) { x.classList.toggle("sel", i === b.pad); });
  this.ratioBtns.forEach(function (x, i) { x.classList.toggle("sel", i === b.ratio); });
  if (!b.on || !s) { this.bframe.style.display = "none"; this.bshot.style.display = "none"; if (s) this.paintDim(s); this.placeBars(); return; }
  var f = this.frameRect(); this.place(this.bframe, f.x, f.y); this.bframe.style.width = f.w + "px"; this.bframe.style.height = f.h + "px"; this.bframe.style.display = "block";
  this.bframe.style.background = this.bgCss(b.bg);
  var crop = this.cropURL(s, false); this.place(this.bshot, s.x, s.y); this.bshot.style.width = s.w + "px"; this.bshot.style.height = s.h + "px";
  this.bshot.style.background = "url(" + crop + ") 0 0/100% 100%"; this.bshot.style.display = "block";
  this.paintDim({ x: f.x, y: f.y, w: f.w, h: f.h }); this.placeBars();
};

/* ---------- output ---------- */
Scene.prototype.cropCanvas = function (r, withAnn) {
  var c = document.createElement("canvas"); c.width = Math.round(r.w * PX); c.height = Math.round(r.h * PX); var x = c.getContext("2d");
  x.drawImage(this.base.c, r.x * PX, r.y * PX, r.w * PX, r.h * PX, 0, 0, c.width, c.height);
  if (withAnn) x.drawImage(this.ann.c, r.x * PX, r.y * PX, r.w * PX, r.h * PX, 0, 0, c.width, c.height);
  return c;
};
Scene.prototype.cropURL = function (r, withAnn) { return this.cropCanvas(r, withAnn).toDataURL(); };
Scene.prototype.output = function () {
  this.commitText(); this.redraw();
  var s = this.sel, shot = this.cropCanvas(s, true), b = this.beauty;
  if (!b.on) return shot;
  var f = this.frameRect(), c = document.createElement("canvas"); c.width = Math.round(f.w * PX); c.height = Math.round(f.h * PX); var x = c.getContext("2d"); x.scale(PX, PX);
  var g = BG[b.bg];
  if (g[2]) { var lg = x.createLinearGradient(0, 0, f.w, f.h); g[2].forEach(function (col, i) { lg.addColorStop(i / (g[2].length - 1), col); }); x.fillStyle = lg; x.fillRect(0, 0, f.w, f.h); }
  else if (g[0] === "wallpaper") K.wallpaper(x, f.w, f.h);
  else if (g[0] === "light") { x.fillStyle = "#f2f2f4"; x.fillRect(0, 0, f.w, f.h); }
  var sx = s.x - f.x, sy = s.y - f.y;
  x.save(); x.shadowColor = "rgba(0,0,0,.32)"; x.shadowBlur = 28; x.shadowOffsetY = 10; K.rr(x, sx, sy, s.w, s.h, 10); x.fillStyle = "#fff"; x.fill(); x.restore();
  x.save(); K.rr(x, sx, sy, s.w, s.h, 10); x.clip(); x.drawImage(shot, sx, sy, s.w, s.h); x.restore();
  return c;
};
Scene.prototype.selText = function (r) {
  return this.lines.filter(function (l) { var ox = Math.max(0, Math.min(r.x + r.w, l.x + l.w) - Math.max(r.x, l.x)), oy = Math.max(0, Math.min(r.y + r.h, l.y + l.h) - Math.max(r.y, l.y)); return ox * oy > l.w * l.h * .5; })
    .sort(function (a, b) { return a.y - b.y || a.x - b.x; }).map(function (l) { return l.t; });
};
Scene.prototype.capture = function () {
  var self = this; if (!this.sel) return;
  if (this.timer && !this.counting) {
    this.counting = true; var n = this.timer;
    [this.actBar, this.colBar, this.bBar].forEach(function (b) { b.classList.remove("on"); });
    (function tick() { if (!self.isOpen) { self.counting = false; return; } if (n === 0) { self.counting = false; self.capture(); return; }
      self.countEl.textContent = n; self.countEl.classList.remove("on"); void self.countEl.offsetWidth; self.countEl.classList.add("on"); n--; setTimeout(tick, 1000); })();
    return;
  }
  var out = this.output(), s = this.beauty.on ? this.frameRect() : this.sel, text = this.selText(this.sel).join("\n");
  var fl = h("div", "flash"); this.place(fl, s.x, s.y); fl.style.width = s.w + "px"; fl.style.height = s.h + "px"; this.screen.appendChild(fl); setTimeout(function () { fl.remove(); }, 400);
  var t = { url: out.toDataURL("image/png"), pw: out.width, ph: out.height, text: text };
  this.close();
  if (this.shelf) {
    var cs = cardPreview(t), sc = Math.min(s.w / cs[0], s.h / cs[1]);
    this.shelf.add(t, { p: { x: s.x + s.w / 2, y: s.y + s.h / 2 - (18 + cs[1] / 2) * sc }, scale: sc });
  }
};
function cardPreview(t) { var a = t.pw / t.ph, w = 156, hh = w / a; if (hh > 116) { hh = 116; w = hh * a; } return [Math.max(w, 72), Math.max(hh, 52)]; }
Scene.prototype.pin = function () {
  var self = this, out = this.output(), s = this.beauty.on ? this.frameRect() : this.sel; this.close();
  var p = h("div", "pinwin", "<img alt='' draggable='false'><span class='px'>" + I.x + "</span><span class='pct'></span>"); p.querySelector("img").src = out.toDataURL();
  var z = 1, op = 1, base = { w: s.w, h: s.h }, pos = { x: s.x, y: s.y }, pct = p.querySelector(".pct"), pt;
  function lay() { p.style.left = pos.x + "px"; p.style.top = pos.y + "px"; p.style.width = base.w * z + "px"; p.style.height = base.h * z + "px"; p.style.opacity = op; }
  function show(t) { pct.textContent = t; pct.classList.add("on"); clearTimeout(pt); pt = setTimeout(function () { pct.classList.remove("on"); }, 900); }
  lay(); this.screen.appendChild(p);
  p.querySelector(".px").onclick = function (e) { e.stopPropagation(); p.remove(); };
  p.addEventListener("wheel", function (e) { e.preventDefault(); var nz = clamp(z * Math.exp(-e.deltaY * .002), .2, 3); var cx = pos.x + base.w * z / 2, cy = pos.y + base.h * z / 2; z = nz; pos.x = cx - base.w * z / 2; pos.y = cy - base.h * z / 2; lay(); show(Math.round(z * 100) + "%"); }, { passive: false });
  p.addEventListener("dblclick", function () { z = 1; lay(); show("100%"); });
  p.tabIndex = 0; p.addEventListener("pointerenter", function () { p.focus({ preventScroll: true }); });
  p.addEventListener("keydown", function (e) {
    if (/^[0-9]$/.test(e.key)) { op = e.key === "0" ? 1 : +e.key / 10; lay(); show(Math.round(op * 100) + "% opacity"); e.preventDefault(); }
    if (e.key === "Escape") p.remove();
  });
  p.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".px")) return; e.preventDefault(); (function(){try{p.setPointerCapture(e.pointerId)}catch(_){}})(); var a = self.local(e), o = { x: pos.x, y: pos.y };
    function mv(ev) { var b = self.local(ev); pos.x = o.x + b.x - a.x; pos.y = o.y + b.y - a.y; lay(); }
    function up() { p.removeEventListener("pointermove", mv); p.removeEventListener("pointerup", up); }
    p.addEventListener("pointermove", mv); p.addEventListener("pointerup", up);
  });
};

/* ---------- Scan ---------- */
Scene.prototype.scan = function () {
  var self = this, s = this.sel, q = this.qr;
  this.place(this.glow, s.x, s.y); this.glow.style.width = s.w + "px"; this.glow.style.height = s.h + "px"; this.glow.classList.add("on");
  var t0 = performance.now(); (function spin(now) { if (!self.glow.classList.contains("on")) return; self.glow.style.setProperty("--ga", ((now - t0) / 4000 * 360) % 360 + "deg"); requestAnimationFrame(spin); })(t0);
  var hitQR = q && Math.max(0, Math.min(s.x + s.w, q.x + q.w) - Math.max(s.x, q.x)) * Math.max(0, Math.min(s.y + s.h, q.y + q.h) - Math.max(s.y, q.y)) > q.w * q.h * .6;
  var lines = this.selText(s);
  setTimeout(function () {
    if (!self.sel) return;
    if (hitQR) { self.showQR(); return; }
    self.glow.classList.remove("on");
    if (!lines.length) { self.toast("No text or code found", '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ff9500"/><path d="M12 7v6M12 16.5v.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>'); self.resetSel(); return; }
    K.copy(lines.join("\n"));
    self.toast(lines.length === 1 ? "Copied 1 line of text" : "Copied " + lines.length + " lines of text", null, 2200);
    if (self.onScanned) self.onScanned(lines);
    self.resetSel();
  }, 700);
};
Scene.prototype.showQR = function () {
  var self = this, rb = this.resBar, s = this.sel;
  rb.innerHTML = ""; rb.appendChild(this.btn(I.xfill, "Close", "Esc", "x", function () { self.resetSel(); }));
  rb.appendChild(h("span", "sep")); rb.appendChild(h("span", "ico", I.globe));
  var ln = h("button", "lnk", "<b>quickcap.app</b><span>/meetup</span>"); ln.onclick = function () { K.copy("https://quickcap.app/meetup"); self.showTip(ln, "Copied"); }; rb.appendChild(ln);
  var o = h("button", "primary", "Open"); o.onmouseenter = function () { self.showTip(o, "Open in Browser", "↩"); }; o.onmouseleave = function () { self.tip.classList.remove("on"); };
  o.onclick = function () { self.tip.classList.remove("on"); self.toast("Opened in your browser", null, 1400); self.resetSel(); }; rb.appendChild(o);
  this.selBar.classList.remove("on");
  rb.classList.add("on"); var w = rb.offsetWidth, x = clamp(s.x + s.w / 2 - w / 2, 10, this.W - w - 10), y = s.y + s.h + 14;
  if (y + 60 > this.H) y = s.y - 62; this.place(rb, x, y);
};

/* ---------- keyboard ---------- */
addEventListener("keydown", function (e) {
  var s = active; if (!s || !s.isOpen || s.editing || s.auto) return;
  if (/input|textarea/i.test(e.target.tagName) || e.target.isContentEditable) return;
  var k = e.key.toLowerCase();
  if (e.key === "Escape") { s.state === "selected" ? s.resetSel() : s.close(); e.preventDefault(); return; }
  if (s.kind === "scan") return;
  if ((e.metaKey || e.ctrlKey) && k === "z") { s.undo(); e.preventDefault(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (s.state === "selected") {
    if (e.key === "Enter") { s.capture(); e.preventDefault(); return; }
    if (k === "g") { s.toggleBeauty(); e.preventDefault(); return; }
    var t = TOOLS.filter(function (x) { return x[2].toLowerCase() === k; })[0]; if (t) { s.setTool(s.tool === t[0] ? null : t[0]); e.preventDefault(); }
  } else {
    var m = MODES.filter(function (x) { return x[2].toLowerCase() === k; })[0]; if (m) { s.setMode(m[0]); e.preventDefault(); }
  }
});
window.QCScene = Scene;
})();


/* ---------- Autoplay: each feature is a scripted loop with a fake pointer ---------- */
(function () {
"use strict";
var K = window.QCKit, h = K.h, clamp = K.clamp;
var CURSOR = '<svg viewBox="0 0 28 28" width="28" height="28"><path d="M8.2 3.6v17.6l4.3-4.1 2.7 6.3 3-1.3-2.7-6.2h5.9z" fill="#000" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
var CROSS = '<svg viewBox="0 0 28 28" width="28" height="28"><path d="M14 4v20M4 14h20" stroke="#fff" stroke-width="3.2"/><path d="M14 4v20M4 14h20" stroke="#000" stroke-width="1.4"/></svg>';
function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function Player(scene) {
  this.s = scene; this.token = 0;
  var c = h("div", ""); c.style.cssText = "position:absolute;left:0;top:0;z-index:90;pointer-events:none;will-change:transform;transition:opacity .25s";
  c.innerHTML = CURSOR; scene.screen.appendChild(c); this.cur = c; this.pos = { x: scene.W * .6, y: scene.H * .7 }; this.kind = "arrow"; this.place();
  this.keycap = h("div", "glass"); this.keycap.style.cssText = "position:absolute;z-index:91;left:50%;bottom:22px;transform:translateX(-50%) translateY(10px);height:44px;min-width:44px;padding:0 14px;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:6px;font:600 17px " + K.FONT + ";color:rgba(0,0,0,.8);opacity:0;transition:opacity .2s,transform .3s cubic-bezier(.3,1.3,.6,1);pointer-events:none";
  scene.screen.appendChild(this.keycap);
}
Player.prototype.place = function () {
  var o = this.kind === "cross" ? 14 : 8; this.cur.style.transform = "translate(" + (this.pos.x - o) + "px," + (this.pos.y - (this.kind === "cross" ? 14 : 3.6)) + "px)";
};
Player.prototype.setKind = function (k) { this.kind = k; this.cur.innerHTML = k === "cross" ? CROSS : CURSOR; this.place(); };
Player.prototype.alive = function (t) { return t === this.token; };
Player.prototype.wait = function (ms) { var self = this, t = this.token; return new Promise(function (res, rej) { setTimeout(function () { self.alive(t) ? res() : rej("stop"); }, ms); }); };
Player.prototype.move = function (x, y, ms, onStep) {
  var self = this, t = this.token, a = { x: this.pos.x, y: this.pos.y }, d = Math.hypot(x - a.x, y - a.y);
  ms = ms || clamp(d * 1.1, 260, 900);
  return new Promise(function (res, rej) {
    var t0 = performance.now();
    (function f(now) {
      if (!self.alive(t)) return rej("stop");
      var k = clamp((now - t0) / ms, 0, 1), e = ease(k);
      self.pos = { x: a.x + (x - a.x) * e, y: a.y + (y - a.y) * e }; self.place(); if (onStep) onStep(self.pos);
      k < 1 ? requestAnimationFrame(f) : res();
    })(t0);
  });
};
Player.prototype.ev = function (type, el, extra) {
  var r = this.s.screen.getBoundingClientRect(), sc = this.s.scale;
  var o = Object.assign({ bubbles: true, cancelable: true, clientX: r.left + this.pos.x * sc, clientY: r.top + this.pos.y * sc, pointerId: 1, button: 0, buttons: type === "pointerup" ? 0 : 1, pointerType: "mouse", isPrimary: true }, extra || {});
  (el || this.s.catcher).dispatchEvent(new PointerEvent(type, o));
};
Player.prototype.press = function (el) { this.ev("pointerdown", el); };
Player.prototype.release = function (el) { this.ev("pointerup", el); };
Player.prototype.drag = function (x, y, ms, el) { var self = this; return this.move(x, y, ms, function () { self.ev("pointermove", el); }); };
Player.prototype.click = function (btn) {
  var self = this, b = this.center(btn);
  return this.move(b.x, b.y).then(function () { return self.wait(120); }).then(function () {
    btn.dispatchEvent(new MouseEvent("mouseenter")); btn.classList.add("pressed"); return self.wait(110);
  }).then(function () { btn.classList.remove("pressed"); btn.click(); btn.dispatchEvent(new MouseEvent("mouseleave")); return self.wait(160); });
};
Player.prototype.hoverTip = function (btn, title, key) { var self = this, b = this.center(btn); return this.move(b.x, b.y).then(function () { self.s.showTip(btn, title, key); return self.wait(650); }).then(function () { self.s.tip.classList.remove("on"); }); };
Player.prototype.center = function (el) { var r = el.getBoundingClientRect(), sr = this.s.screen.getBoundingClientRect(), sc = this.s.scale; return { x: (r.left - sr.left + r.width / 2) / sc, y: (r.top - sr.top + r.height / 2) / sc }; };
Player.prototype.key = function (label, fn) {
  var self = this, k = this.keycap; k.textContent = label; k.style.opacity = 1; k.style.transform = "translateX(-50%)";
  if (fn) fn();
  return this.wait(520).then(function () { k.style.opacity = 0; k.style.transform = "translateX(-50%) translateY(10px)"; return self.wait(180); });
};
Player.prototype.stop = function () { this.token++; this.keycap.style.opacity = 0; };

window.QCPlayer = Player;
})();

/* ---------- Feature films ---------- */
(function () {
"use strict";
var K = window.QCKit, h = K.h;
var nav = document.getElementById("nav");
if (nav) addEventListener("scroll", function () { nav.classList.toggle("scrolled", scrollY > 4); }, { passive: true });
document.querySelectorAll(".copy").forEach(function (b) {
  var label = b.textContent;
  b.addEventListener("click", function () { K.copy(b.dataset.copy); b.textContent = b.dataset.done; setTimeout(function () { b.textContent = label; }, 1500); });
});
var stage = document.getElementById("film"); if (!stage) return;
var tabs = Array.prototype.slice.call(document.querySelectorAll(".ftab")), bar = document.getElementById("fprog");
var cur = null, idx = 0, visible = true, paused = false;

/* hero-style scene with the chart + mail windows and a populated shelf */
function heroScene(withShelf) {
  stage.innerHTML = "";
  var sc = new window.QCScene(stage, "hero", { auto: true });
  if (withShelf !== false) {
    var shelf = new window.QCShelf({ root: sc.screen, width: sc.W, tip: sc.tip, onAction: function () {},
      dropTarget: { hover: function (p) { var r = sc.mailR, on = p.x > r.x && p.x < r.x + r.w && p.y > r.y + 120 && p.y < r.y + r.h; sc.mailHi.style.boxShadow = on ? "inset 0 0 0 3px rgba(10,132,255,.55)" : "none"; },
        drop: function (p, c) { var r = sc.mailR, on = p.x > r.x && p.x < r.x + r.w && p.y > r.y + 120 && p.y < r.y + r.h; sc.mailHi.style.boxShadow = "none"; if (!on) return false; var img = new Image(); img.src = c.t.url; sc.mailDrops.appendChild(img); return true; } } });
    sc.shelf = shelf; shelf.scale = sc.scale; var f0 = sc.fit.bind(sc); sc.fit = function () { f0(); shelf.scale = sc.scale; };
    K.THUMBS.slice().reverse().forEach(function (f) { shelf.add(f()); });
  }
  return sc;
}
function scanScene() { stage.innerHTML = ""; var sc = new window.QCScene(stage, "scan", { auto: true }); return sc; }
function chart(sc) { return sc.chartR; }

var FILMS = {
  capture: function (P, sc) {
    var c = chart(sc), x0 = c.x + c.w * .38, y0 = c.y + 150, x1 = c.x + c.w - 32, y1 = c.y + c.h - 24;
    return P.move(sc.iconR.x + 13, 13).then(function () { return P.key("⇧ ⌘ 2", function () { sc.open("area"); }); })
      .then(function () { P.setKind("cross"); return P.move(x0 - 6, y0 - 6, 700); })
      .then(function () { P.press(); return P.drag(x1, y1, 1100); })
      .then(function () { P.release(); P.setKind("arrow"); return P.wait(500); })
      .then(function () { return P.click(sc.toolBtns.arrow); })
      .then(function () { P.setKind("cross"); return P.move(c.x + c.w * .5, c.y + c.h * .52, 600); })
      .then(function () { P.press(); return P.drag(c.x + c.w * .74, c.y + c.h * .63, 520); })
      .then(function () { P.release(); P.setKind("arrow"); return P.click(sc.toolBtns.rect); })
      .then(function () { P.setKind("cross"); return P.move(c.x + c.w * .765, c.y + c.h * .52, 500); })
      .then(function () { P.press(); return P.drag(c.x + c.w * .875, c.y + c.h * .9, 520); })
      .then(function () { P.release(); P.setKind("arrow"); return P.wait(500); })
      .then(function () { return P.click(sc.capBtn); })
      .then(function () { return P.move(sc.W * .55, sc.H * .62, 700); })
      .then(function () { return P.wait(2400); });
  },
  shelf: function (P, sc) {
    var cards = sc.shelf.cards;
    function cardAt(i) { var c = sc.shelf.cards[i]; return { x: c.hang.x, y: c.hang.y + 18 + c.hgt / 2 }; }
    var a = cardAt(0), b = cardAt(1), m = sc.mailR;
    return P.move(a.x + 30, a.y + 10, 800)
      .then(function () { cards[0].el.dispatchEvent(new PointerEvent("pointerenter")); return P.wait(900); })
      .then(function () { return P.hoverTip(sc.shelf.tb.children[1], "Copy Image"); })
      .then(function () { return P.hoverTip(sc.shelf.tb.children[2], "Copy Text"); })
      .then(function () { cards[0].el.dispatchEvent(new PointerEvent("pointerleave")); return P.move(b.x, b.y, 600); })
      .then(function () { var e = cards[1].el; e.dispatchEvent(new PointerEvent("pointerenter")); return P.wait(400).then(function () { P.press(e); return P.drag(m.x + m.w * .45, m.y + m.h * .7, 1300, e); }).then(function () { return P.wait(300); }).then(function () { P.release(e); }); })
      .then(function () { return P.wait(900); })
      .then(function () { var c = cardAt(3); return P.move(c.x - 10, c.y, 900).then(function () { sc.shelf.cards[3].el.dispatchEvent(new PointerEvent("pointerenter")); return P.wait(700); }); })
      .then(function () { var t = sc.shelf.cards[3].cbs[0]; return P.click(t); })
      .then(function () { return P.move(sc.W * .45, sc.H * .75, 900); })
      .then(function () { return P.wait(2200); });
  },
  background: function (P, sc) {
    var c = chart(sc), mr = c.x + 260, mt = c.y + 136;
    return P.move(sc.iconR.x + 13, 13).then(function () { return P.key("⇧ ⌘ 2", function () { sc.open("area"); }); })
      .then(function () { P.setKind("cross"); return P.move(mr, mt, 700); })
      .then(function () { P.press(); return P.drag(c.x + c.w - 30, c.y + c.h - 26, 900); })
      .then(function () { P.release(); P.setKind("arrow"); return P.wait(400); })
      .then(function () { return P.key("G", function () { sc.toggleBeauty(); }); })
      .then(function () { return P.wait(700); })
      .then(function () { return P.click(sc.bgBtns[1]); }).then(function () { return P.wait(500); })
      .then(function () { return P.click(sc.bgBtns[2]); }).then(function () { return P.wait(500); })
      .then(function () { return P.click(sc.bgBtns[4]); }).then(function () { return P.wait(500); })
      .then(function () { return P.click(sc.padBtns[2]); }).then(function () { return P.wait(500); })
      .then(function () { return P.click(sc.ratioBtns[1]); }).then(function () { return P.wait(500); })
      .then(function () { return P.click(sc.bgBtns[0]); }).then(function () { return P.wait(700); })
      .then(function () { return P.click(sc.capBtn); })
      .then(function () { return P.move(sc.W * .55, sc.H * .62, 700); }).then(function () { return P.wait(2200); });
  },
  scan: function (P, sc) {
    var f = sc.flyR, q = sc.qr, px = f.x + 54, py = f.y + 98;
    return P.move(sc.iconR.x + 13, 13).then(function () { return P.key("⇧ ⌘ 1", function () { sc.open("scan"); }); })
      .then(function () { P.setKind("cross"); return P.move(px - 12, py - 10, 700); })
      .then(function () { P.press(); return P.drag(px + 330, py + 220, 1100); })
      .then(function () { P.release(); P.setKind("arrow"); return P.wait(2400); })
      .then(function () { P.setKind("cross"); return P.move(q.x - 12, q.y - 12, 900); })
      .then(function () { P.press(); return P.drag(q.x + q.w + 12, q.y + q.h + 12, 700); })
      .then(function () { P.release(); P.setKind("arrow"); return P.wait(1300); })
      .then(function () { var o = sc.resBar.querySelector(".primary"); return P.hoverTip(o, "Open in Browser", "↩"); })
      .then(function () { return P.wait(1600); });
  },
  pin: function (P, sc) {
    var c = chart(sc), x0 = c.x + c.w * .38, y0 = c.y + 150;
    return P.move(sc.iconR.x + 13, 13).then(function () { return P.key("⇧ ⌘ 2", function () { sc.open("area"); }); })
      .then(function () { P.setKind("cross"); return P.move(x0, y0, 700); })
      .then(function () { P.press(); return P.drag(c.x + c.w - 32, c.y + c.h - 24, 900); })
      .then(function () { P.release(); P.setKind("arrow"); return P.wait(400); })
      .then(function () { return P.click(sc.pinBtn); })
      .then(function () { return P.wait(500); })
      .then(function () {
        var pw = sc.screen.querySelector(".pinwin"); var b = P.center(pw);
        return P.move(b.x, b.y, 600).then(function () { P.press(pw); return P.drag(sc.mailR.x + 40, sc.mailR.y + 150, 1300, pw); }).then(function () { P.release(pw); return P.wait(500); })
          .then(function () { pw.focus({ preventScroll: true }); return P.key("5", function () { pw.dispatchEvent(new KeyboardEvent("keydown", { key: "5", bubbles: true })); }); })
          .then(function () { return P.wait(900); })
          .then(function () { return P.key("0", function () { pw.dispatchEvent(new KeyboardEvent("keydown", { key: "0", bubbles: true })); }); });
      })
      .then(function () { return P.move(sc.W * .4, sc.H * .8, 800); }).then(function () { return P.wait(1800); });
  }
};
var ORDER = tabs.map(function (t) { return t.dataset.film; });

function play(i, manual) {
  idx = (i + ORDER.length) % ORDER.length;
  tabs.forEach(function (t, j) { t.setAttribute("aria-selected", String(j === idx)); });
  if (cur) cur.P.stop();
  var name = ORDER[idx], sc = name === "scan" ? scanScene() : heroScene(name !== "pin");
  var cap = document.getElementById("fcap"); if (cap) { cap.querySelector("h3").textContent = tabs[idx].dataset.title; cap.querySelector("p").textContent = tabs[idx].dataset.desc; cap.classList.remove("swap"); void cap.offsetWidth; cap.classList.add("swap"); }
  var P = new window.QCPlayer(sc), t0 = performance.now(); cur = { P: P, sc: sc, w: stage.clientWidth };
  stage.classList.remove("in"); void stage.offsetWidth; stage.classList.add("in");
  bar.style.transition = "none"; bar.style.transform = "scaleX(0)";
  var token = P.token;
  P.wait(500).then(function () { return FILMS[name](P, sc); }).then(function () {
    if (P.token !== token) return;
    bar.style.transition = "transform .3s"; bar.style.transform = "scaleX(1)";
    setTimeout(function () { if (P.token === token) next(); }, 300);
  }, function () {});
  (function prog(now) { if (P.token !== token) return; var d = (now - t0) / 1000; bar.style.transition = "none"; bar.style.transform = "scaleX(" + Math.min(d / est(name), .98) + ")"; requestAnimationFrame(prog); })(t0);
}
function est(n) { return { capture: 11, shelf: 12, background: 12, scan: 11, pin: 11 }[n] || 11; }
function next() { if (!visible) { paused = true; return; } play(idx + 1); }
tabs.forEach(function (t, j) { t.addEventListener("click", function () { play(j, true); var r = stage.closest(".films").getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 4) stage.closest(".films").scrollIntoView({ behavior: "smooth", block: "start" }); }); });
if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
  visible = es[0].isIntersecting;
  if (visible && (paused || !cur)) { paused = false; play(cur ? idx : 0); }
}, { threshold: .35 }).observe(stage);
else play(0);
var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (cur && stage.clientWidth !== cur.w) { cur.w = stage.clientWidth; play(idx); } }, 300); });
})();

/* Entrance reveal */
(function () {
  var all = [].slice.call(document.querySelectorAll(".rv"));
  document.querySelectorAll("#more .intro, .ins-head, .feat, .step").forEach(function (el) {
    var i = [].indexOf.call(el.parentNode.children, el);
    var cols = el.classList.contains("feat") ? (innerWidth <= 600 ? 1 : innerWidth <= 900 ? 2 : 3) : 1;
    el.classList.add("rv"); el.style.setProperty("--d", (el.classList.contains("step") ? i * .06 : (i % cols) * .06) + "s");
    all.push(el);
  });
  var show = function (el) { el.classList.add("on"); };
  if (!("IntersectionObserver" in window)) { all.forEach(show); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
  requestAnimationFrame(function () { all.forEach(function (el) { io.observe(el); }); });
})();

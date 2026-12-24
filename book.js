// The sample season on the home page, and the drawing of it. The geometry is the same as in the app.
// Runs on its own: nothing is loaded, stored or sent.
(function (root) {
  "use strict";

  // One letter a day. d done, D done and added a day late, s smaller version, p part of it, r rest, x or - nothing recorded.
  var plans = [
    { name: "Read", asks: "10 minutes, every day", days: ["ddsdddd", "dxddddr", "ddpdsdd", "dddDddd", "dxxxsdd", "ddrdddd", "dddddsd", "xdddrdd",
      "ddddddd", "dpdxddd", "rrrsddd", "ddddxdd", "dddsddd", "ddddddd", "dd"].join("") },
    { name: "Go for a walk", asks: "15 minutes, 4 days a chapter", times: 4, days: ["d-dd-d-", "-d-d--d", "d-d-dd-", "dd-dd-d", "------d", "-d-s-dd",
      "d-dd-d-", "--d-d--", "dd-d-d-", "d--dd-d", "-----dd", "d-d-dd-", "-dd-d-d", "d-dd-d-", "d-"].join("") },
    // January 1, 2027 is a Friday, so the third day of each chapter is the Sunday that asks.
    { name: "Write to someone", asks: "Every Sunday", sunday: true, days: ["--d----", "--d----", "-------", "--d----", "-------", "--d----",
      "--d----", "-------", "--d----", "--d----", "--r----", "--d----", "--d----", "--d----", "--"].join("") }
  ];
  var lines = {
    1: "Started on the couch with cold tea. It counted.", 4: "Three pages, half asleep.", 11: "Finished the lighthouse book.",
    20: "Too cold to go far. Went anyway.", 33: "Back at it. Only a page or two.", 37: "Walked home the long way with Sam.",
    45: "Watched the ferries come in.", 66: "Snow. Twice round the block.", 80: "New book. It starts with a map.",
    97: "Read the last chapter out loud to Sam.", 100: "One page, then the light off."
  };
  var LENGTH = 100, WEEK = 7;

  function dateOf(n) { return new Date(Date.UTC(2027, 0, n)); }
  function words(date, options) { return new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: "UTC" }, options)).format(date); }

  function markOf(plan, n) {
    var letter = plan.days[n - 1], asked = plan.sunday ? dateOf(n).getUTCDay() === 0 : !plan.times;
    if (letter === "d" && plan.times) {
      // More walks than the chapter asked for are extra.
      var first = Math.floor((n - 1) / WEEK) * WEEK, before = plan.days.slice(first, n - 1).replace(/-/g, "").length;
      if (before >= plan.times) return { kind: "extra", text: "Extra" };
    }
    if (letter === "d") return { kind: "done", text: "Done" };
    if (letter === "D") return { kind: "done", text: "Done, added later", late: true };
    if (letter === "s") return { kind: "smaller", text: "Smaller version done" };
    if (letter === "p") return { kind: "partly", text: "2 of 10 minutes" };
    if (letter === "r") return { kind: "rest", text: "Rest" };
    return asked ? { kind: "missed", text: "Not done" } : { kind: "notAsked", text: "Not today" };
  }

  function dayOf(n) {
    var marks = plans.map(function (plan) { return markOf(plan, n); });
    function has(kind) { return marks.some(function (m) { return m.kind === kind; }); }
    var effort = has("done") || has("extra") || has("smaller") || has("partly");
    var state = effort ? (has("partly") || has("missed") ? "partly" : has("smaller") ? "smaller" : "done")
      : has("missed") ? "missed" : has("rest") ? "rest" : "quiet";
    return { number: n, marks: marks, state: state, late: marks.some(function (m) { return m.late; }), line: lines[n] };
  }

  var days = [];
  for (var n = 1; n <= LENGTH; n++) days.push(dayOf(n));
  var chapters = [];
  for (var c = 0; c * WEEK < LENGTH; c++) {
    var some = days.slice(c * WEEK, c * WEEK + WEEK);
    var kept = some.filter(function (d) { return d.marks[1].kind !== "notAsked"; }).length;
    chapters.push({ number: c + 1, days: some, loops: Math.max(0, (some.length === WEEK ? 4 : 1) - kept) });
  }

  // Small differences between one page and the next, always the same for the same page. Paper is never perfectly even.
  var grainKept = {};
  function grain(a, salt) {
    var key = a + "." + salt;
    if (key in grainKept) return grainKept[key];
    var all = (1n << 64n) - 1n, z = (BigInt(a * 7919 + salt * 104729) + 0x9E3779B97F4A7C15n) & all;
    z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & all;
    z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & all;
    return (grainKept[key] = Number((z ^ (z >> 31n)) % 10000n) / 10000);
  }

  function f(x) { return String(Math.round(x * 100) / 100); }
  function rect(x, y, w, h, cls, r) {
    return '<rect class="' + cls + '" x="' + f(x) + '" y="' + f(y) + '" width="' + f(Math.max(0, w)) + '" height="' + f(Math.max(0, h)) + '"' + (r ? ' rx="' + f(r) + '"' : "") + "/>";
  }
  function path(d, cls, width) { return '<path class="' + cls + '" d="' + d + '"' + (width ? ' stroke-width="' + f(width) + '"' : "") + "/>"; }

  // The book on its table. `pages` from 0 to 100; `bound` puts the lid on.
  function drawing(pages, bound) {
    var W = 460, H = 500, square = W * 0.018, left = W * 0.07 + square, right = W - left, board = H * 0.02, depth = H * 0.11;
    var floor = H * 0.945 - board, room = floor - board - depth - H * 0.015, pitch = room / (LENGTH + (chapters.length - 1) * 0.95), gap = pitch * 0.95, width = right - left;
    var out = [];
    function top(n) { return n > 0 ? floor - n * pitch - Math.floor((n - 1) / WEEK) * gap : floor; }
    function face(y, over) {
      var inset = width * 0.085;
      return "M" + f(left - over) + " " + f(y) + "H" + f(right + over) + "L" + f(right + over - inset) + " " + f(y - depth) + "H" + f(left - over + inset) + "Z";
    }
    function edge(y) {
      out.push(rect(left - square, y, width + square * 2, board, "board", board * 0.22));
      out.push(rect(left - square + 1, y + board * 0.76, width + square * 2 - 2, board * 0.24, "shade"));
    }

    out.push('<ellipse class="under" cx="' + f(W / 2) + '" cy="' + f(floor + board * 1.25) + '" rx="' + f(width / 2 + square * 1.5) + '" ry="' + f(board * 0.95) + '"/>');
    if (!bound) {
      var high = top(LENGTH) - board;
      out.push(path("M" + f(left - square) + " " + f(floor) + "V" + f(high) + "M" + f(right + square) + " " + f(floor) + "V" + f(high) + face(high, square), "ahead"));
    }
    out.push(path(face(floor, square), "back"));
    edge(floor);

    chapters.forEach(function (chapter) {
      var first = chapter.days[0].number, end = chapter.days[chapter.days.length - 1].number, last = Math.min(end, pages);
      if (last < first) return;
      var whole = last === end, sewn = whole && (bound || pages > end);
      var foot = top(first) + pitch, head = top(last), nudge = (grain(chapter.number, 3) - 0.5) * width * 0.014, x0 = left + nudge;
      out.push(rect(left + width * 0.006, foot - 0.5, width * 0.988, gap + 1, "crease"));
      out.push(rect(x0, head, width, foot - head, "paper", pitch * 0.9));
      chapter.days.forEach(function (day) {
        if (day.number > last) return;
        var today = !bound && day.number === pages, y = top(day.number), line = Math.max(0.35, pitch * 0.13);
        var x = x0 + (grain(day.number, 1) - 0.5) * width * 0.006, w = width;
        if (today) { x -= square * 0.7; w += square * 1.4; }
        if (day.state === "quiet") {
          w *= 0.86;
          out.push(rect(x + w, y, right + nudge - x - w, pitch, "hollow"));
        }
        if (today) out.push(rect(x, y, w, pitch, "paper"));
        out.push(rect(x, y + pitch - line, w, line, "edge"));
        var margin = width * 0.045, start = x + margin + grain(day.number, 5) * margin * 0.35, stop = x + w - margin - grain(day.number, 6) * margin * 0.35;
        var tall = pitch * 0.62, yy = y + (pitch - line - tall) / 2, long = stop - start, ink = today ? "ribbon" : "ink";
        if (day.state === "done") out.push(rect(start, yy, long, tall, ink));
        if (day.state === "smaller") out.push(rect(start, yy, long * 0.39, tall, ink), rect(start + long * 0.61, yy, long * 0.39, tall, ink));
        if (day.state === "partly") out.push(rect(start, yy, long * 0.5, tall, ink));
        if (day.state === "rest") out.push(path("M" + f(x + w) + " " + f(y) + "V" + f(y + pitch - line) + "H" + f(x + w - width * 0.055) + "Z", "fold"));
        if (day.late) out.push(rect(x + w, y, square * 1.1, pitch * 0.8, "tab"));
      });
      var tx = x0 + width * 0.115;
      if (sewn) {
        var run = "M" + f(tx) + " " + f(head - gap * 0.6) + "V" + f(foot + gap * 0.6) + "M" + f(tx + width * 0.02) + " " + f(head - gap * 0.6) + "V" + f(foot + gap * 0.6);
        out.push(path(run, "threadUnder", width * 0.0128), path(run, "thread", width * 0.0075));
      } else if (whole) {
        out.push(rect(tx - width * 0.03, head - gap * 0.5, width * 0.1, foot - head + gap, "band"));
      }
      if (whole && (bound || pages > end)) {
        var step = Math.min(Math.max(4, pitch * 2), (foot - head) / Math.max(1, chapter.loops)), lh = step * 0.86, lw = Math.min(lh * 1.4, left * 0.7);
        for (var i = 0; i < chapter.loops; i++) {
          var lx = x0 + width - 0.5, ly = foot - i * step - lh;
          out.push(path("M" + f(lx) + " " + f(ly + lh * 0.2) + "C" + f(lx + lw * 1.3) + " " + f(ly - lh * 0.1) + " " + f(lx + lw * 1.3) + " " + f(ly + lh * 1.1) + " " + f(lx) + " " + f(ly + lh * 0.8), "loop", 1.1));
        }
      }
    });

    var y = top(pages);
    if (bound) {
      y -= board;
      out.push(path(face(y, square), "lid"));
      var inset = width * 0.085, a = 0.13, b = 0.87, e = width * 0.035 - square;
      out.push(path("M" + f(left + e + inset * a) + " " + f(y - depth * a) + "H" + f(right - e - inset * a) + "L" + f(right - e - inset * b) + " " + f(y - depth * b) + "H" + f(left + e + inset * b) + "Z", "tooled"));
      edge(y);
    } else if (pages > 0) {
      var over = square * 0.7;
      out.push(path(face(y, over), "page"));
      // Today's marks, lying flat on the top page.
      var row = 0;
      days[pages - 1].marks.forEach(function (mark) {
        if (mark.kind === "notAsked") return;
        var v = 0.68 - 0.21 * row++;
        function at(u, vv) {
          var far = vv * (1.25 - 0.25 * vv), inn = width * 0.085 * far, from = left - over + inn;
          return f(from + (right + over - inn - from) * u) + " " + f(y - depth * far);
        }
        function strip(p, q, cls) { out.push(path("M" + at(0.12 + 0.6 * p, v) + "L" + at(0.12 + 0.6 * q, v) + "L" + at(0.12 + 0.6 * q, v + 0.11) + "L" + at(0.12 + 0.6 * p, v + 0.11) + "Z", cls)); }
        if (mark.kind === "done" || mark.kind === "extra") strip(0, 1, "ribbon");
        if (mark.kind === "smaller") { strip(0, 0.39, "ribbon"); strip(0.61, 1, "ribbon"); }
        if (mark.kind === "partly") strip(0, 0.2, "ribbon");
        if (mark.kind === "partly" || mark.kind === "missed") strip(0, 1, "bare");
      });
      var rw = width * 0.034, rx = right - width * 0.2, re = Math.min(y + H * 0.2, H * 0.985), rd = re - y;
      out.push(path("M" + f(rx) + " " + f(y) + "h" + f(rw) + "C" + f(rx + rw * 1.5) + " " + f(y + rd * 0.35) + " " + f(rx + rw * 0.7) + " " + f(y + rd * 0.7) + " " + f(rx + rw * 1.15) + " " + f(re) +
        "L" + f(rx + rw * 0.62) + " " + f(re - rw * 0.55) + "L" + f(rx + rw * 0.12) + " " + f(re) + "C" + f(rx - rw * 0.3) + " " + f(y + rd * 0.7) + " " + f(rx + rw * 0.5) + " " + f(y + rd * 0.35) + " " + f(rx) + " " + f(y) + "Z", "ribbon"));
    }
    return out.join("");
  }

  // One mark, as in the app: shape says everything.
  function mark(kind, late) {
    var W = 56, H = 20, t = H * 0.26, h = H - t, w = W, s = "";
    if (kind === "extra") w = W - H * 0.8;
    function bar(a, b) { return rect(w * a, t, w * (b - a), h, "m-ink", 2); }
    var box = rect(0.75, t + 0.75, w - 1.5, h - 1.5, "m-line", 1.5);
    if (kind === "done" || kind === "extra") s = bar(0, 1);
    if (kind === "smaller") s = bar(0, 0.39) + bar(0.61, 1);
    if (kind === "partly") s = bar(0, 0.4) + box;
    if (kind === "missed") s = box;
    if (kind === "notAsked") s = rect(0, t + h / 2 - 1.2, w * 0.28, 2.4, "m-dash");
    if (kind === "rest") {
      var q = h * 0.86;
      s = path("M" + f(w - q) + " " + f(t + 0.75) + "H0.75V" + f(H - 0.75) + "H" + f(w - 0.75) + "V" + f(t + q), "m-line") + path("M" + f(w - q) + " " + f(t + 0.75) + "L" + f(w - 0.75) + " " + f(t + q) + "H" + f(w - q) + "Z", "m-ink");
    }
    if (kind === "extra") {
      var p = H * 0.62, arm = p * 0.26, cx = W - p / 2, cy = t + h / 2;
      s += rect(cx - p / 2, cy - arm / 2, p, arm, "m-ink") + rect(cx - arm / 2, cy - p / 2, arm, p, "m-ink");
    }
    if (kind === "loop") s = path("M1.5 19C15 13 14 6 8 6S1 13 14.5 19", "m-loop");
    if (late) s += rect(w - w * 0.26 * 1.35, 0, w * 0.26, t * 0.75, "m-ink");
    return '<svg class="mark" viewBox="0 0 56 20" width="56" height="20" aria-hidden="true" focusable="false">' + s + "</svg>";
  }

  var book = { drawing: drawing, mark: mark, days: days, chapters: chapters, plans: plans, words: words, dateOf: dateOf, length: LENGTH };
  if (typeof module !== "undefined" && module.exports) { module.exports = book; return; }

  // The page.
  var slider = document.getElementById("day"), stack = document.getElementById("stack"), sheet = document.getElementById("sheet");
  if (!slider || !stack || !sheet || typeof BigInt === "undefined") return;

  function show() {
    var n = Number(slider.value), bound = n > LENGTH;
    stack.innerHTML = '<svg viewBox="0 0 460 500" aria-hidden="true" focusable="false">' + drawing(Math.min(n, LENGTH), bound) + "</svg>";
    if (bound) {
      sheet.innerHTML = '<p class="sheet-day">Bound</p><p class="sheet-date">100 pages, January 1 to April 10, 2027</p>' +
        '<p class="sheet-line">I thought I’d remember the good weeks. I remember the Tuesday I started again.</p>';
      slider.setAttribute("aria-valuetext", "Bound. 100 pages, January 1 to April 10, 2027.");
      return;
    }
    var day = days[n - 1], date = words(dateOf(n), { weekday: "long", month: "long", day: "numeric" });
    sheet.innerHTML = '<p class="sheet-day">Day ' + n + " of 100</p>" + '<p class="sheet-date">' + date + "</p><ul>" + day.marks.map(function (m, i) {
      return "<li><span><strong>" + plans[i].name + "</strong> <small>" + m.text + "</small></span>" + mark(m.kind, m.late) + "</li>";
    }).join("") + "</ul>" + (day.line ? '<p class="sheet-line">' + day.line + "</p>" : "");
    slider.setAttribute("aria-valuetext", "Day " + n + ", " + date + ". " + day.marks.map(function (m, i) { return plans[i].name + ": " + m.text; }).join(". ") + "." + (day.line ? " " + day.line : ""));
  }
  slider.addEventListener("input", show);
  document.documentElement.classList.add("js");
  show();
})(this);

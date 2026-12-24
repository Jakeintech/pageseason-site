// Draws the still pictures in img/ from book.js, with the colours at the end of site.css.  node tools/draw.js
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), book = require("../book.js");
const css = fs.readFileSync(path.join(root, "site.css"), "utf8").split("/* book:")[1].split("*/")[1].trim();
const save = (name, text) => { fs.mkdirSync(path.dirname(path.join(root, "img", name)), { recursive: true }); fs.writeFileSync(path.join(root, "img", name), text + "\n"); };
const svg = (box, size, body, style = css) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${size}><style>${style}</style>${body}</svg>`;

save("day-37.svg", svg("0 0 460 500", 'width="460" height="500"', book.drawing(37, false)));

const marks = css.split("\n").filter((line) => line.startsWith("svg ") || line.startsWith("@media") || line.startsWith(".m-ink")).join("\n");
for (const [name, kind, late] of [["done", "done"], ["smaller", "smaller"], ["partly", "partly"], ["missed", "missed"], ["rest", "rest"], ["not-today", "notAsked"], ["extra", "extra"], ["added-later", "done", true], ["day-short", "loop"]]) {
  const body = book.mark(kind, late).replace(/^<svg[^>]*>/, "").replace("</svg>", "");
  save(`marks/${name}.svg`, svg("0 0 56 20", 'width="56" height="20"', body, marks));
}

// The app's icon: a sewn booklet on yellow cloth.
save("icon.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><rect width="1024" height="1024" rx="230" fill="#F2B61B"/><rect x="279" y="172" width="500" height="680" rx="52" fill="#B97F00"/><rect x="245" y="172" width="500" height="680" rx="52" fill="#fff"/><g stroke="#17233A" stroke-width="34" stroke-linecap="round" fill="none"><path d="M363 189V835M262 292H363M262 440H363M262 584H363M262 732H363"/></g></svg>');

// The social picture, 1200 by 630. Turned into social.png by hand: see README.md.
const light = css.replace(/@media \(prefers-color-scheme: dark\).*\n/, "");
let weave = "";
for (let x = 0; x < 1200; x += 4) weave += `M${x} 0V630`;
save("social.svg", svg("0 0 1200 630", 'width="1200" height="630"', `<rect width="1200" height="630" fill="#E3E8ED"/><rect width="690" height="630" fill="#F2B61B"/><path d="${weave.replace(/M(\d+) 0V630/g, (all, x) => (x < 690 ? all : ""))}" stroke="#000" stroke-opacity=".045"/><rect x="34" width="9" height="630" fill="#000" fill-opacity=".16"/><rect x="43" width="9" height="630" fill="#fff" fill-opacity=".24"/><rect x="682" width="8" height="630" fill="#BD8E15"/><g font-family="Superclarendon, Rockwell, Georgia, serif" font-weight="700" fill="#17233A"><text font-size="74"><tspan x="92" y="190">100 days.</tspan><tspan x="92" y="276">One finished</tspan><tspan x="92" y="362">book.</tspan></text><text x="92" y="540" font-size="36">Pageseason</text></g><svg x="722" y="52" width="446" height="526" viewBox="0 0 460 500">${book.drawing(100, true)}</svg>`, light));

import { pool } from "./db";
import { runJudge } from "./judge";
import type { Code } from "./judge";

const solutions: Record<string, Code> = {
  "toggle-button": {
    html: `<button id="btn">OFF</button>`,
    css: "",
    js: `const b = document.getElementById("btn");
b.onclick = () => { b.textContent = b.textContent === "OFF" ? "ON" : "OFF"; };`,
  },
  counter: {
    html: `<span id="count">0</span>
<button id="inc">+</button>
<button id="dec">-</button>`,
    css: "",
    js: `const c = document.getElementById("count");
document.getElementById("inc").onclick = () => { c.textContent = Number(c.textContent) + 1; };
document.getElementById("dec").onclick = () => { c.textContent = Number(c.textContent) - 1; };`,
  },
  "center-a-box": {
    html: `<div id="box">Hello</div>`,
    css: `body { display: grid; place-items: center; height: 100vh; margin: 0; }
#box { width: 120px; height: 120px; background: #111; color: #fff; }`,
    js: "",
  },
};

async function main() {
  for (const slug of Object.keys(solutions)) {
    const { rows } = await pool.query("SELECT * FROM problems WHERE slug = $1", [slug]);
    const p = rows[0];
    const starter: Code = { html: p.starter_html, css: p.starter_css, js: p.starter_js };
    const a = await runJudge(starter, p.test_spec);
    const b = await runJudge(solutions[slug], p.test_spec);
    console.log(slug + " | starter: " + a.status + " | solution: " + b.status + " (" + b.runtimeMs + " ms)");
    if (b.status !== "ACCEPTED") console.log(b.results);
  }
  await pool.end();
}

main().catch((err) => {
  console.error("FAILED:", err);
  process.exit(1);
});

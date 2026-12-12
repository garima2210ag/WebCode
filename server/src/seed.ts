import { pool } from "./db";

const problems = [
  {
    slug: "toggle-button",
    title: "Toggle Button",
    difficulty: "Easy",
    description:
      "Create a button with id `btn` that says **OFF**. Each click toggles the text between **OFF** and **ON**.",
    html: '<button id="btn">OFF</button>',
    css: "",
    js: "// Write your code here\n",
  },
  {
    slug: "counter",
    title: "Counter",
    difficulty: "Easy",
    description:
      "Show a number in an element with id `count` (start at 0). Add buttons with ids `inc` and `dec` that increase and decrease it.",
    html: '<span id="count">0</span>\n<button id="inc">+</button>\n<button id="dec">-</button>',
    css: "",
    js: "// Write your code here\n",
  },
  {
    slug: "center-a-box",
    title: "Center a Box",
    difficulty: "Easy",
    description:
      "Center the element with id `box` both horizontally and vertically inside the page, using CSS only.",
    html: '<div id="box">Hello</div>',
    css: "#box {\n  width: 120px;\n  height: 120px;\n  background: #111;\n  color: #fff;\n}\n",
    js: "",
  },
];

async function main() {
  for (const p of problems) {
    await pool.query(
      "INSERT INTO problems (slug, title, difficulty, description, starter_html, starter_css, starter_js) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (slug) DO NOTHING",
      [p.slug, p.title, p.difficulty, p.description, p.html, p.css, p.js]
    );
  }
  console.log("Seeded " + problems.length + " problems");
  await pool.end();
}

main().catch((err) => {
  console.error("SEED FAILED:", err);
  process.exit(1);
});

import { pool } from "./db";

const specs: Record<string, object[]> = {
  "toggle-button": [
    { name: "Button #btn exists", steps: [{ exists: "#btn" }] },
    { name: "Starts as OFF", steps: [{ text: ["#btn", "OFF"] }] },
    { name: "One click turns it ON", steps: [{ click: "#btn" }, { text: ["#btn", "ON"] }] },
    { name: "Second click turns it OFF again", steps: [{ click: "#btn" }, { click: "#btn" }, { text: ["#btn", "OFF"] }] },
  ],
  counter: [
    { name: "Elements exist", steps: [{ exists: "#count" }, { exists: "#inc" }, { exists: "#dec" }] },
    { name: "Starts at 0", steps: [{ text: ["#count", "0"] }] },
    { name: "Two clicks on + give 2", steps: [{ click: "#inc" }, { click: "#inc" }, { text: ["#count", "2"] }] },
    { name: "+, +, - gives 1", steps: [{ click: "#inc" }, { click: "#inc" }, { click: "#dec" }, { text: ["#count", "1"] }] },
  ],
  "center-a-box": [
    { name: "Box #box exists", steps: [{ exists: "#box" }] },
    { name: "Box is centered", steps: [{ centered: "#box" }] },
  ],
};

async function main() {
  for (const [slug, tests] of Object.entries(specs)) {
    await pool.query("UPDATE problems SET test_spec = $1 WHERE slug = $2", [JSON.stringify(tests), slug]);
  }
  console.log("Updated specs for " + Object.keys(specs).length + " problems");
  await pool.end();
}

main().catch((err) => {
  console.error("FAILED:", err);
  process.exit(1);
});

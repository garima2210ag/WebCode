import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage();

await page.setContent(`
  <span id="count">0</span>
  <button id="inc">+</button>
  <script>
    document.getElementById("inc").onclick = () => {
      const c = document.getElementById("count");
      c.textContent = Number(c.textContent) + 1;
    };
  </script>
`);

await page.click("#inc");
await page.click("#inc");

console.log("count after 2 clicks:", await page.textContent("#count"));
await browser.close();

import { chromium } from "playwright";
import type { Page } from "playwright";

export type Code = { html: string; css: string; js: string };
export type Step = Record<string, any>;
export type TestCase = { name: string; steps: Step[] };
export type TestResult = { name: string; passed: boolean; message?: string };

function buildPage(code: Code) {
  return (
    "<!doctype html><html><head><style>" + code.css + "</style></head><body>" +
    code.html + "<script>" + code.js + "</script></body></html>"
  );
}

async function runStep(page: Page, step: Step) {
  if ("exists" in step) {
    const n = await page.locator(step.exists).count();
    if (n === 0) throw new Error("Element " + step.exists + " was not found");
  } else if ("click" in step) {
    await page.click(step.click, { timeout: 1500 });
  } else if ("text" in step) {
    const [sel, expected] = step.text;
    const raw = await page.locator(sel).first().textContent({ timeout: 1500 });
    const actual = (raw ?? "").trim();
    if (actual !== expected) {
      throw new Error("Expected " + sel + " to show \"" + expected + "\" but it shows \"" + actual + "\"");
    }
  } else if ("centered" in step) {
    const box = await page.locator(step.centered).first().boundingBox();
    if (!box) throw new Error("Element " + step.centered + " is not visible");
    const vp = page.viewportSize()!;
    const dx = Math.abs(box.x + box.width / 2 - vp.width / 2);
    const dy = Math.abs(box.y + box.height / 2 - vp.height / 2);
    if (dx > 3 || dy > 3) {
      throw new Error("Not centered (off by " + Math.round(dx) + "px across, " + Math.round(dy) + "px down)");
    }
  } else {
    throw new Error("Unknown step type");
  }
}

export async function runJudge(code: Code, tests: TestCase[]) {
  const started = Date.now();
  const browser = await chromium.launch();
  const killer = setTimeout(() => browser.close().catch(() => {}), 20000);
  const results: TestResult[] = [];

  try {
    const context = await browser.newContext({ viewport: { width: 800, height: 600 } });
    for (const t of tests) {
      const page = await context.newPage();
      const jsErrors: string[] = [];
      page.on("pageerror", (e) => jsErrors.push(e.message));
      try {
        await page.setContent(buildPage(code), { timeout: 3000 });
        for (const step of t.steps) await runStep(page, step);
        results.push({ name: t.name, passed: true });
      } catch (e) {
        let message = (e as Error).message.split("\n")[0];
        if (jsErrors.length) message += " (JavaScript error: " + jsErrors[0] + ")";
        results.push({ name: t.name, passed: false, message });
      }
      await page.close().catch(() => {});
    }
  } catch (e) {
    results.push({ name: "Judge error", passed: false, message: (e as Error).message.split("\n")[0] });
  } finally {
    clearTimeout(killer);
    await browser.close().catch(() => {});
  }

  const allPassed = results.length > 0 && results.every((r) => r.passed);
  return {
    status: allPassed ? "ACCEPTED" : "WRONG_ANSWER",
    results,
    runtimeMs: Date.now() - started,
  };
}

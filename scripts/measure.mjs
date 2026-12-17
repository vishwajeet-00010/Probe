// Repeatable loopback lab run against the production export.
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { serveExport } from "./serve-export.mjs";
const server = await serveExport();
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 700,
      hasTouch: width < 700,
    });
    p.on("pageerror", (e) => {
      process.exitCode = 1;
      console.error(e.message);
    });
    p.on("response", (r) => {
      if (r.status() >= 400) {
        process.exitCode = 1;
        console.error(r.status(), r.url());
      }
    });
    const vitals = await readFile(
      "node_modules/web-vitals/dist/web-vitals.iife.js",
      "utf8",
    );
    await p.addInitScript({
      content: vitals + "\nwindow.webVitals=webVitals;",
    });
    await p.addInitScript(() => {
      window.metrics = {};
      document.addEventListener("DOMContentLoaded", () => {
        for (const key of ["LCP", "INP", "CLS"])
          window.webVitals["on" + key](
            (m) => {
              window.metrics[key] = m.value;
              if (key === "LCP")
                window.metrics.largest =
                  m.entries.at(-1)?.url?.split("/").pop() ||
                  m.entries.at(-1)?.element?.tagName;
            },
            { reportAllChanges: true },
          );
      });
    });
    await p.goto(new URL("/demo", server.url).href);
    await p.waitForSelector(".opening", { timeout: 45000 });
    await p.waitForTimeout(3000);
    const stats = await p.evaluate(() => {
      const list = performance
        .getEntriesByType("resource")
        .filter((r) => !r.name.includes(".txt"));
      const size = (arr) =>
        Math.round(arr.reduce((s, r) => s + r.encodedBodySize, 0) / 1024);
      return {
        initialLCP: window.metrics.LCP,
        largestOnLoad: window.metrics.largest,
        domMs: Math.round(
          performance.getEntriesByType("navigation")[0]
            .domContentLoadedEventEnd,
        ),
        jsKiB: size(list.filter((r) => r.name.endsWith(".js"))),
        resourcesKiB: size(list),
        initialFrames: list.filter((r) => r.name.includes("/studio/open/"))
          .length,
      };
    });
    const frames = await p.evaluate(async () => {
      let n = 0;
      const start = performance.now();
      const el = document.querySelector(".opening");
      return new Promise((resolve) => {
        function count(t) {
          n++;
          el.dispatchEvent(
            new PointerEvent("pointermove", {
              pointerType: "mouse",
              clientX: innerWidth * (0.5 + 0.4 * Math.sin(n / 8)),
              clientY: innerHeight / 2,
            }),
          );
          if (t - start < 2000) requestAnimationFrame(count);
          else resolve(Math.round((1000 * n) / (t - start)));
        }
        requestAnimationFrame(count);
      });
    });
    await p.getByRole("link", { name: "Explore Probe" }).click();
    await p.waitForTimeout(1500);
    await p.getByRole("link", { name: "Skip sequence" }).click();
    await p.waitForTimeout(1500);
    await p.waitForSelector(".model.ready", { timeout: 45000 });
    await p.getByRole("button", { name: "Lift the lid" }).click();
    await p.locator("#simulator").evaluate((e) => e.scrollIntoView());
    await p
      .locator(".stage")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await p.waitForSelector(".stage.active", { timeout: 45000 });
    await p.locator(".stage").press("ArrowRight");
    await p.getByLabel("Reset fridge rotation").click();
    await p.getByRole("button", { name: "Dairy" }).click();
    await p.getByLabel("Storage temperature").press("ArrowRight");
    await p.waitForTimeout(1400);
    console.log({
      width,
      chrome: browser.version(),
      ...stats,
      rafHz: frames,
      ...(await p.evaluate(() => window.metrics)),
    });
    if (width > 700) {
      await p
        .locator(".probe-head")
        .getByRole("link", { name: "Pricing" })
        .click();
      await p.waitForURL("**/pricing");
      await p.locator("h1").first().waitFor();
      await p
        .locator(".probe-head")
        .getByRole("link", { name: "Get started" })
        .click();
      await p.waitForURL("**/signup");
      await p.locator("h1").first().waitFor();
      console.log("Exported signup navigation OK");
    }
    await p.close();
  }
} finally {
  server.close();
  await browser.close();
}

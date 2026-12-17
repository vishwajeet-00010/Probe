import { serveExport } from "./serve-export.mjs";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const server = process.argv.includes("--export") ? await serveExport() : null;
const base = new URL(
  "/",
  server?.url ?? process.env.BASE_URL ?? "http://127.0.0.1:3000/",
).href;
const dir = process.argv.includes("--save") ? "docs/previews" : "test-results";
await mkdir(dir, { recursive: true });
try {
  for (const [name, width, height] of [
    ["desktop", 1440, 900],
    ["mobile", 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: name === "mobile",
      isMobile: name === "mobile",
    });
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(0, 300));
    });
    page.on("pageerror", (e) => console.error(e.message));
    await page.goto(base, { timeout: 90000 });
    await page.waitForSelector(".stage img");
    await page.evaluate(() => document.fonts.ready);
    const shot = async (slug) => {
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: dir + "/probe-" + name + slug + ".jpg",
        quality: 86,
      });
    };
    await shot("");
    for (const id of ["challenges", "how", "simulator", "showcase"]) {
      await page.locator("#" + id).evaluate((el) => el.scrollIntoView());
      await shot("-" + id);
    }
    await page.close();
  }
  if (process.argv.includes("--video")) {
    const demo = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      recordVideo: {
        dir: "test-results/video",
        size: { width: 960, height: 600 },
      },
    });
    const video = demo.video();
    await demo.goto(base);
    await demo.waitForFunction(
      () => !!document.querySelector(".stage img")?.complete,
    );
    await demo.waitForTimeout(3100);
    await demo.evaluate(async () => {
      const flip = document.getElementById("how"),
        from = scrollY + flip.getBoundingClientRect().top;
      const length = flip.offsetHeight - innerHeight;
      function move(to, duration) {
        const start = performance.now(),
          y = scrollY;
        return new Promise((done) => {
          function frame(t) {
            const p = Math.min(1, Math.max(0, (t - start) / duration));
            scrollTo(0, y + (to - y) * (0.5 - 0.5 * Math.cos(Math.PI * p)));
            if (p < 1) requestAnimationFrame(frame);
            else done();
          }
          requestAnimationFrame(frame);
        });
      }
      await move(from, 1200);
      for (const n of [0.09, 0.27, 0.5, 0.68, 0.92, 1])
        await move(from + length * n, n === 0.5 ? 4050 : 2500);
      await move(from + length + innerHeight, 1700);
    });
    await demo.waitForTimeout(1400);
    await demo.close();
    await video.saveAs(dir + "/fridge.webm");
  }
} finally {
  server?.close();
  await browser.close();
}

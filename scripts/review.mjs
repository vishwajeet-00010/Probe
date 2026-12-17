import { serveExport } from "./serve-export.mjs";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const server = process.argv.includes("--export") ? await serveExport() : null;
const base = new URL(
  "/demo",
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
    await page.waitForSelector(".opening");
    await page.waitForFunction(
      () => !!document.querySelector(".ch1")?.style.clipPath,
    );
    await page.waitForTimeout(3000);
    const shot = async (slug, ms = 630) => {
      await page.waitForTimeout(ms);
      await page.screenshot({
        path: dir + "/probe-" + name + slug + ".jpg",
        quality: 86,
      });
    };
    await shot("");
    for (const n of [0, 7, 20, 27, 40, 50, 60, 67, 80, 87, 100]) {
      await page.evaluate((n) => {
        const flip = document.querySelector("#how"),
          stage = flip.firstElementChild;
        scrollTo(
          0,
          flip.getBoundingClientRect().top +
            scrollY +
            ((flip.offsetHeight - stage.offsetHeight) * n) / 100,
        );
      }, n);
      const expected = String(Math.min(4, Math.floor(n / 20)));
      await page.waitForFunction(
        (v) => document.querySelector(".flip-stage").dataset.active === v,
        expected,
        { timeout: 8000 },
      );
      if (n === 50) await page.waitForSelector('.ch2 canvas[data-frame="95"]');
      const light = await page
        .locator(".ch" + expected + " .flip-art")
        .evaluate((el) => getComputedStyle(el).filter);
      const level = Number(light.match(/brightness\(([\d.]+)\)/)?.[1]);
      if (!(level >= 1 && level <= 1.08))
        throw Error("Unexpected light at " + n + "%: " + light);
      if (n % 10 !== 0) continue;
      await shot("-flip-" + String(n).padStart(3, "0"), 900);
      console.log(
        name,
        n,
        await page.locator(".flip-stage").getAttribute("data-active"),
      );
    }
    for (const slug of [
      "collection",
      "simulator",
      "service",
      "showcase",
      "finale",
    ]) {
      await page
        .locator(
          "." + ({ simulator: "bento", showcase: "devices" }[slug] ?? slug),
        )
        .evaluate((el) =>
          scrollTo(
            0,
            el.getBoundingClientRect().top +
              scrollY +
              (el.classList.contains("service") ? innerHeight * 0.59 : 0),
          ),
        );
      if (slug === "collection")
        await page
          .locator(".model.ready")
          .waitFor({ timeout: 20000 })
          .catch(() => console.warn("Showing poster"));
      await shot("-" + slug, slug === "collection" ? 1800 : 900);
      if (slug === "collection") {
        await page.getByRole("button", { name: "Lift the lid" }).click();
        await page
          .locator(".model-controls")
          .evaluate((el) => el.scrollIntoView({ block: "end" }));
        await shot("-inspection", 1400);
      }
      if (slug === "simulator") {
        await page.getByLabel("Worktop cleaned").check();
        await page
          .getByRole("button", { name: "Create sample report" })
          .click();
        await page
          .locator(".tile.report")
          .evaluate((el) => el.scrollIntoView({ block: "end" }));
        await shot("-round");
      }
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
      () => !!document.querySelector(".ch1")?.style.clipPath,
    );
    await demo.waitForTimeout(3100);
    await demo.evaluate(async () => {
      const flip = document.getElementById("how"),
        from = scrollY + flip.getBoundingClientRect().top;
      const length = flip.offsetHeight - flip.firstElementChild.offsetHeight;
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
    await video.saveAs(dir + "/safety-flip.webm");
  }
} finally {
  server?.close();
  await browser.close();
}

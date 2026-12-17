import { chromium } from "playwright";
import ts from "typescript";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// The same geometry and shaders power the low-motion and WebGL fallback portraits.
// Run from the project directory with node scripts/render-fruit.mjs.
const files = new Map();
for (const filename of ["fruit-data", "models"]) {
  const text = await readFile(
    "src/components/orchard/" + filename + ".ts",
    "utf8",
  );
  files.set(
    "/" + filename,
    ts.transpileModule(text, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ES2022,
      },
    }).outputText,
  );
}
for (const name of [
  "build/three.module.js",
  "build/three.core.js",
  "examples/jsm/utils/BufferGeometryUtils.js",
]) {
  files.set("/" + name, await readFile("node_modules/three/" + name, "utf8"));
}
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.route("**/*", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"/build/three.module.js","three/":"/"}}</script>',
      });
    return files.has(path)
      ? route.fulfill({ contentType: "text/javascript", body: files.get(path) })
      : route.abort();
  });
  await page.goto("http://render.localhost/");
  const shots = await page.evaluate(async () => {
    const T = await import("three"),
      { buildFruit } = await import("/models"),
      { fruits } = await import("/fruit-data");
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1.08, 1.08, 1.08, -1.08, 0.1, 20);
    camera.position.z = 5;
    const renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(1024, 1024);
    return fruits.map(({ name }, i) => {
      scene.clear();
      const model = buildFruit(i);
      model.rotation.set(0.06, -0.095, 0.04);
      scene.add(model);
      renderer.render(scene, camera);
      return [name, renderer.domElement.toDataURL().split(",")[1]];
    });
  });
  await mkdir("public/orchard", { recursive: true });
  for (const [name, data] of shots) {
    const png = Buffer.from(data, "base64");
    const webp = await sharp(png).resize(640).webp({ quality: 94 }).toBuffer();
    if (webp.length < 2000) throw new Error("Could not render " + name);
    await writeFile("public/orchard/" + name.toLowerCase() + ".webp", webp);
    console.log(name, webp.length);
  }
} finally {
  await browser.close();
}

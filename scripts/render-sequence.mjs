import { chromium } from "playwright";
import { readFile, mkdir } from "node:fs/promises";
import sharp from "sharp";
const files = new Map([
  ["/three", "node_modules/three/build/three.module.js"],
  ["/three.core.js", "node_modules/three/build/three.core.js"],
  ["/room", "node_modules/three/examples/jsm/environments/RoomEnvironment.js"],
  ["/box", "node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js"],
  ["/keeper", "src/components/three/keeper.mjs"],
]);
await mkdir("public/studio/open", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  await page.route("**/*", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body:
          '<script type="importmap">' +
          JSON.stringify({
            imports: {
              three: "/three",
              "three/addons/environments/RoomEnvironment.js": "/room",
              "three/addons/geometries/RoundedBoxGeometry.js": "/box",
            },
          }) +
          "</script>",
      });
    if (!files.has(path)) return route.abort();
    return route.fulfill({
      contentType: "text/javascript",
      body: await readFile(files.get(path)),
    });
  });
  await page.goto("http://localhost/");
  await page.evaluate(async () => {
    const T = await import("three"),
      { keeper, studio } = await import("/keeper");
    const renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(868, 868);
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(30, 1, 0.1, 50),
      model = keeper();
    studio(renderer, scene);
    scene.add(model.root, new T.HemisphereLight(0xffffff, 0xffcfab, 0.64));
    const key = new T.DirectionalLight(0xfffbea, 1.34);
    scene.add(key);
    window.frame = (p) => {
      model.pose(p);
      model.root.rotation.set(0.035, -0.66 + 1.17 * p, -0.13 + 0.22 * p);
      camera.position.set(0, 3.65 - 0.65 * p, 10.55 - 0.47 * p);
      camera.lookAt(0, 0.02, 0);
      key.position.set(-4 + 7 * p, 6, 5);
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL().split(",")[1];
    };
  });
  for (let i = 0; i < 96; i++) {
    const pixels = await page.evaluate((p) => window.frame(p), i / 95);
    await sharp(Buffer.from(pixels, "base64"))
      .resize(660)
      .webp({ quality: 80, alphaQuality: 85 })
      .toFile("public/studio/open/" + i + ".webp");
    if (i % 20 === 0) console.log("Frame", i);
  }
} finally {
  await browser.close();
}

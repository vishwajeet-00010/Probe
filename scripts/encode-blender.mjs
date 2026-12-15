import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const source = process.argv[2] ?? "test-results/cycles";
const target = process.argv[3] ?? "test-results/encoded";
await mkdir(target, { recursive: true });
for (let i = 0; i < 96; i++) {
  const frame = sharp(join(source, i + ".png"));
  const { width, height, hasAlpha } = await frame.metadata();
  if (!hasAlpha || width !== height)
    throw Error("Expected square RGBA render at frame " + i);
  await frame
    .resize(660)
    .webp({ quality: 80, alphaQuality: 85 })
    .toFile(join(target, i + ".webp"));
}

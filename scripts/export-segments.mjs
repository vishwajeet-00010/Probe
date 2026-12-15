// Next 16.4.6 joins exported RSC segments with path.relative on Windows.
// The client expects dots in place of separators. Keep originals for compatibility.
import { copyFile, readdir } from "node:fs/promises";
import { join, sep } from "node:path";
const files = await readdir("out", { recursive: true });
let count = 0;
for (const file of files) {
  const parts = file.split(sep);
  const index = parts.findIndex((part) => part.startsWith("__next."));
  if (index === -1 || index === parts.length - 1 || !file.endsWith(".txt"))
    continue;
  const target = join(...parts.slice(0, index), parts.slice(index).join("."));
  await copyFile(join("out", file), join("out", target));
  count++;
}
if (count) console.log("Added", count, "static navigation files for Next.js.");

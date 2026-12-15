import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { once } from "node:events";
export async function serveExport() {
  const root = resolve("out");
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      const file = resolve(
        root,
        "." +
          (path === "/"
            ? "/index.html"
            : extname(path)
              ? path
              : path + ".html"),
      );
      if (!file.startsWith(root + sep)) throw Error();
      const bytes = await readFile(file);
      const ext = extname(file);
      const type = {
        ".js": "text/javascript",
        ".html": "text/html",
        ".css": "text/css",
        ".webp": "image/webp",
        ".woff2": "font/woff2",
        ".svg": "image/svg+xml",
        ".txt": "text/plain",
      }[ext];
      const zip = [".js", ".css", ".html", ".txt"].includes(ext);
      res.writeHead(200, {
        "Content-Type": type ?? "application/octet-stream",
        ...(zip ? { "Content-Encoding": "gzip" } : {}),
      });
      res.end(zip ? gzipSync(bytes) : bytes);
    } catch {
      res.writeHead(404);
      res.end();
    }
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  return {
    url: "http://127.0.0.1:" + server.address().port + "/",
    close: () => server.close(),
  };
}

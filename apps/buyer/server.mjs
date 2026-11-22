import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "../env.js";

loadEnv();

const PORT = Number(process.env.BUYER_PORT || 5180);
const dir = dirname(fileURLToPath(import.meta.url));

const server = createServer(async (_req, res) => {
  const html = await readFile(join(dir, "public/index.html"));
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
});

server.listen(PORT, () => {
  console.log(`MapleLabsBot buyer UI on http://127.0.0.1:${PORT}`);
  console.log("Open that URL after `npm run gate` is running.");
});

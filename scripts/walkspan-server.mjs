// Local launcher for the standalone Walkspan archive. Run with Node 24.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { researchAI } from "../src/lib/research-ai.server.ts";

const origin = "http://127.0.0.1:4173";
const types = {
  "index.html": "text/html",
  "style.css": "text/css",
  "studio.mjs": "text/javascript",
  "city.mjs": "text/javascript",
  "cartography.mjs": "text/javascript",
  "linden.html": "text/html",
  "map.css": "text/css",
  "vaxjo.mjs": "text/javascript",
  "access.mjs": "text/javascript",
  "map.mjs": "text/javascript",
  "streets.mjs": "text/javascript",
  "model.mjs": "text/javascript",
  "vaxjo.bin": "application/octet-stream",
  "relief.bin": "application/octet-stream",
  "buildings.bin": "application/octet-stream",
};
createServer(async (req, res) => {
  try {
    if (req.headers.host !== "127.0.0.1:4173") return res.writeHead(403).end();
    const path = new URL(req.url, origin).pathname;
    if (path === "/api/research/ai" && req.method === "POST") {
      if (
        req.headers.origin !== origin ||
        req.headers["content-type"]?.split(";")[0] !== "application/json"
      )
        return res.writeHead(403).end();
      const chunks = [];
      let size = 0;
      for await (const data of req) {
        size += data.length;
        if (size > 12000) return res.writeHead(413).end();
        chunks.push(data);
      }
      const body = Buffer.concat(chunks);
      if (!["walkspan", "vaxjo"].includes(JSON.parse(body.toString()).task))
        return res.writeHead(400).end();
      const reply = await researchAI(
        new Request(origin + path, { method: "POST", headers: req.headers, body }),
      );
      return res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text());
    }
    const name = path === "/" ? "index.html" : path.slice(1);
    if (req.method !== "GET" || !Object.hasOwn(types, name)) return res.writeHead(404).end();
    const data = await readFile(new URL("../public/research/walkspan/" + name, import.meta.url));
    res
      .writeHead(200, {
        "content-type": types[name] + "; charset=utf-8",
        "x-content-type-options": "nosniff",
      })
      .end(data);
  } catch {
    res.writeHead(400).end();
  }
}).listen(4173, "127.0.0.1", () => console.log("Walkspan is running at " + origin));

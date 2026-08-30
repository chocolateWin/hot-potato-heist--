import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { WebSocket } from "ws";

const port = 18_000 + Math.floor(Math.random() * 1_000);
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["server.mjs"], {
  cwd: new URL("../", import.meta.url),
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "inherit"]
});

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${origin}/healthz`);
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error("服务器未在预期时间内启动");
}

try {
  await waitForServer();

  const page = await fetch(`${origin}/`);
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.ok(Number(page.headers.get("content-length")) < 100_000, "首页应小于 100 KB");
  assert.match(html, /\/style\.css\?v=12\.4\.1/);
  assert.match(html, /\/game\.js\?v=12\.4\.1/);
  assert.doesNotMatch(html, /data:image/);
  assert.equal(page.headers.get("cache-control"), "no-cache");

  const script = await fetch(`${origin}/game.js?v=12.4.1`);
  assert.equal(script.status, 200);
  assert.match(script.headers.get("cache-control"), /immutable/);

  const image = await fetch(`${origin}/assets/ui/tavern-home.webp`);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/webp");
  assert.ok(Number(image.headers.get("content-length")) < 500_000, "首页背景图应小于 500 KB");

  const etag = image.headers.get("etag");
  const cached = await fetch(`${origin}/assets/ui/tavern-home.webp`, { headers: { "If-None-Match": etag } });
  assert.equal(cached.status, 304);

  const head = await fetch(`${origin}/style.css?v=12.4.1`, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal((await head.arrayBuffer()).byteLength, 0);

  const socket = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  await once(socket, "open");
  const [message] = await once(socket, "message");
  assert.equal(JSON.parse(message.toString()).type, "server_ready");
  socket.close();

  console.log("Smoke test passed: HTTP、缓存、健康检查和 WebSocket 均正常。 ");
} finally {
  server.kill();
}

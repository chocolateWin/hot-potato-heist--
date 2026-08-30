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

function messageInbox(socket, label) {
  const queued = [];
  const waiters = [];
  socket.on("message", data => {
    const message = JSON.parse(data.toString());
    const index = waiters.findIndex(waiter => waiter.matches(message));
    if (index < 0) queued.push(message);
    else waiters.splice(index, 1)[0].resolve(message);
  });
  return {
    next(type, predicate = () => true, timeoutMs = 2_000) {
      const matches = message => message.type === type && predicate(message);
      const queuedIndex = queued.findIndex(matches);
      if (queuedIndex >= 0) return Promise.resolve(queued.splice(queuedIndex, 1)[0]);
      return new Promise((resolve, reject) => {
        const waiter = {
          matches,
          resolve: message => { clearTimeout(timer); resolve(message); }
        };
        const timer = setTimeout(() => {
          const index = waiters.indexOf(waiter);
          if (index >= 0) waiters.splice(index, 1);
          reject(new Error(`${label} 等待 ${type} 消息超时；当前队列：${JSON.stringify(queued)}`));
        }, timeoutMs);
        waiters.push(waiter);
      });
    }
  };
}

async function openClient(label) {
  const socket = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  const inbox = messageInbox(socket, label);
  await once(socket, "open");
  await inbox.next("server_ready");
  return { socket, inbox };
}

try {
  await waitForServer();

  const page = await fetch(`${origin}/`);
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.ok(Number(page.headers.get("content-length")) < 100_000, "首页应小于 100 KB");
  assert.match(html, /\/style\.css\?v=12\.5\.0/);
  assert.match(html, /\/game\.js\?v=12\.5\.0/);
  assert.match(html, /id="pauseRoomButton"/);
  assert.match(html, /id="pauseExitButton"/);
  assert.doesNotMatch(html, /data:image/);
  assert.equal(page.headers.get("cache-control"), "no-cache");

  const script = await fetch(`${origin}/game.js?v=12.5.0`);
  assert.equal(script.status, 200);
  assert.match(script.headers.get("cache-control"), /immutable/);

  const image = await fetch(`${origin}/assets/ui/tavern-home.webp`);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/webp");
  assert.ok(Number(image.headers.get("content-length")) < 500_000, "首页背景图应小于 500 KB");

  const etag = image.headers.get("etag");
  const cached = await fetch(`${origin}/assets/ui/tavern-home.webp`, { headers: { "If-None-Match": etag } });
  assert.equal(cached.status, 304);

  const head = await fetch(`${origin}/style.css?v=12.5.0`, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal((await head.arrayBuffer()).byteLength, 0);

  const host = await openClient("房主");
  const guest = await openClient("客人");
  host.socket.send(JSON.stringify({ type: "create_room", name: "房主" }));
  const hostJoined = await host.inbox.next("room_joined");
  guest.socket.send(JSON.stringify({ type: "join_room", code: hostJoined.room.code, name: "客人" }));
  await guest.inbox.next("room_joined");

  host.socket.send(JSON.stringify({ type: "room_action", action: "ready", value: true }));
  guest.socket.send(JSON.stringify({ type: "room_action", action: "ready", value: true }));
  await host.inbox.next("room_state", message => !message.room.started && message.room.players.length === 2 && message.room.players.every(player => player.ready));
  host.socket.send(JSON.stringify({ type: "room_action", action: "start" }));
  await Promise.all([host.inbox.next("match_start"), guest.inbox.next("match_start")]);

  guest.socket.send(JSON.stringify({ type: "return_to_room" }));
  const [hostReturned, guestReturned] = await Promise.all([
    host.inbox.next("match_returned_to_room"),
    guest.inbox.next("match_returned_to_room")
  ]);
  assert.equal(hostReturned.room.started, false);
  assert.equal(guestReturned.room.started, false);
  assert.ok(hostReturned.room.players.every(player => !player.ready));

  host.socket.send(JSON.stringify({ type: "room_action", action: "ready", value: true }));
  guest.socket.send(JSON.stringify({ type: "room_action", action: "ready", value: true }));
  await host.inbox.next("room_state", message => !message.room.started && message.room.players.length === 2 && message.room.players.every(player => player.ready));
  host.socket.send(JSON.stringify({ type: "room_action", action: "start" }));
  await Promise.all([host.inbox.next("match_start"), guest.inbox.next("match_start")]);
  guest.socket.close();
  const interrupted = await host.inbox.next("match_returned_to_room");
  assert.equal(interrupted.room.started, false);
  assert.equal(interrupted.room.players.length, 1);
  assert.match(interrupted.notice, /客人已离开/);
  host.socket.close();

  console.log("Smoke test passed: HTTP、缓存、健康检查、WebSocket 返回房间与断线恢复均正常。 ");
} finally {
  server.kill();
}

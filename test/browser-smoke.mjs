import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";

const endpoint = process.env.CDP_ENDPOINT || "http://127.0.0.1:9222";
const gameUrl = process.env.TEST_URL || "http://127.0.0.1:18181/?debug=1";
const screenshotPath = process.env.SCREENSHOT_PATH || "browser-smoke.png";
const menuScreenshotPath = process.env.MENU_SCREENSHOT_PATH || "browser-game-menu-smoke.png";
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

const target = await fetch(`${endpoint}/json/new?${encodeURIComponent(gameUrl)}`, { method: "PUT" }).then(response => response.json());
const socket = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
const errors = [];
let commandId = 0;

await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

socket.addEventListener("message", event => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const task = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) task.reject(new Error(JSON.stringify(message.error)));
    else task.resolve(message.result);
    return;
  }
  if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails?.exception?.description || message.params.exceptionDetails?.text);
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    errors.push(message.params.args.map(argument => argument.value || argument.description).join(" "));
  }
});

function send(method, params = {}) {
  const id = ++commandId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}

async function waitUntil(expression, description, timeoutMs = 4_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression)) return;
    await sleep(50);
  }
  throw new Error(`等待超时：${description}`);
}

function messageInbox(targetSocket) {
  const queued = [];
  const waiters = [];
  targetSocket.addEventListener("message", event => {
    const message = JSON.parse(event.data.toString());
    const index = waiters.findIndex(waiter => waiter.matches(message));
    if (index < 0) queued.push(message);
    else waiters.splice(index, 1)[0].resolve(message);
  });
  return {
    next(type, predicate = () => true, timeoutMs = 3_000) {
      const matches = message => message.type === type && predicate(message);
      const queuedIndex = queued.findIndex(matches);
      if (queuedIndex >= 0) return Promise.resolve(queued.splice(queuedIndex, 1)[0]);
      return new Promise((resolve, reject) => {
        const waiter = { matches, resolve: message => { clearTimeout(timer); resolve(message); } };
        const timer = setTimeout(() => reject(new Error(`客人等待 ${type} 消息超时`)), timeoutMs);
        waiters.push(waiter);
      });
    }
  };
}

try {
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 980, deviceScaleFactor: 1, mobile: false });
  await evaluate("new Promise(resolve => document.readyState === 'complete' ? resolve(true) : addEventListener('load', () => resolve(true), { once: true }))");
  await sleep(500);

  const initial = await evaluate(`({
    title: document.title,
    stylesheet: document.querySelector('link[rel="stylesheet"]')?.href,
    script: document.querySelector('script[src]')?.src,
    background: document.querySelector('#startScreen').style.backgroundImage,
    startVisible: document.querySelector('#startScreen').classList.contains('screen--visible'),
    canvas: [document.querySelector('#game').width, document.querySelector('#game').height]
  })`);
  assert.equal(initial.title, "烫手山芋大劫案");
  assert.match(initial.stylesheet, /style\.css\?v=12\.5\.0/);
  assert.match(initial.script, /game\.js\?v=12\.5\.0/);
  assert.match(initial.background, /tavern-home\.webp/);
  assert.equal(initial.startVisible, true);
  assert.deepEqual(initial.canvas, [1500, 1050]);

  await evaluate("document.querySelector('#startButton').click(); true");
  await sleep(150);
  assert.equal(await evaluate("document.querySelector('#lobbyScreen').classList.contains('screen--visible')"), true);
  await evaluate("document.querySelector('[data-ready=\"0\"]').click(); document.querySelector('#lobbyStartButton').click(); true");
  await sleep(150);
  assert.equal(await evaluate("document.querySelector('#briefingScreen').classList.contains('screen--visible')"), true);
  assert.equal(await evaluate("document.querySelector('#gameSessionButton').hidden"), false);
  await evaluate("document.querySelector('#gameSessionButton').click(); true");
  assert.equal(await evaluate("document.querySelector('#pauseScreen').classList.contains('screen--visible')"), true);
  const menuScreenshot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await writeFile(menuScreenshotPath, Buffer.from(menuScreenshot.data, "base64"));
  await evaluate("document.querySelector('#pauseRoomButton').click(); true");
  await sleep(100);
  assert.equal(await evaluate("document.querySelector('#lobbyScreen').classList.contains('screen--visible')"), true);
  assert.equal(await evaluate("document.querySelector('#gameSessionButton').hidden"), true);

  await evaluate(`document.querySelector('[data-mode="network"]').click(); document.querySelector('#networkName').value = '浏览器房主'; document.querySelector('#networkCreateButton').click(); true`);
  await waitUntil("Boolean(window.__HEIST_DEBUG__.snapshot().network.roomCode)", "浏览器创建联机房间");
  const roomCode = await evaluate("window.__HEIST_DEBUG__.snapshot().network.roomCode");
  const guestUrl = new URL(gameUrl);
  guestUrl.protocol = guestUrl.protocol === "https:" ? "wss:" : "ws:";
  guestUrl.pathname = "/ws";
  guestUrl.search = "";
  const guestSocket = new WebSocket(guestUrl);
  const guestInbox = messageInbox(guestSocket);
  await new Promise((resolve, reject) => {
    guestSocket.addEventListener("open", resolve, { once: true });
    guestSocket.addEventListener("error", reject, { once: true });
  });
  await guestInbox.next("server_ready");
  guestSocket.send(JSON.stringify({ type: "join_room", code: roomCode, name: "测试客人" }));
  await guestInbox.next("room_joined");
  await waitUntil("window.__HEIST_DEBUG__.snapshot().network.players.length === 2", "浏览器接收客人加入");

  async function readyAndStartNetworkMatch() {
    await evaluate("document.querySelector('[data-network-ready]').click(); true");
    guestSocket.send(JSON.stringify({ type: "room_action", action: "ready", value: true }));
    await waitUntil("!document.querySelector('#lobbyStartButton').disabled", "联机双方准备完成");
    await evaluate("document.querySelector('#lobbyStartButton').click(); true");
    await guestInbox.next("match_start");
    await waitUntil("document.querySelector('#briefingScreen').classList.contains('screen--visible')", "联机作案手册显示");
  }

  await readyAndStartNetworkMatch();
  guestSocket.send(JSON.stringify({ type: "return_to_room" }));
  await guestInbox.next("match_returned_to_room");
  await waitUntil("document.querySelector('#lobbyScreen').classList.contains('screen--visible')", "远端玩家触发返回房间");

  await readyAndStartNetworkMatch();
  await evaluate("document.querySelector('#gameSessionButton').click(); document.querySelector('#pauseRoomButton').click(); true");
  await guestInbox.next("match_returned_to_room");
  await waitUntil("document.querySelector('#lobbyScreen').classList.contains('screen--visible')", "浏览器按钮触发返回房间");
  guestSocket.close();
  assert.deepEqual(errors, []);

  const screenshot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await writeFile(screenshotPath, Buffer.from(screenshot.data, "base64"));
  console.log(JSON.stringify({ initial, errors, screenshotPath, menuScreenshotPath }, null, 2));
} finally {
  await send("Page.close");
  socket.close();
}

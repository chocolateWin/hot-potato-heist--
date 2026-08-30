import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";

const endpoint = process.env.CDP_ENDPOINT || "http://127.0.0.1:9222";
const gameUrl = process.env.TEST_URL || "http://127.0.0.1:18181/?debug=1";
const screenshotPath = process.env.SCREENSHOT_PATH || "browser-smoke.png";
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
  assert.match(initial.stylesheet, /style\.css\?v=12\.4\.1/);
  assert.match(initial.script, /game\.js\?v=12\.4\.1/);
  assert.match(initial.background, /tavern-home\.webp/);
  assert.equal(initial.startVisible, true);
  assert.deepEqual(initial.canvas, [1500, 1050]);

  await evaluate("document.querySelector('#startButton').click(); true");
  await sleep(150);
  assert.equal(await evaluate("document.querySelector('#lobbyScreen').classList.contains('screen--visible')"), true);
  assert.deepEqual(errors, []);

  const screenshot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await writeFile(screenshotPath, Buffer.from(screenshot.data, "base64"));
  console.log(JSON.stringify({ initial, errors, screenshotPath }, null, 2));
} finally {
  await send("Page.close");
  socket.close();
}

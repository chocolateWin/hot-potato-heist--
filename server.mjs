import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { networkInterfaces } from "node:os";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { WebSocketServer, WebSocket } from "ws";

// fileURLToPath 会正确解码中文、空格等目录名，并兼容 Windows 盘符。
const root = fileURLToPath(new URL("./", import.meta.url));
const port = Number(process.env.PORT) || 8080;
const rooms = new Map();
const clients = new Map();
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".webp": "image/webp" };
const commonHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function cacheControl(relativePath) {
  if (relativePath === "index.html") return "no-cache";
  if (relativePath === "game.js" || relativePath === "style.css") return "public, max-age=31536000, immutable";
  if (relativePath.startsWith("assets/")) return "public, max-age=604800, stale-while-revalidate=86400";
  return "no-cache";
}

function send(socket, payload) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload));
}

function roomCode() {
  let code;
  do code = String(Math.floor(1000 + Math.random() * 9000)); while (rooms.has(code));
  return code;
}

function serializeRoom(room) {
  return {
    code: room.code,
    mapChoice: room.mapChoice,
    hostSlot: room.players.find(player => player.clientId === room.hostId)?.slot ?? 0,
    started: room.started,
    players: [...room.players].sort((a, b) => a.slot - b.slot).map(player => ({
      clientId: player.clientId, slot: player.slot, name: player.name, character: player.character,
      ready: player.ready, isHost: player.clientId === room.hostId
    }))
  };
}

function roomSockets(room) {
  return room.players.map(player => clients.get(player.clientId)?.socket).filter(Boolean);
}

function broadcastRoom(room) {
  const snapshot = serializeRoom(room);
  for (const player of room.players) send(clients.get(player.clientId)?.socket, { type: "room_state", room: snapshot, clientId: player.clientId });
}

function returnRoomToLobby(room, notice = "本局已结束，所有玩家已返回房间") {
  room.started = false;
  room.players.forEach(player => { player.ready = false; });
  const snapshot = serializeRoom(room);
  for (const player of room.players) {
    send(clients.get(player.clientId)?.socket, {
      type: "match_returned_to_room",
      room: snapshot,
      clientId: player.clientId,
      notice
    });
  }
}

function nextSlot(room) {
  for (let slot = 0; slot < 4; slot++) if (!room.players.some(player => player.slot === slot)) return slot;
  return -1;
}

function nextCharacter(room) {
  for (let character = 0; character < 6; character++) if (!room.players.some(player => player.character === character)) return character;
  return 0;
}

function leaveRoom(clientId) {
  const client = clients.get(clientId);
  const room = client?.roomCode ? rooms.get(client.roomCode) : null;
  if (!room) return;
  const departingPlayer = room.players.find(player => player.clientId === clientId);
  const interruptedMatch = room.started;
  room.players = room.players.filter(player => player.clientId !== clientId);
  client.roomCode = null;
  if (!room.players.length) { rooms.delete(room.code); return; }
  if (room.hostId === clientId) room.hostId = [...room.players].sort((a, b) => a.slot - b.slot)[0].clientId;
  if (interruptedMatch) {
    returnRoomToLobby(room, `${departingPlayer?.name || "一名玩家"}已离开，本局结束并返回房间`);
  } else broadcastRoom(room);
}

function joinRoom(client, room, name) {
  if (room.started) return send(client.socket, { type: "error", message: "比赛已经开始，暂时不能加入" });
  const slot = nextSlot(room);
  if (slot < 0) return send(client.socket, { type: "error", message: "房间已满" });
  leaveRoom(client.id);
  const player = { clientId: client.id, slot, name: String(name || `玩家${slot + 1}`).slice(0, 10), character: nextCharacter(room), ready: false };
  room.players.push(player);
  client.roomCode = room.code;
  send(client.socket, { type: "room_joined", slot, isHost: room.hostId === client.id, room: serializeRoom(room) });
  broadcastRoom(room);
}

function hostSocket(room) {
  return clients.get(room.hostId)?.socket;
}

function handleMessage(client, message) {
  if (message.type === "create_room") {
    leaveRoom(client.id);
    const code = roomCode();
    const room = { code, hostId: client.id, mapChoice: 0, started: false, players: [] };
    rooms.set(code, room);
    joinRoom(client, room, message.name);
    return;
  }
  if (message.type === "join_room") {
    const room = rooms.get(String(message.code || "").toUpperCase());
    if (!room) return send(client.socket, { type: "error", message: "找不到这个房间码" });
    joinRoom(client, room, message.name);
    return;
  }
  if (message.type === "leave_room") {
    leaveRoom(client.id);
    send(client.socket, { type: "room_left" });
    return;
  }
  const room = rooms.get(client.roomCode);
  if (!room) return send(client.socket, { type: "error", message: "请先加入房间" });
  const player = room.players.find(item => item.clientId === client.id);
  if (!player) return;

  if (message.type === "return_to_room") {
    returnRoomToLobby(room, `${player.name}结束了当前比赛，所有玩家已返回房间`);
    return;
  }

  if (message.type === "room_action") {
    if (room.started) return send(client.socket, { type: "error", message: "比赛进行中，请先返回房间" });
    if (message.action === "ready") player.ready = Boolean(message.value);
    else if (message.action === "character") {
      const character = Math.max(0, Math.min(5, Number(message.value) || 0));
      if (room.players.some(item => item.clientId !== client.id && item.character === character)) return send(client.socket, { type: "error", message: "该角色已被占用" });
      player.character = character;
      player.ready = false;
    } else if (message.action === "map" && room.hostId === client.id) {
      room.mapChoice = Math.max(0, Math.min(2, Number(message.value) || 0));
      room.players.forEach(item => { item.ready = false; });
    } else if (message.action === "start" && room.hostId === client.id) {
      if (room.players.length < 2 || !room.players.every(item => item.ready)) return send(client.socket, { type: "error", message: "至少2名玩家并全部准备后才能开始" });
      room.started = true;
      const config = { mapChoice: room.mapChoice, players: serializeRoom(room).players };
      roomSockets(room).forEach(socket => send(socket, { type: "match_start", config }));
    }
    broadcastRoom(room);
    return;
  }

  if (message.type === "input" && client.id !== room.hostId) {
    if (!room.started) return;
    send(hostSocket(room), { type: "remote_input", slot: player.slot, input: message.input });
    return;
  }
  if (message.type === "action" && client.id !== room.hostId) {
    if (!room.started) return;
    send(hostSocket(room), { type: "remote_action", slot: player.slot, action: message.action, value: message.value });
    return;
  }
  if (message.type === "host_state" && client.id === room.hostId) {
    if (!room.started) return;
    for (const other of room.players) if (other.clientId !== client.id) send(clients.get(other.clientId)?.socket, { type: "world_state", snapshot: message.snapshot });
    return;
  }
  if (message.type === "host_event" && client.id === room.hostId) {
    if (!room.started) return;
    for (const other of room.players) if (other.clientId !== client.id) send(clients.get(other.clientId)?.socket, message);
  }
}

const server = http.createServer(async (request, response) => {
  try {
    const requestPath = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
    if (requestPath === "/healthz") {
      response.writeHead(200, { ...commonHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      return response.end(JSON.stringify({ ok: true }));
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { ...commonHeaders, Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
      return response.end("Method not allowed");
    }
    const relative = requestPath === "/" ? "index.html" : requestPath.replace(/^\/+/, "");
    const safe = normalize(relative).replace(/^(\.\.(\/|\\|$))+/, "");
    const filePath = join(root, safe);
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error("Not a file");
    const etag = `W/"${info.size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`;
    const headers = {
      ...commonHeaders,
      "Content-Type": mime[extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": String(info.size),
      "Cache-Control": cacheControl(safe.replaceAll("\\", "/")),
      "Last-Modified": info.mtime.toUTCString(),
      ETag: etag
    };
    if (request.headers["if-none-match"] === etag) {
      response.writeHead(304, headers);
      return response.end();
    }
    if (request.method === "HEAD") {
      response.writeHead(200, headers);
      return response.end();
    }
    const data = await readFile(filePath);
    response.writeHead(200, headers);
    response.end(data);
  } catch {
    response.writeHead(404, { ...commonHeaders, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    response.end("Not found");
  }
});

const webSockets = new WebSocketServer({ noServer: true, maxPayload: 1_000_000, perMessageDeflate: false });
server.on("upgrade", (request, socket, head) => {
  if (new URL(request.url, `http://${request.headers.host}`).pathname !== "/ws") return socket.destroy();
  webSockets.handleUpgrade(request, socket, head, ws => webSockets.emit("connection", ws));
});

webSockets.on("connection", socket => {
  const client = { id: randomUUID(), socket, roomCode: null };
  clients.set(client.id, client);
  send(socket, { type: "server_ready", clientId: client.id });
  socket.on("message", data => {
    try { handleMessage(client, JSON.parse(data.toString())); }
    catch (error) { send(socket, { type: "error", message: "服务器无法处理这条消息" }); console.error(error); }
  });
  socket.on("close", () => { leaveRoom(client.id); clients.delete(client.id); });
});

server.listen(port, "0.0.0.0", () => {
  const addresses = [];
  for (const entries of Object.values(networkInterfaces())) for (const entry of entries || []) if (entry.family === "IPv4" && !entry.internal) addresses.push(`http://${entry.address}:${port}`);
  console.log("\n烫手山芋大劫案 · 局域网服务器已启动");
  console.log(`本机打开: http://localhost:${port}`);
  addresses.forEach(address => console.log(`其他电脑打开: ${address}`));
  console.log("保持此窗口开启，按 Ctrl+C 可停止服务器。\n");
});

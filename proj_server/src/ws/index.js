import { WebSocketServer } from 'ws';

let wss = null;
const channels = new Map(); // channel -> Set<ws>
const presence = new Map(); // channel -> Map<userId, name>

export function initWebSocket(server) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (socket, req) => {
    const url = new URL(req.url, 'http://localhost');
    const role = url.searchParams.get('role') || 'student';
    const channel = url.searchParams.get('channel') || 'class_interaction';
    socket.role = role;
    socket.channel = channel;

    if (!channels.has(channel)) channels.set(channel, new Set());
    channels.get(channel).add(socket);

    socket.on('message', (raw) => {
      let msg = null;
      try {
        msg = JSON.parse(raw.toString());
      } catch (e) {
        return;
      }
      handleMessage(socket, msg);
    });

    socket.on('close', () => {
      channels.get(channel)?.delete(socket);
      const p = presence.get(channel);
      if (p && socket.userId) {
        p.delete(socket.userId);
        broadcastTo(channel, { type: 'presence', online: p.size, users: [...p.values()] });
      }
    });
  });

  console.log('[ws] WebSocket 服务已启动，路径 /ws');
  return wss;
}

function handleMessage(socket, msg) {
  const channel = msg.channel || socket.channel;

  switch (msg.type) {
    case 'join': {
      socket.userId = msg.userId || socket.userId;
      socket.role = msg.role || socket.role;
      if (!presence.has(channel)) presence.set(channel, new Map());
      if (socket.userId) presence.get(channel).set(socket.userId, msg.name || '匿名');
      broadcastTo(channel, {
        type: 'presence',
        online: presence.get(channel).size,
        users: [...presence.get(channel).values()],
      });
      break;
    }
    case 'grab_start':
      broadcastTo(channel, { ...msg, type: 'grab_start' });
      break;
    case 'grab_answer':
      broadcastTo(channel, { ...msg, type: 'grab_answer' });
      break;
    case 'grab_winner':
      broadcastTo(channel, { ...msg, type: 'grab_winner' });
      break;
    case 'grab_end':
      broadcastTo(channel, { ...msg, type: 'grab_end' });
      break;
    case 'broadcast':
    case 'chat':
      broadcastTo(channel, { ...msg, from: msg.from || socket.role });
      break;
    default:
      broadcastTo(channel, msg);
  }
}

export function broadcastTo(channel, msg) {
  const set = channels.get(channel);
  if (!set) return;
  const payload = JSON.stringify(msg);
  for (const client of set) {
    if (client.readyState === 1) client.send(payload);
  }
}

/** 向所有频道广播（供 REST 接口调用） */
export function broadcast(msg) {
  const payload = JSON.stringify(msg);
  for (const set of channels.values()) {
    for (const client of set) {
      if (client.readyState === 1) client.send(payload);
    }
  }
}

export function channelStats() {
  return {
    channels: [...channels.entries()].map(([name, set]) => ({
      name, connections: set.size, online: presence.get(name)?.size || 0,
    })),
  };
}

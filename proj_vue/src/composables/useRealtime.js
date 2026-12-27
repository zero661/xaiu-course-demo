/**
 * 实时通信：优先连接后端 WebSocket（/ws），不可用时自动降级为 BroadcastChannel 本地模拟，
 * 保证演示环境（仅前端）与完整环境（前后端）行为一致。
 */
import { onBeforeUnmount, ref } from 'vue';

export function useRealtime({ role, onMessage, channel = 'class_interaction' }) {
  const connected = ref(false);
  let ws = null;
  let bc = null;
  let retryTimer = null;
  let closedByUser = false;

  const dispatch = (msg) => {
    if (!msg) return;
    // 业务数据变更通知（任务/作业/子任务等），与课堂互动事件分开处理
    if (msg.type === 'data_changed') {
      onMessage && onMessage(msg);
      return;
    }
    if (role === 'student') {
      if (msg.type === 'grab_start' || msg.type === 'grab_end' || msg.type === 'broadcast' || msg.type === 'grab_winner') {
        onMessage && onMessage(msg);
      }
    } else {
      if (msg.type === 'grab_winner' || msg.type === 'student_join' || msg.type === 'grab_answer') {
        onMessage && onMessage(msg);
      }
    }
  };

  const startBroadcastChannel = () => {
    bc = new BroadcastChannel('mock_ws_channel');
    bc.onmessage = (e) => dispatch(e.data);
    connected.value = true;
  };

  const connect = () => {
    try {
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      ws = new WebSocket(`${proto}://${location.host}/ws?role=${role}&channel=${channel}`);
      ws.onopen = () => {
        connected.value = true;
        ws.send(JSON.stringify({ type: 'join', role, channel }));
      };
      ws.onmessage = (e) => {
        try {
          dispatch(JSON.parse(e.data));
        } catch (err) {
          /* ignore */
        }
      };
      ws.onclose = () => {
        connected.value = false;
        if (!closedByUser) {
          startBroadcastChannel();
          retryTimer = setTimeout(connectFallbackRetry, 15000);
        }
      };
      ws.onerror = () => {
        try {
          ws.close();
        } catch (e) {
          /* ignore */
        }
      };
    } catch (e) {
      startBroadcastChannel();
    }
  };

  const connectFallbackRetry = () => {
    try {
      ws = null;
      connect();
    } catch (e) {
      /* keep fallback */
    }
  };

  const send = (msg) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    } else if (bc) {
      bc.postMessage(msg);
    }
    if (role === 'teacher' && (msg.type === 'grab_start' || msg.type === 'grab_end')) {
      onMessage && onMessage(msg);
    }
  };

  connect();

  onBeforeUnmount(() => {
    closedByUser = true;
    if (retryTimer) clearTimeout(retryTimer);
    if (ws) try { ws.close(); } catch (e) { /* ignore */ }
    if (bc) bc.close();
  });

  return { connected, send };
}

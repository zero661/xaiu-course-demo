import { useCallback, useEffect, useRef, useState } from 'react';

export type WsMessage =
  | { type: 'grab_start'; mode: 'group' | 'personal'; course: string; teacher: string; questionId: string }
  | { type: 'grab_end'; questionId: string }
  | { type: 'grab_winner'; questionId: string; winner: string; mode: 'group' | 'personal' }
  | { type: 'broadcast'; content: string; course: string; teacher: string };

type Role = 'teacher' | 'student';

interface UseMockWebSocketOptions {
  role: Role;
  onMessage?: (msg: WsMessage) => void;
}

export function useMockWebSocket({ role, onMessage }: UseMockWebSocketOptions) {
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WsMessage | null>(null);
  const listenerRef = useRef(onMessage);
  listenerRef.current = onMessage;

  // 使用 BroadcastChannel 在同标签页内模拟 WebSocket 双向通信
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const ch = new BroadcastChannel('mock_ws_channel');
    channelRef.current = ch;
    setConnected(true);

    ch.onmessage = (event: MessageEvent<WsMessage>) => {
      const msg = event.data;
      // 教师端只接收来自其他标签的消息（学生响应）
      // 学生端接收所有教师端广播
      if (role === 'student') {
        if (msg.type === 'grab_start' || msg.type === 'grab_end' || msg.type === 'broadcast') {
          setLastMessage(msg);
          listenerRef.current?.(msg);
        }
      } else {
        if (msg.type === 'grab_winner') {
          setLastMessage(msg);
          listenerRef.current?.(msg);
        }
      }
    };

    return () => {
      ch.close();
      setConnected(false);
    };
  }, [role]);

  const sendMessage = useCallback((msg: WsMessage) => {
    channelRef.current?.postMessage(msg);
    // 教师端发出的消息，自己也需要触发监听（同页面模拟）
    if (role === 'teacher') {
      if (msg.type === 'grab_start' || msg.type === 'grab_end') {
        setLastMessage(msg);
        listenerRef.current?.(msg);
      }
    }
  }, [role]);

  return { connected, lastMessage, sendMessage };
}

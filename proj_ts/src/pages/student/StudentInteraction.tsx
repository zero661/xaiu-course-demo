import { useState, useCallback } from 'react';
import StudentLayout from '@/components/layouts/StudentLayout';
import { rankingData } from '@/data/mockData';
import { Zap, Trophy, Users, User } from 'lucide-react';
import { toast } from 'sonner';
import { useMockWebSocket, type WsMessage } from '@/hooks/useMockWebSocket';

interface ActiveGrab {
  course: string;
  teacher: string;
  mode: 'group' | 'personal';
  questionId: string;
}

export default function StudentInteraction() {
  const [activeGrab, setActiveGrab] = useState<ActiveGrab | null>(null);
  const [grabbed, setGrabbed] = useState(false);
  const [grabEnded, setGrabEnded] = useState(false);

  const { connected } = useMockWebSocket({
    role: 'student',
    onMessage: useCallback((msg: WsMessage) => {
      if (msg.type === 'grab_start') {
        setActiveGrab({ course: msg.course, teacher: msg.teacher, mode: msg.mode, questionId: msg.questionId });
        setGrabbed(false);
        setGrabEnded(false);
        toast.info(`${msg.teacher} 在「${msg.course}」发起了抢答！`, {
          description: `模式：${msg.mode === 'group' ? '小组' : '个人'}`,
        });
      } else if (msg.type === 'grab_end') {
        if (!grabbed) {
          setGrabEnded(true);
          setActiveGrab(null);
        }
      }
    }, [grabbed]),
  });

  const handleGrab = () => {
    if (!activeGrab || grabbed || grabEnded) return;
    setGrabbed(true);
    toast.success('🎉 抢答成功！', { description: `获得加分奖励` });
  };

  const reset = () => {
    setActiveGrab(null);
    setGrabbed(false);
    setGrabEnded(false);
  };

  return (
    <StudentLayout title="课堂互动">
      <div className="px-4 py-4 space-y-5">
        {/* 连接状态 + 说明 */}
        <div className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl border border-border">
          <div className={`w-2 h-2 rounded-full shrink-0 ${connected ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
          <span className="text-xs text-muted-foreground">{connected ? '已连接课堂，等待老师发起互动' : '连接中...'}</span>
        </div>

        {/* 当前抢答信息 */}
        {activeGrab && !grabbed && !grabEnded && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">抢答中</span>
              {activeGrab.mode === 'group'
                ? <Users size={15} className="text-amber-700" />
                : <User size={15} className="text-amber-700" />}
              <span className="text-xs text-amber-700">{activeGrab.mode === 'group' ? '小组模式' : '个人模式'}</span>
            </div>
            <div className="text-sm font-semibold text-amber-900">课程：{activeGrab.course}</div>
            <div className="text-xs text-amber-700">发起人：{activeGrab.teacher}</div>
          </div>
        )}

        {grabEnded && (
          <div className="bg-muted rounded-2xl p-3 text-center text-sm text-muted-foreground">
            本轮抢答已结束
            <button type="button" onClick={reset} className="ml-2 text-primary text-xs hover:underline">重置</button>
          </div>
        )}

        {/* 抢答大按钮 */}
        <div className="flex flex-col items-center gap-4 py-4">
          {!activeGrab && !grabbed && !grabEnded && (
            <div className="w-44 h-44 rounded-full bg-muted border border-border flex flex-col items-center justify-center text-muted-foreground">
              <Zap size={40} className="opacity-30" />
              <span className="text-sm font-medium mt-2 opacity-50">等待抢答</span>
              <span className="text-xs opacity-40 mt-1">老师发起后自动激活</span>
            </div>
          )}

          {activeGrab && !grabbed && !grabEnded && (
            <button
              type="button"
              onClick={handleGrab}
              className="w-44 h-44 rounded-full bg-amber-400 text-white flex flex-col items-center justify-center shadow-xl animate-bounce active:scale-90 transition-transform"
            >
              <Zap size={52} />
              <span className="font-bold text-xl mt-2">点击抢答！</span>
            </button>
          )}

          {grabbed && (
            <div className="w-44 h-44 rounded-full bg-emerald-500 text-white flex flex-col items-center justify-center shadow-lg">
              <span className="text-5xl">🎉</span>
              <span className="font-bold text-xl mt-1">已抢到！</span>
              <button type="button" onClick={reset} className="text-xs text-white/70 mt-2 hover:text-white underline">重置</button>
            </div>
          )}
        </div>

        {/* 积分排行榜 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border">
            <Trophy size={16} className="text-amber-500" />
            <h3 className="font-semibold text-foreground text-sm">积分排行榜</h3>
          </div>
          <div className="divide-y divide-border">
            {rankingData.map((r) => (
              <div key={r.rank} className={`flex items-center gap-3 px-4 py-3 ${r.group === '天工组' ? 'bg-primary/5' : ''}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                  r.rank === 1 ? 'bg-amber-400 text-white' :
                  r.rank === 2 ? 'bg-slate-300 text-white' :
                  r.rank === 3 ? 'bg-amber-600 text-white' :
                  'bg-muted text-muted-foreground'
                }`}>{r.rank}</div>
                <div className="flex-1 text-sm font-medium text-foreground">
                  {r.group}
                  {r.group === '天工组' && <span className="text-xs text-primary ml-1">(我的)</span>}
                </div>
                <span className="font-bold text-foreground">{r.score}</span>
                <span className={`text-xs font-medium w-10 text-right ${
                  r.delta.startsWith('+') && r.delta !== '+0' ? 'text-emerald-600' :
                  r.delta === '+0' ? 'text-muted-foreground' : 'text-red-500'
                }`}>{r.delta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}

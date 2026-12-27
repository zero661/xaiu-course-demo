import { useState, useCallback } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { classInteractions, rankingData, groups, students, teachingClasses } from '@/data/mockData';
import { Zap, Mic, Volume2, Trophy, History, X, Users, User } from 'lucide-react';
import { toast } from 'sonner';
import { useMockWebSocket } from '@/hooks/useMockWebSocket';

type GrabMode = 'group' | 'personal';

interface ScoreDialog { visible: boolean; target: string; mode: GrabMode }

export default function ClassInteraction() {
  const [selectedClass, setSelectedClass] = useState(teachingClasses[0].id);
  const [grabMode, setGrabMode] = useState<GrabMode>('group');
  const [grabActive, setGrabActive] = useState(false);
  const [grabWinner, setGrabWinner] = useState<string | null>(null);
  const [scoreDialog, setScoreDialog] = useState<ScoreDialog>({ visible: false, target: '', mode: 'group' });
  const [addScore, setAddScore] = useState(10);
  const [history, setHistory] = useState(classInteractions);

  const currentClass = teachingClasses.find((c) => c.id === selectedClass) ?? teachingClasses[0];

  const { connected, sendMessage } = useMockWebSocket({
    role: 'teacher',
    onMessage: useCallback((msg) => {
      if (msg.type === 'grab_winner') {
        setGrabWinner(msg.winner);
        setGrabActive(false);
        setScoreDialog({ visible: true, target: msg.winner, mode: msg.mode });
        toast.success(`${msg.mode === 'group' ? '小组' : '个人'}「${msg.winner}」抢答成功！`);
      }
    }, []),
  });

  const startGrab = () => {
    const questionId = `Q${Date.now()}`;
    setGrabActive(true);
    setGrabWinner(null);
    sendMessage({ type: 'grab_start', mode: grabMode, course: currentClass.courseName, teacher: '张伟', questionId });
    toast.success('抢答已开始', { description: `模式：${grabMode === 'group' ? '小组' : '个人'} | ${currentClass.name}` });
    // 模拟5秒后自动结束
    setTimeout(() => {
      const winners = grabMode === 'group' ? groups.map((g) => g.name) : students.map((s) => s.name);
      const winner = winners[Math.floor(Math.random() * winners.length)];
      sendMessage({ type: 'grab_winner', questionId, winner, mode: grabMode });
      sendMessage({ type: 'grab_end', questionId });
    }, 5000);
  };

  const stopGrab = () => {
    setGrabActive(false);
    toast.info('已结束抢答');
  };

  const confirmScore = () => {
    const newRecord = {
      id: `CI${Date.now()}`,
      type: '抢答',
      group: grabMode === 'group' ? scoreDialog.target : groups[0].name,
      student: grabMode === 'personal' ? scoreDialog.target : '-',
      result: '最快抢答',
      score: addScore,
      time: new Date().toLocaleString('zh-CN'),
    };
    setHistory((p) => [newRecord, ...p]);
    toast.success(`已给「${scoreDialog.target}」加 ${addScore} 分`);
    setScoreDialog({ visible: false, target: '', mode: 'group' });
    setGrabWinner(null);
    setAddScore(10);
  };

  return (
    <TeacherLayout>
      <div className="space-y-5">
        {/* 顶部：标题 + 教学班选择 */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">课堂互动</h1>
            <p className="text-muted-foreground text-sm mt-1">WebSocket 实时抢答 · 小组/个人模式</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
            <span className="text-xs text-muted-foreground">{connected ? '已连接' : '连接中'}</span>
            <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer">
              {teachingClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {/* 抢答控制 */}
        <div className="bg-white rounded-2xl border border-border p-6">
          <div className="flex items-center gap-3 mb-5">
            <h3 className="font-semibold text-foreground">抢答控制台</h3>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{currentClass.name}</span>
          </div>

          {/* 模式选择 */}
          <div className="flex gap-3 mb-5">
            {([{ key: 'group', icon: Users, label: '小组模式' }, { key: 'personal', icon: User, label: '个人模式' }] as const).map(({ key, icon: Icon, label }) => (
              <button key={key} type="button" onClick={() => !grabActive && setGrabMode(key)}
                disabled={grabActive}
                className={`flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-medium transition-colors border ${grabMode === key ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground hover:bg-muted/50 disabled:opacity-50'}`}>
                <Icon size={16} />{label}
              </button>
            ))}
          </div>

          {/* 抢答状态区 */}
          <div className="flex flex-col items-center gap-4 py-6">
            {!grabActive && !grabWinner && (
              <button type="button" onClick={startGrab}
                className="w-40 h-40 rounded-full bg-primary text-primary-foreground flex flex-col items-center justify-center hover:opacity-90 transition-opacity active:scale-95">
                <Zap size={42} />
                <span className="font-bold text-lg mt-2">开始抢答</span>
                <span className="text-xs opacity-70 mt-1">{grabMode === 'group' ? '小组' : '个人'}</span>
              </button>
            )}
            {grabActive && (
              <div className="flex flex-col items-center gap-4">
                <div className="w-40 h-40 rounded-full bg-amber-400 text-white flex flex-col items-center justify-center animate-pulse">
                  <Zap size={42} />
                  <span className="font-bold text-lg mt-2">抢答中...</span>
                </div>
                <button type="button" onClick={stopGrab} className="h-9 px-6 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">
                  结束抢答
                </button>
              </div>
            )}
            {!grabActive && grabWinner && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-40 h-40 rounded-full bg-emerald-500 text-white flex flex-col items-center justify-center">
                  <span className="text-4xl">🎉</span>
                  <span className="font-bold text-base mt-1">{grabWinner}</span>
                  <span className="text-xs opacity-80">抢答成功</span>
                </div>
                <button type="button" onClick={() => { setGrabWinner(null); setScoreDialog({ visible: true, target: grabWinner, mode: grabMode }); }}
                  className="h-9 px-5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                  打分
                </button>
              </div>
            )}
          </div>

          {/* 其他互动 */}
          <div className="grid grid-cols-2 gap-3 mt-2 pt-4 border-t border-border">
            {[
              { key: '随机抽答', icon: Mic, color: 'bg-violet-50 text-violet-700' },
              { key: '课堂广播', icon: Volume2, color: 'bg-emerald-50 text-emerald-700' },
            ].map(({ key, icon: Icon, color }) => (
              <button key={key} type="button"
                onClick={() => toast.success(`已发起${key}`, { description: `课程：${currentClass.courseName}` })}
                className="flex items-center gap-3 p-4 rounded-xl border border-border hover:bg-muted/30 transition-colors text-left">
                <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center shrink-0`}><Icon size={18} /></div>
                <span className="text-sm font-medium text-foreground">{key}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 排行榜 + 历史 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
              <Trophy size={18} className="text-amber-500" />
              <h3 className="font-semibold text-foreground">实时积分排行榜</h3>
            </div>
            <div className="divide-y divide-border">
              {rankingData.map((r) => (
                <div key={r.rank} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${r.rank === 1 ? 'bg-amber-400 text-white' : r.rank === 2 ? 'bg-slate-300 text-white' : r.rank === 3 ? 'bg-amber-600 text-white' : 'bg-muted text-muted-foreground'}`}>{r.rank}</div>
                  <div className="flex-1 font-medium text-foreground">{r.group}</div>
                  <div className="text-lg font-bold text-foreground">{r.score}</div>
                  <div className={`text-sm font-medium w-10 text-right ${r.delta.startsWith('+') && r.delta !== '+0' ? 'text-emerald-600' : r.delta === '+0' ? 'text-muted-foreground' : 'text-red-500'}`}>{r.delta}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
              <History size={18} className="text-muted-foreground" />
              <h3 className="font-semibold text-foreground">互动历史记录</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px]">
                <thead className="bg-muted/50">
                  <tr>{['类型', '小组/学生', '加分', '时间'].map((h) => <th key={h} className="text-left px-4 h-10 text-muted-foreground text-xs font-medium whitespace-nowrap">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {history.slice(0, 8).map((ci) => (
                    <tr key={ci.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 h-12 whitespace-nowrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ci.type === '随机抽答' ? 'bg-violet-50 text-violet-700' : ci.type === '抢答' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{ci.type}</span>
                      </td>
                      <td className="px-4 h-12 text-sm text-foreground whitespace-nowrap">{ci.group}{ci.student !== '-' ? ` · ${ci.student}` : ''}</td>
                      <td className="px-4 h-12 text-sm font-semibold text-emerald-600 whitespace-nowrap">+{ci.score}</td>
                      <td className="px-4 h-12 text-xs text-muted-foreground whitespace-nowrap">{typeof ci.time === 'string' ? ci.time.split(' ')[1] ?? ci.time : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* 打分 Dialog */}
      {scoreDialog.visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setScoreDialog((p) => ({ ...p, visible: false }))} />
          <div className="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">抢答打分</h3>
              <button type="button" onClick={() => setScoreDialog((p) => ({ ...p, visible: false }))} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>
            <div className="text-center py-2">
              <div className="text-sm text-muted-foreground mb-1">{scoreDialog.mode === 'group' ? '获胜小组' : '获胜学生'}</div>
              <div className="text-2xl font-bold text-foreground">{scoreDialog.target}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">加分值</label>
              <div className="flex gap-2">
                {[5, 10, 15, 20].map((v) => (
                  <button key={v} type="button" onClick={() => setAddScore(v)}
                    className={`flex-1 h-10 rounded-xl text-sm font-semibold transition-colors border ${addScore === v ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground hover:bg-muted/50'}`}>
                    +{v}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={confirmScore} className="w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
              确认加分 +{addScore}
            </button>
          </div>
        </div>
      )}
    </TeacherLayout>
  );
}

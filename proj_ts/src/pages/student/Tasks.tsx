import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '@/components/layouts/StudentLayout';
import { studentTasks, myConfirmedSubTasks } from '@/data/mockData';
import { ChevronLeft, ChevronRight, CalendarDays, ChevronRight as Arrow, CheckSquare, Clock } from 'lucide-react';

// ── 关键节点日历（精简版）────────────────────────────────
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月',
                '七月', '八月', '九月', '十月', '十一月', '十二月'];

function MiniCalendar({ deadlines }: { deadlines: string[] }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  const deadlineSet = new Set(
    deadlines.map((d) => {
      const dt = new Date(d);
      return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
    }),
  );

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isDeadline = (d: number) => deadlineSet.has(`${year}-${month}-${d}`);
  const isToday = (d: number) => d === today.getDate() && isCurrentMonth;

  return (
    <div className="bg-white rounded-2xl border border-border p-4">
      {/* 导航 */}
      <div className="flex items-center justify-between mb-3">
        <button type="button"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted/60 transition-colors text-muted-foreground">
          <ChevronLeft size={15} />
        </button>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground text-sm">{year} 年 {MONTHS[month]}</span>
          {!isCurrentMonth && (
            <button type="button"
              onClick={() => setViewDate(new Date(today.getFullYear(), today.getMonth(), 1))}
              className="flex items-center gap-1 h-5 px-2 rounded-lg bg-primary/10 text-primary text-xs hover:bg-primary/20 transition-colors">
              <CalendarDays size={10} />今
            </button>
          )}
        </div>
        <button type="button"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted/60 transition-colors text-muted-foreground">
          <ChevronRight size={15} />
        </button>
      </div>
      {/* 星期标题 */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-xs text-muted-foreground font-medium py-0.5">{w}</div>
        ))}
      </div>
      {/* 日期格 */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((d, i) => (
          <div key={i} className="flex items-center justify-center">
            {d === null ? <span /> : (
              <div className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-medium relative ${
                isToday(d)
                  ? 'bg-primary text-primary-foreground'
                  : isDeadline(d)
                  ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'text-foreground hover:bg-muted/50'
              }`}>
                {d}
                {isDeadline(d) && !isToday(d) && (
                  <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-red-500" />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {/* 图例 */}
      <div className="flex items-center gap-4 mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />今天</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-300 inline-block" />截止日</span>
      </div>
    </div>
  );
}

// ── 状态样式 ────────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  已评分: 'bg-emerald-50 text-emerald-700',
  已提交: 'bg-blue-50 text-blue-700',
  已通过: 'bg-emerald-50 text-emerald-700',
  进行中: 'bg-amber-50 text-amber-700',
  待审核: 'bg-amber-50 text-amber-700',
  未开始: 'bg-muted text-muted-foreground',
  已逾期: 'bg-red-50 text-red-600',
  已完成: 'bg-emerald-50 text-emerald-700',
};

const DIFF_CLS: Record<string, string> = {
  简单: 'bg-emerald-50 text-emerald-700',
  中等: 'bg-blue-50 text-blue-700',
  困难: 'bg-amber-50 text-amber-700',
  专家: 'bg-red-50 text-red-600',
};

// ── 主页面 ───────────────────────────────────────────────
export default function Tasks() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | '进行中' | '未开始' | '待审核' | '已完成'>('all');

  // 已认领的子任务
  const claimedSubs = myConfirmedSubTasks;

  // 获取子任务所属的大任务信息
  const claimedTaskIds = Array.from(new Set(claimedSubs.map((s) => s.taskId)));
  const relatedTasks = studentTasks.filter((t) => claimedTaskIds.includes(t.id));

  // 按子任务状态筛选
  const filteredSubs = claimedSubs.filter((s) => filter === 'all' || s.status === filter);
  const deadlines = claimedSubs.map((s) => s.deadline);

  const urgentCount = claimedSubs.filter((s) => {
    const days = Math.ceil((new Date(s.deadline).getTime() - Date.now()) / 86400000);
    return days >= 0 && days <= 3 && s.status !== '已完成';
  }).length;

  return (
    <StudentLayout title="我的任务">
      <div className="px-4 py-4 space-y-4">
        {/* 标题 */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">我的认领任务</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              共认领 {claimedSubs.length} 个子任务 · 涉及 {relatedTasks.length} 项大任务
              {urgentCount > 0 && <span className="ml-2 text-red-600 font-medium">· {urgentCount} 项即将截止</span>}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* 筛选栏 */}
          <div className="bg-white rounded-2xl border border-border p-3 flex gap-1.5 flex-wrap">
            {(['all', '进行中', '未开始', '待审核', '已完成'] as const).map((s) => (
              <button key={s} type="button" onClick={() => setFilter(s)}
                className={`h-8 px-3 rounded-xl text-xs font-medium transition-colors border ${
                  filter === s
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:border-primary/40'
                }`}>
                {s === 'all' ? '全部' : s}
              </button>
            ))}
          </div>

          {/* 子任务卡片列表 */}
          <div className="space-y-2">
            {filteredSubs.length === 0 && (
              <div className="bg-white rounded-2xl border border-border p-8 text-center text-muted-foreground text-sm">
                暂无认领的子任务
              </div>
            )}
            {filteredSubs.map((sub) => {
              const parentTask = studentTasks.find((t) => t.id === sub.taskId);
              const daysLeft = Math.ceil((new Date(sub.deadline).getTime() - Date.now()) / 86400000);
              const isUrgent = daysLeft >= 0 && daysLeft <= 3 && sub.status !== '已完成';
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => navigate(`/student/tasks/${sub.taskId}`)}
                  className="w-full bg-white rounded-2xl border border-border p-4 hover:border-primary/40 hover:shadow-sm transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      <CheckSquare size={16} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">
                          {sub.name}
                        </span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DIFF_CLS[sub.difficulty] ?? 'bg-muted text-muted-foreground'}`}>
                          {sub.difficulty}
                        </span>
                        {isUrgent && (
                          <span className="text-xs text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full font-medium">
                            {daysLeft === 0 ? '今日截止' : `${daysLeft}天后截止`}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground flex-wrap">
                        {parentTask && <span className="text-primary/80 font-medium">{parentTask.name}</span>}
                        {parentTask && <span>·</span>}
                        <span>{parentTask?.course ?? ''}</span>
                        <span>·</span>
                        <span className="flex items-center gap-0.5"><Clock size={10} />截止 {sub.deadline}</span>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${STATUS_STYLES[sub.status] ?? 'bg-muted text-muted-foreground'}`}>
                      {sub.status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 日历 + 即将截止 */}
          <MiniCalendar deadlines={deadlines} />
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border text-sm font-semibold text-foreground">即将截止</div>
            <div className="divide-y divide-border">
              {claimedSubs
                .filter((s) => {
                  const d = Math.ceil((new Date(s.deadline).getTime() - Date.now()) / 86400000);
                  return d >= 0 && d <= 7 && s.status !== '已完成';
                })
                .sort((a, b) => a.deadline.localeCompare(b.deadline))
                .slice(0, 4)
                .map((s) => {
                  const d = Math.ceil((new Date(s.deadline).getTime() - Date.now()) / 86400000);
                  const parentTask = studentTasks.find((t) => t.id === s.taskId);
                  return (
                    <button key={s.id} type="button"
                      onClick={() => navigate(`/student/tasks/${s.taskId}`)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${d <= 1 ? 'bg-red-500' : d <= 3 ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-foreground truncate">{s.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{parentTask?.course ?? ''}</div>
                      </div>
                      <span className={`text-xs font-medium shrink-0 ${d <= 1 ? 'text-red-600' : d <= 3 ? 'text-amber-600' : 'text-muted-foreground'}`}>
                        {d === 0 ? '今天' : `${d}天`}
                      </span>
                    </button>
                  );
                })}
              {claimedSubs.filter((s) => {
                const d = Math.ceil((new Date(s.deadline).getTime() - Date.now()) / 86400000);
                return d >= 0 && d <= 7 && s.status !== '已完成';
              }).length === 0 && (
                <div className="px-4 py-4 text-xs text-muted-foreground text-center">近7天无截止子任务</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}

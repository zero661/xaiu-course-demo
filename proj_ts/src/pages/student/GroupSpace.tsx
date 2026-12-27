import { useState, useMemo } from 'react';
import StudentLayout from '@/components/layouts/StudentLayout';
import { studentCourses, tasks as allTeacherTasks, courseGroups, groupSubTasks } from '@/data/mockData';
import {
  CheckSquare, BarChart2, Plus, X, ChevronRight,
  Users, AlertCircle, Clock, CheckCircle2, ListTodo,
} from 'lucide-react';
import { toast } from 'sonner';

// ─── 类型 ───────────────────────────────────────────────────────────
type Role = '组长' | '组员';
const DIFFICULTIES = ['简单', '中等', '困难', '专家'] as const;
type Difficulty = typeof DIFFICULTIES[number];

// ─── 词云组件 ────────────────────────────────────────────────────────
function WordCloud({ data }: { data: { name: string; value: number }[] }) {
  if (!data.length) return <div className="flex items-center justify-center min-h-[100px] text-muted-foreground text-sm">暂无数据</div>;
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const COLORS = ['hsl(215,33%,17%)', 'hsl(142,71%,35%)', 'hsl(43,96%,46%)', 'hsl(215,60%,50%)', 'hsl(0,72%,51%)'];
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2 items-center justify-center p-3 min-h-[100px]">
      {shuffled.map((item, i) => {
        const ratio = max === min ? 0.5 : (item.value - min) / (max - min);
        const fontSize = Math.round(11 + ratio * 14);
        const fontWeight = ratio > 0.6 ? 700 : ratio > 0.3 ? 600 : 400;
        const color = COLORS[i % COLORS.length];
        const opacity = 0.5 + ratio * 0.5;
        return (
          <span key={item.name} style={{ fontSize: `${fontSize}px`, fontWeight, color, opacity }}
            className="cursor-default hover:opacity-100 transition-opacity" title={`频率: ${item.value}`}>
            {item.name}
          </span>
        );
      })}
    </div>
  );
}

function DiffBadge({ d }: { d: string }) {
  const cls: Record<string, string> = {
    简单: 'bg-emerald-50 text-emerald-700', 中等: 'bg-blue-50 text-blue-700',
    困难: 'bg-amber-50 text-amber-700', 专家: 'bg-red-50 text-red-600',
  };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls[d] ?? 'bg-muted text-muted-foreground'}`}>{d}</span>;
}

function StatusBadge({ s }: { s: string }) {
  const cls: Record<string, string> = {
    已完成: 'bg-emerald-50 text-emerald-700', 进行中: 'bg-blue-50 text-blue-700',
    待审核: 'bg-amber-50 text-amber-700', 未开始: 'bg-muted text-muted-foreground',
  };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls[s] ?? 'bg-muted text-muted-foreground'}`}>{s}</span>;
}

// ─── 主组件 ──────────────────────────────────────────────────────────
export default function GroupSpace() {
  const [selectedCourse, setSelectedCourse] = useState(studentCourses[0].id);
  // 角色模拟
  const [role, setRole] = useState<Role>('组长');

  const groupData = courseGroups[selectedCourse];
  const GROUP_ID = 'G001';
  const subTasksBase = useMemo(() => groupSubTasks[GROUP_ID] ?? [], []);
  const [localSubTasks, setLocalSubTasks] = useState(subTasksBase);

  // 该课程教师任务列表（所有任务视角）
  const teacherTasks = allTeacherTasks;

  // ─── 选中任务 ─────────────────────────────────────────────────────
  const [selectedTaskId, setSelectedTaskId] = useState<string>(teacherTasks[0]?.id ?? '');
  const selectedTask = teacherTasks.find((t) => t.id === selectedTaskId);

  // 该任务下子任务
  const taskSubTasks = useMemo(
    () => localSubTasks.filter((st) => st.refTaskId === selectedTaskId),
    [localSubTasks, selectedTaskId],
  );

  // 该任务下参考子任务（教师模拟数据）
  const refSubTasks = useMemo(() => [
    { id: 'ref1', name: '背景调研', difficulty: '简单' },
    { id: 'ref2', name: '核心功能设计', difficulty: '中等' },
    { id: 'ref3', name: '原型制作', difficulty: '中等' },
    { id: 'ref4', name: '测试验收', difficulty: '困难' },
  ], []);

  // ─── 统计 ─────────────────────────────────────────────────────────
  type ViewMode = 'tasks' | 'create' | 'stats';
  const [viewMode, setViewMode] = useState<ViewMode>('tasks');

  // ─── 提交 ─────────────────────────────────────────────────────────
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [submitContent, setSubmitContent] = useState('');

  const handlePickTask = (taskId: string, taskName: string) => {
    setLocalSubTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, assignee: '李明', status: '进行中' } : t));
    toast.success(`已选取「${taskName}」`);
  };

  const handleSubmitTask = (taskId: string, taskName: string) => {
    if (!submitContent.trim()) { toast.error('请填写提交内容'); return; }
    setLocalSubTasks((prev) => prev.map((t) => t.id === taskId ? {
      ...t, status: '待审核',
      submissions: [...t.submissions, { author: '李明', time: new Date().toLocaleString('zh-CN'), content: submitContent.trim(), status: '待审核' }],
    } : t));
    toast.success(`「${taskName}」已提交`);
    setSubmitContent(''); setSubmittingId(null);
  };

  // ─── 创建子任务 ─────────────────────────────────────────────────
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDiff, setNewTaskDiff] = useState<Difficulty>('中等');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [importedRef, setImportedRef] = useState<string[]>([]);

  const handleImportRef = (refId: string, refName: string) => {
    if (importedRef.includes(refId)) { toast('已导入过该子任务'); return; }
    const newTask = {
      id: `GST${Date.now()}`, name: refName, difficulty: '中等' as Difficulty,
      assignee: null, status: '未开始' as const, deadline: selectedTask?.deadline ?? '',
      peerReviewOpen: false, refTaskId: selectedTaskId, submissions: [],
    };
    setLocalSubTasks((prev) => [...prev, newTask]);
    setImportedRef((prev) => [...prev, refId]);
    toast.success(`已导入参考子任务「${refName}」`);
  };

  const handleCreateSubTask = () => {
    if (!newTaskName.trim() || !newTaskDeadline) { toast.error('请填写名称和截止时间'); return; }
    const newTask = {
      id: `GST${Date.now()}`, name: newTaskName.trim(), difficulty: newTaskDiff,
      assignee: newTaskAssignee || null, status: '未开始' as const,
      deadline: newTaskDeadline, peerReviewOpen: false, refTaskId: selectedTaskId, submissions: [],
    };
    setLocalSubTasks((prev) => [...prev, newTask]);
    toast.success(`子任务「${newTaskName}」已创建`);
    setNewTaskName(''); setNewTaskDiff('中等'); setNewTaskDeadline(''); setNewTaskAssignee('');
    setViewMode('tasks');
  };

  // ─── 统计数据 ────────────────────────────────────────────────────
  const completedCount = taskSubTasks.filter((t) => t.status === '已完成').length;
  const totalCount = taskSubTasks.length;
  const completionPct = totalCount > 0 ? Math.round(completedCount / totalCount * 100) : 0;
  const wordCloud = [
    { name: '需求分析', value: 95 }, { name: '用户调研', value: 82 },
    { name: '文档编写', value: 75 }, { name: '原型设计', value: 68 },
    { name: '竞品分析', value: 60 }, { name: 'API设计', value: 55 },
    { name: '代码审查', value: 50 }, { name: '单元测试', value: 45 },
  ];

  const inputCls = 'w-full h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary transition-colors';

  return (
    <StudentLayout>
      <div className="space-y-4">
        {/* ── 标题 + 课程切换 ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">小组空间</h1>
            <p className="text-muted-foreground text-sm mt-0.5">以任务为核心查看子任务、创建与统计</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* 角色切换（演示用） */}
            <button type="button" onClick={() => setRole((r) => r === '组长' ? '组员' : '组长')}
              className="h-8 px-3 text-xs rounded-xl border border-border text-muted-foreground hover:bg-muted/50 transition-colors">
              当前：{role}（点击切换）
            </button>
            <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}
              className="h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer">
              {studentCourses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {/* ── 小组信息 ── */}
        {groupData && (
          <div className="bg-white rounded-2xl border border-border p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">
              {groupData.groupName[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-foreground">{groupData.groupName}</div>
              <div className="flex items-center gap-1 mt-0.5">
                <Users size={12} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{groupData.members.map((m) => m.name).join('、')}</span>
              </div>
            </div>
          </div>
        )}

        {/* ── 教师任务列表（核心入口）── */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border font-semibold text-foreground text-sm flex items-center gap-2">
            <ListTodo size={15} className="text-primary" />
            教师发布的任务
          </div>
          <div className="divide-y divide-border">
            {teacherTasks.map((t) => {
              const taskSubs = localSubTasks.filter((s) => s.refTaskId === t.id);
              const done = taskSubs.filter((s) => s.status === '已完成').length;
              const active = t.id === selectedTaskId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { setSelectedTaskId(t.id); setViewMode('tasks'); }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${active ? 'bg-primary/5 border-l-2 border-primary' : 'hover:bg-muted/30'}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground">{t.name}</div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-muted-foreground">截止 {t.deadline}</span>
                      {t.peerReview && <span className="text-xs text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">互评</span>}
                      <span className="text-xs text-muted-foreground">子任务 {done}/{taskSubs.length}</span>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                    t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                    t.status === '进行中' ? 'bg-blue-50 text-blue-700' :
                    t.status === '已逾期' ? 'bg-red-50 text-red-600' : 'bg-muted text-muted-foreground'
                  }`}>{t.status}</span>
                  <ChevronRight size={14} className="text-muted-foreground shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {/* ── 当前任务详情区 ── */}
        {selectedTask && (
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            {/* 标题 + 操作栏 */}
            <div className="px-4 py-3.5 border-b border-border flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="font-bold text-foreground text-base">{selectedTask.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">截止：{selectedTask.deadline} · 类型：{selectedTask.type}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => setViewMode('tasks')}
                  className={`h-8 px-3 text-xs rounded-xl border transition-colors ${viewMode === 'tasks' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
                  <CheckSquare size={13} className="inline mr-1" />子任务
                </button>
                {role === '组长' && (
                  <button type="button" onClick={() => setViewMode('create')}
                    className={`h-8 px-3 text-xs rounded-xl border transition-colors ${viewMode === 'create' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
                    <Plus size={13} className="inline mr-1" />创建
                  </button>
                )}
                <button type="button" onClick={() => setViewMode('stats')}
                  className={`h-8 px-3 text-xs rounded-xl border transition-colors ${viewMode === 'stats' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
                  <BarChart2 size={13} className="inline mr-1" />统计
                </button>
              </div>
            </div>

            {/* ── 子任务列表 ── */}
            {viewMode === 'tasks' && (
              <div className="divide-y divide-border">
                {taskSubTasks.length === 0 && (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    暂无子任务，{role === '组长' ? '点击「创建」添加子任务或导入参考子任务' : '等待组长创建子任务'}
                  </div>
                )}
                {taskSubTasks.map((st) => (
                  <div key={st.id} className="px-4 py-3.5">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className={`w-5 h-5 flex items-center justify-center shrink-0 ${st.status === '已完成' ? 'text-emerald-500' : 'text-amber-500'}`}>
                        {st.status === '已完成' ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground">{st.name}</div>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <DiffBadge d={st.difficulty} />
                          <span className="text-xs text-muted-foreground">截止 {st.deadline}</span>
                          {st.assignee && <span className="text-xs text-muted-foreground">负责人：{st.assignee}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge s={st.status} />
                        {/* 未指派 → 允许认领 */}
                        {!st.assignee && (
                          <button type="button" onClick={() => handlePickTask(st.id, st.name)}
                            className="h-7 px-2.5 text-xs bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity">
                            认领
                          </button>
                        )}
                        {/* 自己负责且进行中 → 提交 */}
                        {st.assignee === '李明' && st.status === '进行中' && (
                          <button type="button" onClick={() => setSubmittingId(st.id)}
                            className="h-7 px-2.5 text-xs border border-primary text-primary rounded-xl hover:bg-primary/5 transition-colors">
                            提交
                          </button>
                        )}
                      </div>
                    </div>
                    {/* 提交表单 */}
                    {submittingId === st.id && (
                      <div className="mt-3 pt-3 border-t border-border space-y-2">
                        <textarea value={submitContent} onChange={(e) => setSubmitContent(e.target.value)} rows={3} placeholder="请填写提交说明..."
                          className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-none" />
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleSubmitTask(st.id, st.name)}
                            className="h-8 px-4 bg-primary text-primary-foreground text-xs rounded-xl font-medium hover:opacity-90 transition-opacity">
                            提交
                          </button>
                          <button type="button" onClick={() => { setSubmittingId(null); setSubmitContent(''); }}
                            className="h-8 px-4 border border-border text-muted-foreground text-xs rounded-xl hover:bg-muted/50 transition-colors">
                            取消
                          </button>
                        </div>
                      </div>
                    )}
                    {/* 提交记录 */}
                    {st.submissions.length > 0 && (
                      <div className="mt-2 px-3 py-2 bg-muted/30 rounded-xl text-xs text-muted-foreground">
                        最新提交：{st.submissions[st.submissions.length - 1].content.slice(0, 40)}...
                        <span className={`ml-2 font-medium ${st.submissions[st.submissions.length - 1].status === '已通过' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {st.submissions[st.submissions.length - 1].status}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ── 创建子任务 ── */}
            {viewMode === 'create' && role === '组长' && (
              <div className="p-4 space-y-4">
                {/* 参考子任务导入 */}
                <div>
                  <div className="text-xs font-semibold text-muted-foreground mb-2">教师参考子任务（可导入）</div>
                  <div className="space-y-2">
                    {refSubTasks.map((r) => {
                      const imported = importedRef.includes(r.id);
                      return (
                        <div key={r.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl border border-border">
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-foreground">{r.name}</span>
                            <DiffBadge d={r.difficulty} />
                          </div>
                          <button type="button" onClick={() => handleImportRef(r.id, r.name)} disabled={imported}
                            className={`h-7 px-3 text-xs rounded-xl font-medium transition-colors shrink-0 ${imported ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-primary text-primary-foreground hover:opacity-90'}`}>
                            {imported ? '已导入' : '导入'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 自定义创建 */}
                <div className="border-t border-border pt-4">
                  <div className="text-xs font-semibold text-muted-foreground mb-3">自定义创建子任务</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">任务名称 *</label>
                      <input type="text" value={newTaskName} onChange={(e) => setNewTaskName(e.target.value)} placeholder="输入子任务名称" className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">难度</label>
                      <select value={newTaskDiff} onChange={(e) => setNewTaskDiff(e.target.value as Difficulty)} className={inputCls}>
                        {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">截止时间 *</label>
                      <input type="date" value={newTaskDeadline} onChange={(e) => setNewTaskDeadline(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">指派成员</label>
                      <select value={newTaskAssignee} onChange={(e) => setNewTaskAssignee(e.target.value)} className={inputCls}>
                        <option value="">不指派</option>
                        {(groupData?.members ?? []).map((m) => <option key={m.id} value={m.name}>{m.name}（{m.role}）</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button type="button" onClick={handleCreateSubTask}
                      className="h-9 px-5 bg-primary text-primary-foreground text-sm rounded-xl font-semibold hover:opacity-90 transition-opacity">
                      创建子任务
                    </button>
                    <button type="button" onClick={() => setViewMode('tasks')}
                      className="h-9 px-5 border border-border text-muted-foreground text-sm rounded-xl hover:bg-muted/50 transition-colors">
                      取消
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── 单任务统计 ── */}
            {viewMode === 'stats' && (
              <div className="p-4 space-y-4">
                {/* 完成进度 */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: '总子任务', value: totalCount },
                    { label: '已完成', value: completedCount },
                    { label: '完成率', value: `${completionPct}%` },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-muted/30 rounded-xl p-3 text-center border border-border">
                      <div className="text-lg font-bold text-foreground">{value}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between mb-1.5 text-xs text-muted-foreground">
                    <span>整体进度</span>
                    <span className="font-semibold text-foreground">{completionPct}%</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${completionPct}%` }} />
                  </div>
                </div>

                {/* 成员贡献 */}
                {groupData && (
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground mb-2">成员子任务完成情况</div>
                    <div className="space-y-2">
                      {groupData.members.map((m) => {
                        const myDone = taskSubTasks.filter((t) => t.assignee === m.name && t.status === '已完成').length;
                        const myTotal = taskSubTasks.filter((t) => t.assignee === m.name).length;
                        return (
                          <div key={m.id} className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs text-primary font-bold shrink-0">{m.name[0]}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between mb-1 text-xs">
                                <span className="text-foreground font-medium">{m.name}</span>
                                <span className="text-muted-foreground">{myDone}/{myTotal}</span>
                              </div>
                              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full" style={{ width: myTotal > 0 ? `${Math.round(myDone / myTotal * 100)}%` : '0%' }} />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 词云 */}
                <div className="border-t border-border pt-4">
                  <div className="text-xs font-semibold text-muted-foreground mb-2">讨论词云</div>
                  <WordCloud data={wordCloud} />
                </div>

                {/* 互评 */}
                {selectedTask.peerReview && (
                  <div className="border-t border-border pt-4">
                    <div className="text-xs font-semibold text-muted-foreground mb-2">互评情况</div>
                    <div className="space-y-2">
                      {(groupData?.members ?? []).filter((m) => m.name !== '李明').map((m, i) => (
                        <div key={m.id} className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl text-xs">
                          <div className="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center text-primary font-bold shrink-0">{m.name[0]}</div>
                          <span className="flex-1 text-foreground font-medium">{m.name}</span>
                          <span className={`font-bold ${[88, 75, 92][i % 3] >= 85 ? 'text-emerald-600' : 'text-foreground'}`}>{[88, 75, 92][i % 3]}分</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 空状态 */}
        {!selectedTask && (
          <div className="bg-white rounded-2xl border border-border p-8 text-center text-muted-foreground text-sm">
            <AlertCircle size={24} className="mx-auto mb-2 text-muted-foreground/50" />
            该课程暂无发布任务
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

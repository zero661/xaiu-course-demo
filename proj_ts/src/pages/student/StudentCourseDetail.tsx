import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StudentLayout from '@/components/layouts/StudentLayout';
import { studentCourses, courseChapters, courseResources, groups, tasks, confirmedSubTasks, CURRENT_GROUP_ID } from '@/data/mockData';
import {
  ArrowLeft, Folder, FolderOpen, ChevronRight, ChevronDown,
  FileText, FileSpreadsheet, File, MonitorPlay,
  Users, UserPlus, UserMinus, CheckSquare, Clock, BookOpen,
  Star, Upload, X, User, AlertCircle, GitBranch,
} from 'lucide-react';
import { toast } from 'sonner';

const TABS = ['章节资料', '任务', '小组'];

function FileIcon({ type }: { type: string }) {
  if (type === 'pdf') return <FileText size={16} className="text-red-500 shrink-0" />;
  if (type === 'xlsx' || type === 'xls') return <FileSpreadsheet size={16} className="text-emerald-600 shrink-0" />;
  if (type === 'pptx') return <MonitorPlay size={16} className="text-orange-500 shrink-0" />;
  if (type === 'docx') return <FileText size={16} className="text-blue-500 shrink-0" />;
  return <File size={16} className="text-muted-foreground shrink-0" />;
}

function DiffBadge({ d }: { d: string }) {
  const cls: Record<string, string> = {
    简单: 'bg-emerald-50 text-emerald-700', 中等: 'bg-blue-50 text-blue-700',
    困难: 'bg-amber-50 text-amber-700', 专家: 'bg-red-50 text-red-600',
  };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls[d] ?? 'bg-muted text-muted-foreground'}`}>{d}</span>;
}

function DifficultyStars({ n }: { n: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={11} className={i <= n ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'} />
      ))}
    </div>
  );
}

// 提交弹窗
function SubmitModal({
  taskName,
  onClose,
  onSubmit,
}: {
  taskName: string;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files ?? []);
    setFiles((prev) => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const handleSubmit = () => {
    if (!text.trim() && files.length === 0) {
      toast.error('请填写提交内容或上传文件');
      return;
    }
    onSubmit();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm px-4 pb-4">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-border p-5 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="font-bold text-foreground text-base">提交作业</div>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="text-sm text-muted-foreground bg-muted/50 rounded-xl px-3 py-2 font-medium">{taskName}</div>

        {/* 文本 */}
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">提交说明 / 文本内容</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="填写作业说明或直接粘贴内容..."
            className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary resize-none transition-colors"
          />
        </div>

        {/* 文件 + 图片 */}
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">上传文件 / 图片</label>
          <label className="flex items-center justify-center gap-2 h-11 border-2 border-dashed border-border rounded-xl text-sm text-muted-foreground hover:border-primary/40 hover:text-primary cursor-pointer transition-colors">
            <Upload size={15} />点击上传文件或图片
            <input type="file" className="hidden" multiple accept=".pdf,.docx,.pptx,.xlsx,.png,.jpg,.jpeg,.zip" onChange={handleFiles} />
          </label>
          {files.length > 0 && (
            <div className="mt-2 space-y-1">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2 text-xs">
                  <FileText size={12} className="shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate text-foreground">{f.name}</span>
                  <span className="text-muted-foreground shrink-0">{(f.size / 1024).toFixed(0)} KB</span>
                  <button type="button" onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-red-500 transition-colors shrink-0">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={handleSubmit}
            className="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
            <Upload size={15} />确认提交
          </button>
          <button type="button" onClick={onClose}
            className="h-11 px-5 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

// 模拟当前用户角色（实际应从认证上下文获取）
const CURRENT_USER = '李明';
const CURRENT_ROLE: '组长' | '组员' = '组员'; // 切换以查看不同视图

export default function StudentCourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = studentCourses.find((c) => c.id === id) || studentCourses[0];
  const [tab, setTab] = useState(0);

  // ── 章节树状态 ──
  const chapters = courseChapters;
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set(['CH001', 'CH005']));
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);

  const toggleChapter = (chId: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chId)) next.delete(chId); else next.add(chId);
      return next;
    });
  };
  const rootChapters = chapters.filter((c) => !c.parentId).sort((a, b) => a.order - b.order);
  const getChildren = (parentId: string) => chapters.filter((c) => c.parentId === parentId).sort((a, b) => a.order - b.order);
  const getResources = (chapterId: string) => courseResources.filter((r) => r.chapterId === chapterId);

  // ── 小组状态 ──
  const [joinedGroupId, setJoinedGroupId] = useState<string | null>(null);
  const handleJoin = (groupId: string, groupName: string) => {
    setJoinedGroupId(groupId);
    toast.success(`已加入「${groupName}」`, { description: '你现在是该小组成员' });
  };
  const handleLeave = (groupName: string) => {
    setJoinedGroupId(null);
    toast.success(`已退出「${groupName}」`);
  };

  // ── 任务Tab状态 ──
  // 使用统一确认子任务数据，按当前课程的任务过滤
  const courseTaskIds = tasks.filter((t) => {
    // 通过 studentCourses 找到当前课程的任务（以courseId匹配）
    return true; // mock中所有任务都属于软件工程课程 C001
  }).map((t) => t.id);

  const allConfirmedForGroup = Object.entries(confirmedSubTasks)
    .filter(([key]) => key.endsWith(`--${CURRENT_GROUP_ID}`))
    .flatMap(([, subs]) => subs);

  const [localSubTasks, setLocalSubTasks] = useState(allConfirmedForGroup);
  const [submitModal, setSubmitModal] = useState<{ id: string; name: string } | null>(null);

  const handlePickTask = (subId: string, subName: string) => {
    setLocalSubTasks((prev) => prev.map((t) => t.id === subId ? { ...t, assignee: CURRENT_USER, status: '进行中' as const } : t));
    toast.success(`已选取子任务「${subName}」`);
  };

  const handleAssign = (subId: string, member: string) => {
    setLocalSubTasks((prev) => prev.map((t) => t.id === subId ? { ...t, assignee: member } : t));
    toast.success(`已指派「${member}」`);
  };

  const handleSubmitDone = () => {
    if (!submitModal) return;
    setLocalSubTasks((prev) => prev.map((t) => t.id === submitModal.id ? { ...t, status: '待审核' as const } : t));
    toast.success(`「${submitModal.name}」提交成功`);
    setSubmitModal(null);
  };

  // 按大任务归组（只显示本小组有子任务的大任务）
  const taskGroups = tasks.map((t) => ({
    task: t,
    subTasks: localSubTasks.filter((st) => st.taskId === t.id),
  })).filter((g) => g.subTasks.length > 0);

  const groupMembersForCourse = groups.find((g) => g.id === CURRENT_GROUP_ID)?.members ?? groups[0].members;

  return (
    <StudentLayout title={course?.name ?? '课程详情'}>
      <div className="px-4 py-4 space-y-4">
        {/* 返回 + 标题 */}
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/student/courses')} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0">
            <h2 className="font-bold text-foreground text-lg truncate">{course?.name}</h2>
            <p className="text-xs text-muted-foreground">{course?.teacher} 老师 · 2025-2026春</p>
          </div>
        </div>

        {/* Tab 切换 */}
        <div className="flex bg-muted rounded-xl p-1 gap-1">
          {TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(i)}
              className={`flex-1 h-9 rounded-lg text-sm font-medium transition-colors ${tab === i ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Tab: 章节资料 ── */}
        {tab === 0 && (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                <BookOpen size={14} className="text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">课程章节目录</span>
              </div>
              <div className="p-2 space-y-0.5">
                {rootChapters.map((ch) => {
                  const children = getChildren(ch.id);
                  const expanded = expandedChapters.has(ch.id);
                  return (
                    <div key={ch.id}>
                      <button
                        type="button"
                        onClick={() => { toggleChapter(ch.id); setSelectedChapterId(ch.id); }}
                        className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors text-left ${selectedChapterId === ch.id ? 'bg-primary/8 text-primary font-medium' : 'hover:bg-muted/50 text-foreground'}`}
                      >
                        {children.length > 0 ? (expanded ? <ChevronDown size={13} className="shrink-0" /> : <ChevronRight size={13} className="shrink-0" />) : <span className="w-3.5 shrink-0" />}
                        {expanded ? <FolderOpen size={14} className="shrink-0 text-amber-500" /> : <Folder size={14} className="shrink-0 text-amber-400" />}
                        <span className="flex-1 truncate">{ch.title}</span>
                        <span className="text-xs text-muted-foreground shrink-0">{getResources(ch.id).length}</span>
                      </button>
                      {expanded && children.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSelectedChapterId(sub.id)}
                          className={`w-full flex items-center gap-2 pl-8 pr-3 py-2 rounded-xl text-sm transition-colors text-left ${selectedChapterId === sub.id ? 'bg-primary/8 text-primary font-medium' : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground'}`}
                        >
                          <FileText size={12} className="shrink-0 text-muted-foreground" />
                          <span className="flex-1 truncate">{sub.title}</span>
                          <span className="text-xs text-muted-foreground shrink-0">{getResources(sub.id).length}</span>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedChapterId && (
              <div className="bg-white rounded-2xl border border-border overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">
                    {chapters.find((c) => c.id === selectedChapterId)?.title}
                  </span>
                  <span className="text-xs text-muted-foreground">{getResources(selectedChapterId).length} 份资料</span>
                </div>
                <div className="divide-y divide-border">
                  {getResources(selectedChapterId).length > 0 ? getResources(selectedChapterId).map((r) => (
                    <div key={r.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                      <FileIcon type={r.type} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">{r.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{r.size} · {r.uploadTime}</div>
                      </div>
                      <button type="button" className="text-primary text-xs font-medium hover:underline shrink-0">下载</button>
                    </div>
                  )) : (
                    <div className="py-8 text-center text-sm text-muted-foreground">该章节暂无资料</div>
                  )}
                </div>
              </div>
            )}

            {!selectedChapterId && (
              <div className="py-8 text-center text-sm text-muted-foreground">点击左侧章节查看资料</div>
            )}
          </div>
        )}

        {/* ── Tab: 任务 ── */}
        {tab === 1 && (
          <div className="space-y-3">
            {/* 角色提示 */}
            <div className={`flex items-center gap-2 p-3 rounded-xl border text-sm ${CURRENT_ROLE === '组长' ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
              <AlertCircle size={14} className="shrink-0" />
              {CURRENT_ROLE === '组长' ? '你是组长，可以为组员指派子任务' : '你是组员，可以认领未指派的子任务'}
            </div>

            {taskGroups.map(({ task, subTasks: subs }) => (
              <div key={task.id} className="bg-white rounded-2xl border border-border overflow-hidden">
                {/* 大任务标题行 — 与底部导航Tasks风格一致 */}
                <div className="px-4 py-3.5 border-b border-border flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <CheckSquare size={14} className="text-primary shrink-0" />
                      <span className="font-semibold text-foreground text-sm">{task.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${task.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : task.status === '已逾期' ? 'bg-red-50 text-red-600' : task.status === '未开始' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'}`}>
                        {task.status}
                      </span>
                      {task.peerReview && (
                        <span className="text-xs text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">互评</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1"><Clock size={10} />截止 {task.deadline}</span>
                      <DifficultyStars n={task.difficulty} />
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 mt-0.5">{subs.length} 个子任务</span>
                </div>

                {/* 确认子任务列表 */}
                <div className="divide-y divide-border">
                  {subs.map((st) => {
                    const isMyTask = st.assignee === CURRENT_USER;
                    const canPick = CURRENT_ROLE === '组员' && !st.assignee;
                    const canSubmit = CURRENT_ROLE === '组员' && isMyTask && st.status === '进行中';
                    return (
                      <div key={st.id} className="px-4 py-3 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium text-foreground">{st.name}</span>
                              <DiffBadge d={st.difficulty} />
                              {st.peerReviewOpen && <span className="text-xs bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full">互评开启</span>}
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                              <span className="flex items-center gap-1"><Clock size={10} />截止 {st.deadline}</span>
                              <span className="flex items-center gap-1">
                                <User size={10} />
                                {st.assignee ? (
                                  <span className={isMyTask ? 'text-primary font-medium' : ''}>{st.assignee}</span>
                                ) : (
                                  <span className="text-amber-600 font-medium">未指派</span>
                                )}
                              </span>
                            </div>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                            st.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                            st.status === '进行中' ? 'bg-blue-50 text-blue-700' :
                            st.status === '待审核' ? 'bg-amber-50 text-amber-700' :
                            'bg-muted text-muted-foreground'
                          }`}>{st.status}</span>
                        </div>

                        {/* 操作区 */}
                        <div className="flex gap-2 flex-wrap">
                          {CURRENT_ROLE === '组长' && !st.assignee && (
                            <select
                              defaultValue=""
                              onChange={(e) => { if (e.target.value) handleAssign(st.id, e.target.value); }}
                              className="h-8 px-2 rounded-xl border border-border text-xs outline-none bg-background focus:border-primary"
                            >
                              <option value="">指派组员...</option>
                              {groupMembersForCourse.map((m) => <option key={m} value={m}>{m}</option>)}
                            </select>
                          )}
                          {canPick && (
                            <button
                              type="button"
                              onClick={() => handlePickTask(st.id, st.name)}
                              className="flex items-center gap-1.5 h-8 px-3 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90"
                            >
                              <Star size={12} />认领任务
                            </button>
                          )}
                          {canSubmit && (
                            <button
                              type="button"
                              onClick={() => setSubmitModal({ id: st.id, name: st.name })}
                              className="flex items-center gap-1.5 h-8 px-3 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90"
                            >
                              <Upload size={12} />提交作业
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {taskGroups.length === 0 && (
              <div className="py-8 text-center text-sm text-muted-foreground bg-white rounded-2xl border border-border">
                暂无本组子任务
              </div>
            )}
          </div>
        )}

        {/* ── Tab: 小组 ── */}
        {tab === 2 && (
          <div className="space-y-3">
            {joinedGroupId && (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                <Users size={15} className="text-emerald-600 shrink-0" />
                <span className="text-sm text-emerald-700 font-medium flex-1 truncate">
                  你已加入「{groups.find((g) => g.id === joinedGroupId)?.name}」
                </span>
                <button type="button" onClick={() => navigate('/student/group')} className="flex items-center gap-1 text-xs text-primary font-medium hover:underline shrink-0">
                  <GitBranch size={11} />小组空间
                </button>
              </div>
            )}
            {groups.map((g) => (
              <div key={g.id} className="bg-white rounded-2xl border border-border p-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
                      {g.name[0]}
                    </div>
                    <div>
                      <div className="font-semibold text-foreground text-sm">{g.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">组长：{g.leader}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground">{g.members.length} 人</span>
                    {joinedGroupId === g.id ? (
                      <button
                        type="button"
                        onClick={() => handleLeave(g.name)}
                        className="flex items-center gap-1 h-8 px-3 border border-red-200 text-red-500 rounded-xl text-xs font-medium hover:bg-red-50 transition-colors"
                      >
                        <UserMinus size={12} />退出
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleJoin(g.id, g.name)}
                        disabled={!!joinedGroupId && joinedGroupId !== g.id}
                        className="flex items-center gap-1 h-8 px-3 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <UserPlus size={12} />加入
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {g.members.map((m) => (
                    <span key={m} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{m}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 提交弹窗 */}
      {submitModal && (
        <SubmitModal
          taskName={submitModal.name}
          onClose={() => setSubmitModal(null)}
          onSubmit={handleSubmitDone}
        />
      )}
    </StudentLayout>
  );
}

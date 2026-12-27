import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StudentLayout from '@/components/layouts/StudentLayout';
import {
  studentTasks, confirmedSubTasks, CURRENT_GROUP_ID, CURRENT_USER,
  taskPeerReviewData,
  type ConfirmedSubTask, type SubFile,
} from '@/data/mockData';
import {
  ArrowLeft, CheckCircle2, Clock, Upload, X, FileText,
  Star, AlertCircle, Users, CalendarDays, BookOpen,
  FileSpreadsheet, File, Image, Archive, Eye, Download,
} from 'lucide-react';
import { toast } from 'sonner';

// ── 当前用户 ─────────────────────────────────────────────
const CURRENT_ROLE: '组长' | '组员' = '组员';

// ── Tab 定义 ─────────────────────────────────────────────
const BASE_TABS = ['任务', '我的任务', '提交记录', '统计'] as const;
const PEER_TAB = '互评' as const;
type BaseTab = typeof BASE_TABS[number];
type TabKey = BaseTab | typeof PEER_TAB;

// ── 样式常量 ─────────────────────────────────────────────
const STATUS_CLS: Record<string, string> = {
  已评分: 'bg-emerald-50 text-emerald-700',
  已提交: 'bg-blue-50 text-blue-700',
  进行中: 'bg-amber-50 text-amber-700',
  未开始: 'bg-muted text-muted-foreground',
  已逾期: 'bg-red-50 text-red-600',
  已完成: 'bg-emerald-50 text-emerald-700',
  待审核: 'bg-amber-50 text-amber-700',
  已通过: 'bg-emerald-50 text-emerald-700',
  已驳回: 'bg-red-50 text-red-600',
};

const DIFF_CLS: Record<string, string> = {
  简单: 'bg-emerald-50 text-emerald-700',
  中等: 'bg-blue-50 text-blue-700',
  困难: 'bg-amber-50 text-amber-700',
  专家: 'bg-red-50 text-red-600',
};

function StarRow({ n }: { n: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={12} className={i <= n ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'} />
      ))}
    </div>
  );
}

// ── 文件图标 ─────────────────────────────────────────────
function FileIcon({ type }: { type: SubFile['type'] }) {
  if (type === 'pdf') return <FileText size={13} className="text-red-500 shrink-0" />;
  if (type === 'docx') return <FileText size={13} className="text-blue-500 shrink-0" />;
  if (type === 'xlsx') return <FileSpreadsheet size={13} className="text-emerald-600 shrink-0" />;
  if (type === 'pptx') return <FileText size={13} className="text-orange-500 shrink-0" />;
  if (type === 'png' || type === 'jpg') return <Image size={13} className="text-violet-500 shrink-0" />;
  if (type === 'zip') return <Archive size={13} className="text-muted-foreground shrink-0" />;
  return <File size={13} className="text-muted-foreground shrink-0" />;
}

// ── 文件预览弹窗 ─────────────────────────────────────────
function FilePreviewModal({ file, onClose }: { file: SubFile; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl border border-border w-full max-w-lg max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileIcon type={file.type} />
            <span className="font-semibold text-foreground text-sm truncate">{file.name}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => toast.success(`下载「${file.name}」`)}
              className="flex items-center gap-1.5 h-8 px-3 border border-border rounded-xl text-xs text-muted-foreground hover:bg-muted/50 transition-colors">
              <Download size={11} />下载
            </button>
            <button type="button" onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 transition-colors text-lg leading-none">
              ×
            </button>
          </div>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
            <span>类型：{file.type.toUpperCase()}</span>
            <span>大小：{file.size}</span>
          </div>
          <div className="bg-muted/30 rounded-xl p-4 border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-2">文件内容预览</p>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{file.preview}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TaskDetail() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const task = studentTasks.find((t) => t.id === taskId);

  // ── Tab 状态 ──────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<TabKey>('任务');

  // ── 确认子任务数据（当前用户小组，仅此任务）────────────
  const confirmedKey = `${taskId}--${CURRENT_GROUP_ID}`;
  const initialSubs: ConfirmedSubTask[] = confirmedSubTasks[confirmedKey] ?? [];
  const [localSubs, setLocalSubs] = useState<ConfirmedSubTask[]>(initialSubs);

  // 我的子任务（已认领）
  const mySubTasks = localSubs.filter((s) => s.assignee === CURRENT_USER);

  // 认领操作
  const handlePickSub = (subId: string, subName: string) => {
    setLocalSubs((p) => p.map((s) =>
      s.id === subId ? { ...s, assignee: CURRENT_USER, status: '进行中' as const } : s,
    ));
    toast.success(`已认领子任务「${subName}」`);
  };

  // 指派操作（组长）
  const handleAssign = (subId: string, member: string) => {
    setLocalSubs((p) => p.map((s) =>
      s.id === subId ? { ...s, assignee: member, status: '进行中' as const } : s,
    ));
    toast.success(`已指派「${member}」`);
  };

  // ── 提交表单状态 ──────────────────────────────────────
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [subContent, setSubContent] = useState('');
  const [subFiles, setSubFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubSubmit = (subId: string, subName: string) => {
    if (!subContent.trim() && subFiles.length === 0) {
      toast.error('请填写内容或上传文件');
      return;
    }
    setLocalSubs((p) => p.map((s) =>
      s.id === subId ? {
        ...s,
        status: '待审核' as const,
        submissions: [
          ...s.submissions,
          {
            id: `sub_${Date.now()}`,
            author: CURRENT_USER,
            time: new Date().toLocaleString('zh-CN', { hour12: false }),
            content: subContent.trim() || `已上传文件：${subFiles.map((f) => f.name).join(', ')}`,
            status: '待审核' as const,
            files: subFiles.map((f) => ({
              name: f.name,
              type: (f.name.split('.').pop() ?? 'txt') as SubFile['type'],
              size: `${(f.size / 1024).toFixed(1)} KB`,
              preview: `文件「${f.name}」已上传。实际内容将在后端存储后可预览。`,
            })),
          },
        ],
      } : s,
    ));
    toast.success(`「${subName}」提交成功，等待审核`);
    setSubContent('');
    setSubFiles([]);
    setSubmittingId(null);
  };

  // ── 文件预览 ─────────────────────────────────────────
  const [previewFile, setPreviewFile] = useState<SubFile | null>(null);

  // ── 互评状态 ─────────────────────────────────────────
  const [peerTab, setPeerTab] = useState<'give' | 'result'>('give');
  const [peerScores, setPeerScores] = useState<Record<string, string>>({});
  const [peerComment, setPeerComment] = useState('');

  // 使用真实互评数据
  const peerGroupData = (taskPeerReviewData[taskId ?? ''] ?? []).find(
    (g) => g.groupId === CURRENT_GROUP_ID,
  );
  const peerMembers = peerGroupData?.members.filter((m) => m.name !== CURRENT_USER) ?? [];

  const handlePeerSubmit = () => {
    const allScored = peerMembers.every((m) => peerScores[m.name] && Number(peerScores[m.name]) > 0);
    if (!allScored) { toast.error('请为所有组员评分'); return; }
    toast.success('互评已匿名提交');
    setPeerScores({});
    setPeerComment('');
  };

  // ── 统计 ─────────────────────────────────────────────
  const totalCnt = localSubs.length;
  const doneCnt = localSubs.filter((s) => s.status === '已完成' || s.status === '待审核').length;
  const pct = totalCnt > 0 ? Math.round((doneCnt / totalCnt) * 100) : 0;
  const groupMembers = peerGroupData
    ? [CURRENT_USER, ...peerMembers.map((m) => m.name)]
    : [CURRENT_USER];

  const showPeerTab = task?.peerReview;
  const tabs: TabKey[] = [...BASE_TABS, ...(showPeerTab ? [PEER_TAB] : [])];

  if (!task) {
    return (
      <StudentLayout>
        <div className="px-4 py-4 flex flex-col items-center justify-center gap-4 min-h-[50vh]">
          <AlertCircle size={40} className="text-muted-foreground/50" />
          <p className="text-muted-foreground">任务不存在</p>
          <button type="button" onClick={() => navigate('/student/tasks')}
            className="flex items-center gap-2 h-9 px-4 border border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-colors">
            <ArrowLeft size={15} />返回
          </button>
        </div>
      </StudentLayout>
    );
  }

  const daysLeft = Math.ceil((new Date(task.deadline).getTime() - Date.now()) / 86400000);
  const isUrgent = daysLeft >= 0 && daysLeft <= 3 && task.status !== '已评分';
  const inputCls = 'w-full px-3 py-2 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';

  return (
    <StudentLayout title={task.name}>
      <div className="px-4 py-4 space-y-4">
        {/* 返回 */}
        <button type="button" onClick={() => navigate('/student/tasks')}
          className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm">
          <ArrowLeft size={16} />返回任务列表
        </button>

        {/* 任务信息头 */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-foreground">{task.name}</h1>
              <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1"><BookOpen size={11} />{task.course}</span>
                <span>·</span>
                <span>{task.chapter}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
              {isUrgent && (
                <span className="text-xs text-red-600 bg-red-50 px-2.5 py-1 rounded-full font-medium">
                  {daysLeft === 0 ? '今日截止' : `${daysLeft}天后截止`}
                </span>
              )}
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_CLS[task.status] ?? 'bg-muted text-muted-foreground'}`}>
                {task.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
            {[
              { label: '开始时间', value: task.startDate, icon: CalendarDays },
              { label: '截止时间', value: task.deadline, icon: CalendarDays },
              { label: '难度', value: <StarRow n={task.difficulty} />, icon: Star },
              { label: '优先级', value: task.priority, icon: AlertCircle },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-muted/30 rounded-xl p-2.5">
                <div className="flex items-center gap-1 mb-1">
                  <Icon size={11} className="text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
                <div className="text-sm font-semibold text-foreground">{value}</div>
              </div>
            ))}
          </div>
          {task.peerReview && (
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">已开启互评</span>
            </div>
          )}
        </div>

        {/* Tab 面板 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="flex border-b border-border overflow-x-auto">
            {tabs.map((t) => (
              <button key={t} type="button" onClick={() => setActiveTab(t)}
                className={`px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${activeTab === t ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                {t}
              </button>
            ))}
          </div>

          {/* ─── Tab: 任务 ─────────────────────────────── */}
          {activeTab === '任务' && (
            <div className="p-4 space-y-4">
              <div>
                <div className="text-xs font-semibold text-muted-foreground mb-2">任务说明</div>
                <div className="bg-muted/30 rounded-xl px-4 py-3 text-sm text-foreground leading-relaxed">
                  本任务要求各小组按课程要求完成课题研究与实践，截止前提交完整成果。
                  类型：{task.type}，请认真完成各子任务节点。
                </div>
              </div>

              {/* 确认子任务列表 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Users size={12} />本组确认子任务
                    <span className="text-muted-foreground/70">（{doneCnt}/{totalCnt} 已完成/待审）</span>
                  </div>
                </div>

                <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs mb-2 ${CURRENT_ROLE === '组长' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>
                  <AlertCircle size={11} className="shrink-0" />
                  {CURRENT_ROLE === '组长' ? '你是组长，可为组员指派子任务' : '你是组员，可认领未被指派的子任务'}
                </div>

                {localSubs.length === 0 ? (
                  <div className="py-6 text-center text-muted-foreground text-sm">暂无确认子任务</div>
                ) : (
                  <div className="space-y-2">
                    {localSubs.map((st) => {
                      const isMyTask = st.assignee === CURRENT_USER;
                      const canPick = CURRENT_ROLE === '组员' && !st.assignee;
                      return (
                        <div key={st.id} className="flex items-center gap-3 px-4 py-3 bg-white rounded-xl border border-border hover:border-primary/30 transition-colors">
                          <div className={`w-4 h-4 flex items-center justify-center shrink-0 ${st.status === '已完成' ? 'text-emerald-500' : st.status === '进行中' ? 'text-amber-500' : st.status === '待审核' ? 'text-blue-500' : 'text-muted-foreground'}`}>
                            {st.status === '已完成' ? <CheckCircle2 size={15} /> : <Clock size={15} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium text-foreground">{st.name}</span>
                              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DIFF_CLS[st.difficulty] ?? 'bg-muted text-muted-foreground'}`}>{st.difficulty}</span>
                              {isMyTask && <span className="text-xs text-primary font-medium">我的</span>}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              截止 {st.deadline} · {st.assignee ? (
                                <span className={isMyTask ? 'text-primary font-medium' : ''}>{st.assignee}负责</span>
                              ) : (
                                <span className="text-amber-600 font-medium">待认领</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'}`}>{st.status}</span>
                            {canPick && (
                              <button type="button" onClick={() => handlePickSub(st.id, st.name)}
                                className="h-7 px-2.5 bg-primary text-primary-foreground text-xs rounded-xl font-medium hover:opacity-90 transition-opacity">
                                认领
                              </button>
                            )}
                            {CURRENT_ROLE === '组长' && !st.assignee && (
                              <select defaultValue=""
                                onChange={(e) => { if (e.target.value) handleAssign(st.id, e.target.value); }}
                                className="h-7 px-1.5 rounded-xl border border-border text-xs outline-none bg-background focus:border-primary">
                                <option value="">指派...</option>
                                {groupMembers.map((m) => <option key={m} value={m}>{m}</option>)}
                              </select>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─── Tab: 我的任务 ───────────────────────── */}
          {activeTab === '我的任务' && (
            <div className="p-4 space-y-3">
              {mySubTasks.length === 0 ? (
                <div className="py-10 text-center">
                  <AlertCircle size={32} className="mx-auto mb-2 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">你还没有认领任何子任务</p>
                  <p className="text-xs text-muted-foreground mt-1">前往「任务」Tab 认领子任务</p>
                </div>
              ) : (
                mySubTasks.map((st) => (
                  <div key={st.id} className="bg-white border border-border rounded-2xl overflow-hidden">
                    <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                      <div className={`w-4 h-4 flex items-center justify-center shrink-0 ${st.status === '已完成' ? 'text-emerald-500' : st.status === '进行中' ? 'text-amber-500' : 'text-muted-foreground'}`}>
                        {st.status === '已完成' ? <CheckCircle2 size={15} /> : <Clock size={15} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-foreground">{st.name}</span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DIFF_CLS[st.difficulty] ?? 'bg-muted text-muted-foreground'}`}>{st.difficulty}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">截止 {st.deadline}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'}`}>{st.status}</span>
                        {st.status !== '已完成' && submittingId !== st.id && (
                          <button type="button" onClick={() => setSubmittingId(st.id)}
                            className="h-7 px-2.5 border border-primary text-primary text-xs rounded-xl hover:bg-primary/5 transition-colors">
                            提交
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 已有提交记录预览（最新一条）*/}
                    {st.submissions.length > 0 && submittingId !== st.id && (
                      <div className="px-4 py-3 bg-muted/20 border-b border-border/60">
                        <div className="text-xs text-muted-foreground mb-1.5">最新提交</div>
                        <div className="text-xs text-foreground leading-relaxed line-clamp-2">
                          {st.submissions[st.submissions.length - 1].content}
                        </div>
                        {st.submissions[st.submissions.length - 1].files.length > 0 && (
                          <div className="flex gap-2 flex-wrap mt-2">
                            {st.submissions[st.submissions.length - 1].files.map((f, fi) => (
                              <button key={fi} type="button"
                                onClick={() => setPreviewFile(f)}
                                className="flex items-center gap-1.5 h-6 px-2 bg-white border border-border rounded-lg text-xs text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors">
                                <FileIcon type={f.type} />
                                <span className="truncate max-w-[80px]">{f.name}</span>
                                <Eye size={10} />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 提交表单 */}
                    {submittingId === st.id && (
                      <div className="px-4 py-4 bg-muted/20 space-y-3">
                        <textarea value={subContent} onChange={(e) => setSubContent(e.target.value)} rows={3}
                          placeholder="填写提交说明..."
                          className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary resize-none transition-colors" />
                        <label className="flex items-center gap-2 h-10 border-2 border-dashed border-border rounded-xl text-xs text-muted-foreground hover:border-primary/40 hover:text-primary cursor-pointer transition-colors px-3">
                          <Upload size={13} />点击上传文件（PDF、Word、图片等）
                          <input ref={fileRef} type="file" className="hidden" multiple
                            accept=".pdf,.docx,.pptx,.xlsx,.png,.jpg,.jpeg,.zip"
                            onChange={(e) => setSubFiles((p) => [...p, ...Array.from(e.target.files ?? [])])} />
                        </label>
                        {subFiles.length > 0 && (
                          <div className="space-y-1">
                            {subFiles.map((f, i) => (
                              <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-1.5 text-xs">
                                <FileIcon type={(f.name.split('.').pop() ?? 'txt') as SubFile['type']} />
                                <span className="flex-1 truncate text-foreground">{f.name}</span>
                                <span className="text-muted-foreground shrink-0">{(f.size / 1024).toFixed(1)} KB</span>
                                <button type="button" onClick={() => setSubFiles((p) => p.filter((_, j) => j !== i))}
                                  className="text-muted-foreground hover:text-red-500 transition-colors"><X size={11} /></button>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <button type="button" onClick={() => handleSubSubmit(st.id, st.name)}
                            className="h-9 px-4 bg-primary text-primary-foreground text-sm rounded-xl font-semibold hover:opacity-90">
                            确认提交
                          </button>
                          <button type="button" onClick={() => { setSubmittingId(null); setSubContent(''); setSubFiles([]); }}
                            className="h-9 px-4 border border-border text-muted-foreground text-sm rounded-xl hover:bg-muted/50">
                            取消
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ─── Tab: 提交记录 ───────────────────────── */}
          {activeTab === '提交记录' && (
            <div className="p-4 space-y-3">
              {mySubTasks.every((s) => s.submissions.length === 0) ? (
                <div className="py-10 text-center text-muted-foreground text-sm">暂无提交记录</div>
              ) : (
                mySubTasks.filter((s) => s.submissions.length > 0).map((st) => (
                  <div key={st.id} className="bg-white border border-border rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{st.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-auto ${STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'}`}>{st.status}</span>
                    </div>
                    <div className="divide-y divide-border">
                      {st.submissions.map((sub) => (
                        <div key={sub.id} className="px-4 py-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{sub.author[0]}</div>
                            <span className="text-xs font-medium text-foreground">{sub.author}</span>
                            <span className="text-xs text-muted-foreground">{sub.time}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-auto ${STATUS_CLS[sub.status] ?? 'bg-muted text-muted-foreground'}`}>{sub.status}</span>
                          </div>
                          <p className="text-sm text-foreground leading-relaxed">{sub.content}</p>
                          {/* 文件列表 + 预览 */}
                          {sub.files.length > 0 && (
                            <div className="space-y-1.5">
                              {sub.files.map((f, fi) => (
                                <div key={fi} className="flex items-center gap-2 bg-muted/40 rounded-lg px-3 py-2">
                                  <FileIcon type={f.type} />
                                  <span className="flex-1 min-w-0 text-xs text-foreground truncate">{f.name}</span>
                                  <span className="text-xs text-muted-foreground shrink-0">{f.size}</span>
                                  <button type="button" onClick={() => setPreviewFile(f)}
                                    className="flex items-center gap-1 h-6 px-2 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors shrink-0">
                                    <Eye size={10} />预览
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                          {sub.status === '已驳回' && (
                            <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-1.5">
                              审核意见：内容需补充完整，请修改后重新提交
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ─── Tab: 互评 ───────────────────────────── */}
          {activeTab === '互评' && (
            <div className="p-0">
              <div className="flex border-b border-border">
                {[{ k: 'give', l: '我来评分' }, { k: 'result', l: '评分结果' }].map(({ k, l }) => (
                  <button key={k} type="button" onClick={() => setPeerTab(k as 'give' | 'result')}
                    className={`flex-1 h-11 text-sm font-medium transition-colors ${peerTab === k ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                    {l}
                  </button>
                ))}
              </div>

              {peerTab === 'give' && (
                <div className="p-4 space-y-3">
                  <p className="text-xs text-muted-foreground">请对以下组员进行匿名评分（0–100 分）</p>
                  {peerMembers.length === 0 ? (
                    <div className="py-6 text-center text-muted-foreground text-sm">暂无组员互评数据</div>
                  ) : (
                    peerMembers.map((m) => (
                      <div key={m.name} className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border">
                        <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm text-primary font-bold shrink-0">{m.name[0]}</div>
                        <span className="flex-1 text-sm font-medium text-foreground">{m.name}</span>
                        <input type="number" min="0" max="100"
                          value={peerScores[m.name] ?? ''}
                          onChange={(e) => setPeerScores((p) => ({ ...p, [m.name]: e.target.value }))}
                          placeholder="0–100"
                          className="w-20 h-8 px-2 rounded-xl border border-border text-sm text-center outline-none focus:border-primary transition-colors" />
                      </div>
                    ))
                  )}
                  <textarea value={peerComment} onChange={(e) => setPeerComment(e.target.value)} rows={2}
                    placeholder="整体评价（可选）"
                    className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary resize-none transition-colors" />
                  <button type="button" onClick={handlePeerSubmit}
                    className="w-full h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90">
                    匿名提交互评
                  </button>
                </div>
              )}

              {peerTab === 'result' && (
                <div className="p-4 space-y-2">
                  <p className="text-xs text-muted-foreground">以下为组内互评汇总（匿名处理）</p>
                  {peerMembers.length === 0 ? (
                    <div className="py-6 text-center text-muted-foreground text-sm">暂无评分结果</div>
                  ) : (
                    peerMembers.map((m) => (
                      <div key={m.name} className="flex items-center gap-3 p-3 bg-muted/20 rounded-xl border border-border">
                        <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm text-primary font-bold shrink-0">{m.name[0]}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground">{m.name}</div>
                          <div className="text-xs text-muted-foreground mt-0.5 truncate">{m.comment}</div>
                        </div>
                        <span className={`text-sm font-bold ${m.avgScore >= 85 ? 'text-emerald-600' : m.avgScore >= 70 ? 'text-foreground' : 'text-red-500'}`}>
                          {m.avgScore} 分
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ─── Tab: 统计 ───────────────────────────── */}
          {activeTab === '统计' && (
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: '总子任务', value: totalCnt },
                  { label: '已完成/待审', value: doneCnt },
                  { label: '完成率', value: `${pct}%` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-muted/30 rounded-xl p-3 text-center border border-border">
                    <div className="text-xl font-bold text-foreground">{value}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
                  </div>
                ))}
              </div>

              <div>
                <div className="flex justify-between mb-1.5 text-xs text-muted-foreground">
                  <span>整体进度</span>
                  <span className="font-semibold text-foreground">{pct}%</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>

              {/* 组员贡献（来自真实互评数据里的成员列表）*/}
              {localSubs.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-muted-foreground mb-2">组员完成情况</div>
                  <div className="space-y-2">
                    {groupMembers.map((m) => {
                      const myDone = localSubs.filter((s) => s.assignee === m && (s.status === '已完成' || s.status === '待审核')).length;
                      const myTotal = localSubs.filter((s) => s.assignee === m).length;
                      return (
                        <div key={m} className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs text-primary font-bold shrink-0">{m[0]}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between mb-1 text-xs">
                              <span className="font-medium text-foreground">{m}{m === CURRENT_USER ? '（我）' : ''}</span>
                              <span className="text-muted-foreground">{myDone}/{myTotal}</span>
                            </div>
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary rounded-full"
                                style={{ width: myTotal > 0 ? `${Math.round(myDone / myTotal * 100)}%` : '0%' }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 文件预览弹窗 */}
      {previewFile && <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />}
    </StudentLayout>
  );
}

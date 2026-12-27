import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import {
  tasks, groups as allGroups, confirmedSubTasks, taskPeerReviewData, taskGroupAnalytics,
  type ConfirmedSubTask, type SubFile,
} from '@/data/mockData';
import {
  ArrowLeft, CheckCircle2, Clock, AlertCircle, Users,
  Star, BarChart2, FileText, ChevronDown, ChevronUp, FileSpreadsheet,
  File, Image, Archive, ChevronRight, Eye, Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// ── 常量 ──────────────────────────────────────────────────────
const TABS = ['子任务列表', '提交情况', '互评', '统计'] as const;
type TabKey = typeof TABS[number];

const STATUS_CLS: Record<string, string> = {
  已完成: 'bg-emerald-50 text-emerald-700',
  进行中: 'bg-amber-50 text-amber-700',
  待审核: 'bg-blue-50 text-blue-700',
  未开始: 'bg-muted text-muted-foreground',
  已逾期: 'bg-red-50 text-red-600',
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
        <Star key={i} size={11} className={i <= n ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'} />
      ))}
    </div>
  );
}

// ── 文件图标 ─────────────────────────────────────────────────
function FileIcon({ type }: { type: SubFile['type'] }) {
  if (type === 'pdf') return <FileText size={14} className="text-red-500 shrink-0" />;
  if (type === 'docx') return <FileText size={14} className="text-blue-500 shrink-0" />;
  if (type === 'xlsx') return <FileSpreadsheet size={14} className="text-emerald-600 shrink-0" />;
  if (type === 'pptx') return <FileText size={14} className="text-orange-500 shrink-0" />;
  if (type === 'png' || type === 'jpg') return <Image size={14} className="text-violet-500 shrink-0" />;
  if (type === 'zip') return <Archive size={14} className="text-muted-foreground shrink-0" />;
  return <File size={14} className="text-muted-foreground shrink-0" />;
}

// ── 文件预览面板 ─────────────────────────────────────────────
function FilePreviewPanel({ file, onClose }: { file: SubFile; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl border border-border w-full max-w-lg max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileIcon type={file.type} />
            <span className="font-semibold text-foreground text-sm truncate">{file.name}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => toast.success('下载中...')}
              className="flex items-center gap-1.5 h-8 px-3 border border-border rounded-xl text-xs text-muted-foreground hover:bg-muted/50 transition-colors">
              <Download size={12} />下载
            </button>
            <button type="button" onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 transition-colors text-lg">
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
            <p className="text-sm text-foreground leading-relaxed">{file.preview}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 小组提交详情（展开面板）────────────────────────────────────
function GroupSubmissionPanel({
  groupId, taskId, groupName, leader, members,
  savedScore, scoreInput, onScoreChange, onScoreSave,
}: {
  groupId: string; taskId: string; groupName: string; leader: string; members: string[];
  savedScore?: number; scoreInput: string;
  onScoreChange: (v: string) => void; onScoreSave: () => void;
}) {
  const key = `${taskId}--${groupId}`;
  const subs: ConfirmedSubTask[] = confirmedSubTasks[key] ?? [];
  const [previewFile, setPreviewFile] = useState<SubFile | null>(null);
  const [expandedSubIds, setExpandedSubIds] = useState<Set<string>>(new Set());

  const toggleSub = (id: string) => {
    setExpandedSubIds((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const submittedCount = subs.filter((s) => s.submissions.length > 0).length;

  return (
    <div className="bg-white border border-border rounded-2xl overflow-hidden">
      {/* 小组头部 */}
      <div className="flex items-center gap-3 px-4 py-3.5 bg-muted/20 border-b border-border flex-wrap">
        <div className="flex -space-x-1.5 shrink-0">
          {members.slice(0, 4).map((m) => (
            <div key={m} className="w-7 h-7 rounded-full bg-primary/20 border-2 border-white flex items-center justify-center text-xs text-primary font-bold">
              {m[0]}
            </div>
          ))}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-foreground text-sm">{groupName}</span>
            <span className="text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">组长：{leader}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${submittedCount > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
              {submittedCount > 0 ? `${submittedCount} 项已提交` : '暂无提交'}
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            子任务 {subs.filter((s) => s.status === '已完成' || s.status === '待审核').length}/{subs.length} 已完成/待审
          </div>
        </div>
        {/* 小组整体打分 */}
        <div className="flex items-center gap-2 shrink-0">
          {savedScore !== undefined && (
            <span className="text-sm font-bold text-emerald-600">{savedScore} 分</span>
          )}
          <input
            type="number" min="0" max="100"
            value={scoreInput}
            onChange={(e) => onScoreChange(e.target.value)}
            placeholder="0–100"
            className="w-20 h-8 px-2 rounded-xl border border-border text-sm text-center outline-none focus:border-primary transition-colors"
          />
          <button type="button" onClick={onScoreSave}
            className="h-8 px-3 bg-primary text-primary-foreground text-xs rounded-xl font-semibold hover:opacity-90 transition-opacity">
            打分
          </button>
        </div>
      </div>

      {/* 子任务列表 */}
      {subs.length === 0 ? (
        <div className="px-4 py-4 text-xs text-muted-foreground">该组暂无确认子任务</div>
      ) : (
        <div className="divide-y divide-border">
          {subs.map((st) => {
            const expanded = expandedSubIds.has(st.id);
            const hasSub = st.submissions.length > 0;
            return (
              <div key={st.id}>
                {/* 子任务行 */}
                <button
                  type="button"
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors text-left"
                  onClick={() => hasSub && toggleSub(st.id)}
                >
                  <div className={`w-4 h-4 flex items-center justify-center shrink-0 ${st.status === '已完成' || st.status === '待审核' ? 'text-emerald-500' : st.status === '进行中' ? 'text-amber-500' : 'text-muted-foreground'}`}>
                    {st.status === '已完成' ? <CheckCircle2 size={15} /> : <Clock size={15} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-foreground">{st.name}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DIFF_CLS[st.difficulty] ?? 'bg-muted text-muted-foreground'}`}>{st.difficulty}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {st.assignee ?? <span className="text-amber-600">待指派</span>} · 截止 {st.deadline}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'}`}>
                    {st.status}
                  </span>
                  {hasSub ? (
                    <span className="text-muted-foreground shrink-0">
                      {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground shrink-0">无提交</span>
                  )}
                </button>

                {/* 展开：提交详情 + 文件预览 */}
                {expanded && hasSub && (
                  <div className="px-4 pb-3 bg-muted/10 space-y-3 border-t border-border/60">
                    {st.submissions.map((sub) => (
                      <div key={sub.id} className="bg-white rounded-xl border border-border p-3.5 mt-3">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{sub.author[0]}</div>
                          <span className="text-xs font-medium text-foreground">{sub.author}</span>
                          <span className="text-xs text-muted-foreground">{sub.time}</span>
                          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium ${sub.status === '已通过' ? 'bg-emerald-50 text-emerald-700' : sub.status === '待审核' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600'}`}>
                            {sub.status}
                          </span>
                        </div>
                        <p className="text-xs text-foreground leading-relaxed mb-2.5">{sub.content}</p>
                        {/* 文件列表 */}
                        {sub.files.length > 0 && (
                          <div className="space-y-1.5">
                            {sub.files.map((f, fi) => (
                              <div key={fi} className="flex items-center gap-2 bg-muted/40 rounded-lg px-3 py-2">
                                <FileIcon type={f.type} />
                                <span className="flex-1 min-w-0 text-xs text-foreground truncate">{f.name}</span>
                                <span className="text-xs text-muted-foreground shrink-0">{f.size}</span>
                                <button
                                  type="button"
                                  onClick={() => setPreviewFile(f)}
                                  className="flex items-center gap-1 h-6 px-2 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors shrink-0"
                                >
                                  <Eye size={11} />预览
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        {/* 每次提交的单独打分 */}
                        <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-border/60">
                          <span className="text-xs text-muted-foreground">本次提交审核：</span>
                          <button type="button"
                            onClick={() => toast.success(`已通过「${sub.author}」的提交`)}
                            className="h-6 px-2.5 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors">
                            通过
                          </button>
                          <button type="button"
                            onClick={() => toast.info(`已驳回「${sub.author}」的提交`)}
                            className="h-6 px-2.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                            驳回
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {previewFile && <FilePreviewPanel file={previewFile} onClose={() => setPreviewFile(null)} />}
    </div>
  );
}

// ── 主页面 ────────────────────────────────────────────────────
export default function TeacherTaskDetail() {
  const { id: courseId, taskId } = useParams<{ id: string; taskId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('子任务列表');

  const task = tasks.find((t) => t.id === taskId) ?? tasks[0];

  // 本任务所有小组的确认子任务（扁平）
  const allGroupSubs: ConfirmedSubTask[] = Object.entries(confirmedSubTasks)
    .filter(([key]) => key.startsWith(`${taskId}--`))
    .flatMap(([, subs]) => subs);

  // 参与本任务的小组列表
  const involvedGroupIds = Array.from(new Set(allGroupSubs.map((s) => s.groupId)));
  const involvedGroups = allGroups.filter((g) => involvedGroupIds.includes(g.id));

  // 小组打分状态
  const [groupScores, setGroupScores] = useState<Record<string, string>>({});
  const [savedScores, setSavedScores] = useState<Record<string, number>>({});

  const handleScore = (groupId: string, groupName: string) => {
    const v = Number(groupScores[groupId]);
    if (!groupScores[groupId] || v < 0 || v > 100) { toast.error('请输入 0–100 之间的分数'); return; }
    setSavedScores((p) => ({ ...p, [groupId]: v }));
    toast.success(`已为「${groupName}」打分 ${v} 分`);
  };

  // 互评 - 按小组
  const [peerGroupId, setPeerGroupId] = useState<string>(involvedGroupIds[0] ?? '');
  const peerDataForTask = taskPeerReviewData[taskId ?? 'T001'] ?? [];
  const selectedPeerGroup = peerDataForTask.find((g) => g.groupId === peerGroupId) ?? peerDataForTask[0];

  // 统计 - 按小组
  const [statsGroupId, setStatsGroupId] = useState<string>(involvedGroupIds[0] ?? '');
  const analyticsForTask = taskGroupAnalytics[taskId ?? 'T001'] ?? [];
  const selectedStatsGroup = analyticsForTask.find((g) => g.groupId === statsGroupId) ?? analyticsForTask[0];

  if (!task) {
    return (
      <TeacherLayout>
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <AlertCircle size={40} className="text-muted-foreground/50" />
          <p className="text-muted-foreground">任务不存在</p>
          <button type="button" onClick={() => navigate(-1)}
            className="flex items-center gap-2 h-9 px-4 border border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-colors">
            <ArrowLeft size={15} />返回
          </button>
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="space-y-4">
        {/* 返回 */}
        <button type="button" onClick={() => navigate(`/teacher/courses/${courseId}`)}
          className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm">
          <ArrowLeft size={16} />返回课程详情
        </button>

        {/* 任务基本信息 */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-foreground">{task.name}</h1>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
                <span>{task.chapter}</span>
                <span>·</span>
                <span>类型：{task.type}</span>
                <span>·</span>
                <span>截止：{task.deadline}</span>
                {task.peerReview && (
                  <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">已开启互评</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <StarRow n={task.difficulty} />
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${task.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : task.status === '已逾期' ? 'bg-red-50 text-red-600' : task.status === '未开始' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'}`}>
                {task.status}
              </span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
              <span>整体完成率</span>
              <span className="font-semibold text-foreground">{task.completionRate}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${task.completionRate}%` }} />
            </div>
          </div>
        </div>

        {/* Tab 导航 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="flex border-b border-border overflow-x-auto">
            {TABS.filter((t) => t !== '互评' || task.peerReview).map((t) => (
              <button key={t} type="button" onClick={() => setActiveTab(t)}
                className={`px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${activeTab === t ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                {t}
              </button>
            ))}
          </div>

          {/* ── 子任务列表 ── */}
          {activeTab === '子任务列表' && (
            <div className="p-4 space-y-4">
              {involvedGroups.length === 0 && (
                <div className="py-8 text-center text-muted-foreground text-sm">暂无小组参与此任务</div>
              )}
              {involvedGroups.map((g) => {
                const key = `${taskId}--${g.id}`;
                const subs = confirmedSubTasks[key] ?? [];
                return (
                  <div key={g.id} className="space-y-1.5">
                    <div className="flex items-center gap-2 px-1">
                      <div className="w-5 h-5 rounded-lg bg-primary/15 flex items-center justify-center text-xs text-primary font-bold">{g.name[0]}</div>
                      <span className="text-sm font-semibold text-foreground">{g.name}</span>
                      <span className="text-xs text-muted-foreground">{subs.length} 个子任务</span>
                    </div>
                    {subs.map((st) => (
                      <div key={st.id} className="border border-border rounded-xl overflow-hidden">
                        <div className="flex items-center gap-3 px-4 py-3 bg-white">
                          <div className={`w-4 h-4 flex items-center justify-center shrink-0 ${st.status === '已完成' ? 'text-emerald-500' : st.status === '待审核' ? 'text-blue-500' : st.status === '进行中' ? 'text-amber-500' : 'text-muted-foreground'}`}>
                            {st.status === '已完成' ? <CheckCircle2 size={15} /> : <Clock size={15} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-foreground">{st.name}</span>
                              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${DIFF_CLS[st.difficulty] ?? 'bg-muted text-muted-foreground'}`}>{st.difficulty}</span>
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {st.assignee ?? '待指派'} · 截止 {st.deadline}
                            </div>
                          </div>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'}`}>
                            {st.status}
                          </span>
                          {st.submissions.length > 0 && (
                            <span className="text-xs text-muted-foreground shrink-0">{st.submissions.length} 次提交</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {/* ── 提交情况（小组卡片 → 展开详情 + 打分）── */}
          {activeTab === '提交情况' && (
            <div className="p-4 space-y-3">
              <p className="text-xs text-muted-foreground">点击展开查看每组提交内容，可对文件进行预览并打分。</p>
              {involvedGroups.length === 0 && (
                <div className="py-8 text-center text-muted-foreground text-sm">暂无小组参与此任务</div>
              )}
              {involvedGroups.map((g) => (
                <GroupSubmissionPanel
                  key={g.id}
                  groupId={g.id}
                  taskId={taskId ?? ''}
                  groupName={g.name}
                  leader={g.leader}
                  members={g.members}
                  savedScore={savedScores[g.id]}
                  scoreInput={groupScores[g.id] ?? ''}
                  onScoreChange={(v) => setGroupScores((p) => ({ ...p, [g.id]: v }))}
                  onScoreSave={() => handleScore(g.id, g.name)}
                />
              ))}
            </div>
          )}

          {/* ── 互评（按小组）── */}
          {activeTab === '互评' && task.peerReview && (
            <div className="p-4 space-y-4">
              {/* 小组切换 */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted-foreground shrink-0">查看小组：</span>
                {peerDataForTask.map((pg) => (
                  <button key={pg.groupId} type="button"
                    onClick={() => setPeerGroupId(pg.groupId)}
                    className={`h-8 px-3 rounded-xl text-xs font-medium border transition-colors ${peerGroupId === pg.groupId ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                    {pg.groupName}
                  </button>
                ))}
              </div>

              {selectedPeerGroup ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <div className="w-5 h-5 rounded-lg bg-primary/15 flex items-center justify-center text-xs text-primary font-bold">{selectedPeerGroup.groupName[0]}</div>
                    <span className="text-sm font-semibold text-foreground">{selectedPeerGroup.groupName}</span>
                    <span className="text-xs text-muted-foreground">· {selectedPeerGroup.members.length} 名成员互评结果</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px]">
                      <thead className="bg-muted/50">
                        <tr>
                          {['成员', '平均得分', '评语摘要', '各成员打分', '状态'].map((h) => (
                            <th key={h} className="text-left px-4 h-10 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {selectedPeerGroup.members.map((m) => {
                          const isAbnormal = m.avgScore < 60;
                          return (
                            <tr key={m.name} className="hover:bg-muted/20 transition-colors">
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{m.name[0]}</div>
                                  <span className="text-xs font-medium text-foreground">{m.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`text-sm font-bold ${m.avgScore >= 85 ? 'text-emerald-600' : m.avgScore >= 70 ? 'text-foreground' : 'text-red-500'}`}>
                                  {m.avgScore}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-muted-foreground max-w-[180px] truncate">{m.comment}</td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex gap-1.5 flex-wrap">
                                  {Object.entries(m.scores).map(([scorer, score]) => (
                                    <span key={scorer} className="text-xs bg-muted/60 px-2 py-0.5 rounded-full text-muted-foreground">
                                      {scorer}: {score}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                {isAbnormal ? (
                                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">异常</span>
                                ) : (
                                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">正常</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground text-sm">暂无互评数据</div>
              )}
            </div>
          )}

          {/* ── 统计（按小组）── */}
          {activeTab === '统计' && (
            <div className="p-4 space-y-4">
              {/* 小组切换 */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted-foreground shrink-0">查看小组：</span>
                {analyticsForTask.map((ag) => (
                  <button key={ag.groupId} type="button"
                    onClick={() => setStatsGroupId(ag.groupId)}
                    className={`h-8 px-3 rounded-xl text-xs font-medium border transition-colors ${statsGroupId === ag.groupId ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                    {ag.groupName}
                  </button>
                ))}
              </div>

              {selectedStatsGroup ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <div className="w-5 h-5 rounded-lg bg-primary/15 flex items-center justify-center text-xs text-primary font-bold">{selectedStatsGroup.groupName[0]}</div>
                    <span className="text-sm font-semibold text-foreground">{selectedStatsGroup.groupName}</span>
                  </div>

                  {/* 汇总数字 */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { label: '完成率', value: `${selectedStatsGroup.completionRate}%` },
                      { label: '子任务数', value: (confirmedSubTasks[`${taskId}--${selectedStatsGroup.groupId}`] ?? []).length },
                      { label: '已提交', value: (confirmedSubTasks[`${taskId}--${selectedStatsGroup.groupId}`] ?? []).filter((s) => s.submissions.length > 0).length },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-muted/30 rounded-xl p-4 text-center border border-border">
                        <div className="text-2xl font-bold text-foreground">{value}</div>
                        <div className="text-xs text-muted-foreground mt-1">{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* 参与度趋势 */}
                  <div className="bg-white rounded-2xl border border-border p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <BarChart2 size={15} className="text-primary" />
                      <span className="text-sm font-semibold text-foreground">参与度趋势（近8周）</span>
                    </div>
                    <div className="w-full min-w-0 overflow-hidden">
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart
                          data={selectedStatsGroup.participationTrend.map((v, i) => ({ week: `W${i + 1}`, 参与度: v }))}
                          margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                          <XAxis dataKey="week" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                          <Tooltip formatter={(v) => [`${v}%`, '参与度']} />
                          <Bar dataKey="参与度" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* 子任务完成情况 */}
                  <div className="bg-white rounded-2xl border border-border overflow-hidden">
                    <div className="px-4 py-3 border-b border-border flex items-center gap-2">
                      <Users size={14} className="text-primary" />
                      <span className="text-sm font-semibold text-foreground">子任务完成情况</span>
                    </div>
                    <div className="divide-y divide-border">
                      {(confirmedSubTasks[`${taskId}--${selectedStatsGroup.groupId}`] ?? []).map((st) => (
                        <div key={st.id} className="flex items-center gap-3 px-4 py-3">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${st.status === '已完成' ? 'bg-emerald-500' : st.status === '待审核' ? 'bg-blue-500' : st.status === '进行中' ? 'bg-amber-400' : 'bg-muted-foreground/40'}`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-foreground truncate">{st.name}</div>
                            <div className="text-xs text-muted-foreground">{st.assignee ?? '待指派'}</div>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'}`}>
                            {st.status}
                          </span>
                          <ChevronRight size={14} className="text-muted-foreground shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 词云 / 关键词 */}
                  {selectedStatsGroup.wordCloud.length > 0 && (
                    <div className="bg-white rounded-2xl border border-border p-4">
                      <div className="text-sm font-semibold text-foreground mb-3">高频关键词</div>
                      <div className="flex flex-wrap gap-2">
                        {selectedStatsGroup.wordCloud.map((w) => (
                          <span key={w.name}
                            className="px-2.5 py-1 rounded-full border border-border text-xs font-medium text-foreground"
                            style={{ fontSize: `${Math.max(11, Math.min(16, 11 + w.value / 15))}px` }}>
                            {w.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground text-sm">暂无统计数据</div>
              )}
            </div>
          )}
        </div>
      </div>
    </TeacherLayout>
  );
}

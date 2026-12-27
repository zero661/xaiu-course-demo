import { useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { courses, students, groups as initialGroups, tasks, announcements, courseResources, courseChapters } from '@/data/mockData';
import {
  ArrowLeft, Copy, Upload, Plus, X, FileText, FileSpreadsheet,
  File, MonitorPlay, ChevronDown, ChevronRight, FolderOpen, Folder,
  Crown, Users, UserCog, ChevronUp, Eye,
} from 'lucide-react';import { toast } from 'sonner';

const tabs = ['学生列表', '小组列表', '任务列表', '公告', '课程资料'];

// 子任务难度
const DIFFICULTY_LEVELS = ['简单', '中等', '困难', '专家'] as const;
type Difficulty = typeof DIFFICULTY_LEVELS[number];

// 任务类型
const TASK_TYPES = ['简答', '讨论', '程序'] as const;
type TaskType = typeof TASK_TYPES[number];

interface SubTaskDraft { id: string; name: string; difficulty: Difficulty }

function FileIcon({ type }: { type: string }) {
  if (type === 'pdf') return <FileText size={18} className="text-red-500" />;
  if (type === 'xlsx' || type === 'xls') return <FileSpreadsheet size={18} className="text-emerald-600" />;
  if (type === 'pptx') return <MonitorPlay size={18} className="text-orange-500" />;
  if (type === 'docx') return <FileText size={18} className="text-blue-500" />;
  return <File size={18} className="text-muted-foreground" />;
}

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const course = courses.find((c) => c.id === id) || courses[0];

  // ── 导入学生 ──
  const studentImportRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<{ name: string; studentId: string; class: string; email: string }[] | null>(null);
  const handleStudentImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) { toast.error('请上传 .xlsx 文件'); return; }
    setImportPreview([
      { name: '冯小燕', studentId: '2021201', class: '计科21-5班', email: 'fxy@edu.cn' },
      { name: '邓浩宇', studentId: '2021202', class: '计科21-5班', email: 'dhy@edu.cn' },
      { name: '彭思雨', studentId: '2021203', class: '计科21-6班', email: 'psy@edu.cn' },
    ]);
    toast.success('解析成功，共 3 条记录');
    if (studentImportRef.current) studentImportRef.current.value = '';
  };

  // ── 新建小组 ──
  const [localGroups, setLocalGroups] = useState(initialGroups);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupLeader, setNewGroupLeader] = useState('');
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) { toast.error('请填写小组名称'); return; }
    toast.success(`小组「${newGroupName}」创建成功`);
    setShowGroupModal(false); setNewGroupName(''); setNewGroupLeader('');
  };

  const handleSetLeader = (groupId: string, member: string) => {
    setLocalGroups((prev) => prev.map((g) => g.id === groupId ? { ...g, leader: member } : g));
    toast.success(`已将「${member}」设为组长`);
  };

  const handleRemoveMember = (groupId: string, member: string) => {
    setLocalGroups((prev) => prev.map((g) => g.id === groupId ? { ...g, members: g.members.filter((m) => m !== member) } : g));
    toast.success(`已移除成员「${member}」`);
  };

  // ── 发布任务 ──
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ name: '', startDate: '', deadline: '', assignGroup: '', type: '简答' as TaskType, peerReview: false, subTaskMode: 'leader' as 'leader' | 'fixed' });
  const [subTaskDrafts, setSubTaskDrafts] = useState<SubTaskDraft[]>([]);
  const addSubTask = () => setSubTaskDrafts((p) => [...p, { id: String(Date.now()), name: '', difficulty: '中等' }]);
  const removeSubTask = (sid: string) => setSubTaskDrafts((p) => p.filter((s) => s.id !== sid));
  const handlePublishTask = () => {
    if (!taskForm.name.trim() || !taskForm.deadline) { toast.error('请填写任务名称和截止时间'); return; }
    toast.success(`任务「${taskForm.name}」发布成功`);
    setShowTaskModal(false);
    setTaskForm({ name: '', startDate: '', deadline: '', assignGroup: '', type: '简答', peerReview: false, subTaskMode: 'leader' });
    setSubTaskDrafts([]);
  };

  // ── 发布公告 ──
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [annoTitle, setAnnoTitle] = useState('');
  const [annoContent, setAnnoContent] = useState('');
  const handlePublishAnnouncement = () => {
    if (!annoTitle.trim()) { toast.error('请填写公告标题'); return; }
    toast.success('公告发布成功');
    setShowAnnouncementModal(false); setAnnoTitle(''); setAnnoContent('');
  };

  // ── 上传资料 ──
  const resourceUploadRef = useRef<HTMLInputElement>(null);
  const [resources, setResources] = useState(courseResources);
  const handleResourceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop() ?? 'file';
    setResources((prev) => [
      { id: `R${Date.now()}`, name: file.name, type: ext, size: `${(file.size / 1024 / 1024).toFixed(1)}MB`, uploadTime: new Date().toISOString().slice(0, 10), uploader: '张伟', chapterId: selectedChapterId ?? '' },
      ...prev,
    ]);
    toast.success(`「${file.name}」上传成功`);
    if (resourceUploadRef.current) resourceUploadRef.current.value = '';
  };

  // ── 章节管理 ──
  const [chapters, setChapters] = useState(courseChapters);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set(['CH001', 'CH005', 'CH009', 'CH011']));
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [newChapterName, setNewChapterName] = useState('');
  const [newChapterParent, setNewChapterParent] = useState('');
  const chapterImportRef = useRef<HTMLInputElement>(null);

  const toggleChapter = (id: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleCreateChapter = () => {
    if (!newChapterName.trim()) { toast.error('请填写章节名称'); return; }
    const newId = `CH${Date.now()}`;
    setChapters((prev) => [...prev, { id: newId, courseId: course.id, title: newChapterName.trim(), order: prev.length + 1, parentId: newChapterParent || null }]);
    toast.success(`章节「${newChapterName}」创建成功`);
    if (newChapterParent) setExpandedChapters((prev) => new Set([...prev, newChapterParent]));
    setShowChapterModal(false); setNewChapterName(''); setNewChapterParent('');
  };

  // 获取某章节下的资料
  const getChapterResources = (chapterId: string) => resources.filter((r) => r.chapterId === chapterId);

  // 根章节
  const rootChapters = chapters.filter((c) => !c.parentId).sort((a, b) => a.order - b.order);
  const getChildren = (parentId: string) => chapters.filter((c) => c.parentId === parentId).sort((a, b) => a.order - b.order);

  const inputCls = 'w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';

  return (
    <TeacherLayout>
      <div className="space-y-5">
        {/* 返回 + 标题 */}
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/teacher/courses')} className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{course.name}</h1>
            <p className="text-muted-foreground text-sm mt-0.5">{course.semester}</p>
          </div>
        </div>

        {/* 基础信息 */}
        <div className="bg-white rounded-2xl border border-border p-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {[
              { label: '课程名称', value: course.name },
              { label: '任课教师', value: course.teacher },
              { label: '开课时间', value: course.createdAt },
            ].map(({ label, value }) => (
              <div key={label}>
                <div className="text-xs text-muted-foreground mb-1">{label}</div>
                <div className="font-semibold text-foreground">{value}</div>
              </div>
            ))}
            <div>
              <div className="text-xs text-muted-foreground mb-1">邀请码</div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-primary">{course.inviteCode}</span>
                <button type="button" onClick={() => { navigator.clipboard.writeText(course.inviteCode); toast.success('已复制邀请码'); }} className="text-muted-foreground hover:text-foreground"><Copy size={14} /></button>
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">状态</div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${course.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>{course.status}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="flex border-b border-border overflow-x-auto">
            {tabs.map((t, i) => (
              <button key={t} type="button" onClick={() => setActiveTab(i)}
                className={`px-5 py-3.5 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === i ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                {t}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* ── 学生列表 ── */}
            {activeTab === 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">共 {students.length} 名学生</span>
                  <button type="button" onClick={() => studentImportRef.current?.click()}
                    className="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                    <Upload size={15} />导入学生
                  </button>
                  <input ref={studentImportRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleStudentImport} />
                </div>

                {importPreview && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold text-emerald-800">解析结果预览（{importPreview.length} 条）</div>
                      <button type="button" onClick={() => setImportPreview(null)} className="text-emerald-600 hover:text-emerald-800"><X size={16} /></button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[400px] text-xs">
                        <thead><tr>{['姓名', '学号', '班级', '邮箱'].map((h) => <th key={h} className="text-left pr-4 pb-1.5 text-emerald-700 font-medium whitespace-nowrap">{h}</th>)}</tr></thead>
                        <tbody className="divide-y divide-emerald-100">
                          {importPreview.map((s) => (
                            <tr key={s.studentId}>
                              <td className="pr-4 py-1.5 font-medium text-emerald-900 whitespace-nowrap">{s.name}</td>
                              <td className="pr-4 py-1.5 text-emerald-700 whitespace-nowrap">{s.studentId}</td>
                              <td className="pr-4 py-1.5 text-emerald-700 whitespace-nowrap">{s.class}</td>
                              <td className="pr-4 py-1.5 text-emerald-700 whitespace-nowrap">{s.email}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { toast.success('导入成功'); setImportPreview(null); }} className="h-8 px-4 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">确认导入</button>
                      <button type="button" onClick={() => setImportPreview(null)} className="h-8 px-4 border border-emerald-300 text-emerald-700 rounded-lg text-xs hover:bg-emerald-100 transition-colors">取消</button>
                    </div>
                  </div>
                )}

                {/* 学生卡片列表 */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {students.map((s) => {
                    const memberGroup = localGroups.find((g) => g.members.includes(s.name));
                    const isLeader = memberGroup?.leader === s.name;
                    return (
                      <div key={s.id} className="bg-white rounded-2xl border border-border p-4 hover:border-primary/30 hover:shadow-sm transition-all flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-base font-bold shrink-0">
                          {s.name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-foreground text-sm">{s.name}</span>
                            {isLeader && (
                              <span className="flex items-center gap-0.5 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full font-medium">
                                <Crown size={9} />组长
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">{s.studentId}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {memberGroup ? memberGroup.name : <span className="text-red-400">未分组</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {memberGroup && !isLeader && (
                            <button type="button" onClick={() => handleSetLeader(memberGroup.id, s.name)}
                              className="flex items-center gap-0.5 h-7 px-2 text-xs border border-amber-200 text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors">
                              <UserCog size={10} />组长
                            </button>
                          )}
                          {!memberGroup && (
                            <button type="button" onClick={() => toast.info(`请从小组管理页面将「${s.name}」加入小组`)}
                              className="flex items-center gap-0.5 h-7 px-2 text-xs border border-border text-muted-foreground rounded-lg hover:bg-muted/50 transition-colors">
                              <Users size={10} />分组
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── 小组列表 ── */}
            {activeTab === 1 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">共 {localGroups.length} 个小组</span>
                  <button type="button" onClick={() => setShowGroupModal(true)}
                    className="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                    <Plus size={15} />新建小组
                  </button>
                </div>
                <div className="space-y-3">
                  {localGroups.map((g) => {
                    const expanded = expandedGroupId === g.id;
                    return (
                      <div key={g.id} className="rounded-xl border border-border overflow-hidden">
                        {/* 小组头部：可折叠 */}
                        <button
                          type="button"
                          onClick={() => setExpandedGroupId(expanded ? null : g.id)}
                          className="w-full flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors text-left"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-foreground">{g.name}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{g.members.length}人</span>
                              {g.leader && (
                                <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                                  <Crown size={10} />组长：{g.leader}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 mt-1.5">
                              <div className="flex -space-x-1.5">
                                {g.members.slice(0, 5).map((m) => (
                                  <div key={m} className="w-6 h-6 rounded-full bg-primary/20 border-2 border-white flex items-center justify-center text-xs text-primary font-medium">{m[0]}</div>
                                ))}
                                {g.members.length > 5 && <div className="w-6 h-6 rounded-full bg-muted border-2 border-white flex items-center justify-center text-xs text-muted-foreground">+{g.members.length - 5}</div>}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>完成率 {g.completionRate}%</span>
                                <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${g.completionRate}%` }} /></div>
                              </div>
                            </div>
                          </div>
                          <div className="text-muted-foreground shrink-0">
                            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                        </button>

                        {/* 展开：组员管理 */}
                        {expanded && (
                          <div className="border-t border-border bg-muted/20 p-4 space-y-3">
                            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                              <Users size={12} />成员管理
                            </div>
                            <div className="space-y-2">
                              {g.members.map((m) => {
                                const isLeader = m === g.leader;
                                return (
                                  <div key={m} className="flex items-center gap-3 bg-white rounded-xl px-4 py-2.5 border border-border">
                                    <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-sm text-primary font-semibold shrink-0">{m[0]}</div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-foreground">{m}</span>
                                        {isLeader && (
                                          <span className="flex items-center gap-0.5 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full font-medium">
                                            <Crown size={9} />组长
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      {!isLeader && (
                                        <button
                                          type="button"
                                          onClick={() => handleSetLeader(g.id, m)}
                                          className="flex items-center gap-1 h-7 px-2.5 text-xs border border-amber-200 text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors"
                                        >
                                          <UserCog size={11} />设为组长
                                        </button>
                                      )}
                                      {isLeader && (
                                        <span className="h-7 px-2.5 flex items-center text-xs text-amber-600 font-medium">当前组长</span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveMember(g.id, m)}
                                        className="h-7 w-7 flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                      >
                                        <X size={13} />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            {/* 无组长时提示 */}
                            {!g.leader && (
                              <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 rounded-xl px-4 py-2.5 border border-amber-200">
                                <Crown size={13} />该小组尚未设置组长，请点击成员旁「设为组长」进行设置
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── 任务列表 ── */}
            {activeTab === 2 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">共 {tasks.length} 个任务</span>
                  <button type="button" onClick={() => setShowTaskModal(true)}
                    className="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                    <Plus size={15} />发布任务
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px]">
                    <thead className="bg-muted/50">
                      <tr>{['任务名称', '类型', '截止时间', '互评', '完成率', '状态', '操作'].map((h) => <th key={h} className="text-left px-4 h-11 text-muted-foreground text-sm font-medium whitespace-nowrap">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {tasks.map((t) => (
                        <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 h-14 font-medium text-foreground text-sm whitespace-nowrap">{t.name}</td>
                          <td className="px-4 h-14 whitespace-nowrap">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${t.type === '程序' ? 'bg-violet-50 text-violet-700' : t.type === '讨论' ? 'bg-blue-50 text-blue-700' : 'bg-muted text-muted-foreground'}`}>{t.type}</span>
                          </td>
                          <td className="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{t.deadline}</td>
                          <td className="px-4 h-14 whitespace-nowrap">
                            <span className={`text-xs font-medium ${t.peerReview ? 'text-emerald-600' : 'text-muted-foreground'}`}>{t.peerReview ? '开启' : '关闭'}</span>
                          </td>
                          <td className="px-4 h-14 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${t.completionRate}%` }} /></div>
                              <span className="text-sm">{t.completionRate}%</span>
                            </div>
                          </td>
                          <td className="px-4 h-14 whitespace-nowrap">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : t.status === '已逾期' ? 'bg-red-50 text-red-600' : t.status === '未开始' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'}`}>{t.status}</span>
                          </td>
                          <td className="px-4 h-14 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => navigate(`/teacher/courses/${course.id}/tasks/${t.id}`)}
                              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline transition-colors"
                            >
                              <Eye size={13} />查看详情
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── 公告 ── */}
            {activeTab === 3 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">共 {announcements.length} 条公告</span>
                  <button type="button" onClick={() => setShowAnnouncementModal(true)}
                    className="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                    <Plus size={15} />发布公告
                  </button>
                </div>
                {announcements.map((a) => (
                  <div key={a.id} className="p-4 rounded-xl border border-border hover:bg-muted/20 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="font-semibold text-foreground">{a.title}</div>
                      <span className="text-xs text-muted-foreground shrink-0">{a.time}</span>
                    </div>
                    <div className="text-sm text-muted-foreground mt-2 leading-relaxed prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: a.content }} />
                  </div>
                ))}
              </div>
            )}

            {/* ── 课程资料 ── */}
            {activeTab === 4 && (
              <div className="space-y-4">
                {/* 工具栏 */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button type="button" onClick={() => setShowChapterModal(true)}
                    className="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                    <Plus size={14} />创建章节
                  </button>
                  <button type="button" onClick={() => chapterImportRef.current?.click()}
                    className="flex items-center gap-1.5 h-9 px-4 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">
                    <Upload size={14} />导入章节
                  </button>
                  <input ref={chapterImportRef} type="file" accept=".xlsx,.xls" className="hidden"
                    onChange={(e) => { if (e.target.files?.[0]) { toast.success('章节导入成功（示例数据）'); } }} />
                  <div className="flex-1" />
                  {selectedChapterId && (
                    <button type="button" onClick={() => resourceUploadRef.current?.click()}
                      className="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                      <Upload size={14} />上传资料到该章节
                    </button>
                  )}
                  <input ref={resourceUploadRef} type="file" accept=".pdf,.pptx,.ppt,.docx,.doc,.xlsx,.xls,.zip" className="hidden" onChange={handleResourceUpload} />
                </div>

                {/* 章节树 + 资料列表 */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* 左：章节树 */}
                  <div className="bg-white rounded-2xl border border-border overflow-hidden">
                    <div className="px-4 py-3 border-b border-border">
                      <span className="text-sm font-semibold text-foreground">课程章节</span>
                      <span className="ml-2 text-xs text-muted-foreground">{chapters.length} 个节点</span>
                    </div>
                    <div className="overflow-y-auto max-h-[520px] p-2 space-y-0.5">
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
                              {children.length > 0 ? (expanded ? <ChevronDown size={14} className="shrink-0" /> : <ChevronRight size={14} className="shrink-0" />) : <span className="w-3.5 shrink-0" />}
                              {expanded ? <FolderOpen size={15} className="shrink-0 text-amber-500" /> : <Folder size={15} className="shrink-0 text-amber-400" />}
                              <span className="truncate flex-1">{ch.title}</span>
                              <span className="text-xs text-muted-foreground shrink-0">{getChapterResources(ch.id).length}</span>
                            </button>
                            {expanded && children.map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => setSelectedChapterId(sub.id)}
                                className={`w-full flex items-center gap-2 pl-8 pr-3 py-2 rounded-xl text-sm transition-colors text-left ${selectedChapterId === sub.id ? 'bg-primary/8 text-primary font-medium' : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground'}`}
                              >
                                <FileText size={13} className="shrink-0 text-muted-foreground" />
                                <span className="truncate flex-1">{sub.title}</span>
                                <span className="text-xs text-muted-foreground shrink-0">{getChapterResources(sub.id).length}</span>
                              </button>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 右：资料列表 */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-border overflow-hidden">
                    {selectedChapterId ? (
                      <>
                        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                          <span className="text-sm font-semibold text-foreground">
                            {chapters.find((c) => c.id === selectedChapterId)?.title ?? ''}
                          </span>
                          <span className="text-xs text-muted-foreground">{getChapterResources(selectedChapterId).length} 份资料</span>
                        </div>
                        {/* 拖放区 */}
                        <div
                          className="m-4 border-2 border-dashed border-border rounded-xl p-5 text-center hover:border-primary/40 transition-colors cursor-pointer"
                          onClick={() => resourceUploadRef.current?.click()}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const file = e.dataTransfer.files[0];
                            if (file) {
                              const ext = file.name.split('.').pop() ?? 'file';
                              setResources((prev) => [...prev, { id: `R${Date.now()}`, name: file.name, type: ext, size: `${(file.size / 1024 / 1024).toFixed(1)}MB`, uploadTime: new Date().toISOString().slice(0, 10), uploader: '张伟', chapterId: selectedChapterId }]);
                              toast.success(`「${file.name}」上传成功`);
                            }
                          }}
                        >
                          <Upload size={20} className="mx-auto text-muted-foreground mb-1" />
                          <div className="text-xs text-muted-foreground">拖拽文件到此处或点击上传</div>
                        </div>
                        <div className="divide-y divide-border mx-4 mb-4 rounded-xl border border-border overflow-hidden">
                          {getChapterResources(selectedChapterId).length > 0 ? getChapterResources(selectedChapterId).map((r) => (
                            <div key={r.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                              <FileIcon type={r.type} />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-foreground truncate">{r.name}</div>
                                <div className="text-xs text-muted-foreground mt-0.5">{r.size} · {r.uploadTime}</div>
                              </div>
                              <button type="button" className="text-primary text-sm hover:underline shrink-0">下载</button>
                            </div>
                          )) : (
                            <div className="py-10 text-center text-sm text-muted-foreground">该章节暂无资料，点击上方上传</div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <Folder size={40} className="text-muted-foreground/40 mb-3" />
                        <p className="text-sm">请在左侧选择章节查看或上传资料</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── 新建小组 Modal ── */}
      {showGroupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowGroupModal(false)} />
          <div className="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">新建小组</h3>
              <button type="button" onClick={() => setShowGroupModal(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">小组名称 <span className="text-red-500">*</span></label>
              <input type="text" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} placeholder="例如：天工组" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">组长（可选，后续添加）</label>
              <select value={newGroupLeader} onChange={(e) => setNewGroupLeader(e.target.value)} className={inputCls}>
                <option value="">暂不指定</option>
                {students.map((s) => <option key={s.id} value={s.name}>{s.name} ({s.studentId})</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={handleCreateGroup} className="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">创建小组</button>
              <button type="button" onClick={() => setShowGroupModal(false)} className="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* ── 发布任务 Modal ── */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowTaskModal(false)} />
          <div className="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">发布任务</h3>
              <button type="button" onClick={() => setShowTaskModal(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1.5">任务名称 <span className="text-red-500">*</span></label>
                <input type="text" value={taskForm.name} onChange={(e) => setTaskForm((p) => ({ ...p, name: e.target.value }))} placeholder="请输入任务名称" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">开始时间</label>
                <input type="date" value={taskForm.startDate} onChange={(e) => setTaskForm((p) => ({ ...p, startDate: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">截止时间 <span className="text-red-500">*</span></label>
                <input type="date" value={taskForm.deadline} onChange={(e) => setTaskForm((p) => ({ ...p, deadline: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">指派小组（可选）</label>
                <select value={taskForm.assignGroup} onChange={(e) => setTaskForm((p) => ({ ...p, assignGroup: e.target.value }))} className={inputCls}>
                  <option value="">全部小组</option>
                  {localGroups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">任务类型</label>
                <div className="flex gap-2">
                  {TASK_TYPES.map((t) => (
                    <button key={t} type="button" onClick={() => setTaskForm((p) => ({ ...p, type: t }))}
                      className={`flex-1 h-10 rounded-xl text-sm font-medium transition-colors border ${taskForm.type === t ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground hover:bg-muted/50'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
              <input type="checkbox" checked={taskForm.peerReview} onChange={(e) => setTaskForm((p) => ({ ...p, peerReview: e.target.checked }))} className="rounded" />
              开启互评功能
            </label>

            {/* 子任务节点模式 */}
            <div className="border border-border rounded-xl p-4 space-y-3">
              <div className="text-sm font-semibold text-foreground">子任务模式</div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTaskForm((p) => ({ ...p, subTaskMode: 'leader' }))}
                  className={`flex flex-col items-start gap-1 p-3 rounded-xl border-2 text-left transition-all ${taskForm.subTaskMode === 'leader' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}
                >
                  <span className="text-sm font-medium text-foreground">组长自定义</span>
                  <span className="text-xs text-muted-foreground">组长可参考教师提供的子任务，自行添加或调整</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTaskForm((p) => ({ ...p, subTaskMode: 'fixed' }))}
                  className={`flex flex-col items-start gap-1 p-3 rounded-xl border-2 text-left transition-all ${taskForm.subTaskMode === 'fixed' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}
                >
                  <span className="text-sm font-medium text-foreground">固定子任务</span>
                  <span className="text-xs text-muted-foreground">教师设置的子任务固定下发，学生无法修改</span>
                </button>
              </div>
            </div>

            {/* 参考子任务 */}
            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-foreground">
                    {taskForm.subTaskMode === 'fixed' ? '固定子任务' : '参考子任务'}
                  </span>
                  <span className="text-xs text-muted-foreground ml-2">（可选）</span>
                </div>
                <button type="button" onClick={addSubTask} className="flex items-center gap-1.5 h-8 px-3 border border-border text-foreground rounded-xl text-xs hover:bg-muted/50 transition-colors">
                  <Plus size={13} />添加
                </button>
              </div>
              {subTaskDrafts.length === 0 && (
                <div className="text-xs text-muted-foreground py-2">暂无子任务，点击右上角「添加」</div>
              )}
              {subTaskDrafts.map((st, idx) => (
                <div key={st.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0 mt-2">{idx + 1}</div>
                  <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input type="text" value={st.name} onChange={(e) => setSubTaskDrafts((p) => p.map((s) => s.id === st.id ? { ...s, name: e.target.value } : s))}
                      placeholder="子任务名称" className="h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary transition-colors" />
                    <select value={st.difficulty} onChange={(e) => setSubTaskDrafts((p) => p.map((s) => s.id === st.id ? { ...s, difficulty: e.target.value as Difficulty } : s))}
                      className="h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary transition-colors">
                      {DIFFICULTY_LEVELS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <button type="button" onClick={() => removeSubTask(st.id)} className="text-muted-foreground hover:text-red-500 transition-colors mt-2 shrink-0"><X size={16} /></button>
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={handlePublishTask} className="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">发布任务</button>
              <button type="button" onClick={() => setShowTaskModal(false)} className="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* ── 发布公告 Modal ── */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAnnouncementModal(false)} />
          <div className="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">发布公告</h3>
              <button type="button" onClick={() => setShowAnnouncementModal(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">公告标题 <span className="text-red-500">*</span></label>
              <input type="text" value={annoTitle} onChange={(e) => setAnnoTitle(e.target.value)} placeholder="请输入公告标题" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">公告内容（支持 HTML）</label>
              <div className="flex gap-2 mb-2">
                {['<b>加粗</b>', '<i>斜体</i>', '<ul><li>列表</li></ul>', '<a href="#">链接</a>'].map((tpl) => (
                  <button key={tpl} type="button" onClick={() => setAnnoContent((p) => p + tpl)}
                    className="h-7 px-2 text-xs border border-border rounded-lg text-muted-foreground hover:bg-muted/50 transition-colors">
                    {tpl.includes('加粗') ? 'B' : tpl.includes('斜体') ? 'I' : tpl.includes('列表') ? '•' : 'A'}
                  </button>
                ))}
                <span className="text-xs text-muted-foreground self-center ml-1">HTML 标签</span>
              </div>
              <textarea
                value={annoContent}
                onChange={(e) => setAnnoContent(e.target.value)}
                placeholder="支持 HTML，例如：<p>内容</p><ul><li>条目</li></ul>"
                rows={5}
                className="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-y font-mono"
              />
              {annoContent && (
                <div className="mt-2 p-3 rounded-xl bg-muted/30 border border-border">
                  <div className="text-xs text-muted-foreground mb-1">预览：</div>
                  <div className="text-sm prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: annoContent }} />
                </div>
              )}
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={handlePublishAnnouncement} className="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">发布公告</button>
              <button type="button" onClick={() => setShowAnnouncementModal(false)} className="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* ── 创建章节 Modal ── */}
      {showChapterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowChapterModal(false)} />
          <div className="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">创建章节</h3>
              <button type="button" onClick={() => setShowChapterModal(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">章节名称 <span className="text-red-500">*</span></label>
              <input type="text" value={newChapterName} onChange={(e) => setNewChapterName(e.target.value)} placeholder="例如：第五章 软件维护" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">所属父章节（可选，不选则为顶级章节）</label>
              <select value={newChapterParent} onChange={(e) => setNewChapterParent(e.target.value)} className={inputCls}>
                <option value="">顶级章节</option>
                {chapters.filter((c) => !c.parentId).map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={handleCreateChapter} className="flex-1 h-10 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">创建章节</button>
              <button type="button" onClick={() => setShowChapterModal(false)} className="flex-1 h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">取消</button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { courses as initialCourses } from '@/data/mockData';
import { Plus, Search, BookOpen, Users, TrendingUp, Edit2, X, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const SEMESTERS = ['2026春', '2026秋', '2025春', '2025秋', '2024秋'];
const DEPARTMENTS = ['计算机学院', '软件学院', '信息学院', '人工智能学院'];

interface CourseForm {
  name: string; code: string; semester: string; department: string;
  teacher: string; description: string; maxStudents: string; inviteCode: string;
}

const EMPTY_FORM: CourseForm = {
  name: '', code: '', semester: '2026春', department: '计算机学院',
  teacher: '', description: '', maxStudents: '60', inviteCode: '',
};

const stats = [
  { label: '课程总数', value: 6, icon: BookOpen },
  { label: '学生总数', value: 299, icon: Users },
  { label: '小组总数', value: 42, icon: Users },
  { label: '进行中课程', value: 4, icon: TrendingUp },
];

export default function CourseManagement() {
  const navigate = useNavigate();
  const [localCourses, setLocalCourses] = useState(initialCourses);
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('all');

  // 创建/编辑弹窗
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<CourseForm>>({});

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase() });
    setErrors({});
    setEditingId(null);
    setModalMode('create');
  };

  const openEdit = (id: string) => {
    const c = localCourses.find((x) => x.id === id);
    if (!c) return;
    setForm({ name: c.name, code: c.code, semester: c.semester, department: DEPARTMENTS[0], teacher: c.teacher, description: '', maxStudents: String(c.students), inviteCode: c.inviteCode });
    setErrors({});
    setEditingId(id);
    setModalMode('edit');
  };

  const validate = () => {
    const e: Partial<CourseForm> = {};
    if (!form.name.trim()) e.name = '请填写课程名称';
    if (!form.code.trim()) e.code = '请填写课程编号';
    if (!form.teacher.trim()) e.teacher = '请填写任课教师';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (modalMode === 'create') {
      const newCourse = {
        id: `C00${localCourses.length + 1}`, name: form.name, code: form.code, semester: form.semester,
        teacher: form.teacher, students: 0, groups: 0, tasks: 0, status: '进行中', inviteCode: form.inviteCode, createdAt: new Date().toISOString().slice(0, 10),
      };
      setLocalCourses((prev) => [newCourse, ...prev]);
      toast.success(`课程「${form.name}」创建成功`);
    } else {
      setLocalCourses((prev) => prev.map((c) => c.id === editingId ? { ...c, name: form.name, code: form.code, semester: form.semester, teacher: form.teacher } : c));
      toast.success(`课程「${form.name}」已更新`);
    }
    setModalMode(null);
  };

  const filtered = localCourses.filter((c) => {
    const matchSearch = c.name.includes(search) || c.code.includes(search);
    const matchSem = semester === 'all' || c.semester === semester;
    return matchSearch && matchSem;
  });

  const inputCls = 'w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';

  return (
    <TeacherLayout>
      <div className="space-y-5">
        {/* 页面标题 */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">课程管理</h1>
            <p className="text-muted-foreground text-sm mt-1">管理课程、小组与任务</p>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-white rounded-2xl border border-border p-4 hover:shadow-md transition-shadow">
                <div className="text-2xl font-bold text-foreground">{s.value}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <Icon size={14} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 工具栏 */}
        <div className="bg-white rounded-2xl border border-border p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="text" placeholder="搜索课程名称或编号" value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors" />
            </div>
            <select value={semester} onChange={(e) => setSemester(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer">
              <option value="all">全部学期</option>
              {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="button" onClick={openCreate}
              className="flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shrink-0">
              <Plus size={16} />创建课程
            </button>
          </div>
        </div>

        {/* 课程表格 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-muted/50">
                <tr>
                  {['课程名称', '课程编号', '学期', '任课教师', '学生', '小组', '任务', '状态', '操作'].map((h) => (
                    <th key={h} className="text-left px-5 h-12 text-muted-foreground text-sm font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 h-16 font-medium text-foreground whitespace-nowrap">{c.name}</td>
                    <td className="px-5 h-16 text-muted-foreground text-sm whitespace-nowrap">{c.code}</td>
                    <td className="px-5 h-16 text-muted-foreground text-sm whitespace-nowrap">{c.semester}</td>
                    <td className="px-5 h-16 text-foreground text-sm whitespace-nowrap">{c.teacher}</td>
                    <td className="px-5 h-16 text-foreground text-sm whitespace-nowrap">{c.students}</td>
                    <td className="px-5 h-16 text-foreground text-sm whitespace-nowrap">{c.groups}</td>
                    <td className="px-5 h-16 text-foreground text-sm whitespace-nowrap">{c.tasks}</td>
                    <td className="px-5 h-16 whitespace-nowrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${c.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-5 h-16 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => navigate(`/teacher/courses/${c.id}`)} className="text-primary text-sm hover:underline">详情</button>
                        <button type="button" onClick={() => openEdit(c.id)} className="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground">
                          <Edit2 size={13} />编辑
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 创建/编辑弹窗 */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModalMode(null)} />
          <div className="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-foreground">{modalMode === 'create' ? '创建课程' : '编辑课程'}</h3>
              <button type="button" onClick={() => setModalMode(null)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 课程名称 */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1.5">课程名称 <span className="text-red-500">*</span></label>
                <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="例如：软件工程" className={`${inputCls} ${errors.name ? 'border-red-400' : ''}`} />
                {errors.name && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={11} />{errors.name}</p>}
              </div>

              {/* 课程编号 */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">课程编号 <span className="text-red-500">*</span></label>
                <input type="text" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} placeholder="例如：SE2026" className={`${inputCls} ${errors.code ? 'border-red-400' : ''}`} />
                {errors.code && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={11} />{errors.code}</p>}
              </div>

              {/* 学期 */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">学期</label>
                <select value={form.semester} onChange={(e) => setForm((p) => ({ ...p, semester: e.target.value }))} className={inputCls}>
                  {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* 所属学院 */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">所属学院</label>
                <select value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} className={inputCls}>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {/* 任课教师 */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">任课教师 <span className="text-red-500">*</span></label>
                <input type="text" value={form.teacher} onChange={(e) => setForm((p) => ({ ...p, teacher: e.target.value }))} placeholder="请输入教师姓名" className={`${inputCls} ${errors.teacher ? 'border-red-400' : ''}`} />
                {errors.teacher && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={11} />{errors.teacher}</p>}
              </div>

              {/* 最大学生数 */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">最大学生数</label>
                <input type="number" min="1" value={form.maxStudents} onChange={(e) => setForm((p) => ({ ...p, maxStudents: e.target.value }))} placeholder="60" className={inputCls} />
              </div>

              {/* 邀请码 */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">课程邀请码</label>
                <div className="flex gap-2">
                  <input type="text" value={form.inviteCode} onChange={(e) => setForm((p) => ({ ...p, inviteCode: e.target.value }))} placeholder="自动生成" className={`${inputCls} flex-1`} />
                  <button type="button" onClick={() => setForm((p) => ({ ...p, inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase() }))}
                    className="h-10 px-3 border border-border rounded-xl text-xs text-muted-foreground hover:bg-muted/50 transition-colors shrink-0">重新生成</button>
                </div>
              </div>

              {/* 课程简介 */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1.5">课程简介</label>
                <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="请输入课程简介（可选）" rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-none" />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button type="button" onClick={handleSubmit} className="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                {modalMode === 'create' ? '创建课程' : '保存修改'}
              </button>
              <button type="button" onClick={() => setModalMode(null)} className="flex-1 h-11 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '@/components/layouts/StudentLayout';
import { studentCourses } from '@/data/mockData';
import { BookOpen, ChevronRight, Users, CheckSquare } from 'lucide-react';

const COVER_COLORS = [
  'from-primary to-primary/70',
  'from-emerald-500 to-emerald-700',
  'from-violet-500 to-violet-700',
  'from-amber-500 to-amber-700',
  'from-rose-500 to-rose-700',
];

const SEMESTERS = ['全部学期', '2025-2026春', '2024-2025秋', '2024-2025春'];

export default function MyCourses() {
  const navigate = useNavigate();
  const [semester, setSemester] = useState('全部学期');

  const filtered = semester === '全部学期' ? studentCourses : studentCourses.filter((_, i) => i % 2 === 0);

  return (
    <StudentLayout title="我的课程">
      <div className="px-4 py-4 space-y-4">
        {/* 学期筛选下拉框 */}
        <div className="relative">
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="w-full h-11 pl-4 pr-10 rounded-xl border border-border text-sm font-medium text-foreground bg-white outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
          >
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronRight size={16} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-muted-foreground pointer-events-none" />
        </div>

        {/* 课程卡片列表 */}
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(`/student/courses/${c.id}`)}
              className="bg-white rounded-2xl border border-border overflow-hidden hover:border-primary/30 hover:shadow-sm transition-all text-left w-full"
            >
              <div className={`h-2 w-full bg-gradient-to-r ${COVER_COLORS[idx % COVER_COLORS.length]}`} />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${COVER_COLORS[idx % COVER_COLORS.length]} flex items-center justify-center shrink-0`}>
                      <BookOpen size={17} className="text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground text-sm leading-snug truncate">{c.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{c.teacher} 老师</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
                      {c.status}
                    </span>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-3">
                  <span className="flex items-center gap-1"><CheckSquare size={11} />{c.tasks} 个任务</span>
                  <span className="flex items-center gap-1"><Users size={11} />有小组</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </StudentLayout>
  );
}

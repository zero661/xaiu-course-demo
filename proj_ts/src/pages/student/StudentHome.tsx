import { useNavigate } from 'react-router-dom';
import StudentLayout from '@/components/layouts/StudentLayout';
import { studentInfo, studentTasks } from '@/data/mockData';
import { BookOpen, CheckSquare, Users, Zap } from 'lucide-react';

const quickEntries = [
  { label: '我的课程', icon: BookOpen, path: '/student/courses', color: 'bg-blue-50 text-blue-600' },
  { label: '我的任务', icon: CheckSquare, path: '/student/tasks', color: 'bg-emerald-50 text-emerald-600' },
  { label: '小组空间', icon: Users, path: '/student/group', color: 'bg-violet-50 text-violet-600' },
  { label: '课堂互动', icon: Zap, path: '/student/interaction', color: 'bg-amber-50 text-amber-600' },
];

export default function StudentHome() {
  const navigate = useNavigate();

  return (
    <StudentLayout title="首页">
      <div className="px-4 py-4 space-y-5">
        {/* 用户信息卡片 */}
        <div className="bg-primary rounded-2xl p-5 text-primary-foreground">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg shrink-0">
              {studentInfo.name[0]}
            </div>
            <div>
              <div className="font-bold text-base">{studentInfo.name}</div>
              <div className="text-white/70 text-sm">{studentInfo.studentId} · {studentInfo.group}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold">{studentInfo.todayTasks}</div>
              <div className="text-white/70 text-xs mt-0.5">今日任务</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold">{studentInfo.completionRate}%</div>
              <div className="text-white/70 text-xs mt-0.5">完成率</div>
            </div>
          </div>
        </div>

        {/* 快捷入口 */}
        <div>
          <h3 className="font-semibold text-foreground mb-3">快捷入口</h3>
          <div className="grid grid-cols-4 gap-3">
            {quickEntries.map((e) => {
              const Icon = e.icon;
              return (
                <button
                  key={e.label}
                  type="button"
                  onClick={() => navigate(e.path)}
                  className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl border border-border hover:shadow-sm transition-shadow"
                >
                  <div className={`w-10 h-10 rounded-xl ${e.color} flex items-center justify-center`}>
                    <Icon size={18} />
                  </div>
                  <span className="text-xs text-foreground font-medium">{e.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 最近任务 */}
        <div>
          <h3 className="font-semibold text-foreground mb-3">最近任务</h3>
          <div className="space-y-3">
            {studentTasks.slice(0, 3).map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-border p-4 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{t.course}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                    t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                    t.status === '进行中' ? 'bg-amber-50 text-amber-700' :
                    'bg-muted text-muted-foreground'
                  }`}>{t.status}</span>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">截止：{t.deadline}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    t.priority === '高' ? 'bg-red-50 text-red-600' :
                    t.priority === '中' ? 'bg-amber-50 text-amber-700' :
                    'bg-muted text-muted-foreground'
                  }`}>{t.priority}优先级</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}

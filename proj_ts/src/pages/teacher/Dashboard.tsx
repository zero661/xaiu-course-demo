import { useNavigate } from 'react-router-dom';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { courses, chartTaskTrend, chartParticipation, submissions } from '@/data/mockData';
import { TrendingUp, Users } from 'lucide-react';

const trendData = chartTaskTrend.weeks.map((w, i) => ({
  name: w,
  完成数: chartTaskTrend.completed[i],
  总数: chartTaskTrend.total[i],
}));

const participationData = chartParticipation.groups.map((g, i) => ({
  name: g,
  参与度: chartParticipation.rates[i],
}));

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <TeacherLayout>
      <div className="space-y-5">
        {/* 页面标题 */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">工作台</h1>
          <p className="text-muted-foreground text-sm mt-1">欢迎回来，张伟老师 · 2026年6月24日</p>
        </div>

        {/* 图表区 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 任务完成趋势 */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={18} className="text-primary" />
              <h3 className="font-semibold text-foreground">任务完成趋势</h3>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(215,33%,17%)" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="hsl(215,33%,17%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214,32%,91%)' }} />
                <Area type="monotone" dataKey="完成数" stroke="hsl(215,33%,17%)" strokeWidth={2} fill="url(#colorCompleted)" />
                <Area type="monotone" dataKey="总数" stroke="hsl(142,71%,45%)" strokeWidth={2} fill="none" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* 课堂参与度 */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <div className="flex items-center gap-2 mb-4">
              <Users size={18} className="text-primary" />
              <h3 className="font-semibold text-foreground">课堂参与度</h3>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={participationData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214,32%,91%)' }} />
                <Bar dataKey="参与度" fill="hsl(215,33%,17%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 底部列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 最近课程 */}
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="font-semibold text-foreground">最近课程</h3>
              <button type="button" onClick={() => navigate('/teacher/courses')} className="text-primary text-sm hover:underline">查看全部</button>
            </div>
            <div className="divide-y divide-border">
              {courses.slice(0, 4).map((c) => (
                <div key={c.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/40 transition-colors">
                  <div>
                    <div className="text-sm font-medium text-foreground">{c.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{c.semester} · {c.students}名学生</div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    c.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 最近提交 */}
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="font-semibold text-foreground">最近提交</h3>
              <button type="button" onClick={() => navigate('/teacher/tasks')} className="text-primary text-sm hover:underline">查看全部</button>
            </div>
            <div className="divide-y divide-border">
              {submissions.slice(0, 4).map((s) => (
                <div key={s.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/40 transition-colors">
                  <div>
                    <div className="text-sm font-medium text-foreground">{s.student}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{s.task} · {s.time}</div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    s.status === '已通过' ? 'bg-emerald-50 text-emerald-700' :
                    s.status === '已驳回' ? 'bg-red-50 text-red-600' :
                    'bg-amber-50 text-amber-700'
                  }`}>
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}

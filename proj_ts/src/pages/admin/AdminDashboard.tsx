import AdminLayout from '@/components/layouts/AdminLayout';
import { adminStats } from '@/data/mockData';
import { Users, GraduationCap, BookOpen, Activity } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const statCards = [
  { label: '教师总数', value: adminStats.teacherCount, icon: GraduationCap, color: 'bg-violet-50 text-violet-600' },
  { label: '学生总数', value: adminStats.studentCount, icon: Users, color: 'bg-blue-50 text-blue-600' },
  { label: '课程总数', value: adminStats.courseCount, icon: BookOpen, color: 'bg-emerald-50 text-emerald-600' },
  { label: '活跃用户', value: adminStats.activeUsers, icon: Activity, color: 'bg-amber-50 text-amber-600' },
];

const growthData = adminStats.months.map((m, i) => ({
  month: m,
  教师: adminStats.teacherGrowth[i],
  学生: adminStats.studentGrowth[i],
}));

const courseActiveData = adminStats.months.map((m, i) => ({
  month: m,
  课程数: adminStats.activeCoursesByMonth[i],
}));

export default function AdminDashboard() {
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">工作台</h1>
          <p className="text-muted-foreground text-sm mt-1">平台整体数据概览</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-2xl border border-border p-5">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <div className="text-2xl font-bold text-foreground">{value.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 用户增长趋势 */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <h3 className="font-semibold text-foreground mb-4">用户增长趋势</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214,32%,91%)' }} />
                <Legend />
                <Line type="monotone" dataKey="学生" stroke="hsl(215,33%,17%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="教师" stroke="hsl(142,71%,45%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* 课程活跃度 */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <h3 className="font-semibold text-foreground mb-4">课程活跃度（月）</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={courseActiveData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214,32%,91%)' }} />
                <Bar dataKey="课程数" fill="hsl(215,33%,17%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 最近注册 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { title: '最近注册教师', items: [{ name: '陈静', dept: '信息学院', time: '2026-06-22' }, { name: '刘洋', dept: '软件学院', time: '2026-06-20' }, { name: '王强', dept: '软件学院', time: '2026-06-18' }] },
            { title: '最近注册学生', items: [{ name: '赵磊', dept: '计科21-3班', time: '2026-06-23' }, { name: '孙婷', dept: '计科21-4班', time: '2026-06-21' }, { name: '周杰', dept: '计科21-4班', time: '2026-06-19' }] },
          ].map(({ title, items }) => (
            <div key={title} className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="px-5 py-4 border-b border-border font-semibold text-foreground text-sm">{title}</div>
              <div className="divide-y divide-border">
                {items.map((item) => (
                  <div key={item.name} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">
                      {item.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.dept}</div>
                    </div>
                    <div className="text-xs text-muted-foreground shrink-0">{item.time}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

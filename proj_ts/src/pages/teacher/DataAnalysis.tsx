import { useState, useMemo } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { teachingClasses, tasks, taskGroupAnalytics, wordCloudData } from '@/data/mockData';
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { TrendingUp, Users, CheckCircle } from 'lucide-react';

// 词云组件
function WordCloud({ data }: { data: { name: string; value: number }[] }) {
  if (!data.length) return <div className="flex items-center justify-center min-h-[120px] text-muted-foreground text-sm">暂无数据</div>;
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const COLORS = ['hsl(215,33%,17%)', 'hsl(142,71%,35%)', 'hsl(43,96%,46%)', 'hsl(215,60%,50%)', 'hsl(0,72%,51%)'];
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2 items-center justify-center p-2 min-h-[120px]">
      {shuffled.map((item, i) => {
        const ratio = max === min ? 0.5 : (item.value - min) / (max - min);
        const fontSize = Math.round(11 + ratio * 16);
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

const WEEKS = ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'];

export default function DataAnalysis() {
  const [selectedClass, setSelectedClass] = useState(teachingClasses[0].id);
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0].id);

  // 当前教学班下的任务
  const classTasks = tasks;

  // 按任务获取各小组分析数据
  const groupStats = useMemo(() => taskGroupAnalytics[selectedTaskId] ?? [], [selectedTaskId]);

  // 完成率柱状图数据
  const completionData = useMemo(() =>
    groupStats.map((g) => ({ name: g.groupName, 完成率: g.completionRate })),
    [groupStats]
  );

  return (
    <TeacherLayout>
      <div className="space-y-5">
        {/* 标题 + 筛选器 */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">数据分析</h1>
            <p className="text-muted-foreground text-sm mt-1">按教学班 · 任务维度查看各小组表现</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
            >
              {teachingClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer min-w-[180px]"
            >
              {classTasks.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
        </div>

        {/* 汇总卡片 */}
        {groupStats.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: '参与小组', value: groupStats.length, icon: Users, color: 'text-primary' },
              { label: '平均完成率', value: `${Math.round(groupStats.reduce((a, g) => a + g.completionRate, 0) / groupStats.length)}%`, icon: CheckCircle, color: 'text-emerald-600' },
              { label: '最高完成率', value: `${Math.max(...groupStats.map((g) => g.completionRate))}%`, icon: TrendingUp, color: 'text-amber-600' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white rounded-2xl border border-border p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <Icon size={18} className={color} />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{label}</div>
                  <div className="text-lg font-bold text-foreground">{value}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {groupStats.length === 0 ? (
          <div className="bg-white rounded-2xl border border-border py-16 text-center text-muted-foreground text-sm">
            该任务暂无小组数据
          </div>
        ) : (
          <>
            {/* 各小组完成率柱状图 */}
            <div className="bg-white rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">各小组任务完成率</h3>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-lg">
                  {tasks.find((t) => t.id === selectedTaskId)?.name}
                </span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={completionData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214,32%,91%)' }} formatter={(v) => [`${v}%`, '完成率']} />
                  <Bar dataKey="完成率" fill="hsl(215,33%,17%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* 每个小组详情卡片 */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground text-base">各小组详细分析</h3>
              {groupStats.map((group) => {
                const trendData = WEEKS.map((w, i) => ({
                  name: w,
                  参与度: group.participationTrend[i] ?? 0,
                }));
                return (
                  <div key={group.groupId} className="bg-white rounded-2xl border border-border p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                          {group.groupName[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-foreground">{group.groupName}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">任务完成率 {group.completionRate}%</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-28 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${group.completionRate}%` }} />
                        </div>
                        <span className="text-sm font-bold text-foreground w-10 text-right">{group.completionRate}%</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* 参与度折线 */}
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-2">参与度趋势</div>
                        <ResponsiveContainer width="100%" height={140}>
                          <LineChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} unit="%" />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(214,32%,91%)', fontSize: '12px' }} />
                            <Line type="monotone" dataKey="参与度" stroke="hsl(215,33%,17%)" strokeWidth={2} dot={{ r: 3, fill: 'hsl(215,33%,17%)' }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                      {/* 词云 */}
                      <div>
                        <div className="text-xs font-medium text-muted-foreground mb-2">讨论词云</div>
                        <WordCloud data={group.wordCloud.length > 0 ? group.wordCloud : wordCloudData.slice(0, 8)} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </TeacherLayout>
  );
}

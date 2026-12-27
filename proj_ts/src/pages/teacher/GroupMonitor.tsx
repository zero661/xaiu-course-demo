import { useState, useMemo } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { groups, rankingData, chartGroupProgress, wordCloudData, participationTrendData, teachingClasses } from '@/data/mockData';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Trophy } from 'lucide-react';

// CSS词云组件（不依赖echarts）
function WordCloud({ data }: { data: { name: string; value: number }[] }) {
  if (!data.length) return <div className="flex items-center justify-center min-h-[180px] text-muted-foreground text-sm">暂无数据</div>;
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const COLORS = ['hsl(215,33%,17%)', 'hsl(142,71%,35%)', 'hsl(43,96%,46%)', 'hsl(215,60%,50%)', 'hsl(270,60%,50%)', 'hsl(0,72%,51%)'];
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 items-center justify-center p-4 min-h-[180px]">
      {shuffled.map((item, i) => {
        const ratio = max === min ? 0.5 : (item.value - min) / (max - min);
        const fontSize = Math.round(12 + ratio * 20);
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

export default function GroupMonitor() {
  const [selectedClass, setSelectedClass] = useState(teachingClasses[0].id);

  // 按教学班过滤（模拟不同班级数据偏移）
  const classIdx = teachingClasses.findIndex((c) => c.id === selectedClass);
  const offset = classIdx * 5;

  const progressData = useMemo(() =>
    chartGroupProgress.groups.map((g, i) => ({
      name: g,
      完成率: Math.min(100, chartGroupProgress.rates[i] + offset - classIdx * 2),
    })),
    [classIdx, offset]
  );

  const trendData = useMemo(() =>
    participationTrendData.weeks.map((w, i) => ({
      name: w,
      提交数: participationTrendData.submissionCount[i] + classIdx * 3,
      天工组: (participationTrendData.groupData['天工组'][i] ?? 80) + classIdx,
      创新组: (participationTrendData.groupData['创新组'][i] ?? 85) - classIdx,
    })),
    [classIdx]
  );

  return (
    <TeacherLayout>
      <div className="space-y-5">
        {/* 标题 + 教学班选择 */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">小组监控</h1>
            <p className="text-muted-foreground text-sm mt-1">实时监控各小组活跃度与任务进度</p>
          </div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
          >
            {teachingClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* 小组卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {groups.map((g) => (
            <div key={g.id} className="bg-white rounded-2xl border border-border p-5 hover:shadow-md transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground text-base">{g.name}</h3>
                <span className="text-sm font-semibold text-primary">{g.score} 分</span>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex -space-x-2">
                  {g.members.map((m) => (
                    <div key={m} className="w-8 h-8 rounded-full bg-muted border-2 border-white flex items-center justify-center text-xs text-foreground font-medium">{m[0]}</div>
                  ))}
                </div>
                <span className="text-xs text-muted-foreground ml-1">{g.members.length} 名成员</span>
              </div>
              <div className="mb-3">
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs text-muted-foreground">任务完成率</span>
                  <span className="text-xs font-semibold text-foreground">{g.completionRate}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${g.completionRate}%` }} />
                </div>
              </div>
              <div className="text-xs text-muted-foreground">当前任务：<span className="text-foreground">{g.currentTask}</span></div>
            </div>
          ))}
        </div>

        {/* 图表区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 任务进度对比 */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <h3 className="font-semibold text-foreground mb-4">小组任务进度对比</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={progressData} barSize={26}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214,32%,91%)' }} />
                <Bar dataKey="完成率" fill="hsl(215,33%,17%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 积分排行 */}
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
              <Trophy size={18} className="text-amber-500" />
              <h3 className="font-semibold text-foreground">小组积分排行</h3>
            </div>
            <div className="divide-y divide-border">
              {rankingData.map((r) => (
                <div key={r.rank} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${r.rank === 1 ? 'bg-amber-400 text-white' : r.rank === 2 ? 'bg-slate-300 text-white' : r.rank === 3 ? 'bg-amber-600 text-white' : 'bg-muted text-muted-foreground'}`}>{r.rank}</div>
                  <div className="flex-1 min-w-0 font-medium text-foreground">{r.group}</div>
                  <div className="text-foreground font-semibold">{r.score}</div>
                  <div className={`text-xs font-medium w-10 text-right ${r.delta.startsWith('+') && r.delta !== '+0' ? 'text-emerald-600' : r.delta === '+0' ? 'text-muted-foreground' : 'text-red-500'}`}>{r.delta}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 参与度趋势：折线+柱形双轴 */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">小组参与度趋势</h3>
              <span className="text-xs text-muted-foreground">折线+柱形</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="bar" orientation="left" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="line" orientation="right" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(214,32%,91%)' }} />
                <Legend />
                <Bar yAxisId="bar" dataKey="提交数" fill="hsl(215,33%,17%)" radius={[4, 4, 0, 0]} opacity={0.7} />
                <Line yAxisId="line" type="monotone" dataKey="天工组" stroke="hsl(142,71%,45%)" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line yAxisId="line" type="monotone" dataKey="创新组" stroke="hsl(43,96%,56%)" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 小组讨论词云 */}
          <div className="bg-white rounded-2xl border border-border p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-foreground">小组讨论词云</h3>
              <span className="text-xs text-muted-foreground">高频关键词</span>
            </div>
            <WordCloud data={wordCloudData} />
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}

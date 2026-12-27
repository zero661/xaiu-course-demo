import { useState, useMemo } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import {
  groups, rankingData, chartGroupProgress, wordCloudData,
  participationTrendData, teachingClasses, tasks, subTasks,
  submissions, taskGroupAnalytics, taskPeerReviewData, groupSubTasks,
} from '@/data/mockData';
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  Trophy, ArrowLeft, Users, CheckCircle, TrendingUp,
  Clock, ChevronRight, CheckCircle2, XCircle, ListChecks,
} from 'lucide-react';

// ── 词云 ──────────────────────────────────────────────────────────────
function WordCloud({ data }: { data: { name: string; value: number }[] }) {
  if (!data.length) return <div className="flex items-center justify-center min-h-[100px] text-muted-foreground text-sm">暂无数据</div>;
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const COLORS = ['hsl(215,33%,17%)', 'hsl(142,71%,35%)', 'hsl(43,96%,46%)', 'hsl(215,60%,50%)', 'hsl(0,72%,51%)'];
  // 打乱排列顺序，避免大字都堆在一起
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2 items-center justify-center p-3 min-h-[100px]">
      {shuffled.map((item, i) => {
        const ratio = max === min ? 0.5 : (item.value - min) / (max - min);
        // 字号：12px ~ 28px，按频率线性插值
        const fontSize = Math.round(12 + ratio * 16);
        const fontWeight = ratio > 0.6 ? 700 : ratio > 0.3 ? 600 : 400;
        const color = COLORS[i % COLORS.length];
        const opacity = 0.55 + ratio * 0.45;
        return (
          <span
            key={item.name}
            style={{ fontSize: `${fontSize}px`, fontWeight, color, opacity }}
            className="cursor-default hover:opacity-100 transition-opacity"
            title={`频率: ${item.value}`}
          >
            {item.name}
          </span>
        );
      })}
    </div>
  );
}

const WEEKS = ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'];

// ── 单小组详情视图 ────────────────────────────────────────────────────
function GroupDetail({
  group,
  onBack,
  selectedTaskId,
  setSelectedTaskId,
}: {
  group: (typeof groups)[0];
  onBack: () => void;
  selectedTaskId: string;
  setSelectedTaskId: (id: string) => void;
}) {
  const groupTasks = tasks;
  const groupStats = useMemo(
    () => (taskGroupAnalytics[selectedTaskId] ?? []).find((g) => g.groupId === group.id),
    [selectedTaskId, group.id],
  );
  const peerData = useMemo(
    () => (taskPeerReviewData[selectedTaskId] ?? []).find((g) => g.groupId === group.id),
    [selectedTaskId, group.id],
  );
  const groupSubList = subTasks.filter((st) => st.taskId === selectedTaskId);
  const groupSubs = submissions.slice(0, 4);

  const trendData = WEEKS.map((w, i) => ({
    name: w,
    参与度: groupStats?.participationTrend[i] ?? 0,
  }));

  return (
    <div className="space-y-5">
      {/* 顶部返回 + 标题 */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
        >
          <ArrowLeft size={17} />返回总览
        </button>
        <span className="text-muted-foreground">/</span>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
            {group.name[0]}
          </div>
          <span className="font-bold text-foreground text-lg">{group.name}</span>
        </div>
      </div>

      {/* 任务选择器 */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm font-medium text-muted-foreground shrink-0">查看任务：</span>
        <div className="flex gap-2 flex-wrap">
          {groupTasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTaskId(t.id)}
              className={`h-8 px-3 rounded-full text-xs font-medium transition-colors border ${
                selectedTaskId === t.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-white text-muted-foreground border-border hover:border-primary/40'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      {/* 小组基本信息 */}
      <div className="bg-white rounded-2xl border border-border p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold shrink-0">
              {group.name[0]}
            </div>
            <div>
              <div className="font-bold text-foreground text-lg">{group.name}</div>
              <div className="text-sm text-muted-foreground mt-0.5">组长：{group.leader} · {group.members.length} 名成员</div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {group.members.map((m) => (
                  <span key={m} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{m}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-foreground">{group.completionRate}%</div>
            <div className="text-xs text-muted-foreground mt-0.5">总任务完成率</div>
            <div className="text-lg font-bold text-primary mt-1">{group.score} 分</div>
          </div>
        </div>
        <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: `${group.completionRate}%` }} />
        </div>
      </div>

      {/* 统计卡片 */}
      {groupStats && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: '当前任务完成率', value: `${groupStats.completionRate}%`, icon: CheckCircle, color: 'text-emerald-600' },
            { label: '组员数量', value: group.members.length, icon: Users, color: 'text-primary' },
            { label: '积分', value: group.score, icon: TrendingUp, color: 'text-amber-600' },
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

      {/* 图表：参与度折线 + 词云 */}
      {groupStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-border p-5">
            <div className="text-sm font-semibold text-foreground mb-4">参与度趋势</div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,32%,91%)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid hsl(214,32%,91%)', fontSize: '12px' }} />
                <Line type="monotone" dataKey="参与度" stroke="hsl(215,33%,17%)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-2xl border border-border p-5">
            <div className="text-sm font-semibold text-foreground mb-2">讨论词云</div>
            <WordCloud data={groupStats.wordCloud.length > 0 ? groupStats.wordCloud : wordCloudData.slice(0, 8)} />
          </div>
        </div>
      )}

      {/* 子任务列表 */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">任务子项</div>
        {groupSubList.length > 0 ? (
          <div className="divide-y divide-border">
            {groupSubList.map((st) => (
              <div key={st.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className={`w-5 h-5 flex items-center justify-center shrink-0 ${
                  st.status === '已完成' ? 'text-emerald-500' : 'text-amber-500'
                }`}>
                  {st.status === '已完成' ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">{st.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">负责人：{st.assignee} · 难度：{st.difficulty}</div>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{st.deadline}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                  st.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                  st.status === '进行中' ? 'bg-amber-50 text-amber-700' :
                  'bg-muted text-muted-foreground'
                }`}>{st.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-sm text-muted-foreground">该任务暂无子任务数据</div>
        )}
      </div>

      {/* 互评数据（已合并到单任务统计） */}
      {peerData && (
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-2">
            <span className="font-semibold text-foreground text-sm">互评情况</span>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
              {tasks.find((t) => t.id === selectedTaskId)?.name ?? ''}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px]">
              <thead className="bg-muted/50">
                <tr>
                  {['成员', '互评平均分', '异常', '评价摘要'].map((h) => (
                    <th key={h} className="text-left px-5 h-10 text-muted-foreground text-xs font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {peerData.members.map((m) => (
                  <tr key={m.name} className={`hover:bg-muted/30 transition-colors ${m.avgScore < 60 ? 'bg-red-50/40' : ''}`}>
                    <td className="px-5 h-12 text-sm font-medium text-foreground whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs text-primary font-semibold shrink-0">{m.name[0]}</div>
                        {m.name}
                      </div>
                    </td>
                    <td className="px-5 h-12 whitespace-nowrap">
                      <span className={`text-sm font-bold ${m.avgScore < 60 ? 'text-red-600' : m.avgScore >= 85 ? 'text-emerald-600' : 'text-foreground'}`}>
                        {m.avgScore}分
                      </span>
                    </td>
                    <td className="px-5 h-12 whitespace-nowrap">
                      {m.avgScore < 60 ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">分数偏低</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-5 h-12 text-sm text-muted-foreground">{m.comment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 提交记录 */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">近期提交</div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px]">
            <thead className="bg-muted/50">
              <tr>
                {['学生', '文件', '提交时间', '状态', '审核'].map((h) => (
                  <th key={h} className="text-left px-4 h-10 text-muted-foreground text-xs font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {groupSubs.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 h-12 text-sm font-medium text-foreground whitespace-nowrap">{s.student}</td>
                  <td className="px-4 h-12 text-sm text-muted-foreground whitespace-nowrap">{s.file}</td>
                  <td className="px-4 h-12 text-xs text-muted-foreground whitespace-nowrap">{s.time}</td>
                  <td className="px-4 h-12 whitespace-nowrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      s.status === '已通过' ? 'bg-emerald-50 text-emerald-700' :
                      s.status === '已驳回' ? 'bg-red-50 text-red-600' :
                      'bg-amber-50 text-amber-700'
                    }`}>{s.status}</span>
                  </td>
                  <td className="px-4 h-12 whitespace-nowrap">
                    {s.status === '待审核' && (
                      <div className="flex items-center gap-2">
                        <button type="button" className="text-emerald-600 hover:text-emerald-700 transition-colors">
                          <CheckCircle2 size={16} />
                        </button>
                        <button type="button" className="text-red-500 hover:text-red-600 transition-colors">
                          <XCircle size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── 总体视图 ──────────────────────────────────────────────────────────
function Overview({
  selectedClass,
  setSelectedClass,
  onSelectGroup,
}: {
  selectedClass: string;
  setSelectedClass: (id: string) => void;
  onSelectGroup: (g: (typeof groups)[0]) => void;
}) {
  const classIdx = teachingClasses.findIndex((c) => c.id === selectedClass);
  const offset = classIdx * 5;

  const progressData = useMemo(
    () =>
      chartGroupProgress.groups.map((g, i) => ({
        name: g,
        完成率: Math.min(100, chartGroupProgress.rates[i] + offset - classIdx * 2),
      })),
    [classIdx, offset],
  );

  const trendData = useMemo(
    () =>
      participationTrendData.weeks.map((w, i) => ({
        name: w,
        提交数: participationTrendData.submissionCount[i] + classIdx * 3,
        天工组: (participationTrendData.groupData['天工组'][i] ?? 80) + classIdx,
        创新组: (participationTrendData.groupData['创新组'][i] ?? 85) - classIdx,
      })),
    [classIdx],
  );

  return (
    <div className="space-y-5">
      {/* 标题 + 筛选 */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">监控分析</h1>
          <p className="text-muted-foreground text-sm mt-1">总体统计 · 点击小组查看详细分析</p>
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
          <button
            key={g.id}
            type="button"
            onClick={() => onSelectGroup(g)}
            className="bg-white rounded-2xl border border-border p-5 hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 text-left group"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground text-base">{g.name}</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary">{g.score} 分</span>
                <ChevronRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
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
          </button>
        ))}
      </div>

      {/* 图表区 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 完成率对比 */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <h3 className="font-semibold text-foreground mb-4">小组任务完成率对比</h3>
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
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                  r.rank === 1 ? 'bg-amber-400 text-white' :
                  r.rank === 2 ? 'bg-slate-300 text-white' :
                  r.rank === 3 ? 'bg-amber-600 text-white' :
                  'bg-muted text-muted-foreground'
                }`}>{r.rank}</div>
                <div className="flex-1 min-w-0 font-medium text-foreground">{r.group}</div>
                <div className="text-foreground font-semibold">{r.score}</div>
                <div className={`text-xs font-medium w-10 text-right ${
                  r.delta.startsWith('+') && r.delta !== '+0' ? 'text-emerald-600' :
                  r.delta === '+0' ? 'text-muted-foreground' : 'text-red-500'
                }`}>{r.delta}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 参与度趋势 */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <h3 className="font-semibold text-foreground mb-4">小组参与度趋势</h3>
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

        {/* 词云 */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-foreground">讨论词云</h3>
            <span className="text-xs text-muted-foreground">全班高频关键词</span>
          </div>
          <WordCloud data={wordCloudData} />
        </div>
      </div>

      {/* ── 任务总览列表（强化） ── */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
          <ListChecks size={17} className="text-primary" />
          <h3 className="font-semibold text-foreground">任务总览</h3>
          <span className="ml-auto text-xs text-muted-foreground">共 {tasks.length} 个任务</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-muted/50">
              <tr>
                {['任务名称', '类型', '截止时间', '互评', '完成率', '子任务', '状态'].map((h) => (
                  <th key={h} className="text-left px-4 h-11 text-muted-foreground text-xs font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tasks.map((t) => {
                const subList = Object.values(groupSubTasks).flat().filter((st) => st.refTaskId === t.id);
                const doneCount = subList.filter((st) => st.status === '已完成').length;
                return (
                  <tr key={t.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 h-13 py-3 whitespace-nowrap">
                      <div className="font-medium text-foreground text-sm">{t.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">章节：{t.chapter}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${t.type === '程序' ? 'bg-violet-50 text-violet-700' : t.type === '讨论' ? 'bg-blue-50 text-blue-700' : 'bg-muted text-muted-foreground'}`}>{t.type}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">{t.deadline}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`text-xs font-medium ${t.peerReview ? 'text-emerald-600' : 'text-muted-foreground'}`}>{t.peerReview ? '开启' : '关闭'}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${t.completionRate}%` }} />
                        </div>
                        <span className={`text-xs font-semibold ${t.completionRate >= 80 ? 'text-emerald-600' : t.completionRate >= 50 ? 'text-amber-600' : 'text-red-500'}`}>{t.completionRate}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {subList.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-foreground font-medium">{doneCount}/{subList.length}</span>
                          <div className="flex gap-0.5">
                            {subList.slice(0, 6).map((st, i) => (
                              <div key={i} className={`w-2.5 h-2.5 rounded-full ${
                                st.status === '已完成' ? 'bg-emerald-500' :
                                st.status === '进行中' ? 'bg-amber-400' :
                                'bg-muted-foreground/30'
                              }`} title={`${st.name}: ${st.status}`} />
                            ))}
                            {subList.length > 6 && <span className="text-xs text-muted-foreground">+{subList.length - 6}</span>}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                        t.status === '已逾期' ? 'bg-red-50 text-red-600' :
                        t.status === '未开始' ? 'bg-muted text-muted-foreground' :
                        'bg-amber-50 text-amber-700'
                      }`}>{t.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── 主组件 ────────────────────────────────────────────────────────────
export default function MonitorAnalysis() {
  const [selectedClass, setSelectedClass] = useState(teachingClasses[0].id);
  const [selectedGroup, setSelectedGroup] = useState<(typeof groups)[0] | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0].id);

  return (
    <TeacherLayout>
      {selectedGroup ? (
        <GroupDetail
          group={selectedGroup}
          onBack={() => setSelectedGroup(null)}
          selectedTaskId={selectedTaskId}
          setSelectedTaskId={setSelectedTaskId}
        />
      ) : (
        <Overview
          selectedClass={selectedClass}
          setSelectedClass={setSelectedClass}
          onSelectGroup={(g) => { setSelectedGroup(g); setSelectedTaskId(tasks[0].id); }}
        />
      )}
    </TeacherLayout>
  );
}

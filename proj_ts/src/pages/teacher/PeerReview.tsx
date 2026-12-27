import { useState, useMemo } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { teachingClasses, tasks, taskPeerReviewData } from '@/data/mockData';
import { AlertTriangle, Users } from 'lucide-react';

function scoreColor(score: number) {
  if (score >= 90) return 'bg-emerald-100 text-emerald-800';
  if (score >= 75) return 'bg-blue-50 text-blue-700';
  if (score >= 60) return 'bg-amber-50 text-amber-700';
  return 'bg-red-50 text-red-600';
}

export default function PeerReview() {
  const [selectedClass, setSelectedClass] = useState(teachingClasses[0].id);
  const [selectedTaskId, setSelectedTaskId] = useState(tasks[0].id);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');

  // 当前任务下的所有小组互评数据
  const taskGroups = useMemo(() => taskPeerReviewData[selectedTaskId] ?? [], [selectedTaskId]);

  // 选中的小组（默认取第一个）
  const currentGroup = useMemo(() => {
    if (selectedGroupId) return taskGroups.find((g) => g.groupId === selectedGroupId) ?? taskGroups[0];
    return taskGroups[0];
  }, [taskGroups, selectedGroupId]);

  const members = currentGroup?.members ?? [];
  const memberNames = members.map((m) => m.name);

  // 构建互评矩阵
  const matrix = useMemo(() => {
    const m: Record<string, Record<string, number>> = {};
    for (const member of members) {
      m[member.name] = { ...member.scores };
    }
    return m;
  }, [members]);

  // 异常检测（分数 < 60）
  const abnormals = useMemo(() =>
    members.flatMap((m) =>
      Object.entries(m.scores)
        .filter(([, v]) => v < 60)
        .map(([to, score]) => ({ from: m.name, to, score }))
    ),
    [members]
  );

  return (
    <TeacherLayout>
      <div className="space-y-5">
        {/* 标题 + 筛选器 */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">互评管理</h1>
            <p className="text-muted-foreground text-sm mt-1">按教学班 · 任务 · 小组查看互评矩阵</p>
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
              onChange={(e) => { setSelectedTaskId(e.target.value); setSelectedGroupId(''); }}
              className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer min-w-[180px]"
            >
              {tasks.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {taskGroups.length > 0 && (
              <select
                value={selectedGroupId || taskGroups[0]?.groupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
              >
                {taskGroups.map((g) => <option key={g.groupId} value={g.groupId}>{g.groupName}</option>)}
              </select>
            )}
          </div>
        </div>

        {!currentGroup ? (
          <div className="bg-white rounded-2xl border border-border py-16 text-center text-muted-foreground text-sm">
            该任务暂无互评数据
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
            {/* 左侧：成员平均分 */}
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="px-4 py-3.5 border-b border-border flex items-center gap-2">
                <Users size={15} className="text-muted-foreground" />
                <span className="font-semibold text-foreground text-sm">成员平均分</span>
              </div>
              <div className="divide-y divide-border">
                {members.map((m) => (
                  <div key={m.name} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold shrink-0">
                      {m.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground">{m.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 truncate">{m.comment}</div>
                    </div>
                    <div className={`text-sm font-bold px-2 py-0.5 rounded-lg ${scoreColor(m.avgScore)}`}>
                      {m.avgScore}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 中间：互评矩阵 */}
            <div className="xl:col-span-2 bg-white rounded-2xl border border-border overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">
                互评矩阵 <span className="font-normal text-muted-foreground ml-1">（行→评分者，列→被评者）</span>
              </div>
              <div className="overflow-x-auto p-4">
                {memberNames.length > 0 ? (
                  <>
                    <table className="w-full min-w-max border-collapse">
                      <thead>
                        <tr>
                          <th className="w-16 text-xs text-muted-foreground font-medium py-2 pr-3 whitespace-nowrap text-right">评 ↓ / 被评 →</th>
                          {memberNames.map((n) => (
                            <th key={n} className="text-xs text-muted-foreground font-medium px-2 py-2 whitespace-nowrap text-center w-14">{n.slice(0, 2)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {memberNames.map((from) => (
                          <tr key={from}>
                            <td className="text-xs font-medium text-foreground py-1.5 pr-3 text-right whitespace-nowrap">{from.slice(0, 2)}</td>
                            {memberNames.map((to) => (
                              <td key={to} className="px-1.5 py-1 text-center">
                                {from !== to ? (
                                  <span className={`inline-flex items-center justify-center w-10 h-8 text-xs rounded-lg font-medium ${scoreColor(matrix[from]?.[to] ?? 80)}`}>
                                    {matrix[from]?.[to] ?? '--'}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center justify-center w-10 h-8 text-xs text-muted-foreground/30">--</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {/* 图例 */}
                    <div className="flex items-center gap-3 mt-3 flex-wrap">
                      {[
                        { label: '90+', cls: 'bg-emerald-100 text-emerald-800' },
                        { label: '75-89', cls: 'bg-blue-50 text-blue-700' },
                        { label: '60-74', cls: 'bg-amber-50 text-amber-700' },
                        { label: '<60', cls: 'bg-red-50 text-red-600' },
                      ].map((l) => (
                        <div key={l.label} className="flex items-center gap-1.5">
                          <span className={`w-6 h-4 rounded text-xs flex items-center justify-center font-medium ${l.cls}`} />
                          <span className="text-xs text-muted-foreground">{l.label}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="py-10 text-center text-sm text-muted-foreground">暂无互评数据</div>
                )}
              </div>
            </div>

            {/* 右侧：异常检测 + 统计 */}
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border">
                <AlertTriangle size={15} className="text-amber-500" />
                <span className="font-semibold text-foreground text-sm">异常评分检测</span>
              </div>
              <div className="p-4 space-y-3">
                {abnormals.length > 0 ? (
                  abnormals.map((r, i) => (
                    <div key={i} className="p-3 rounded-xl bg-red-50 border border-red-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-red-700">分数：{r.score}</span>
                        <span className="text-xs text-red-500 bg-red-100 px-2 py-0.5 rounded-full">异常</span>
                      </div>
                      <div className="text-xs text-red-600">评分者：匿名</div>
                      <div className="text-xs text-red-600">被评者：{r.to}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-muted-foreground text-center py-6">暂无异常评分</div>
                )}
                <div className="mt-4 p-3 rounded-xl bg-muted/50 space-y-1">
                  <div className="text-xs font-medium text-foreground mb-2">评分统计</div>
                  {[
                    { label: '参与人数', value: members.length, color: '' },
                    { label: '完成互评', value: members.length, color: '' },
                    { label: '平均分', value: members.length > 0 ? Math.round(members.reduce((a, m) => a + m.avgScore, 0) / members.length) : '--', color: '' },
                    { label: '异常评分', value: abnormals.length, color: abnormals.length > 0 ? 'text-red-600' : '' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="flex justify-between text-xs text-muted-foreground">
                      <span>{label}</span>
                      <span className={`font-medium text-foreground ${color}`}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}

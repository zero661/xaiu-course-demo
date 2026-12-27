import { useState } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { teachingEvaluations, teachingClasses } from '@/data/mockData';
import { Star } from 'lucide-react';

const starDist = [
  { star: 5, count: 28, pct: 56 },
  { star: 4, count: 14, pct: 28 },
  { star: 3, count: 6, pct: 12 },
  { star: 2, count: 2, pct: 4 },
  { star: 1, count: 0, pct: 0 },
];

function StarDisplay({ score }: { score: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={14}
          className={i <= score ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}
        />
      ))}
    </div>
  );
}

export default function TeachingEvaluation() {
  const [selectedClass, setSelectedClass] = useState(teachingClasses[0].id);
  const avgScore = (teachingEvaluations.reduce((sum, e) => sum + e.score, 0) / teachingEvaluations.length).toFixed(1);

  return (
    <TeacherLayout>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">评教管理</h1>
            <p className="text-muted-foreground text-sm mt-1">查看学生对课程的匿名评价</p>
          </div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
          >
            {teachingClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 平均分 */}
          <div className="bg-white rounded-2xl border border-border p-6 flex items-center gap-6">
            <div className="text-center">
              <div className="text-5xl font-bold text-foreground">{avgScore}</div>
              <div className="mt-2">
                <StarDisplay score={Math.round(Number(avgScore))} />
              </div>
              <div className="text-xs text-muted-foreground mt-1.5">综合评分</div>
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              {starDist.map((d) => (
                <div key={d.star} className="flex items-center gap-2">
                  <div className="flex gap-0.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} size={10} className={i <= d.star ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'} />
                    ))}
                  </div>
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: `${d.pct}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground w-6 text-right shrink-0">{d.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 统计数字 */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: '总评价数', value: 50, color: 'text-primary' },
              { label: '好评率', value: '92%', color: 'text-emerald-600' },
              { label: '本周新增', value: 8, color: 'text-amber-600' },
              { label: '参与率', value: '89%', color: 'text-violet-600' },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl border border-border p-4">
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-sm text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 评教列表 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border font-semibold text-foreground">评教列表</div>
          <div className="divide-y divide-border">
            {teachingEvaluations.map((e) => (
              <div key={e.id} className="px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-sm shrink-0">
                      匿
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">匿名用户</span>
                        <StarDisplay score={e.score} />
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{e.comment}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{e.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}

import { useState } from 'react';
import StudentLayout from '@/components/layouts/StudentLayout';
import { peerReviewMembers } from '@/data/mockData';
import { toast } from 'sonner';

interface ReviewState {
  score: number;
  comment: string;
}

export default function StudentPeerReview() {
  const [reviews, setReviews] = useState<Record<string, ReviewState>>(
    Object.fromEntries(peerReviewMembers.map((m) => [m.id, { score: 80, comment: '' }]))
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    toast.success('互评已提交！', { description: '感谢你对小组成员的评价' });
  };

  if (submitted) {
    return (
      <StudentLayout title="互评">
        <div className="px-4 py-10 flex flex-col items-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-lg font-bold text-foreground mb-2">互评已完成</h2>
          <p className="text-muted-foreground text-sm text-center">你的评价已匿名提交，感谢参与！</p>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="互评">
      <div className="px-4 py-4 space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-sm text-amber-700">
          💬 请对小组成员进行匿名评分，评分结果将计入最终成绩
        </div>

        {peerReviewMembers.map((m) => {
          const state = reviews[m.id];
          return (
            <div key={m.id} className="bg-white rounded-2xl border border-border p-4 space-y-4">
              {/* 成员信息 */}
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                  {m.name[0]}
                </div>
                <div>
                  <div className="font-semibold text-foreground">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.role}</div>
                </div>
              </div>
              {/* 滑块评分 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">评分</span>
                  <span className="text-lg font-bold text-foreground">{state.score} 分</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={state.score}
                  onChange={(e) =>
                    setReviews((prev) => ({
                      ...prev,
                      [m.id]: { ...prev[m.id], score: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[hsl(215,33%,17%)]"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>0</span>
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>
              {/* 评语 */}
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">评语（选填）</label>
                <textarea
                  value={state.comment}
                  onChange={(e) =>
                    setReviews((prev) => ({
                      ...prev,
                      [m.id]: { ...prev[m.id], comment: e.target.value },
                    }))
                  }
                  placeholder="请输入对该同学的评语..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-none"
                />
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-12 bg-primary text-primary-foreground rounded-2xl font-semibold text-base hover:opacity-90 transition-opacity"
        >
          提交互评
        </button>
      </div>
    </StudentLayout>
  );
}

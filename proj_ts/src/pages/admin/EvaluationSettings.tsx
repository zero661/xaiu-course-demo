import { useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { adminEvalCriteria, evalPeriodConfig } from '@/data/mockData';
import { Plus, Trash2, Save } from 'lucide-react';
import { toast } from 'sonner';

type Criterion = typeof adminEvalCriteria[0];

export default function EvaluationSettings() {
  const [criteria, setCriteria] = useState<Criterion[]>(adminEvalCriteria);
  const [period, setPeriod] = useState(evalPeriodConfig);
  const [newCritName, setNewCritName] = useState('');
  const [newCritWeight, setNewCritWeight] = useState(10);
  const [newCritDesc, setNewCritDesc] = useState('');

  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0);

  const addCriterion = () => {
    if (!newCritName.trim()) { toast.error('请填写指标名称'); return; }
    if (totalWeight + newCritWeight > 100) { toast.error('权重总和不能超过100%'); return; }
    setCriteria((prev) => [
      ...prev,
      { id: `EC${Date.now()}`, name: newCritName.trim(), weight: newCritWeight, description: newCritDesc.trim() },
    ]);
    setNewCritName(''); setNewCritWeight(10); setNewCritDesc('');
  };

  const removeCriterion = (id: string) => setCriteria((prev) => prev.filter((c) => c.id !== id));

  const save = () => toast.success('评教设置已保存');

  return (
    <AdminLayout>
      <div className="space-y-5 max-w-3xl">
        <div>
          <h1 className="text-2xl font-bold text-foreground">评教设置</h1>
          <p className="text-muted-foreground text-sm mt-1">配置评教指标、权重与评教周期</p>
        </div>

        {/* 评教周期 */}
        <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
          <h3 className="font-semibold text-foreground">评教周期</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: '开始日期', key: 'startDate', type: 'date' },
              { label: '结束日期', key: 'endDate', type: 'date' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>
                <input
                  type={type}
                  value={period[key as keyof typeof period] as string}
                  onChange={(e) => setPeriod((p) => ({ ...p, [key]: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
              <input type="checkbox" checked={period.anonymousOnly} onChange={(e) => setPeriod((p) => ({ ...p, anonymousOnly: e.target.checked }))} className="rounded" />
              仅匿名评教
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
              <input type="checkbox" checked={period.isActive} onChange={(e) => setPeriod((p) => ({ ...p, isActive: e.target.checked }))} className="rounded" />
              立即启用
            </label>
          </div>
        </div>

        {/* 评教指标 */}
        <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">评教指标</h3>
            <span className={`text-sm font-semibold ${totalWeight === 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
              权重合计: {totalWeight}%
            </span>
          </div>

          <div className="space-y-3">
            {criteria.map((c) => (
              <div key={c.id} className="flex items-start gap-3 p-4 rounded-xl border border-border">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-foreground text-sm">{c.name}</span>
                    <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full font-semibold">{c.weight}%</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{c.description}</div>
                  <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${c.weight}%` }} />
                  </div>
                </div>
                <button type="button" onClick={() => removeCriterion(c.id)} className="text-muted-foreground hover:text-red-500 transition-colors shrink-0 mt-0.5">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {/* 添加新指标 */}
          <div className="border-t border-border pt-4 space-y-3">
            <div className="text-sm font-medium text-foreground">添加指标</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="指标名称"
                value={newCritName}
                onChange={(e) => setNewCritName(e.target.value)}
                className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={newCritWeight}
                  onChange={(e) => setNewCritWeight(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                />
                <span className="text-sm text-muted-foreground shrink-0">%</span>
              </div>
              <input
                type="text"
                placeholder="描述（可选）"
                value={newCritDesc}
                onChange={(e) => setNewCritDesc(e.target.value)}
                className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
              />
            </div>
            <button type="button" onClick={addCriterion} className="flex items-center gap-2 h-9 px-4 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors">
              <Plus size={15} />
              添加
            </button>
          </div>
        </div>

        <button type="button" onClick={save} className="flex items-center gap-2 h-11 px-6 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
          <Save size={16} />
          保存设置
        </button>
      </div>
    </AdminLayout>
  );
}

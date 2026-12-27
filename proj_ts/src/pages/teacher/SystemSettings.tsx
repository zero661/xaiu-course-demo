import { useState } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { systemSettings } from '@/data/mockData';
import { Settings, Shield, Bell, Lock, Save } from 'lucide-react';
import { toast } from 'sonner';

const menus = [
  { key: 'basic', label: '基础设置', icon: Settings },
  { key: 'scoring', label: '评分规则', icon: Shield },
  { key: 'notice', label: '公告管理', icon: Bell },
  { key: 'security', label: '安全设置', icon: Lock },
];

export default function SystemSettings() {
  const [activeMenu, setActiveMenu] = useState('basic');
  const [basic, setBasic] = useState(systemSettings.basic);
  const [scoring, setScoring] = useState(systemSettings.scoring);
  const [security, setSecurity] = useState(systemSettings.security);

  const handleSave = () => toast.success('设置已保存');

  return (
    <TeacherLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">系统设置</h1>
          <p className="text-muted-foreground text-sm mt-1">配置平台参数与规则</p>
        </div>

        <div className="flex gap-5">
          {/* 左侧菜单 */}
          <div className="w-48 shrink-0 bg-white rounded-2xl border border-border p-2 h-fit">
            {menus.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActiveMenu(m.key)}
                  className={`w-full flex items-center gap-3 h-11 px-3 rounded-xl text-sm transition-colors ${
                    activeMenu === m.key
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon size={16} />
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* 右侧配置区 */}
          <div className="flex-1 min-w-0 bg-white rounded-2xl border border-border p-6">
            {activeMenu === 'basic' && (
              <div className="space-y-5">
                <h3 className="font-semibold text-foreground text-base">基础设置</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">平台名称</label>
                    <input
                      type="text"
                      value={basic.platformName}
                      onChange={(e) => setBasic({ ...basic, platformName: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">最大小组人数</label>
                    <input
                      type="number"
                      value={basic.maxGroupSize}
                      onChange={(e) => setBasic({ ...basic, maxGroupSize: Number(e.target.value) })}
                      className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">最小小组人数</label>
                    <input
                      type="number"
                      value={basic.minGroupSize}
                      onChange={(e) => setBasic({ ...basic, minGroupSize: Number(e.target.value) })}
                      className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">允许自由组队</label>
                    <div className="flex items-center gap-3 h-10">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={basic.allowSelfGroup}
                          onChange={(e) => setBasic({ ...basic, allowSelfGroup: e.target.checked })}
                          className="w-4 h-4 rounded"
                        />
                        <span className="text-sm text-muted-foreground">开启</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'scoring' && (
              <div className="space-y-5">
                <h3 className="font-semibold text-foreground text-base">评分规则</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    { label: '任务完成权重 (%)', key: 'taskWeight' as const },
                    { label: '互评权重 (%)', key: 'peerReviewWeight' as const },
                    { label: '课堂互动权重 (%)', key: 'classInteractionWeight' as const },
                  ].map((f) => (
                    <div key={f.key}>
                      <label className="block text-sm font-medium text-foreground mb-1.5">{f.label}</label>
                      <input
                        type="number"
                        value={scoring[f.key]}
                        onChange={(e) => setScoring({ ...scoring, [f.key]: Number(e.target.value) })}
                        className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">匿名互评</label>
                    <label className="flex items-center gap-2 h-10 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={scoring.anonymousReview}
                        onChange={(e) => setScoring({ ...scoring, anonymousReview: e.target.checked })}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-sm text-muted-foreground">启用匿名模式</span>
                    </label>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-muted/50 text-xs text-muted-foreground">
                  提示：三项权重之和须为 100%，当前为 {scoring.taskWeight + scoring.peerReviewWeight + scoring.classInteractionWeight}%
                </div>
              </div>
            )}

            {activeMenu === 'notice' && (
              <div className="space-y-5">
                <h3 className="font-semibold text-foreground text-base">公告管理</h3>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">发布公告</label>
                  <input
                    type="text"
                    placeholder="公告标题"
                    className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors mb-3"
                  />
                  <textarea
                    placeholder="公告内容"
                    rows={4}
                    className="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-none"
                  />
                </div>
              </div>
            )}

            {activeMenu === 'security' && (
              <div className="space-y-5">
                <h3 className="font-semibold text-foreground text-base">安全设置</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">会话超时（分钟）</label>
                    <input
                      type="number"
                      value={security.sessionTimeout}
                      onChange={(e) => setSecurity({ ...security, sessionTimeout: Number(e.target.value) })}
                      className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">最大登录尝试次数</label>
                    <input
                      type="number"
                      value={security.maxLoginAttempts}
                      onChange={(e) => setSecurity({ ...security, maxLoginAttempts: Number(e.target.value) })}
                      className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">邮箱验证</label>
                    <label className="flex items-center gap-2 h-10 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={security.requireEmailVerify}
                        onChange={(e) => setSecurity({ ...security, requireEmailVerify: e.target.checked })}
                        className="w-4 h-4 rounded"
                      />
                      <span className="text-sm text-muted-foreground">注册时要求邮箱验证</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-border">
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-2 h-10 px-6 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                <Save size={16} />
                保存设置
              </button>
            </div>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}

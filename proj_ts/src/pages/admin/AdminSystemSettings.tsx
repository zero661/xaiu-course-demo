import { useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

const menuItems = ['基础设置', '安全设置', '权限管理'];

export default function AdminSystemSettings() {
  const [active, setActive] = useState(0);
  const [basic, setBasic] = useState({ platformName: '课程小组任务协同平台', maxGroup: 8, minGroup: 3, allowSelf: true });
  const [security, setSecurity] = useState({ sessionTimeout: 30, maxAttempts: 5, requireEmail: true });

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">系统设置</h1>
          <p className="text-muted-foreground text-sm mt-1">平台全局配置管理</p>
        </div>

        <div className="flex flex-col md:flex-row gap-5">
          {/* 左侧菜单 */}
          <div className="md:w-44 shrink-0">
            <div className="bg-white rounded-2xl border border-border p-2 space-y-1">
              {menuItems.map((item, i) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`w-full text-left px-3 h-10 rounded-xl text-sm font-medium transition-colors ${active === i ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="flex-1 min-w-0">
            {active === 0 && (
              <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
                <h3 className="font-semibold text-foreground">基础设置</h3>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">平台名称</label>
                  <input type="text" value={basic.platformName} onChange={(e) => setBasic((p) => ({ ...p, platformName: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">最大小组人数</label>
                    <input type="number" value={basic.maxGroup} onChange={(e) => setBasic((p) => ({ ...p, maxGroup: Number(e.target.value) }))}
                      className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">最小小组人数</label>
                    <input type="number" value={basic.minGroup} onChange={(e) => setBasic((p) => ({ ...p, minGroup: Number(e.target.value) }))}
                      className="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors" />
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
                  <input type="checkbox" checked={basic.allowSelf} onChange={(e) => setBasic((p) => ({ ...p, allowSelf: e.target.checked }))} className="rounded" />
                  允许学生自主分组
                </label>
                <button type="button" onClick={() => toast.success('基础设置已保存')} className="flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                  <Save size={15} />保存
                </button>
              </div>
            )}

            {active === 1 && (
              <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
                <h3 className="font-semibold text-foreground">安全设置</h3>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">会话超时（分钟）</label>
                  <input type="number" value={security.sessionTimeout} onChange={(e) => setSecurity((p) => ({ ...p, sessionTimeout: Number(e.target.value) }))}
                    className="w-full max-w-xs h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">最大登录失败次数</label>
                  <input type="number" value={security.maxAttempts} onChange={(e) => setSecurity((p) => ({ ...p, maxAttempts: Number(e.target.value) }))}
                    className="w-full max-w-xs h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors" />
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
                  <input type="checkbox" checked={security.requireEmail} onChange={(e) => setSecurity((p) => ({ ...p, requireEmail: e.target.checked }))} className="rounded" />
                  注册需验证邮箱
                </label>
                <button type="button" onClick={() => toast.success('安全设置已保存')} className="flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                  <Save size={15} />保存
                </button>
              </div>
            )}

            {active === 2 && (
              <div className="bg-white rounded-2xl border border-border p-5">
                <h3 className="font-semibold text-foreground mb-4">权限管理</h3>
                <div className="space-y-3">
                  {[
                    { role: '超级管理员', perms: ['用户管理', '课程管理', '系统配置', '数据导出', '评教设置'] },
                    { role: '教师', perms: ['课程创建', '小组管理', '任务发布', '课堂互动', '数据查看'] },
                    { role: '学生', perms: ['课程参与', '任务提交', '互评', '互动抢答'] },
                  ].map(({ role, perms }) => (
                    <div key={role} className="p-4 rounded-xl border border-border">
                      <div className="font-medium text-foreground mb-2 text-sm">{role}</div>
                      <div className="flex flex-wrap gap-2">
                        {perms.map((p) => (
                          <span key={p} className="text-xs px-2.5 py-1 bg-muted text-muted-foreground rounded-full">{p}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

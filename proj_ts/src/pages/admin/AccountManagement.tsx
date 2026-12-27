import { useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { adminTeachers, adminStudents } from '@/data/mockData';
import { Search, RotateCcw, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

type Account = {
  id: string;
  name: string;
  account: string;
  password: string;
  role: '教师' | '学生';
  status: string;
};

const allAccounts: Account[] = [
  ...adminTeachers.map((t) => ({ id: t.id, name: t.name, account: t.account, password: t.password, role: '教师' as const, status: t.status })),
  ...adminStudents.map((s) => ({ id: s.id, name: s.name, account: s.account, password: s.password, role: '学生' as const, status: s.status })),
];

export default function AccountManagement() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'全部' | '教师' | '学生'>('全部');
  const [visiblePwds, setVisiblePwds] = useState<Set<string>>(new Set());

  const filtered = allAccounts.filter((a) => {
    const matchRole = roleFilter === '全部' || a.role === roleFilter;
    const matchSearch = a.name.includes(search) || a.account.includes(search);
    return matchRole && matchSearch;
  });

  const togglePwd = (id: string) => {
    setVisiblePwds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const resetPwd = (name: string) => toast.success(`已重置 ${name} 的密码`);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">账号管理</h1>
          <p className="text-muted-foreground text-sm mt-1">管理教师与学生账号</p>
        </div>

        <div className="bg-white rounded-2xl border border-border p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索姓名或账号..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
          <div className="flex gap-2">
            {(['全部', '教师', '学生'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`h-9 px-4 rounded-xl text-sm font-medium transition-colors ${roleFilter === r ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:bg-muted/50'}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="bg-muted/50">
                <tr>
                  {['姓名', '账号', '密码', '角色', '状态', '操作'].map((h) => (
                    <th key={h} className="text-left px-4 h-11 text-muted-foreground text-sm font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 h-14">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">{a.name[0]}</div>
                        <span className="text-sm font-medium text-foreground whitespace-nowrap">{a.name}</span>
                      </div>
                    </td>
                    <td className="px-4 h-14 font-mono text-sm text-foreground whitespace-nowrap">{a.account}</td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm text-foreground">
                          {visiblePwds.has(a.id) ? a.password : '••••••••'}
                        </span>
                        <button type="button" onClick={() => togglePwd(a.id)} className="text-muted-foreground hover:text-foreground transition-colors">
                          {visiblePwds.has(a.id) ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${a.role === '教师' ? 'bg-violet-50 text-violet-700' : 'bg-blue-50 text-blue-700'}`}>
                        {a.role}
                      </span>
                    </td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${a.status === '正常' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{a.status}</span>
                    </td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <button type="button" onClick={() => resetPwd(a.name)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                        <RotateCcw size={14} />
                        重置密码
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

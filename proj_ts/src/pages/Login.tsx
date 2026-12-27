import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, User, ShieldCheck } from 'lucide-react';

type Role = 'teacher' | 'student' | 'admin';

const roleConfig: Record<Role, { icon: typeof GraduationCap; label: string; placeholder: string; route: string }> = {
  teacher: { icon: GraduationCap, label: '教师登录', placeholder: '请输入教师工号', route: '/teacher/dashboard' },
  student: { icon: User, label: '学生登录', placeholder: '请输入学号', route: '/student/home' },
  admin:   { icon: ShieldCheck, label: '管理员', placeholder: '请输入管理员账号', route: '/admin/dashboard' },
};

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('teacher');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigate(roleConfig[role].route);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      {/* 登录卡片 */}
      <div className="w-full max-w-md bg-white rounded-3xl border border-border p-8 shadow-sm">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0">协</div>
          <span className="font-bold text-foreground text-lg leading-tight">课程小组任务协同平台</span>
        </div>

        <h2 className="text-2xl font-bold text-foreground mb-1">欢迎登录</h2>
        <p className="text-muted-foreground text-sm mb-6">请选择身份并输入账号密码</p>

        {/* 三角色切换 */}
        <div className="flex gap-1.5 mb-5 p-1 bg-muted rounded-xl">
          {(Object.entries(roleConfig) as [Role, typeof roleConfig[Role]][]).map(([r, cfg]) => {
            const Icon = cfg.icon;
            return (
              <button
                key={r}
                type="button"
                onClick={() => { setRole(r); setAccount(''); setPassword(''); }}
                className={`flex-1 flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs font-medium transition-all ${
                  role === r ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon size={15} />
                {r === 'teacher' ? '教师' : r === 'student' ? '学生' : '管理员'}
              </button>
            );
          })}
        </div>

        {/* 角色说明 */}
        <div className={`mb-5 px-3 py-2 rounded-xl text-xs font-medium ${
          role === 'admin' ? 'bg-violet-50 text-violet-700' :
          role === 'teacher' ? 'bg-blue-50 text-blue-700' :
          'bg-emerald-50 text-emerald-700'
        }`}>
          {role === 'teacher' && '教师身份：可管理课程、小组、任务，进行课堂互动与数据分析'}
          {role === 'student' && '学生身份：可查看课程、完成任务、参与小组协作与课堂互动'}
          {role === 'admin' && '管理员身份：可管理所有教师和学生账号，配置系统参数'}
        </div>

        {/* 表单 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">账号</label>
            <input
              type="text"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder={roleConfig[role].placeholder}
              className="w-full h-11 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full h-11 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
              <input type="checkbox" className="rounded" />
              记住密码
            </label>
            <button type="button" className="text-primary hover:underline text-xs">忘记密码？</button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogin}
          disabled={loading}
          className="w-full h-11 mt-6 bg-primary text-primary-foreground rounded-xl font-semibold text-sm transition-colors hover:opacity-90 disabled:opacity-70"
        >
          {loading ? '登录中...' : '立即登录'}
        </button>

        <p className="text-center text-muted-foreground text-sm mt-4">
          还没有账号？{' '}
          <button type="button" className="text-primary hover:underline">联系管理员</button>
        </p>
      </div>
    </div>
  );
}

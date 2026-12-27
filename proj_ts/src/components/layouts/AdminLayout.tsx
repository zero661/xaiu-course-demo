import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, GraduationCap, Star, KeyRound, Settings,
  Menu, X, LogOut, ChevronRight,
} from 'lucide-react';
import { adminInfo } from '@/data/mockData';

const navItems = [
  { icon: LayoutDashboard, label: '工作台', path: '/admin/dashboard' },
  { icon: GraduationCap, label: '教师管理', path: '/admin/teachers' },
  { icon: Users, label: '学生管理', path: '/admin/students' },
  { icon: Star, label: '评教设置', path: '/admin/evaluation-settings' },
  { icon: KeyRound, label: '账号管理', path: '/admin/accounts' },
  { icon: Settings, label: '系统设置', path: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-border">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">管</div>
          <div className="min-w-0">
            <div className="font-bold text-foreground text-sm leading-tight truncate">管理员控制台</div>
            <div className="text-xs text-muted-foreground truncate">课程协同平台</div>
          </div>
        </div>
      </div>

      {/* 导航 */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              }`
            }
          >
            <Icon size={17} className="shrink-0" />
            <span className="flex-1 truncate">{label}</span>
            <ChevronRight size={14} className="shrink-0 opacity-40" />
          </NavLink>
        ))}
      </nav>

      {/* 用户信息 */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">
            {adminInfo.name[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-foreground truncate">{adminInfo.name}</div>
            <div className="text-xs text-muted-foreground truncate">{adminInfo.role}</div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
            title="退出登录"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* 桌面侧边栏 */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* 移动端遮罩侧边栏 */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* 主内容 */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* 移动端顶栏 */}
        <div className="lg:hidden flex items-center gap-3 px-4 h-14 border-b border-border bg-white sticky top-0 z-40">
          <button type="button" onClick={() => setSidebarOpen(true)} className="text-foreground">
            <Menu size={22} />
          </button>
          <span className="font-semibold text-foreground flex-1 truncate">管理员控制台</span>
          <button type="button" onClick={() => setSidebarOpen(false)} className="text-muted-foreground lg:hidden">
            {sidebarOpen && <X size={20} />}
          </button>
        </div>

        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

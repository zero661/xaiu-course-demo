import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, BarChart2, Zap,
  MessageSquare, Settings, LogOut, Menu,
} from 'lucide-react';

const menuItems = [
  { label: '工作台', path: '/teacher/dashboard', icon: LayoutDashboard },
  { label: '课程管理', path: '/teacher/courses', icon: BookOpen },
  { label: '监控分析', path: '/teacher/monitor', icon: BarChart2 },
  { label: '课堂互动', path: '/teacher/interaction', icon: Zap },
  { label: '评教管理', path: '/teacher/evaluation', icon: MessageSquare },
  { label: '系统设置', path: '/teacher/settings', icon: Settings },
];

interface TeacherLayoutProps {
  children: React.ReactNode;
}

export default function TeacherLayout({ children }: TeacherLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => navigate('/login');
  const Sidebar = () => (
    <aside className="w-60 shrink-0 bg-white border-r border-border flex flex-col h-full overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-border">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0">
          协
        </div>
        <div>
          <div className="font-bold text-foreground text-base leading-tight">协同平台</div>
          <div className="text-muted-foreground text-xs mt-0.5">Teacher Dashboard</div>
        </div>
      </div>
      {/* 菜单 */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path || (item.path !== '/teacher/dashboard' && location.pathname.startsWith(item.path));
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => { navigate(item.path); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 h-11 rounded-xl text-sm transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </nav>
      {/* 用户信息 */}
      <div className="px-3 py-4 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold shrink-0">张</div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-foreground truncate">张伟</div>
            <div className="text-xs text-muted-foreground truncate">副教授</div>
          </div>
          <button type="button" onClick={handleLogout} className="text-muted-foreground hover:text-destructive transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* 桌面侧边栏：固定高度，独立滚动 */}
      <div className="hidden lg:flex lg:shrink-0">
        <Sidebar />
      </div>
      {/* 移动端侧边栏遮罩 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0">
            <Sidebar />
          </div>
        </div>
      )}
      {/* 主内容区：flex-1 + min-w-0 防止被右侧内容撑开，overflow-y-auto 独立滚动 */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* 移动端顶部栏 */}
        <div className="lg:hidden shrink-0 flex items-center gap-3 px-4 py-3 bg-white border-b border-border">
          <button type="button" onClick={() => setMobileOpen(true)} className="text-foreground">
            <Menu size={22} />
          </button>
          <span className="font-bold text-foreground">协同平台</span>
        </div>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

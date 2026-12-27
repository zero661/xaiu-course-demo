import { useNavigate, useLocation } from 'react-router-dom';
import { Home, BookOpen, CheckSquare, Zap, ChevronLeft } from 'lucide-react';

const tabItems = [
  { label: '首页', path: '/student/home', icon: Home },
  { label: '课程', path: '/student/courses', icon: BookOpen },
  { label: '任务', path: '/student/tasks', icon: CheckSquare },
  { label: '互动', path: '/student/interaction', icon: Zap },
];

interface StudentLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
}

export default function StudentLayout({ children, title, showBack }: StudentLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto w-full relative">
      {/* 顶部栏 */}
      <div className="sticky top-0 z-10 bg-white border-b border-border px-4 py-3 flex items-center gap-3">
        {showBack && (
          <button type="button" onClick={() => navigate(-1)} className="text-foreground mr-1">
            <ChevronLeft size={22} />
          </button>
        )}
        <span className="font-bold text-foreground text-base flex-1 min-w-0 truncate">
          {title || '协同平台'}
        </span>
        <button type="button" onClick={() => navigate('/student/profile')} className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold shrink-0 hover:opacity-80 transition-opacity">
          李
        </button>
      </div>
      {/* 内容区 */}
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>
      {/* 底部 TabBar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-border z-20">
        <div className="flex">
          {tabItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-colors ${
                  active ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <Icon size={22} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

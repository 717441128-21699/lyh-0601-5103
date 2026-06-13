import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  CalendarDays,
  QrCode,
  Ban,
  AlertTriangle,
  FileText,
  BarChart3,
  Clock,
  Users,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { to: '/', label: '首页', icon: <Home className="w-5 h-5" /> },
  { to: '/appointments', label: '预约管理', icon: <CalendarDays className="w-5 h-5" /> },
  { to: '/checkin', label: '签到控制台', icon: <QrCode className="w-5 h-5" /> },
  { to: '/blacklist', label: '黑名单', icon: <Ban className="w-5 h-5" /> },
  { to: '/alerts', label: '告警工单', icon: <AlertTriangle className="w-5 h-5" /> },
  { to: '/daily-report', label: '日报', icon: <FileText className="w-5 h-5" /> },
  { to: '/monthly-report', label: '月报', icon: <BarChart3 className="w-5 h-5" /> },
  { to: '/history', label: '历史记录', icon: <Clock className="w-5 h-5" /> },
  { to: '/employees', label: '员工管理', icon: <Users className="w-5 h-5" /> },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ collapsed: externalCollapsed, onToggle }: SidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const collapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-white dark:bg-primary-800 border-r border-gray-200 dark:border-primary-700 transition-all duration-300',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-primary-700 flex-shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <span className="font-bold text-lg text-primary-700 dark:text-white whitespace-nowrap">
              访客管理
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    isActive ? 'sidebar-link-active' : 'sidebar-link',
                    collapsed && 'justify-center px-2'
                  )
                }
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-3 border-t border-gray-200 dark:border-primary-700 flex-shrink-0">
        <button
          onClick={handleToggle}
          className={cn(
            'w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-700 transition-all',
            collapsed && 'justify-center px-2'
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span>收起菜单</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

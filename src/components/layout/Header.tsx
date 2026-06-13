import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  ChevronRight,
  Bell,
  Moon,
  Sun,
  User,
  LogOut,
  Shield,
  Menu,
  ChevronsUpDown,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

const roleLabels: Record<UserRole, string> = {
  admin: '系统管理员',
  reception: '前台接待',
  security: '安保人员',
  employee: '员工',
  visitor: '访客',
};

const roleOptions: UserRole[] = ['admin', 'reception', 'security', 'employee'];

const routeTitles: Record<string, string> = {
  '/': '首页',
  '/appointments': '预约管理',
  '/checkin': '签到控制台',
  '/blacklist': '黑名单管理',
  '/alerts': '告警工单',
  '/daily-report': '日报',
  '/monthly-report': '月报',
  '/history': '历史记录',
  '/employees': '员工管理',
};

interface HeaderProps {
  onMenuClick?: () => void;
  showMenuButton?: boolean;
}

export function Header({ onMenuClick, showMenuButton = false }: HeaderProps) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { currentUser, role, login, logout } = useAuthStore();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const currentPath = location.pathname;
  const pageTitle = routeTitles[currentPath] || '页面';

  const handleRoleSwitch = async (newRole: UserRole) => {
    await login(newRole);
    setShowRoleMenu(false);
  };

  const mockNotifications = [
    { id: '1', title: '新预约提醒', content: '张三提交了新的预约申请', time: '5分钟前', unread: true },
    { id: '2', title: '黑名单匹配', content: '签到访客匹配到黑名单', time: '15分钟前', unread: true },
    { id: '3', title: '系统通知', content: '日报已生成完毕', time: '1小时前', unread: false },
  ];

  const unreadCount = mockNotifications.filter((n) => n.unread).length;

  return (
    <header className="h-16 bg-white dark:bg-primary-800 border-b border-gray-200 dark:border-primary-700 flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        {showMenuButton && (
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-700 text-gray-600 dark:text-gray-300"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <nav className="hidden sm:flex items-center gap-2 text-sm">
          <Link
            to="/"
            className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-white transition-colors"
          >
            首页
          </Link>
          {currentPath !== '/' && (
            <>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="text-primary-700 dark:text-white font-medium">{pageTitle}</span>
            </>
          )}
        </nav>
        <h1 className="sm:hidden text-lg font-semibold text-primary-700 dark:text-white">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="relative">
          <button
            onClick={() => {
              setShowRoleMenu(!showRoleMenu);
              setShowUserMenu(false);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-primary-700 dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-700 transition-colors"
          >
            <Shield className="w-4 h-4" />
            <span className="hidden sm:inline">{role ? roleLabels[role] : '未登录'}</span>
            <ChevronsUpDown className="w-3 h-3 text-gray-400" />
          </button>
          {showRoleMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-primary-800 rounded-lg shadow-lg border border-gray-200 dark:border-primary-700 py-1 z-50">
              {roleOptions.map((roleOption) => (
                <button
                  key={roleOption}
                  onClick={() => handleRoleSwitch(roleOption)}
                  className={cn(
                    'w-full text-left px-4 py-2 text-sm transition-colors',
                    role === roleOption
                      ? 'bg-primary-50 dark:bg-primary-700 text-primary-700 dark:text-white font-medium'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-primary-700'
                  )}
                >
                  {roleLabels[roleOption]}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-700 transition-colors"
          title={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowRoleMenu(false);
              setShowUserMenu(false);
            }}
            className="relative p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-700 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-primary-800 rounded-lg shadow-lg border border-gray-200 dark:border-primary-700 z-50">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-primary-700">
                <h3 className="font-semibold text-primary-700 dark:text-white">通知</h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {mockNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      'px-4 py-3 border-b border-gray-100 dark:border-primary-700 last:border-b-0 cursor-pointer hover:bg-gray-50 dark:hover:bg-primary-700/50',
                      notification.unread && 'bg-primary-50/50 dark:bg-primary-700/30'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-primary-700 dark:text-white">
                        {notification.title}
                      </p>
                      {notification.unread && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {notification.content}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {notification.time}
                    </p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-gray-200 dark:border-primary-700">
                <button className="w-full text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                  查看全部
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowRoleMenu(false);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-700 transition-colors"
          >
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-primary-700 dark:text-white">
                {currentUser?.name || '未登录'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {currentUser?.departmentName || ''}
              </p>
            </div>
          </button>
          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-primary-800 rounded-lg shadow-lg border border-gray-200 dark:border-primary-700 py-1 z-50">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-primary-700">
                <p className="text-sm font-medium text-primary-700 dark:text-white">
                  {currentUser?.name || '未登录'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {currentUser?.email || ''}
                </p>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;

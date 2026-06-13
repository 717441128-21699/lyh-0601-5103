import { useState, type ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ToastProvider } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

export function AdminLayout({ children }: { children?: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-surface-light dark:bg-primary-900 flex">
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="relative h-full">
            <Sidebar />
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden absolute top-4 right-4 p-1 z-10"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={18} />
            </Button>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <Header
            showMenuButton
            onMenuClick={() => setSidebarOpen(true)}
          />
          <main className="flex-1 p-4 lg:p-6 overflow-auto">
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}

export default AdminLayout;

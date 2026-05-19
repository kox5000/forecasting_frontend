'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import {
  BarChart3,
  ShoppingCart,
  Package,
  Brain,
  LogOut,
  Home,
} from 'lucide-react';
import { useState } from 'react';

export function DashboardSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { icon: Home, label: 'Dashboard', href: '/dashboard' },
    { icon: BarChart3, label: 'Analytics', href: '/dashboard/analytics' },
    { icon: ShoppingCart, label: 'Sales', href: '/dashboard/sales' },
    { icon: Package, label: 'Products', href: '/dashboard/products' },
    { icon: Brain, label: 'AI Insights', href: '/dashboard/ai' },
  ];

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-50 ">
        <div className="text-lg font-bold text-foreground">Forecast</div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-2 hover:bg-secondary rounded-md"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={isMobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
            />
          </svg>
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          isMobileOpen ? 'block' : 'hidden'
        } lg:block fixed lg:relative top-16 lg:top-0 left-0 right-0 lg:right-auto w-full lg:w-64 h-[calc(100vh-64px)] lg:h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all z-40`}
      >
        {/* Logo */}
        <div className="hidden lg:flex items-center gap-2 p-6 border-b border-sidebar-border">
          <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-sidebar-foreground">Forecast</span>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-sidebar-border w-screen lg:w-full">
          <p className="text-sm text-sidebar-foreground font-medium">{user?.name}</p>
          <p className="text-xs text-sidebar-accent-foreground opacity-70 ">{user?.email}</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto w-screen lg:w-full">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                }`}
                onClick={() => setIsMobileOpen(false)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-sidebar-border w-screen lg:w-full">
          <Button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-destructive text-destructive-foreground hover:opacity-90"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>
    </>
  );
}

'use client';

import {
  LayoutDashboard,
  Users,
  Archive,
  Trash2,
  Plus,
  HelpCircle,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  onLogout: () => void;
}

export default function Sidebar({ onLogout }: SidebarProps) {
  const navItems = [
    { icon: LayoutDashboard, label: 'My Tasks', active: true },
    { icon: Users, label: 'Shared' },
    { icon: Archive, label: 'Archived' },
    { icon: Trash2, label: 'Trash' },
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 bg-surface-container-low flex-col py-6 hidden lg:flex mt-16 z-40">
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-lg font-bold text-primary font-headline">Task Sanctuary</span>
        </div>
        <p className="font-headline uppercase tracking-widest text-[11px] text-on-surface-variant">Deep Work Mode</p>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <a
            key={item.label}
            href="#"
            className={cn(
              "flex items-center gap-3 px-6 py-3 transition-all duration-200 font-headline",
              item.active
                ? "bg-surface-container-lowest text-primary rounded-r-full shadow-editorial font-bold tracking-tight"
                : "text-on-surface-variant font-medium hover:translate-x-1 hover:bg-surface-container-high"
            )}
          >
            <item.icon className="w-4 h-4" />
            <span className="text-[13px] uppercase tracking-widest">{item.label}</span>
          </a>
        ))}
      </nav>

      <div className="px-6 mt-auto space-y-4">
        <button className="w-full py-3 bg-gradient-to-r from-primary to-primary-container text-white rounded-full font-bold text-sm tracking-tight flex items-center justify-center gap-2 shadow-editorial active:scale-95 transition-transform">
          <Plus className="w-4 h-4" />
          New Project
        </button>

        <div className="pt-6 border-t border-outline-variant/20">
          <a href="#" className="flex items-center gap-3 px-2 py-2 text-on-surface-variant text-[11px] uppercase tracking-widest hover:text-primary transition-colors">
            <HelpCircle className="w-4 h-4" />
            Help
          </a>
          <button
            id="logout-btn"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-2 py-2 text-on-surface-variant text-[11px] uppercase tracking-widest hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}

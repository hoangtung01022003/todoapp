'use client';

import KanbanBoard from '../components/KanbanBoard';
import { useAuth } from '@/lib/auth-context';
import { Loader2 } from 'lucide-react';

/**
 * /dashboard — Protected page.
 * 
 * Middleware ensures only authenticated users can access this page.
 * If not authenticated, the user is redirected to / (login).
 */
export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-on-surface-variant font-headline text-sm uppercase tracking-widest">
            Đang tải...
          </p>
        </div>
      </div>
    );
  }

  return <KanbanBoard />;
}

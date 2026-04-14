'use client';

import { useState } from 'react';
import { LayoutDashboard, Sparkles, Building2, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const { signInWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await signInWithGoogle();
    } catch (err) {
      setError('Đăng nhập thất bại. Vui lòng thử lại.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-surface">
      {/* Decorative Ambient Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-priority-low/10 blur-[100px] pointer-events-none" />

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-surface-container-lowest rounded-xl shadow-editorial-lg p-8 md:p-12 border border-outline-variant/10 flex flex-col items-center">
          {/* Brand Identity */}
          <div className="mb-10 text-center flex flex-col items-center">
            <div className="w-14 h-14 bg-gradient-to-br from-primary to-primary-container rounded-xl flex items-center justify-center mb-6 shadow-lg">
              <LayoutDashboard className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-primary tracking-tight mb-2 font-headline">
              Personal Task Kanban
            </h1>
            <p className="text-on-surface-variant text-sm font-medium tracking-wide font-headline">
              YOUR WORKSPACE SANCTUARY
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="w-full mb-6 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm text-center font-medium">
              {error}
            </div>
          )}

          {/* Google Sign-in Button */}
          <div className="w-full space-y-6">
            <button
              id="google-login-btn"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-semibold py-4 px-6 rounded-full flex items-center justify-center gap-4 transition-all duration-300 active:scale-[0.98] group disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
              )}
              <span className="text-sm">
                {isLoading ? 'Đang chuyển hướng...' : 'Đăng nhập bằng Google'}
              </span>
            </button>

            <div className="pt-4 text-center">
              <p className="text-on-surface-variant text-xs font-headline uppercase tracking-widest leading-relaxed">
                Secure Enterprise Encryption Enabled
              </p>
            </div>
          </div>

          {/* Info Cards */}
          <div className="mt-12 w-full grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1 items-start group hover:bg-surface-container transition-colors cursor-pointer">
              <Sparkles className="w-5 h-5 text-primary-container" />
              <span className="text-[10px] font-bold text-primary tracking-widest uppercase mt-2 font-headline">Personal</span>
              <span className="text-xs text-on-surface-variant font-medium">Free for individuals</span>
            </div>
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1 items-start group hover:bg-surface-container transition-colors cursor-pointer">
              <Building2 className="w-5 h-5 text-priority-low" />
              <span className="text-[10px] font-bold text-primary tracking-widest uppercase mt-2 font-headline">Teams</span>
              <span className="text-xs text-on-surface-variant font-medium">Shared workspaces</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 flex flex-col items-center gap-4">
          <nav className="flex gap-6">
            <a className="text-xs font-medium text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy Policy</a>
            <a className="text-xs font-medium text-on-surface-variant hover:text-primary transition-colors" href="#">Terms of Service</a>
            <a className="text-xs font-medium text-on-surface-variant hover:text-primary transition-colors" href="#">Help Center</a>
          </nav>
          <p className="text-[10px] text-on-surface-variant font-medium opacity-60 font-headline">
            © 2026 Personal Task Kanban. All rights reserved.
          </p>
        </footer>
      </motion.main>

      {/* Visual Anchor: Contextual Decoration */}
      <div className="hidden lg:block absolute left-12 bottom-12 max-w-[200px]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-priority-medium" />
            <span className="text-[11px] font-bold tracking-widest uppercase text-on-surface-variant font-headline">System Health</span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/10">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] text-on-surface-variant">Global Sync</span>
              <span className="text-[10px] font-bold text-primary">99.9%</span>
            </div>
            <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div className="h-full w-[99%] bg-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

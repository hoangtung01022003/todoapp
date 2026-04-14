'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase-browser';
import type { User, AuthError } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * AuthProvider — wraps the app and provides user state + auth methods.
 * Listens to Supabase onAuthStateChange to keep user state in sync.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
      } catch (error) {
        console.error('Error getting initial session:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  /**
   * Helper to get the correct base URL for redirects.
   */
  const getURL = () => {
    let url =
      process?.env?.NEXT_PUBLIC_SITE_URL ?? // Set this in Vercel environment variables
      window.location.origin;
    
    // Ensure it's absolute and doesn't end with a slash
    url = url.charAt(url.length - 1) === '/' ? url.slice(0, -1) : url;
    return `${url}/auth/callback`;
  };

  /**
   * Sign in with Google OAuth.
   */
  const signInWithGoogle = async () => {
    const redirectTo = getURL();
    console.log('Supabase Redirect URL:', redirectTo);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
      },
    });

    if (error) {
      console.error('Google sign-in error:', error.message);
      throw error;
    }
  };

  /**
   * Sign out the current user and redirect to login page.
   */
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Sign-out error:', error.message);
      throw error;
    }

    // Router redirect happens automatically via middleware
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access auth context.
 * Must be used inside an AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

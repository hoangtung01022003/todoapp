'use client';

import LoginPage from './components/LoginPage';

/**
 * Root page (/) — Login page.
 * 
 * If the user is already authenticated, middleware will redirect
 * them to /dashboard automatically.
 */
export default function Home() {
  return <LoginPage />;
}

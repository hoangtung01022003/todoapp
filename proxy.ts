import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase-proxy';

/**
 * Next.js Proxy — replaces middleware in Next.js 16+.
 * Refreshes Supabase auth session and enforces route protection.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon)
     * - Public assets (svg, png, jpg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

/**
 * GET /auth/callback
 * 
 * Handles the OAuth redirect from Google.
 * Exchanges the authorization code for a session, then redirects to /dashboard.
 * 
 * This route is called automatically by Supabase after Google authentication.
 */
export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Determine the absolute URL for redirection
      const protocol = requestUrl.protocol; // http: or https:
      const host = request.headers.get('x-forwarded-host') || requestUrl.host;
      
      // On Vercel, x-forwarded-host is common. In local, requestUrl.host is used.
      // We ensure it's https if on a forwarded host (production)
      const baseUrl = host.includes('localhost') ? `${protocol}//${host}` : `https://${host}`;
      
      return NextResponse.redirect(`${baseUrl}${next}`);
    }
  }

  // Fallback to login with error
  const host = request.headers.get('x-forwarded-host') || requestUrl.host;
  const baseUrl = host.includes('localhost') ? `${requestUrl.protocol}//${host}` : `https://${host}`;
  return NextResponse.redirect(`${baseUrl}/?error=auth_callback_error`);
}

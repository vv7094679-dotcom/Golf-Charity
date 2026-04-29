import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If env vars are missing, let the request through (don't crash)
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next({ request });
  }

  try {
    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        cookies: {
          getAll() { return request.cookies.getAll(); },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    // If auth check fails (network error, invalid config, etc.), let request through
    if (authError) {
      return supabaseResponse;
    }

    const pathname = request.nextUrl.pathname;

    // Protected routes requiring auth
    const protectedRoutes  = ['/dashboard', '/scores', '/draws', '/charity', '/settings'];
    const adminRoutes      = ['/admin'];
    const authRoutes       = ['/login', '/signup', '/forgot-password', '/reset-password'];

    const isProtected = protectedRoutes.some(r => pathname.startsWith(r));
    const isAdmin     = adminRoutes.some(r => pathname.startsWith(r));
    const isAuth      = authRoutes.some(r => pathname.startsWith(r));

    if ((isProtected || isAdmin) && !user) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }

    if (isAdmin && user) {
      // Allow if user has admin metadata
      const isAdminUser = user.user_metadata?.role === 'admin';
      if (!isAdminUser) {
        const url = request.nextUrl.clone();
        url.pathname = '/dashboard';
        return NextResponse.redirect(url);
      }
    }

    // Subscription check for feature access
    if (isProtected && user) {
      const featureRoutes = ['/dashboard/scores', '/dashboard/draws', '/dashboard/charity'];
      const isFeatureAccess = featureRoutes.some(r => pathname.startsWith(r));
      
      if (isFeatureAccess) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('subscription_status')
            .eq('id', user.id)
            .single();
            
          if (profile?.subscription_status !== 'active') {
            const url = request.nextUrl.clone();
            url.pathname = '/dashboard';
            return NextResponse.redirect(url);
          }
        } catch {
          // If DB query fails, let the request through
          // Page-level checks can handle subscription validation
        }
      }
    }

    if (isAuth && user) {
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  } catch {
    // If anything unexpected fails, let the request through
    // rather than returning a 500 error
    return NextResponse.next({ request });
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/stripe/webhook).*)'],
};

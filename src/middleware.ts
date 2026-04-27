import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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

  const { data: { user } } = await supabase.auth.getUser();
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
    // Check admin role in profiles metadata
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .single();

    // Allow if user has admin metadata
    const isAdminUser = user.user_metadata?.role === 'admin';
    if (!isAdminUser) {
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // Real-time subscription check for feature access
  if (isProtected && user) {
    const featureRoutes = ['/dashboard/scores', '/dashboard/draws', '/dashboard/charity'];
    const isFeatureAccess = featureRoutes.some(r => pathname.startsWith(r));
    
    if (isFeatureAccess) {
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
    }
  }

  if (isAuth && user) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/stripe/webhook).*)'],
};

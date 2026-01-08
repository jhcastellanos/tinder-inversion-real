import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/auth';

export async function middleware(request: NextRequest) {
  const session = await auth();
  const path = request.nextUrl.pathname;

  // Public routes
  const publicRoutes = ['/', '/api/auth'];
  const isPublicRoute = publicRoutes.some(route => path.startsWith(route));

  // Not authenticated - redirect to home
  if (!session?.user && !isPublicRoute) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Authenticated but profile incomplete - redirect to onboarding
  if (
    session?.user &&
    !session.user.profileComplete &&
    path !== '/onboarding' &&
    !path.startsWith('/api')
  ) {
    return NextResponse.redirect(new URL('/onboarding', request.url));
  }

  // Authenticated with complete profile trying to access onboarding - redirect to feed
  if (
    session?.user &&
    session.user.profileComplete &&
    path === '/onboarding'
  ) {
    return NextResponse.redirect(new URL('/feed', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|uploads).*)',
  ],
};

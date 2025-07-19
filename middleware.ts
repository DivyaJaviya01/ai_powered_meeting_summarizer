import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const publicPaths = ['/login', '/signup', '/admin/login', '/logout'];
  const isPublic = publicPaths.some((path) => pathname.startsWith(path)) ||
    pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname === '/favicon.ico';

  // Read cookies
  const userToken = request.cookies.get('token')?.value;
  const adminToken = request.cookies.get('admin_token')?.value;
  const userPayload = verifyToken(userToken);
  const adminPayload = verifyToken(adminToken);

  // Admin route handling
  if (pathname.startsWith('/admin')) {
    // Allow /admin/login
    if (pathname.startsWith('/admin/login')) {
      if (adminPayload?.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      return NextResponse.next();
    }
    // Other admin pages require admin_token
    if (adminPayload?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    return NextResponse.next();
  }

  // Non-admin protected routes
  if (!isPublic) {
    if (!userPayload) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|favicon.ico).*)'],
};

export async function HEAD(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value;
  const payload = verifyToken(token);
  return payload?.role === 'ADMIN'
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
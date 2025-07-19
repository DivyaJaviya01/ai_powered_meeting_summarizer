import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Exclude public routes and static assets
  const publicPaths = ['/login', '/signup', '/admin/login', '/logout'];
  const isPublic = publicPaths.some((path) => pathname.startsWith(path)) ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico';

  if (isPublic) {
    return NextResponse.next();
  }

  // All other /admin pages require admin role
  const isAdminRoute = pathname.startsWith('/admin');

  // Check for JWT token in cookies
  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { role?: string };
    if (isAdminRoute && decoded.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  } catch (err) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: [
    '/((?!login|signup|api|_next|favicon.ico).*)',
  ],
};
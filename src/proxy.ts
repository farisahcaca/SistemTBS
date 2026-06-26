import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = process.env.JWT_SECRET || 'sistem-tbs-super-secret-key-2026';
const key = new TextEncoder().encode(secretKey);

// Daftar path yang tidak perlu proteksi
const publicPaths = ['/login', '/register', '/api/auth/login', '/api/auth/register', '/api/auth/logout'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Izinkan akses ke path publik atau assets Next.js
  if (
    publicPaths.includes(pathname) ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico')
  ) {
    // Jika user sudah login, jangan izinkan akses ke /login atau /register
    if (pathname === '/login' || pathname === '/register') {
      const session = request.cookies.get('session')?.value;
      if (session) {
        try {
          await jwtVerify(session, key, { algorithms: ['HS256'] });
          return NextResponse.redirect(new URL('/', request.url));
        } catch (err) {
          // Token tidak valid, biarkan akses ke login
        }
      }
    }
    return NextResponse.next();
  }

  // Cek token dari cookie
  const session = request.cookies.get('session')?.value;

  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    // Verifikasi token
    await jwtVerify(session, key, { algorithms: ['HS256'] });
    return NextResponse.next();
  } catch (error) {
    // Token tidak valid atau expired
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('session');
    return response;
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

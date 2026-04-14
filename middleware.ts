// middleware.ts
import { NextResponse, type NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Public paths that don't need auth check
  if (pathname === '/login' || pathname === '/') {
    // If user has a session cookie, redirect away from login
    const isAuthenticated = hasAuthCookie(request)
    if (isAuthenticated && pathname === '/login') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
    return NextResponse.next()
  }

  // All other paths require authentication
  if (!hasAuthCookie(request)) {
    const loginUrl = new URL('/login', request.url)
    // Preserve the intended destination
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

function hasAuthCookie(request: NextRequest): boolean {
  // Supabase SSR stores auth in cookies with various naming patterns
  const cookies = request.cookies.getAll()
  return cookies.some(
    c =>
      c.name.includes('auth-token') ||
      c.name.startsWith('sb-') ||
      c.name === 'supabase-auth-token'
  )
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public files with extensions
     */
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

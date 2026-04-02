import { NextResponse } from 'next/server'

export function middleware(request) {
    const { pathname, origin } = request.nextUrl
    const token = request.cookies.get('user_id')?.value

    const protectedRoutes = ['/my-account', '/save-payment', '/product/trek-components/checkout']

    // If user tries to access a protected route without token
    if (protectedRoutes.some(route => pathname.startsWith(route)) && !token) {
        // Redirect to /log-in WITHOUT redirect param
        return NextResponse.redirect(new URL('/log-in', origin))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/my-account/:path*', '/save-payment/:path*', '/checkout/:path*', '/product/:path*/checkout:path*'],
}
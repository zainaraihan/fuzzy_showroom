import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
                    supabaseResponse = NextResponse.next({
                        request,
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // Mengambil data user
    const { data: { user } } = await supabase.auth.getUser()

    const url = request.nextUrl.clone()

    // Aturan 1: Orang asing masuk dashboard -> Usir ke login
    if (request.nextUrl.pathname.startsWith('/dashboard') && !user) {
        console.log("Tindakan: Akses ditolak, melempar ke /login")
        url.pathname = '/login'
        url.searchParams.set('message', 'Akses ditolak. Silakan login.')
        return NextResponse.redirect(url)
    }

    // Aturan 2: Orang sudah login masuk /login -> Bawa ke dashboard
    if (request.nextUrl.pathname === '/login' && user) {
        console.log("Tindakan: Sudah login, mengarahkan ke /dashboard")
        url.pathname = '/dashboard'
        return NextResponse.redirect(url)
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
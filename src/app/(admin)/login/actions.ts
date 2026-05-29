'use server'

import { redirect } from 'next/navigation'
// Gunakan relative path yang sudah berhasil tadi
import { createClient } from '../../../../lib/supabase/server'

export async function login(formData: FormData) {
    // TAMBAHKAN 'await' DI SINI 👇
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return redirect('/login?message=Email atau password salah')
    }

    return redirect('/dashboard')
}
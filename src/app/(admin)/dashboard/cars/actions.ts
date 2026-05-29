// app/(admin)/dashboard/cars/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function ubahStatusMobil(idMobil: string, statusBaru: string) {
    const supabase = await createClient();

    const updateData: any = {
        status: statusBaru,
    };

    // Jika statusnya terjual, catat tanggal hari ini. Jika dikembalikan, hapus tanggalnya.
    if (statusBaru === 'terjual') {
        updateData.tanggal_terjual = new Date().toISOString();
    } else if (statusBaru === 'tersedia' || statusBaru === 'tunda') {
        updateData.tanggal_terjual = null;
    }

    const { error } = await supabase
        .from('mobil')
        .update(updateData)
        .eq('id_mobil', idMobil);

    if (error) {
        console.error("Gagal mengubah status:", error);
        throw new Error(error.message);
    }

    // Refresh halaman dashboard secara otomatis
    revalidatePath('/dashboard/cars');
}
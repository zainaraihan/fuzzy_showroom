// app/(admin)/dashboard/cars/tambah/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function simpanMobil(formData: FormData) {
    const supabase = await createClient();

    // 1. Ambil array foto dari hidden input
    const fotoRaw = formData.get("foto_array") as string;
    const arrayFoto: string[] = JSON.parse(fotoRaw || "[]");


    const coverUrl = arrayFoto.length > 0 ? arrayFoto[0] : null;

    // 2. Insert ke tabel 'mobil'
    const { data: carData, error: carError } = await supabase
        .from("mobil")
        .insert([
            {
                nama_mobil: formData.get("car_name"),
                tahun_produksi_mobil: parseInt(formData.get("prod_year") as string),
                gambar_url_mobil: coverUrl,        // Masuk ke kolom text (Cover)
                foto_detail_mobil: arrayFoto,       // Masuk ke kolom jsonb (Semua foto)
            }
        ])
        .select()
        .single();

    if (carError) {
        console.error("Gagal simpan mobil:", carError);
        throw new Error(carError.message);
    }

    // 3. Insert ke tabel 'mobil_spesifikasi'
    if (carData) {
        const { error: specError } = await supabase
            .from("mobil_spesifikasi")
            .insert([
                {
                    id_mobil: carData.id_mobil,
                    cc: parseInt(formData.get("engine_cc") as string),
                    transmisi: formData.get("transmission_type") as string,
                    bbm: formData.get("fuel_category") as string,
                    deskripsi: formData.get("description_text") as string,
                    jarak_tempuh: parseInt(formData.get("jarak_tempuh") as string),
                    tempat_duduk: parseInt(formData.get("tempat_duduk") as string),
                    warna: formData.get("warna") as string,
                    tipe_registrasi: formData.get("tipe_registrasi") as string,
                    tanggal_registrasi: formData.get("tanggal_registrasi") || null,
                    masa_stnk: formData.get("masa_stnk") || null,
                    buku_servis: formData.get("buku_servis") === "true",
                }
            ]);

        if (specError) {
            // Cleanup jika gagal insert spesifikasi
            await supabase.from("mobil").delete().eq("id_mobil", carData.id_mobil);
            throw new Error(specError.message);
        }
    }

    redirect("/dashboard/cars");
}
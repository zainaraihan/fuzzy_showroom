// app/(admin)/dashboard/cars/edit/[id]/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function updateMobil(idMobil: string, formData: FormData) {
    const supabase = await createClient();

    // 1. Ambil array foto terbaru dari hidden input
    const fotoRaw = formData.get("foto_array") as string;
    const arrayFoto: string[] = JSON.parse(fotoRaw || "[]");

    // Foto index 0 otomatis jadi cover
    const coverUrl = arrayFoto.length > 0 ? arrayFoto[0] : null;

    // 2. UPDATE ke tabel 'mobil'
    const { error: carError } = await supabase
        .from("mobil")
        .update({
            nama_mobil: formData.get("car_name"),
            tahun_produksi_mobil: parseInt(formData.get("prod_year") as string),
            gambar_url_mobil: coverUrl,        // Update Cover
            foto_detail_mobil: arrayFoto,       // Update Array JSON Foto
        })
        .eq("id_mobil", idMobil);

    if (carError) {
        console.error("Gagal update tabel mobil:", carError);
        throw new Error(carError.message);
    }

    // 3. UPDATE ke tabel 'mobil_spesifikasi'
    const { error: specError } = await supabase
        .from("mobil_spesifikasi")
        .update({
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
        })
        .eq("id_mobil", idMobil);

    if (specError) {
        console.error("Gagal update tabel spesifikasi:", specError);
        throw new Error(specError.message);
    }

    // Arahkan kembali ke dashboard setelah sukses update
    redirect("/dashboard/cars");
}
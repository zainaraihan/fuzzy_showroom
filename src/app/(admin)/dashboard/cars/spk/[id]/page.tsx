import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import SPKFormClient from "./spk-form-client";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function PenilaianSPKPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    const supabase = await createClient();

    // Ambil data mobil asli dari Supabase
    const { data: car, error } = await supabase
        .from('mobil')
        .select(`
            id_mobil,
            nama_mobil,
            tahun_produksi_mobil,
            gambar_url_mobil,
            foto_detail_mobil,
            mobil_spesifikasi (
                cc,
                transmisi,
                deskripsi
            ),
            fuzzy_tsukamoto (
                *
            )
        `)
        .eq('id_mobil', resolvedParams.id)
        .single();

    if (error || !car) {
        notFound();
    }

    const spek = car.mobil_spesifikasi?.[0] || {};
    const spk = Array.isArray(car.fuzzy_tsukamoto) ? car.fuzzy_tsukamoto[0] : car.fuzzy_tsukamoto || null;

    // Parsing gambar detail seperti sebelumnya
    let fotoArray: string[] = [];
    if (Array.isArray(car.foto_detail_mobil)) {
        fotoArray = car.foto_detail_mobil;
    } else if (typeof car.foto_detail_mobil === 'string') {
        try {
            fotoArray = JSON.parse(car.foto_detail_mobil);
            if (!Array.isArray(fotoArray)) fotoArray = [car.foto_detail_mobil];
        } catch {
            fotoArray = [car.foto_detail_mobil];
        }
    }

    // Fallback jika tidak ada foto detail, gunakan foto cover
    if (fotoArray.length === 0) fotoArray = [car.gambar_url_mobil];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <Link href="/dashboard/cars" className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary mb-2 transition-colors">
                        <ArrowLeft size={14} /> Kembali ke Daftar Mobil
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-800">Penilaian Kualitas (SPK)</h1>
                    <p className="text-slate-500 text-xs mt-1">Metode: Fuzzy Tsukamoto</p>
                </div>
            </div>

            <Card className="border-none shadow-sm overflow-hidden py-0">
                <div className="flex flex-col md:flex-row justify-between ">
                    <div className="p-6">
                        <img src={fotoArray[0]} alt="Detail" className="w-48 h-32 object-cover rounded-sm border border-slate-200 shadow-sm" />
                    </div>
                    <CardContent className="p-6 flex-1 bg-white">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">{car.nama_mobil}</h2>
                                <p className="text-slate-500 text-sm">{car.tahun_produksi_mobil} | {spek.cc || "-"} CC | {spek.transmisi || "-"}</p>
                            </div>
                            <div className="text-left">
                                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1 text-center">Status Saat Ini</span>

                                {/* PERBAIKAN DI BARIS INI: Menambahkan tanda tanya (?) pada setiap pemanggilan spk */}
                                <div className={`px-3 py-1 rounded-full text-xs font-semibold border text-center ${spk?.grade_akhir === "A" ? 'bg-green-100 text-green-700 border-green-200' :
                                        spk?.grade_akhir === "B" ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                            spk?.grade_akhir === "C" ? 'bg-amber-100 text-amber-700 border-amber-200' :
                                                'bg-slate-100 text-slate-600 border-slate-200'
                                    }`}>
                                    {spk?.grade_akhir ? `Grade ${spk.grade_akhir}` : "Belum Dinilai"}
                                </div>

                            </div>
                        </div>
                        <p className="mt-4 text-sm text-slate-600 leading-relaxed max-w-2xl">
                            {spek.deskripsi || "Tidak ada deskripsi."}
                        </p>
                    </CardContent>
                </div>
            </Card>

            {/* Form Client - Mengirimkan ID Mobil untuk disimpan */}
            <SPKFormClient carId={car.id_mobil} carName={car.nama_mobil} initialData={spk} />

            <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg flex gap-3 items-start">
                <div>
                    <h4 className="text-sm font-semibold text-blue-800">Sistem Perhitungan Otomatis</h4>
                    <p className="text-xs text-blue-700 leading-relaxed">
                        Skor akan disimpan ke tabel <code className="font-mono bg-blue-100 px-1">fuzzy_tsukamoto</code> dan grade akan otomatis ter-update pada katalog klien.
                    </p>
                </div>
            </div>
        </div>
    );
}
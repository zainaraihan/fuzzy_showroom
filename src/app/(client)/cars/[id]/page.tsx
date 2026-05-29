import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Info, Calendar, Gauge, Fuel, Users, MapPin, Palette, FileText, CheckCircle2, Route, Cog } from "lucide-react";
import CarGalleryClient from "./car-gallery-client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    const supabase = await createClient();

    // Query 3 tabel sekaligus menggunakan Relational Select Supabase
    const { data: car, error } = await supabase
        .from('mobil')
        .select(`
            id_mobil,
            nama_mobil,
            tahun_produksi_mobil,
            gambar_url_mobil,
            foto_detail_mobil,
            mobil_spesifikasi (*),
            fuzzy_tsukamoto (
                skor_akhir_interior,
                skor_akhir_eksterior,
                grade_akhir
            )
        `)
        .eq('id_mobil', resolvedParams.id)
        .single(); // Gunakan single() karena kita hanya butuh 1 mobil spesifik
    console.log("Data dari Supabase:", car);
    if (error || !car) {
        notFound();
    }

    // Ekstrak data relasional (ambil array pertama)
    const spek = car.mobil_spesifikasi?.[0] || {};
    const spk = Array.isArray(car.fuzzy_tsukamoto) ? car.fuzzy_tsukamoto[0] : car.fuzzy_tsukamoto || null;

    // Pastikan gambar di-parsing menjadi array untuk komponen Gallery
    // Pastikan gambar diproses dengan benar, baik jika sudah jadi Array maupun masih String JSON
    let photosArray: string[] = [];

    if (Array.isArray(car.foto_detail_mobil)) {
        // Jika Supabase sudah otomatis menjadikannya Array
        photosArray = car.foto_detail_mobil;
    } else if (typeof car.foto_detail_mobil === 'string') {
        // Jika formatnya masih string JSON
        try {
            photosArray = JSON.parse(car.foto_detail_mobil);
            if (!Array.isArray(photosArray)) photosArray = [car.foto_detail_mobil];
        } catch {
            // Jika string biasa (hanya 1 URL)
            photosArray = [car.foto_detail_mobil];
        }
    } else {
        // Fallback jika kosong / null
        photosArray = [];
    }

    return (
        <div className="container mx-auto py-10 px-4 space-y-10">
            <Link href="/" className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary mb-2 transition-colors">
                <ArrowLeft size={14} /> Kembali ke Daftar Mobil
            </Link>

            <div className="pt-3">
                <CarGalleryClient photos={photosArray} carName={car.nama_mobil} />
            </div>

            {/* Header: Nama & Grade */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6">
                <div>
                    <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{car.nama_mobil}</h1>
                    <div className="flex items-center gap-3 mt-2 text-slate-500">
                        <span className="flex items-center gap-1"><Calendar size={16} /> {car.tahun_produksi_mobil}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-600">Inspection Verified</span>
                    </div>
                </div>
            </div>

            {/* Konten Detail: Spesifikasi & Kontak */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* 3/4 Kolom Konten Utama */}
                <div className="md:col-span-3 space-y-4">

                    <section className="bg-white rounded-xl border p-8 shadow-sm">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                            <Info size={20} className="text-blue-600" /> Deskripsi Kendaraan
                        </h3>
                        <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                            {spek.deskripsi || "Deskripsi belum tersedia."}
                        </p>
                    </section>

                    {/* Seksi Kondisi / Grade SPK */}
                    <section className="bg-white rounded-xl border p-8 shadow-sm">
                        <h3 className="text-lg font-bold mb-6">Kondisi Unit (Inspeksi SPK)</h3>
                        {spk ? (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                                <div className="space-y-1">
                                    <span className={`text-sm font-bold px-4 py-1.5 rounded-full ${spk.grade_akhir === 'Grade A' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {spk.grade_akhir}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-slate-400 text-sm flex items-center gap-2">Skor Interior</p>
                                    <p className="text-xl font-bold text-slate-800">{Number(spk.skor_akhir_interior).toFixed(1)}%</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-slate-400 text-sm flex items-center gap-2">Skor Eksterior</p>
                                    <p className="text-xl font-bold text-slate-800">{Number(spk.skor_akhir_eksterior).toFixed(1)}%</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-amber-600 bg-amber-50 p-4 rounded-lg border border-amber-200">Mobil ini sedang dalam antrean proses inspeksi SPK.</p>
                        )}
                    </section>

                    {/* Seksi Spesifikasi Teknis Dasar */}
                    <section className="bg-white rounded-xl border p-8 shadow-sm">
                        <h3 className="text-lg font-bold mb-6">Spesifikasi Teknis</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><Gauge size={14} /> Kapasitas Mesin</p>
                                <p className="text-sm font-bold text-slate-800">{spek.cc || "-"} CC</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><Cog size={14} />Sistem Transmisi</p>
                                <p className="text-sm font-bold text-slate-800 capitalize">{spek.transmisi || "-"}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><Fuel size={14} /> Bahan Bakar</p>
                                <p className="text-sm font-bold text-slate-800 capitalize">{spek.bbm || "-"}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><Users size={14} /> Tempat Duduk</p>
                                <p className="text-sm font-bold text-slate-800">{spek.tempat_duduk ? `${spek.tempat_duduk} Penumpang` : "-"}</p>
                            </div>
                        </div>
                    </section>

                    {/* Seksi Kelengkapan & Legalitas */}
                    <section className="bg-white rounded-xl border p-8 shadow-sm">
                        <h3 className="text-lg font-bold mb-6">Kelengkapan & Dokumen</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><Palette size={14} /> Warna Kendaraan</p>
                                <p className="text-sm font-bold text-slate-800 capitalize">{spek.warna || "-"}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><MapPin size={14} /> Tipe Registrasi</p>
                                <p className="text-sm font-bold text-slate-800 capitalize">{spek.tipe_registrasi || "-"}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><CheckCircle2 size={14} /> Buku Servis</p>
                                <p className="text-sm font-bold text-slate-800">
                                    {spek.buku_servis !== undefined && spek.buku_servis !== null ? (spek.buku_servis ? "Tersedia" : "Tidak Tersedia") : "-"}
                                </p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><FileText size={14} /> Tgl. Registrasi</p>
                                <p className="text-sm font-bold text-slate-800">{spek.tanggal_registrasi || "-"}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 text-sm flex items-center gap-2"><FileText size={14} /> Masa Berlaku STNK</p>
                                <p className="text-sm font-bold text-slate-800">{spek.masa_stnk || "-"}</p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* 1/4 Kolom Card Kontak (Sticky) */}
                <div className="md:col-span-1">
                    <Card className="sticky top-24 border-green-100 shadow-xl shadow-green-50/50">
                        <CardContent className="p-6 space-y-6">
                            <div className="text-center">
                                <p className="text-sm text-slate-500 mb-1 font-medium italic">Tertarik dengan unit ini?</p>
                                <h4 className="font-bold text-slate-800 text-lg">Hubungi Admin</h4>
                            </div>
                            <div className="space-y-3">
                                <Link href={`https://wa.me/6281234567890?text=Halo,%20saya%20tertarik%20dengan%20mobil%20${car.nama_mobil}%20Tahun%20${car.tahun_produksi_mobil}`} target="_blank">
                                    <Button className="w-full bg-green-600 hover:bg-green-700 flex gap-2 py-6 text-base font-semibold transition-all hover:scale-[1.02]">
                                        <MessageCircle size={20} /> Chat WhatsApp
                                    </Button>
                                </Link>
                                <p className="text-[10px] text-center text-slate-400">
                                    Respon cepat: Senin - Sabtu (08.00 - 17.00)
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Calendar, Clock } from "lucide-react";

export default function ReportFilter() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Ambil nilai saat ini dari URL, berikan nilai default jika kosong
    const kategori = searchParams.get("kategori") || "terjual";
    const bulan = searchParams.get("bulan") || "semua";
    const tahun = searchParams.get("tahun") || new Date().getFullYear().toString();

    // Fungsi untuk memperbarui URL otomatis saat dropdown dipilih
    const handleFilterChange = (key: string, value: string | null) => {
        if (!value) return;
        const params = new URLSearchParams(searchParams.toString());
        params.set(key, value);
        router.push(`?${params.toString()}`);
    };

    const labelKategori: Record<string, string> = {
        terjual: "Penjualan",
        tersedia: "Mobil Tersedia",
        opname: "Stok Opname"
    };

    const labelBulan: Record<string, string> = {
        semua: "Semua Bulan",
        "01": "Januari", "02": "Februari", "03": "Maret", "04": "April",
        "05": "Mei", "06": "Juni", "07": "Juli", "08": "Agustus",
        "09": "September", "10": "Oktober", "11": "November", "12": "Desember"
    };

    const labelTahun: Record<string, string> = {
        semua: "Semua Tahun"
    };

    // Generate pilihan tahun (dari tahun ini mundur 5 tahun)
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

    const months = [
        { value: "01", label: "Januari" }, { value: "02", label: "Februari" },
        { value: "03", label: "Maret" }, { value: "04", label: "April" },
        { value: "05", label: "Mei" }, { value: "06", label: "Juni" },
        { value: "07", label: "Juli" }, { value: "08", label: "Agustus" },
        { value: "09", label: "September" }, { value: "10", label: "Oktober" },
        { value: "11", label: "November" }, { value: "12", label: "Desember" }
    ];

    return (
        <div className="flex gap-4 rounded-lg print:hidden w-full">
            {/* Filter Jenis Laporan */}
            <div className="flex-1 space-y-1 w-full">
                <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <FileText size={12} /> Jenis Laporan
                </label>
                <Select value={kategori} onValueChange={(val) => handleFilterChange("kategori", val)}>
                    <SelectTrigger className="bg-slate-50 w-full">
                        <SelectValue placeholder="Pilih Jenis Laporan">{labelKategori[kategori]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="terjual">Penjualan</SelectItem>
                        <SelectItem value="tersedia">Mobil Tersedia</SelectItem>
                        <SelectItem value="opname">Stok Opname</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Filter Bulan */}
            <div className="flex-1 space-y-1 w-full">
                <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Calendar size={12} /> Filter Bulan
                </label>
                <Select value={bulan} onValueChange={(val) => handleFilterChange("bulan", val)}>
                    <SelectTrigger className="bg-slate-50 w-full">
                        <SelectValue placeholder="Pilih Bulan">
                            {labelBulan[bulan]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="semua">Semua Bulan</SelectItem>
                        {months.map(m => (
                            <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Filter Tahun */}
            <div className="flex-1 space-y-1 w-full">
                <label className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Clock size={12} /> Filter Tahun
                </label>
                <Select value={tahun} onValueChange={(val) => handleFilterChange("tahun", val)}>
                    <SelectTrigger className="bg-slate-50 w-full">
                        <SelectValue placeholder="Pilih Tahun">
                            {labelTahun[tahun]}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="semua">Semua Tahun</SelectItem>
                        {years.map(y => (
                            <SelectItem key={y} value={y}>{y}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
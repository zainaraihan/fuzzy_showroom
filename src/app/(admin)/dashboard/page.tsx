import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { Car, CheckCircle, BarChart3, AlertCircle } from "lucide-react";
import ReportCharts from "./dashboard-charts"; // <-- Import komponen grafik

export default async function DashboardPage() {
    const supabase = await createClient();

    // Mengambil semua data mobil beserta nilai akhir SPK-nya
    const { data: cars, error } = await supabase
        .from('mobil')
        .select(`
            id_mobil,
            nama_mobil,
            tahun_produksi_mobil,
            created_at,
            status,
            tanggal_terjual,
            fuzzy_tsukamoto (
                grade_akhir,
                skor_akhir_eksterior,
                skor_akhir_interior
            )
        `)
        .neq('status', 'dihapus')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Gagal mengambil data laporan:", error);
    }

    // 1. Perhitungan Statistik untuk Summary Cards
    const totalMobil = cars?.length || 0;
    const mobilTersedia = cars?.filter(c => c.status === 'tersedia' || !c.status).length || 0;
    const mobilTerjual = cars?.filter(c => c.status === 'terjual').length || 0;
    const mobilTunda = cars?.filter(c => c.status === 'tunda').length || 0;

    const sudahDinilai = cars?.filter(c => {
        const spk = Array.isArray(c.fuzzy_tsukamoto) ? c.fuzzy_tsukamoto[0] : c.fuzzy_tsukamoto;
        return !!spk;
    }).length || 0;

    // 2. Persiapan Data untuk Chart
    // A. Data Distribusi Grade
    const gradeCounts = { "Grade A": 0, "Grade B": 0, "Grade C": 0, "Belum SPK": 0 };
    cars?.forEach(car => {
        const spk = Array.isArray(car.fuzzy_tsukamoto) ? car.fuzzy_tsukamoto[0] : car.fuzzy_tsukamoto;
        if (spk && spk.grade_akhir) {
            const key = `Grade ${spk.grade_akhir}` as keyof typeof gradeCounts;
            if (gradeCounts[key] !== undefined) gradeCounts[key]++;
        } else {
            gradeCounts["Belum SPK"]++;
        }
    });

    const gradeChartData = Object.keys(gradeCounts).map(key => ({
        name: key,
        total: gradeCounts[key as keyof typeof gradeCounts]
    }));

    // B. Data Proporsi Status (Hanya masukan yang nilainya > 0 agar pie chart rapi)
    const statusChartData = [
        { name: 'Tersedia', value: mobilTersedia, color: '#b2914e' }, // Emerald-600
        { name: 'Terjual', value: mobilTerjual, color: '#cbd5e1' },   // Slate-400
    ].filter(item => item.value > 0);

    return (
        <div className="space-y-6">

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-l-4 border-l-primary shadow-sm hover:shadow transition-all">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-slate-600">Total Unit Aktif</CardTitle>
                        <Car className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-800">{totalMobil}</div>
                        <p className="text-xs text-slate-500 mt-1">Seluruh unit dalam sistem</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-primary shadow-sm hover:shadow transition-all">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-slate-600">Unit Dijual</CardTitle>
                        <CheckCircle className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-800">{mobilTersedia}</div>
                        <p className="text-xs text-slate-500 mt-1">Siap untuk dijual</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-primary shadow-sm hover:shadow transition-all">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-slate-600">Selesai Dinilai</CardTitle>
                        <BarChart3 className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-800">{sudahDinilai}</div>
                        <p className="text-xs text-slate-500 mt-1">Telah melalui proses SPK</p>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-slate-300 shadow-sm hover:shadow transition-all">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-semibold text-slate-600">Unit Terjual</CardTitle>
                        <AlertCircle className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-800">{mobilTerjual}</div>
                        <p className="text-xs text-slate-500 mt-1">Transaksi selesai</p>
                    </CardContent>
                </Card>
            </div>

            {/* KOMPONEN GRAFIK (CHARTS) */}
            <ReportCharts gradeData={gradeChartData} statusData={statusChartData} />

            {/* TABEL DATA LAPORAN SPK */}
            {/* <Card className="border overflow-hidden shadow-sm rounded-lg">
                <CardHeader className="bg-white pb-3 border-b">
                    <CardTitle className="text-lg font-semibold text-slate-700">Rincian Data Kendaraan</CardTitle>
                </CardHeader>
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead className="w-[250px] font-semibold text-slate-600">Nama Kendaraan</TableHead>
                            <TableHead className="text-center font-semibold text-slate-600">Tahun</TableHead>
                            <TableHead className="text-center font-semibold text-slate-600">Status</TableHead>
                            <TableHead className="text-center font-semibold text-slate-600">Skor Eksterior</TableHead>
                            <TableHead className="text-center font-semibold text-slate-600">Skor Interior</TableHead>
                            <TableHead className="text-right font-semibold text-slate-600">Grade Akhir</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {(!cars || cars.length === 0) ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-10 text-slate-500 bg-white">
                                    Belum ada data laporan yang tersedia.
                                </TableCell>
                            </TableRow>
                        ) : null}

                        {cars?.map((car) => {
                            const spk = Array.isArray(car.fuzzy_tsukamoto) ? car.fuzzy_tsukamoto[0] : car.fuzzy_tsukamoto;
                            const isAssessed = !!spk;
                            const isTersedia = car.status === 'tersedia' || !car.status;
                            const isSold = car.status === 'terjual';

                            return (
                                <TableRow key={car.id_mobil} className="hover:bg-slate-50/80 transition-colors bg-white">
                                    <TableCell className="font-medium text-slate-800">
                                        {car.nama_mobil}
                                    </TableCell>
                                    <TableCell className="text-center text-slate-600">
                                        {car.tahun_produksi_mobil}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        {isTersedia && <span className="text-[11px] px-2.5 py-1 bg-emerald-100/80 text-emerald-700 rounded-full font-semibold border border-emerald-200">Tersedia</span>}
                                        {isSold && <span className="text-[11px] px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full font-semibold border border-slate-200">Terjual</span>}
                                        {car.status === 'tunda' && <span className="text-[11px] px-2.5 py-1 bg-amber-100/80 text-amber-700 rounded-full font-semibold border border-amber-200">Ditunda</span>}
                                    </TableCell>

                                    <TableCell className="text-center font-mono text-sm text-slate-600">
                                        {isAssessed && spk.skor_akhir_eksterior ? (
                                            <span className="font-semibold text-slate-700">{spk.skor_akhir_eksterior.toFixed(1)}</span>
                                        ) : '-'}
                                    </TableCell>
                                    <TableCell className="text-center font-mono text-sm text-slate-600">
                                        {isAssessed && spk.skor_akhir_interior ? (
                                            <span className="font-semibold text-slate-700">{spk.skor_akhir_interior.toFixed(1)}</span>
                                        ) : '-'}
                                    </TableCell>

                                    <TableCell className="text-right">
                                        {isAssessed ? (
                                            <Badge
                                                variant={"default"}
                                                className={
                                                    spk.grade_akhir === "A"
                                                        ? "bg-primary hover:bg-primary/70"
                                                        : spk.grade_akhir === "B"
                                                            ? "bg-blue-500 hover:bg-blue-500/80"
                                                            : spk.grade_akhir === "C"
                                                                ? "bg-amber-500 hover:bg-amber-500/80"
                                                                : ""
                                                }
                                            >
                                                Grade {spk.grade_akhir}
                                            </Badge>
                                        ) : (
                                            <span className="text-xs text-slate-400 italic bg-slate-100 px-2 py-1 rounded">Belum SPK</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </Card> */}
        </div>
    );
}
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import PrintButton from "./print-button";
import ReportFilter from "./report-filter";
import Image from "next/image";

export default async function ReportPage({
    searchParams
}: {
    searchParams: Promise<{ kategori?: string; bulan?: string; tahun?: string }> | { kategori?: string; bulan?: string; tahun?: string }
}) {
    const resolvedSearchParams = await searchParams;
    const kategori = resolvedSearchParams?.kategori || 'terjual' || 'tersedia';
    const bulan = resolvedSearchParams?.bulan || 'semua';
    const tahun = resolvedSearchParams?.tahun || new Date().getFullYear().toString();

    const supabase = await createClient();

    // 1. Membangun Query Dasar
    let query = supabase
        .from('mobil')
        .select(`
            id_mobil,
            nama_mobil,
            tahun_produksi_mobil,
            status,
            created_at,
            tanggal_terjual,
            fuzzy_tsukamoto (
                grade_akhir,
                skor_akhir_eksterior,
                skor_akhir_interior
            )
        `)
        .neq('status', 'dihapus');

    // Filter Berdasarkan Kategori (Terjual vs Tersedia)
    if (kategori === 'terjual') {
        query = query.eq('status', 'terjual').order('tanggal_terjual', { ascending: false });
    } else if (kategori === 'tersedia') {
        query = query.or('status.eq.tersedia,status.is.null').order('created_at', { ascending: false });
    } else {
        query = query.or('status.eq.tersedia,status.eq.terjual').order('created_at', { ascending: false });
    }
    // 2. Filter Tanggal Presisi (Bulan & Tahun)
    const dateColumn = kategori === 'terjual' ? 'tanggal_terjual' : 'created_at';

    if (tahun !== 'semua') {
        if (bulan !== 'semua') {
            // Jika pilih Tahun & Bulan tertentu (Misal: Februari 2024)
            const startDate = new Date(Number(tahun), Number(bulan) - 1, 1).toISOString();
            const endDate = new Date(Number(tahun), Number(bulan), 0, 23, 59, 59).toISOString(); // Hari terakhir di bulan tsb
            query = query.gte(dateColumn, startDate).lte(dateColumn, endDate);
        } else {
            // Jika hanya pilih Tahun (Misal: Semua bulan di 2024)
            const startDate = new Date(Number(tahun), 0, 1).toISOString();
            const endDate = new Date(Number(tahun), 11, 31, 23, 59, 59).toISOString();
            query = query.gte(dateColumn, startDate).lte(dateColumn, endDate);
        }
    }

    const { data: cars, error } = await query;
    if (error) console.error("Gagal mengambil data laporan:", error);

    // 3. Helper untuk Teks Periode di Laporan Cetak
    const getBulanText = (m: string) => {
        const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        return m !== "semua" ? months[Number(m) - 1] : "Sepanjang Tahun";
    };
    const teksPeriode = tahun === 'semua' ? 'Semua Waktu' : `${getBulanText(bulan)} ${tahun}`;

    return (
        <div className="space-y-4 md:space-y-6 print:space-y-0 print:bg-white print:p-0">

            {/* Navigasi Print & Judul Halaman (Hanya Tampil di Layar) */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden border-b pb-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Dokumen Laporan</h1>
                    <p className="text-slate-500 text-sm">Gunakan filter di bawah untuk menyesuaikan data laporan Anda.</p>
                </div>
                <PrintButton />
            </div>

            {/* Filter Dinamis (Hanya Tampil di Layar) */}
            <ReportFilter />

            <Card className="p-0 border overflow-hidden shadow-sm rounded-sm print:shadow-none print:border-none">
                <div className="bg-slate-50 border-b p-6 text-center print:bg-white print:border-b-2 print:border-black print:pb-4 print:pt-0">
                    <div className="flex flex-col justify-center items-center mt-3">
                        <Image src="/logo.svg" alt="Logo" width={150} height={150} className="my-5" />
                        <h2 className="text-xl font-bold uppercase text-slate-800 print:text-black">
                            {kategori === 'terjual' ? 'Laporan Penjualan Unit Kendaraan' : kategori === 'tersedia' ? 'Laporan Stok Kendaraan Tersedia' : 'Laporan Stok Opname Kendaraan'}
                        </h2>
                        <h3 className="text-sm font-semibold text-slate-600 mt-1 uppercase print:text-black">PT. Budi Jaya Motor</h3>
                    </div>
                    <div className="flex justify-between gap-8 mt-8 text-xs text-slate-600 print:text-black">
                        <p><strong>Periode:</strong> {teksPeriode}</p>
                        <p><strong>Total Data:</strong> {cars?.length || 0} Unit</p>
                    </div>
                </div>

                <Table>
                    <TableHeader className="bg-slate-100/50 print:bg-white border-b-2 print:border-black">
                        <TableRow>
                            <TableHead className="w-[50px] print:text-black text-center font-bold">No</TableHead>
                            <TableHead className="print:text-black font-bold">Detail Unit</TableHead>
                            <TableHead className="text-center print:text-black font-bold">Tahun</TableHead>
                            <TableHead className="text-center print:text-black font-bold">
                                Tgl. Masuk
                            </TableHead>
                            {kategori !== 'tersedia' ? (
                                <TableHead className="text-center print:text-black font-bold">
                                    Tgl. Keluar
                                </TableHead>
                            ) : null}
                            <TableHead className="text-center print:text-black font-bold">Rincian Skor<br /><span className="text-[10px] font-normal">(Ekt / Int)</span></TableHead>
                            <TableHead className="text-center print:text-black font-bold">Grade Final</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {(!cars || cars.length === 0) ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-10 text-slate-500 italic">
                                    Tidak ada catatan transaksi/stok pada periode ini.
                                </TableCell>
                            </TableRow>
                        ) : null}

                        {cars?.map((car, index) => {
                            const spk = Array.isArray(car.fuzzy_tsukamoto) ? car.fuzzy_tsukamoto[0] : car.fuzzy_tsukamoto;
                            const isAssessed = !!spk;

                            const tanggalMasuk = new Date(car.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
                            const tanggalTerjual = new Date(car.tanggal_terjual).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
                            const tanggalTampil = kategori !== 'tersedia' ? tanggalTerjual : tanggalMasuk;

                            return (
                                <TableRow key={car.id_mobil} className="hover:bg-slate-50/50 print:border-b print:border-slate-300">
                                    <TableCell className="text-center text-slate-500 print:text-black">{index + 1}</TableCell>
                                    <TableCell className="print:text-black">
                                        <p className="font-semibold text-slate-800 print:text-black">{car.nama_mobil}</p>
                                        <p className="text-xs text-slate-400 print:text-slate-600">ID: {car.id_mobil.substring(0, 8).toUpperCase()}</p>
                                    </TableCell>
                                    <TableCell className="text-center text-slate-600 print:text-black">
                                        {car.tahun_produksi_mobil}
                                    </TableCell>

                                    <TableCell className="text-center text-slate-600 print:text-black">
                                        {tanggalMasuk}
                                    </TableCell>
                                    {kategori !== 'tersedia' ? (
                                        <TableCell className="text-center text-slate-600 print:text-black">
                                            {tanggalTampil}
                                        </TableCell>
                                    ) : null}

                                    <TableCell className="text-center font-mono text-xs text-slate-600 print:text-black">
                                        {isAssessed ? (
                                            `${spk.skor_akhir_eksterior?.toFixed(1) || '-'} / ${spk.skor_akhir_interior?.toFixed(1) || '-'}`
                                        ) : '-'}
                                    </TableCell>

                                    <TableCell className="text-center align-middle">
                                        {isAssessed ? (
                                            <Badge variant={"secondary"} className="print:bg-transparent print:text-black print:border print:border-slate-500 text-sm py-0.5">
                                                Grade {spk.grade_akhir}
                                            </Badge>
                                        ) : (
                                            <span className="text-xs text-slate-400 italic print:text-black bg-slate-100 print:bg-transparent px-2 py-1 rounded">Belum Dinilai</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </Card>

            {/* TANDA TANGAN (Hanya muncul saat di-print) */}
            <div className="hidden print:flex justify-end mt-12 pt-8 pr-12 text-black">
                <div className="text-center">
                    <p className="mb-16">Jakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p className="font-bold underline">Manajer Operasional</p>
                </div>
            </div>
        </div>
    );
}
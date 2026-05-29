import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { PlusCircle, Trash2, CheckCircle, PauseCircle, PlayCircle, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ubahStatusMobil } from "./actions";

export default async function CarsDashboardPage({
    searchParams
}: {
    searchParams: Promise<{ [key: string]: string | undefined }>
}) {
    // 1. Ambil parameter dari URL untuk Filter & Search (Next.js 15)
    const resolvedSearchParams = await searchParams;
    const search = resolvedSearchParams.search || '';
    const statusFilter = resolvedSearchParams.status || 'semua';

    const supabase = await createClient();

    // 2. Siapkan pondasi query
    let query = supabase
        .from('mobil')
        .select(`
            id_mobil,
            nama_mobil,
            tahun_produksi_mobil,
            gambar_url_mobil,
            status,
            tanggal_terjual,
            fuzzy_tsukamoto (
                grade_akhir
            )
        `)
        .neq('status', 'dihapus');

    // 3. Terapkan fitur search (Pencarian Nama) jika ada
    if (search) {
        query = query.ilike('nama_mobil', `%${search}%`);
    }

    // 4. Terapkan fitur filter (Status Stok) jika ada
    if (statusFilter !== 'semua') {
        if (statusFilter === 'tersedia') {
            // Karena mobil baru yang kosong (null) = tersedia
            query = query.or('status.eq.tersedia,status.is.null');
        } else {
            query = query.eq('status', statusFilter);
        }
    }

    // 5. SOLUSI TABEL MELOMPAT: Tambahkan 2 lapis pengurutan (created_at lalu id_mobil)
    const { data: cars, error } = await query
        .order('created_at', { ascending: false })
        .order('id_mobil', { ascending: false });

    if (error) {
        console.error("Gagal mengambil data mobil:", error);
    }

    return (
        <div className="space-y-6">
            {/* --- HEADER --- */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Manajemen Stok Mobil</h1>
                    <p className="text-slate-500">Kelola informasi mobil, status, dan hasil penilaian SPK</p>
                </div>
                <Link href="/dashboard/cars/tambah" className="w-full sm:w-auto">
                    <Button className="flex justify-center gap-2 p-5 bg-green-600 hover:bg-green-700 w-full sm:w-auto">
                        <PlusCircle size={18} />Tambah Mobil Baru
                    </Button>
                </Link>
            </div>

            {/* --- SEARCH & FILTER BAR --- */}
            <div className="border-t rounded-sm pt-5">
                {/* Gunakan flex-col untuk HP, sm:flex-row untuk Desktop */}
                <form method="GET" className="flex flex-col sm:flex-row gap-3 w-full sm:w-[500px] items-start sm:items-center">

                    {/* 1. Kolom Search: flex-1 agar mengisi semua sisa ruang kosong di desktop */}
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <Input
                            name="search"
                            placeholder="Cari nama mobil..."
                            defaultValue={search}
                            className="pl-9 w-full bg-slate-50"
                        />
                    </div>

                    {/* 2. Dropdown Filter: shrink-0 agar ukurannya tidak terpengaruh elemen lain */}
                    <div className="w-full sm:w-[100px] shrink-0">
                        <Select key={statusFilter} name="status" defaultValue={statusFilter}>
                            <SelectTrigger className="bg-slate-50 w-full">
                                <SelectValue placeholder="Semua Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="semua">Semua Status</SelectItem>
                                <SelectItem value="tersedia">Tersedia</SelectItem>
                                <SelectItem value="tunda">Ditunda / Pause</SelectItem>
                                <SelectItem value="terjual">Terjual</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 3. Tombol Aksi: shrink-0 agar letaknya paten di sebelah kanan */}
                    <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto shrink-0">
                        <Button type="submit" variant="secondary" className="w-full sm:w-auto bg-slate-600 hover:bg-slate-700 text-white">
                            Terapkan
                        </Button>
                        {(search || statusFilter !== 'semua') && (
                            <Link href="/dashboard/cars" className="w-full sm:w-auto">
                                <Button variant="ghost" className="w-full sm:w-auto text-slate-500">
                                    Reset
                                </Button>
                            </Link>
                        )}
                    </div>
                </form>
            </div>

            {/* --- TABEL MOBIL --- */}
            <div className="bg-white rounded-sm shadow-sm border overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50">
                        <TableRow>
                            <TableHead className="w-[100px]">Gambar</TableHead>
                            <TableHead>Nama Mobil</TableHead>
                            <TableHead>Tahun</TableHead>
                            <TableHead className="text-center">Status Stok</TableHead>
                            <TableHead className="text-center">Grade Penilaian</TableHead>
                            <TableHead>Status SPK</TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {(!cars || cars.length === 0) ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-10 text-slate-500">
                                    {search || statusFilter !== 'semua'
                                        ? "Mobil yang Anda cari tidak ditemukan."
                                        : "Belum ada data mobil. Silakan tambah mobil baru."}
                                </TableCell>
                            </TableRow>
                        ) : null}

                        {cars?.map((car) => {
                            const spk = Array.isArray(car.fuzzy_tsukamoto)
                                ? car.fuzzy_tsukamoto[0]
                                : car.fuzzy_tsukamoto;

                            const isAssessed = !!spk;
                            const isTersedia = car.status === 'tersedia' || !car.status;
                            const isTunda = car.status === 'tunda';
                            const isSold = car.status === 'terjual';

                            let fotoSampul = "";
                            try {
                                const parsedGambar = JSON.parse(car.gambar_url_mobil);
                                fotoSampul = Array.isArray(parsedGambar) ? parsedGambar[0] : parsedGambar;
                            } catch {
                                fotoSampul = car.gambar_url_mobil || "/placeholder-image.jpg";
                            }

                            const actionTunda = ubahStatusMobil.bind(null, car.id_mobil, 'tunda');
                            const actionTersedia = ubahStatusMobil.bind(null, car.id_mobil, 'tersedia');
                            const actionTerjual = ubahStatusMobil.bind(null, car.id_mobil, 'terjual');
                            const actionHapus = ubahStatusMobil.bind(null, car.id_mobil, 'dihapus');

                            return (
                                <TableRow key={car.id_mobil} className={isSold ? "bg-slate-50 opacity-80" : ""}>
                                    <TableCell>
                                        <img src={fotoSampul} className="w-20 h-[52px] object-cover rounded border" alt={car.nama_mobil} />
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {car.nama_mobil}
                                        {isSold && (
                                            <span className="block text-xs text-slate-500 font-normal mt-1">
                                                Terjual: {car.tanggal_terjual ? new Date(car.tanggal_terjual).toLocaleDateString('id-ID') : '-'}
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell>{car.tahun_produksi_mobil}</TableCell>

                                    <TableCell className="text-center">
                                        {isTersedia && <span className="text-[11px] px-2 py-1 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-full font-medium">Tersedia</span>}
                                        {isTunda && <span className="text-[11px] px-2 py-1 bg-amber-100 text-amber-700 border border-amber-200 rounded-full font-medium">Ditunda</span>}
                                        {isSold && <span className="text-[11px] px-2 py-1 bg-slate-200 text-slate-600 border border-slate-300 rounded-full font-medium">Terjual</span>}
                                    </TableCell>

                                    <TableCell className="text-center">
                                        {isAssessed ? (
                                            <Badge variant={"default"} className={spk.grade_akhir === "A" ? "bg-emerald-600" : spk.grade_akhir === "B" ? "bg-blue-600" : spk.grade_akhir === "C" ? "bg-amber-600 " : "bg-slate-500"}>
                                                {spk.grade_akhir}
                                            </Badge>
                                        ) : (
                                            <span className="text-xs text-slate-400 italic">-</span>
                                        )}
                                    </TableCell>

                                    <TableCell>
                                        {isAssessed ? (
                                            <span className="text-xs text-green-600 font-medium px-2 py-1 bg-green-50 rounded-full border border-green-100"> Selesai Dinilai </span>
                                        ) : (
                                            <span className="text-xs text-amber-600 font-medium px-2 py-1 bg-amber-50 rounded-full border border-amber-100"> Menunggu Penilaian </span>
                                        )}
                                    </TableCell>

                                    <TableCell className="text-right whitespace-nowrap">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={`/dashboard/cars/edit/${car.id_mobil}`}>
                                                <Button variant="outline" size="sm" className="h-8">Ubah</Button>
                                            </Link>

                                            <Link href={`/dashboard/cars/spk/${car.id_mobil}`}>
                                                <Button
                                                    size="sm"
                                                    variant={isAssessed ? "secondary" : "default"}
                                                    className={`h-8 ${!isAssessed ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}`}
                                                >
                                                    {isAssessed ? "Edit SPK" : "Nilai"}
                                                </Button>
                                            </Link>

                                            <div className="w-px h-6 bg-slate-200 mx-1"></div>

                                            {isTunda || isSold ? (
                                                <form action={actionTersedia}>
                                                    <Button type="submit" variant="ghost" size="icon" className="h-8 w-8 text-emerald-600 hover:bg-emerald-50" title="Tandai Tersedia">
                                                        <PlayCircle size={16} />
                                                    </Button>
                                                </form>
                                            ) : (
                                                <form action={actionTunda}>
                                                    <Button type="submit" variant="ghost" size="icon" className="h-8 w-8 text-amber-500 hover:bg-amber-50" title="Tunda (Sembunyikan)">
                                                        <PauseCircle size={16} />
                                                    </Button>
                                                </form>
                                            )}

                                            {!isSold && (
                                                <form action={actionTerjual}>
                                                    <Button type="submit" variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" title="Tandai Terjual">
                                                        <CheckCircle size={16} />
                                                    </Button>
                                                </form>
                                            )}

                                            <form action={actionHapus}>
                                                <Button type="submit" variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50" title="Hapus Data">
                                                    <Trash2 size={16} />
                                                </Button>
                                            </form>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
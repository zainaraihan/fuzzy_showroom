import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import SearchMobil from "@/components/client/search-mobil"

export default async function ClientKatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();

  // 1. Ekstrak nilai dari URL Parameter
  const resolvedSearchParams = await searchParams;
  const searchQuery = typeof resolvedSearchParams?.q === 'string' ? resolvedSearchParams.q : "";
  const sortQuery = typeof resolvedSearchParams?.sort === 'string' ? resolvedSearchParams.sort : "terbaru";
  const transmisiQuery = typeof resolvedSearchParams?.transmisi === 'string' ? resolvedSearchParams.transmisi : "";
  const bahanBakarQuery = typeof resolvedSearchParams?.bahan_bakar === 'string' ? resolvedSearchParams.bahan_bakar : "";

  const hasSpekFilter = (transmisiQuery && transmisiQuery !== 'semua') || (bahanBakarQuery && bahanBakarQuery !== 'semua');

  // 2. Bangun Dasar Query Supabase (PERBAIKAN: Gunakan fuel_category)
  let query = supabase
    .from('mobil')
    .select(`
      id_mobil,
      nama_mobil,
      tahun_produksi_mobil,
      gambar_url_mobil,
      status,
      mobil_spesifikasi${hasSpekFilter ? '!inner' : ''} (
        transmisi,
        bbm, 
        deskripsi
      )
    `)
    .or('status.eq.tersedia,status.is.null');

  // 3. Terapkan Filter: Pencarian Nama Mobil
  if (searchQuery) {
    query = query.ilike('nama_mobil', `%${searchQuery}%`);
  }

  // 4. Terapkan Filter: Transmisi
  if (transmisiQuery && transmisiQuery !== 'semua') {
    query = query.ilike('mobil_spesifikasi.transmisi', transmisiQuery);
  }

  // 5. Terapkan Filter: Bahan Bakar (PERBAIKAN: Gunakan fuel_category)
  if (bahanBakarQuery && bahanBakarQuery !== 'semua') {
    query = query.ilike('mobil_spesifikasi.bbm', bahanBakarQuery);
  }

  // 6. Terapkan Pengurutan (Sort By)
  if (sortQuery === 'tahun_desc') {
    query = query.order('tahun_produksi_mobil', { ascending: false });
  } else if (sortQuery === 'tahun_asc') {
    query = query.order('tahun_produksi_mobil', { ascending: true });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  // 7. Eksekusi Query
  const { data: cars, error } = await query;

  if (error) {
    // Memberikan log error yang lebih detail jika masih terjadi
    console.error("Gagal menarik data:", JSON.stringify(error, null, 2));
  }

  return (
    <div className="container mx-auto pt-4 pb-10 md:py-10 px-4">
      <SearchMobil />

      {(!cars || cars.length === 0) ? (
        <div className="text-center py-20 text-slate-500 bg-slate-50 rounded-lg border border-dashed">
          <p className="text-lg font-medium">
            {searchQuery || hasSpekFilter
              ? `Mobil dengan filter yang Anda cari tidak ditemukan.`
              : "Belum ada mobil yang tersedia saat ini."}
          </p>
          <p className="text-sm">Silakan ubah filter atau cek kembali beberapa saat lagi.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cars.map((car) => {
            const spek = Array.isArray(car.mobil_spesifikasi)
              ? car.mobil_spesifikasi[0] || {}
              : car.mobil_spesifikasi || {};

            let fotoSampul = "";
            try {
              const parsedGambar = JSON.parse(car.gambar_url_mobil);
              fotoSampul = Array.isArray(parsedGambar) ? parsedGambar[0] : parsedGambar;
            } catch {
              fotoSampul = car.gambar_url_mobil || "/placeholder-image.jpg";
            }

            return (
              <Link key={car.id_mobil} href={`/cars/${car.id_mobil}`}>
                <Card className="rounded-t-none p-0 overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video w-full bg-muted">
                    <img src={fotoSampul} alt={car.nama_mobil} className="w-full h-full object-cover" />
                  </div>

                  <CardHeader className="pt-0">
                    <div>
                      <CardTitle className="text-sm mt-0">{car.nama_mobil}</CardTitle>
                    </div>
                    <CardDescription className="flex flex-wrap gap-2 mt-1">
                      <div className="bg-primary/10 w-fit rounded-md border border-primary/20">
                        <p className="text-center px-2 py-0.5 text-xs font-medium text-primary">{car.tahun_produksi_mobil}</p>
                      </div>
                      <div className="bg-primary/10 w-fit rounded-md border border-primary/20">
                        <p className="text-center px-2 py-0.5 text-xs font-medium text-primary capitalize">{spek.transmisi || "-"}</p>
                      </div>
                      <div className="bg-primary/10 w-fit rounded-md border border-primary/20">
                        <p className="text-center px-2 py-0.5 text-xs font-medium text-primary capitalize">{spek.bbm || "-"}</p>
                      </div>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="p-4 py-0 pb-4">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {spek.deskripsi?.length > 100
                        ? spek.deskripsi.substring(0, 100) + "..."
                        : (spek.deskripsi || "Deskripsi belum tersedia.")}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
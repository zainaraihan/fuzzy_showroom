// app/(admin)/dashboard/cars/edit/[id]/page.tsx
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditMobilForm from "./edit-form-client";

export default async function EditMobilPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    const supabase = await createClient();

    // Fetch data mobil beserta spesifikasinya (relasi)
    const { data: mobil, error } = await supabase
        .from("mobil")
        .select(`
            *,
            mobil_spesifikasi (*)
        `)
        .eq("id_mobil", resolvedParams.id)
        .single();

    // Jika data tidak ditemukan atau error, arahkan ke halaman 404
    if (error || !mobil) {
        console.error("Error fetching car data:", error);
        return notFound();
    }

    // Pass data ke Client Component
    return <EditMobilForm initialData={mobil} carId={resolvedParams.id} />;
}
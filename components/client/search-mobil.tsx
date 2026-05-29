"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal } from "lucide-react";
import { useState, useEffect } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function SearchMobil() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");

    const transmisiAktif = searchParams.get("transmisi") || "semua";
    const sortAktif = searchParams.get("sort") || "terbaru";
    // Ambil nilai filter bahan bakar dari URL
    const bahanBakarAktif = searchParams.get("bahan_bakar") || "semua";

    const labelTransmisi: Record<string, string> = {
        semua: "Transmisi", // Dipersingkat agar tidak kepanjangan
        automatic: "Automatic",
        manual: "Manual"
    };

    const labelSort: Record<string, string> = {
        terbaru: "Paling Baru",
        tahun_desc: "Tahun Termuda",
        tahun_asc: "Tahun Tertua"
    };

    const labelBahanBakar: Record<string, string> = {
        semua: "Bahan Bakar",
        bensin: "Bensin",
        diesel: "Diesel",
        listrik: "Listrik/EV"
    };

    const updateParams = (key: string, value: string | null) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value && value !== "semua") {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString());
            if (searchTerm) {
                params.set("q", searchTerm);
            } else {
                params.delete("q");
            }
            router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, router, pathname, searchParams]);

    return (
        <div className="flex flex-col xl:flex-row items-center justify-between gap-4 mb-8 w-full">
            <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Cari (cth: Civic, Innova)..."
                    className="pl-10 w-full bg-white py-5 rounded-md border-2"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 w-full xl:w-auto">
                <Select value={transmisiAktif} onValueChange={(val) => updateParams("transmisi", val)}>
                    <SelectTrigger className="flex-1 md:min-w-[200px] min-w-[30px] md:bg-white py-2 md:py-5 rounded-md border-2">
                        <SelectValue placeholder="Transmisi">{labelTransmisi[transmisiAktif]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="py-2">
                        <SelectItem value="semua">Semua Transmisi</SelectItem>
                        <SelectItem value="automatic">Automatic (A/T)</SelectItem>
                        <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={bahanBakarAktif} onValueChange={(val) => updateParams("bahan_bakar", val)}>
                    <SelectTrigger className="flex-1 md:min-w-[200px] min-w-[30px] md:bg-white py-2 md:py-5 rounded-md border-2">
                        <SelectValue placeholder="Bahan Bakar">{labelBahanBakar[bahanBakarAktif]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="py-2">
                        <SelectItem value="semua">Semua Bahan Bakar</SelectItem>
                        <SelectItem value="bensin">Bensin</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="listrik">Listrik/EV</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={sortAktif} onValueChange={(val) => updateParams("sort", val)}>
                    <SelectTrigger className="flex-1 md:min-w-[200px] min-w-[30px] md:bg-white py-2 md:py-5 rounded-md border-2">
                        <SelectValue placeholder="Urutkan">{labelSort[sortAktif]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="py-2">
                        <SelectItem value="terbaru">Baru Ditambahkan</SelectItem>
                        <SelectItem value="tahun_desc">Tahun (Paling Baru)</SelectItem>
                        <SelectItem value="tahun_asc">Tahun (Paling Lama)</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
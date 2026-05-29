"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, Save, Star, CheckCircle2, Loader2 } from "lucide-react";
import { calculateFuzzyTsukamoto } from "@/lib/fuzzy/fuzzy-logic";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function SPKFormClient({
    carId,
    carName,
    initialData
}: {
    carId: string,
    carName: string,
    initialData: any
}) {
    const router = useRouter();
    const supabase = createClient();

    const [open, setOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [rawInputs, setRawInputs] = useState<any>(null);
    const [results, setResults] = useState<{ ext: number; int: number; final: number; grade: string } | null>(null);

    const options = [
        { label: "Sempurna / Orisinil", value: "100" },
        { label: "Perbaikan Kosmetik / Wajar", value: "85" },
        { label: "Perbaikan Minor / Minus", value: "75" },
    ];

    const criteria = {
        eksterior: [
            { id: "ext_1", db_key: "eksterior_bodi", label: "Tulang & Bodi" },
            { id: "ext_2", db_key: "eksterior_cat", label: "Cat Kendaraan" },
            { id: "ext_3", db_key: "eksterior_kaca", label: "Kaca (All)" },
            { id: "ext_4", db_key: "eksterior_velg", label: "Velg & Ban" },
        ],
        interior: [
            { id: "int_1", db_key: "interior_jok", label: "Jok & Bekleed" },
            { id: "int_2", db_key: "interior_dashboard", label: "Dashboard & Instrumen" },
            { id: "int_3", db_key: "interior_ac", label: "Sistem AC" },
            { id: "int_4", db_key: "interior_plafon", label: "Plafon & Karpet" },
        ],
    };

    const getDefaultValue = (dbKey: string) => {
        if (initialData && initialData[dbKey]) {
            return initialData[dbKey].toString();
        }
        return "100";
    };

    // 1. MENGUBAH MENJADI CONTROLLED COMPONENT
    const [formValues, setFormValues] = useState<Record<string, string>>(() => {
        const init: Record<string, string> = {};
        criteria.eksterior.forEach(item => init[item.id] = getDefaultValue(item.db_key));
        criteria.interior.forEach(item => init[item.id] = getDefaultValue(item.db_key));
        return init;
    });

    // 2. FUNGSI UNTUK MENANGKAP PERUBAHAN DROPDOWN
    const handleSelectChange = (id: string, value: string) => {
        setFormValues(prev => ({ ...prev, [id]: value }));
    };

    const handleCalculate = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        // 3. AMBIL NILAI LANGSUNG DARI STATE REACT (Bukan FormData lagi)
        const extArr = [
            Number(formValues["ext_1"]),
            Number(formValues["ext_2"]),
            Number(formValues["ext_3"]),
            Number(formValues["ext_4"])
        ];

        const intArr = [
            Number(formValues["int_1"]),
            Number(formValues["int_2"]),
            Number(formValues["int_3"]),
            Number(formValues["int_4"])
        ];

        setRawInputs({
            eksterior_bodi: extArr[0],
            eksterior_cat: extArr[1],
            eksterior_kaca: extArr[2],
            eksterior_velg: extArr[3],
            interior_jok: intArr[0],
            interior_dashboard: intArr[1],
            interior_ac: intArr[2],
            interior_plafon: intArr[3],
        });

        const skorExt = calculateFuzzyTsukamoto(extArr);
        const skorInt = calculateFuzzyTsukamoto(intArr);
        const finalScore = (skorExt + skorInt) / 2;

        let grade = "C";
        if (finalScore >= 93) grade = "A";
        else if (finalScore >= 86) grade = "B";

        setResults({ ext: skorExt, int: skorInt, final: finalScore, grade });
        setOpen(true);
    };

    const saveToDatabase = async () => {
        if (!results || !rawInputs) return;
        setIsSaving(true);

        const { error } = await supabase
            .from('fuzzy_tsukamoto')
            .upsert({
                id_mobil: carId,
                ...rawInputs,
                skor_akhir_eksterior: results.ext,
                skor_akhir_interior: results.int,
                grade_akhir: results.grade
            }, { onConflict: 'id_mobil' });

        setIsSaving(false);

        if (error) {
            alert("Gagal menyimpan ke database: " + error.message);
            console.error(error);
        } else {
            setOpen(false);
            router.push('/dashboard/cars');
            router.refresh();
        }
    };

    return (
        <>
            <form onSubmit={handleCalculate} className="space-y-6">
                <div className="flex justify-end">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-800 flex gap-2 p-5">
                        <Calculator size={18} /> {initialData ? "Hitung Ulang & Simpan" : "Hitung Skor & Lihat Hasil"}
                    </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Card Eksterior */}
                    <Card className="border-none shadow-sm">
                        <CardHeader className="bg-slate-50/50 border-b">
                            <CardTitle className="text-base font-semibold text-slate-700 uppercase tracking-wider">Kriteria Eksterior</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            {criteria.eksterior.map((item) => (
                                <div key={item.id} className="space-y-2">
                                    <Label>{item.label}</Label>
                                    {/* 4. GANTI defaultValue MENJADI value & onValueChange */}
                                    <Select
                                        name={item.id}
                                        required
                                        value={formValues[item.id]}
                                        onValueChange={(val) => {
                                            if (typeof val === "string") handleSelectChange(item.id, val);
                                        }}
                                    >
                                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {options.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Card Interior */}
                    <Card className="border-none shadow-sm">
                        <CardHeader className="bg-slate-50/50 border-b">
                            <CardTitle className="text-base font-semibold text-slate-700 uppercase tracking-wider">Kriteria Interior</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            {criteria.interior.map((item) => (
                                <div key={item.id} className="space-y-2">
                                    <Label>{item.label}</Label>
                                    {/* 4. GANTI defaultValue MENJADI value & onValueChange */}
                                    <Select
                                        name={item.id}
                                        required
                                        value={formValues[item.id]}
                                        onValueChange={(val) => {
                                            if (typeof val === "string") handleSelectChange(item.id, val);
                                        }}
                                    >
                                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {options.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </form>

            {/* POPUP HASIL TETAP SAMA */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-[425px] border-none shadow-2xl p-0 overflow-hidden">
                    <div className="p-6 text-center">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold tracking-tighter">Hasil Penilaian SPK</DialogTitle>
                            <DialogDescription className="text-sm text-slate-500 tracking-tighter">
                                {carName}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="mt-8 flex flex-col items-center">
                            <div className="text-8xl font-black mb-1">{results?.grade}</div>
                            <div className="flex items-center gap-2 bg-primary/2 border border-primary/30 px-4 py-1 rounded-full backdrop-blur-sm">
                                <Star className="fill-yellow-400 text-yellow-400" size={16} />
                                <span className="font-bold">{results?.final.toFixed(2)}%</span>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 bg-white space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-primary/2 rounded-lg border border-primary/30 text-center">
                                <p className="text-[10px] text-slate-600 font-bold uppercase">Skor Eksterior</p>
                                <p className="text-lg font-bold text-slate-700">{results?.ext.toFixed(1)}</p>
                            </div>
                            <div className="p-3 bg-primary/2 rounded-lg border border-primary/30 text-center">
                                <p className="text-[10px] text-slate-600 font-bold uppercase">Skor Interior</p>
                                <p className="text-lg font-bold text-slate-700">{results?.int.toFixed(1)}</p>
                            </div>
                        </div>

                        <div className="flex gap-2 p-3 bg-green-50 text-green-700 border border-green-100 rounded-lg text-xs italic">
                            <CheckCircle2 size={16} className="shrink-0" />
                            <p>Perhitungan selesai menggunakan 32 Aturan Tsukamoto.</p>
                        </div>

                        <Button
                            onClick={saveToDatabase}
                            disabled={isSaving}
                            className="w-full bg-primary hover:bg-primary/80 flex gap-2 p-5 transition-all"
                        >
                            {isSaving ? (
                                <><Loader2 className="animate-spin" size={16} /> Menyimpan...</>
                            ) : (
                                <><Save size={16} /> Simpan Permanen ke Database</>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
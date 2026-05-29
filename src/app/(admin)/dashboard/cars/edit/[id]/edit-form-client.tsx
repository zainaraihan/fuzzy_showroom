// app/(admin)/dashboard/cars/edit/[id]/edit-form-client.tsx
"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// Tambahkan ikon Trash2 dari lucide-react
import { Save, UploadCloud, X, Trash2 } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import Link from "next/link";
import { updateMobil } from "./actions";

export default function EditMobilForm({ initialData, carId }: { initialData: any, carId: string }) {
    const spec = initialData.mobil_spesifikasi?.[0] || {};
    const spk = Array.isArray(initialData.fuzzy_tsukamoto) ? initialData.fuzzy_tsukamoto[0] : initialData.fuzzy_tsukamoto || null;

    const [images, setImages] = useState<string[]>(initialData.foto_detail_mobil || []);

    // Hapus satu foto secara spesifik
    const hapusFoto = (urlHapus: string) => {
        setImages(images.filter((url) => url !== urlHapus));
    };

    // Hapus (Reset) semua foto sekaligus
    const kosongkanGaleri = () => {
        setImages([]);
    };

    const updateMobilWithId = updateMobil.bind(null, carId);

    return (
        <form action={updateMobilWithId} className="mx-auto space-y-6">
            <input type="hidden" name="foto_array" value={JSON.stringify(images)} />

            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Edit Data Mobil</h1>
                    <p className="text-slate-500">Perbarui informasi dan foto unit kendaraan.</p>
                </div>
                <Button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 flex gap-2 p-5"
                    disabled={images.length === 0}
                >
                    <Save size={18} /> Simpan Perubahan
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    {/* INFORMASI DASAR */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Informasi Dasar</CardTitle>
                            <CardDescription>Detail identitas unit yang akan ditampilkan di katalog.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="car_name">Nama Mobil</Label>
                                <Input id="car_name" name="car_name" defaultValue={initialData.nama_mobil} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="prod_year">Tahun Produksi</Label>
                                <Input id="prod_year" name="prod_year" type="number" defaultValue={initialData.tahun_produksi_mobil} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description_text">Deskripsi Singkat</Label>
                                <Textarea
                                    id="description_text"
                                    name="description_text"
                                    defaultValue={spec.deskripsi}
                                    className="min-h-[120px]"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* KELENGKAPAN & SURAT */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Kelengkapan & Surat-surat</CardTitle>
                            <CardDescription>Informasi dokumen legalitas dan fisik kendaraan.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="warna">Warna Kendaraan</Label>
                                <Input id="warna" name="warna" defaultValue={spec.warna} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tipe_registrasi">Tipe Registrasi</Label>
                                <Select name="tipe_registrasi" defaultValue={spec.tipe_registrasi}>
                                    <SelectTrigger id="tipe_registrasi">
                                        <SelectValue placeholder="Pilih Tipe" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="perorangan">Perorangan</SelectItem>
                                        <SelectItem value="perusahaan">Perusahaan</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tanggal_registrasi">Tanggal Registrasi</Label>
                                <Input id="tanggal_registrasi" name="tanggal_registrasi" type="date" defaultValue={spec.tanggal_registrasi} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="masa_stnk">Masa Berlaku STNK</Label>
                                <Input id="masa_stnk" name="masa_stnk" type="date" defaultValue={spec.masa_stnk} />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="buku_servis">Buku Servis</Label>
                                <Select name="buku_servis" defaultValue={spec.buku_servis ? "true" : "false"}>
                                    <SelectTrigger id="buku_servis">
                                        <SelectValue placeholder="Pilih Ketersediaan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="true">Tersedia (Ada)</SelectItem>
                                        <SelectItem value="false">Tidak Tersedia</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* MEDIA & FOTO */}
                    <Card>
                        {/* UPDATE: Header memiliki tombol Kosongkan Galeri */}
                        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
                            <div className="space-y-1">
                                <CardTitle>Galeri Foto</CardTitle>
                                <CardDescription>Tambah foto baru atau kosongkan galeri untuk mengganti seluruhnya.</CardDescription>
                            </div>
                            {images.length > 0 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={kosongkanGaleri}
                                    className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 flex items-center gap-2"
                                >
                                    <Trash2 size={16} /> Kosongkan Galeri
                                </Button>
                            )}
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <CldUploadWidget
                                uploadPreset="showroom_spk" // Pastikan upload preset sesuai
                                options={{ multiple: true, maxFiles: 10 }}
                                onSuccess={(result: any) => {
                                    setImages((prev) => [...prev, result.info.secure_url]);
                                }}
                            >
                                {({ open }) => (
                                    <div
                                        onClick={() => open()}
                                        className="border-2 border-dashed border-slate-300 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors"
                                    >
                                        <UploadCloud className="text-slate-400 mb-2" size={32} />
                                        <p className="text-sm font-medium text-slate-600">Klik untuk tambah foto baru</p>
                                    </div>
                                )}
                            </CldUploadWidget>

                            {/* PREVIEW GALERI EKSISTING */}
                            {images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                                    {images.map((url, index) => (
                                        <div key={index} className="relative group aspect-video rounded-md overflow-hidden border">
                                            <img src={url} alt={`Foto ${index}`} className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => hapusFoto(url)}
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                                title="Hapus foto ini"
                                            >
                                                <X size={14} />
                                            </button>
                                            {index === 0 && (
                                                <div className="absolute bottom-0 inset-x-0 bg-green-600/90 text-[10px] text-white text-center py-1 font-medium">
                                                    COVER UTAMA
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    {/* SPESIFIKASI TEKNIS */}
                    <Card>
                        <CardContent className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="engine_cc">Kapasitas Mesin (CC)</Label>
                                <Input id="engine_cc" name="engine_cc" type="number" defaultValue={spec.cc} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="jarak_tempuh">Jarak Tempuh (KM)</Label>
                                <Input id="jarak_tempuh" name="jarak_tempuh" type="number" defaultValue={spec.jarak_tempuh} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tempat_duduk">Kapasitas Penumpang</Label>
                                <Input id="tempat_duduk" name="tempat_duduk" type="number" defaultValue={spec.tempat_duduk} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="transmission_type">Transmisi</Label>
                                <Select name="transmission_type" defaultValue={spec.transmisi}>
                                    <SelectTrigger id="transmission_type">
                                        <SelectValue placeholder="Pilih Transmisi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="manual">Manual</SelectItem>
                                        <SelectItem value="automatic">Automatic (A/T)</SelectItem>
                                        <SelectItem value="cvt">CVT</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fuel_category">Bahan Bakar</Label>
                                <Select name="fuel_category" defaultValue={spec.bbm}>
                                    <SelectTrigger id="fuel_category">
                                        <SelectValue placeholder="Pilih Bahan Bakar" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="bensin">Bensin (Gasoline)</SelectItem>
                                        <SelectItem value="diesel">Diesel</SelectItem>
                                        <SelectItem value="hybrid">Hybrid</SelectItem>
                                        <SelectItem value="electric">Electric (EV)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* PARAMETER SPK */}
                    <Card className="bg-slate-50 border-blue-100">
                        <CardHeader>
                            <CardTitle className="text-blue-700 text-base">Parameter SPK</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Link href={`/dashboard/cars/spk/${initialData.id_mobil}`}>
                                <Button type="button" variant="outline" className="w-full border-blue-300 text-blue-700 hover:bg-blue-100 bg-white">
                                    Edit Penilaian SPK
                                </Button>
                            </Link>
                            <div className="mt-4 flex justify-between items-center text-sm border-t border-blue-200 pt-4">
                                <span className="text-slate-600">Grade Saat Ini:</span>
                                <span className="font-bold text-slate-800 text-lg">
                                    {spk ? spk.grade_akhir : "-"}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
    );
}
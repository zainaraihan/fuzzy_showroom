// app/(admin)/dashboard/cars/tambah/page.tsx
"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, UploadCloud, CheckCircle, Image as ImageIcon, X } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import { simpanMobil } from "./actions";

export default function TambahMobilPage() {
    // SEKARANG: Gunakan array untuk menampung banyak URL foto
    const [images, setImages] = useState<string[]>([]);

    const hapusFoto = (urlHapus: string) => {
        setImages(images.filter((url) => url !== urlHapus));
    };

    return (
        <form action={simpanMobil} className="mx-auto space-y-6">
            {/* Input tersembunyi mengirimkan array foto dalam bentuk string JSON */}
            <input type="hidden" name="foto_array" value={JSON.stringify(images)} />

            <div className="flex flex-col sm:flex-row justify-between sm:items-end items-start gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Tambah Mobil Baru</h1>
                    <p className="text-slate-500">Masukkan data unit dan unggah hingga 10 foto.</p>
                </div>
                <Button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 flex gap-2 p-5 sm:w-auto w-full justify-center"
                    disabled={images.length === 0}
                >
                    <Save size={18} /> Simpan Data Unit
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
                                <Input id="car_name" name="car_name" placeholder="Contoh: Honda Civic Type R" required />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="prod_year">Tahun Produksi</Label>
                                <Input id="prod_year" name="prod_year" type="number" placeholder="Contoh: 2020" required />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description_text">Deskripsi Singkat</Label>
                                <Textarea
                                    id="description_text"
                                    name="description_text"
                                    placeholder="Jelaskan kondisi umum mobil..."
                                    className="min-h-[120px]"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Kelengkapan & Surat-surat</CardTitle>
                            <CardDescription>Informasi dokumen legalitas dan fisik kendaraan.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="warna">Warna Kendaraan</Label>
                                <Input id="warna" name="warna" placeholder="Contoh: Abu-abu" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tipe_registrasi">Tipe Registrasi</Label>
                                <Select name="tipe_registrasi">
                                    <SelectTrigger id="tipe_registrasi" className="w-full">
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
                                <Input id="tanggal_registrasi" name="tanggal_registrasi" type="date" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="masa_stnk">Masa Berlaku STNK</Label>
                                <Input id="masa_stnk" name="masa_stnk" type="date" />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="buku_servis">Buku Servis</Label>
                                <Select name="buku_servis">
                                    <SelectTrigger id="buku_servis" className="w-full">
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

                    {/* MEDIA & FOTO (MULTIPLE UPLOAD) */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Galeri Foto</CardTitle>
                            <CardDescription>Foto urutan pertama akan otomatis menjadi cover utama.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <CldUploadWidget
                                uploadPreset="showroom_spk"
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
                                        <p className="text-sm font-medium text-slate-600">Klik untuk upload foto (Maks. 10)</p>
                                    </div>
                                )}
                            </CldUploadWidget>

                            {/* PREVIEW GALERI */}
                            {images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                                    {images.map((url, index) => (
                                        <div key={index} className="relative group aspect-video rounded-md overflow-hidden border">
                                            <img src={url} alt="Preview" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => hapusFoto(url)}
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X size={12} />
                                            </button>
                                            {index === 0 && (
                                                <div className="absolute bottom-0 inset-x-0 bg-green-600/90 text-[10px] text-white text-center py-0.5">
                                                    COVER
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
                    <Card>
                        <CardContent className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="engine_cc">Kapasitas Mesin (CC)</Label>
                                <Input id="engine_cc" name="engine_cc" type="number" placeholder="Contoh: 2000" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="jarak_tempuh">Jarak Tempuh (KM)</Label>
                                <Input id="jarak_tempuh" name="jarak_tempuh" type="number" placeholder="Contoh: 18000" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tempat_duduk">Kapasitas Penumpang</Label>
                                <Input id="tempat_duduk" name="tempat_duduk" type="number" placeholder="Contoh: 5" />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="transmission_type">Transmisi</Label>
                                <Select name="transmission_type">
                                    <SelectTrigger id="transmission_type" className="w-full">
                                        <SelectValue placeholder="Pilih Transmisi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="manual">Manual</SelectItem>
                                        <SelectItem value="automatic">Automatic (A/T)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="fuel_category">Bahan Bakar</Label>
                                <Select name="fuel_category">
                                    <SelectTrigger id="fuel_category" className="w-full">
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
                </div>
            </div>
        </form>
    );
}
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { Camera, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CarGalleryClient({ photos, carName }: { photos: string[], carName: string }) {
    const [activeIndex, setActiveIndex] = useState(0);

    const nextPhoto = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % photos.length);
    };

    const prevPhoto = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
    };

    return (
        <div className="w-full space-y-4">

            {/* --- LAYOUT MOBILE: PURE SLIDER (Tetap seperti sebelumnya karena sudah oke) --- */}
            <div className="block md:hidden relative group">
                <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar rounded-xl border">
                    {photos.map((foto, index) => (
                        <div key={index} className="flex-none w-full snap-center aspect-[4/3] bg-slate-100">
                            <img
                                src={foto}
                                alt={`${carName} ${index}`}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    ))}
                </div>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full flex items-center gap-2">
                    <Camera size={12} /> {photos.length} Foto
                </div>
            </div>

            {/* --- LAYOUT DESKTOP: BENTO GRID DENGAN SLIDER --- */}
            <div className="hidden md:grid grid-cols-12 gap-3">

                {/* 1. Foto Utama (Slider Area) */}
                <div className="col-span-8 relative rounded-2xl overflow-hidden border group">
                    <img
                        src={photos[activeIndex]}
                        alt={carName}
                        className="w-full h-full object-cover transition-all duration-500"
                    />

                    {/* Tombol Navigasi Slider */}
                    <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={prevPhoto}
                            className="bg-white/90 hover:bg-white text-slate-900 p-2 rounded-full shadow-lg transition-transform active:scale-90"
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <button
                            onClick={nextPhoto}
                            className="bg-white/90 hover:bg-white text-slate-900 p-2 rounded-full shadow-lg transition-transform active:scale-90"
                        >
                            <ChevronRight size={24} />
                        </button>
                    </div>

                    {/* Counter Floating */}
                    <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-lg border border-white/10">
                        {activeIndex + 1} / {photos.length}
                    </div>
                </div>

                {/* 2. Sisi Kanan (Thumbnails & Trigger Lihat Semua) */}
                <div className="col-span-4 grid grid-rows-2 gap-3">
                    <div
                        onClick={() => setActiveIndex(1 % photos.length)}
                        className={cn(
                            "relative rounded-2xl overflow-hidden border cursor-pointer transition-all",
                            activeIndex === 1 ? "ring-2 ring-blue-500" : "hover:opacity-90"
                        )}
                    >
                        <img src={photos[1] || photos[0]} className="w-full h-full object-cover" alt="Thumb 1" />
                    </div>

                    {/* Trigger Lihat Semua */}
                    <Dialog>
                        <DialogTrigger>
                            <div className="relative rounded-2xl overflow-hidden border cursor-pointer group">
                                <img src={photos[2] || photos[0]} className="w-full h-full object-cover" alt="Thumb 2" />
                                <div className="absolute inset-0 bg-black/60 group-hover:bg-black/50 transition-colors flex flex-col items-center justify-center text-white">
                                    <span className="text-2xl font-bold">+{photos.length}</span>
                                    <span className="text-xs font-medium uppercase tracking-wider">Lihat Semua</span>
                                </div>
                            </div>
                        </DialogTrigger>

                        {/* MODAL: VERTICAL SCROLL LAYOUT */}
                        <DialogContent className="max-w-[95vw] md:max-w-[90vw] h-[90vh] p-0 overflow-hidden flex flex-col bg-slate-50">
                            <div className="p-4 border-bottom bg-white flex justify-between items-center sticky top-0 z-10">
                                <div>
                                    <DialogTitle className="text-lg font-bold">{carName}</DialogTitle>
                                    <p className="text-xs text-slate-500">Scroll ke bawah untuk melihat semua foto ({photos.length})</p>
                                </div>
                            </div>

                            {/* Area Scroll Vertikal */}
                            <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scrollbar-thin scrollbar-thumb-slate-300">
                                {photos.map((foto, idx) => (
                                    <div key={idx} className="space-y-2">
                                        <div className="bg-white rounded-xl overflow-hidden border shadow-sm">
                                            <img
                                                src={foto}
                                                alt={`Detail ${idx + 1}`}
                                                className="w-full h-auto object-cover max-h-[80vh] mx-auto"
                                            />
                                        </div>
                                    </div>
                                ))}
                                <div className="py-10 text-center">
                                    <p className="text-slate-400 text-sm italic">Akhir dari galeri foto</p>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}
"use client"; // Wajib ditambahkan karena kita menggunakan useState

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react"; // Import icon untuk menu burger

export default function Navbar() {
    // State untuk mengontrol buka/tutup menu di mobile
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Fungsi untuk toggle menu
    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    // Fungsi untuk menutup menu saat link diklik
    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-xs">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 lg:px-4">

                {/* Logo (Tetap Sama) */}
                <Link href="/" className="text-xl font-bold tracking-tighter text-primary">
                    <Image
                        src="/logo.svg"
                        alt="Logo Showroom"
                        width={150}
                        height={40}
                        className="object-contain"
                        priority
                    />
                </Link>

                {/* ----------------------------------------------------- */}
                {/* TAMPILAN DESKTOP (Tampil di medium ke atas, hidden di mobile) */}
                {/* ----------------------------------------------------- */}
                {/* <div className="hidden md:flex items-center gap-8 text-sm font-medium">
                    <Link href="/" className="hover:text-blue-600 transition-colors">Katalog</Link>
                    <Link href="/tentang" className="hover:text-blue-600 transition-colors">Tentang Kami</Link>
                    <Link href="/kontak" className="hover:text-blue-600 transition-colors">Kontak</Link>
                </div> */}

                {/* ----------------------------------------------------- */}
                {/* TOMBOL BURGER MOBILE (Hidden di desktop, tampil di mobile) */}
                {/* ----------------------------------------------------- */}
                {/* <button
                    className="md:hidden p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
                    onClick={toggleMobileMenu}
                    aria-label="Toggle Menu"
                >
                    {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button> */}
            </div>

            {/* ----------------------------------------------------- */}
            {/* DROPDOWN MENU MOBILE */}
            {/* ----------------------------------------------------- */}
            {isMobileMenuOpen && (
                <div className="md:hidden absolute top-16 left-0 w-full bg-white border-b shadow-lg animate-in slide-in-from-top-2">
                    <div className="flex flex-col px-6 py-4 space-y-4 text-sm font-medium bg-white">
                        <Link
                            href="/"
                            onClick={closeMobileMenu}
                            className="block w-full py-2 hover:text-blue-600 transition-colors border-b border-gray-100"
                        >
                            Katalog
                        </Link>
                        <Link
                            href="/tentang"
                            onClick={closeMobileMenu}
                            className="block w-full py-2 hover:text-blue-600 transition-colors border-b border-gray-100"
                        >
                            Tentang Kami
                        </Link>
                        <Link
                            href="/kontak"
                            onClick={closeMobileMenu}
                            className="block w-full py-2 hover:text-blue-600 transition-colors border-b border-gray-100"
                        >
                            Kontak
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
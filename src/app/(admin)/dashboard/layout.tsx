"use client";

import { useState, useEffect } from "react"; // Tambahkan useEffect
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { LayoutDashboard, Car, PlusCircle, LogOut, FileText, Menu, X, User } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // State untuk menyimpan data admin
    const [adminName, setAdminName] = useState("Admin");
    const [adminFoto, setAdminFoto] = useState("");

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Fetch data profil admin
    useEffect(() => {
        const fetchAdminProfile = async () => {
            // 1. Ambil data user yang sedang login dari Auth
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                // 2. Ambil data spesifik dari tabel 'admins'
                // GANTI 'id' DENGAN NAMA KOLOM RELASI DI TABEL ADMINS KAMU (misal: 'user_id' atau 'email')
                const { data, error } = await supabase
                    .from('admins')
                    .select('nama_admin, foto_admin') // GANTI DENGAN NAMA KOLOM DI TABELMU
                    .eq('id_admin', user.id) // Asumsi relasinya menggunakan id auth
                    .single();

                if (data && !error) {
                    if (data.nama_admin) setAdminName(data.nama_admin);
                    if (data.foto_admin) setAdminFoto(data.foto_admin);
                }
            }
        };

        fetchAdminProfile();
    }, [supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
    };

    const getLinkStyle = (path: string) => {
        const isActive = pathname === path;
        return isActive
            ? "flex items-center gap-3 p-3 bg-black/8 rounded-lg text-primary font-medium text-sm transition-all"
            : "flex items-center gap-3 p-3 hover:bg-black/95 rounded-lg transition-colors hover:text-white text-sm text-slate-600";
    };

    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    return (
        <div className="flex min-h-screen bg-white">

            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={closeMobileMenu}
                />
            )}

            <aside
                className={`
                    w-64 bg-white flex flex-col h-screen border-r 
                    fixed md:sticky top-0 z-40 
                    transition-transform duration-300 ease-in-out
                    ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                    print:hidden
                `}
            >
                <div className="p-6 text-xl font-bold flex items-center justify-between">
                    <Image src="/logo.webp" alt="Logo Showroom" width={140} height={40} className="object-contain" />
                    <button
                        className="md:hidden text-slate-500 hover:bg-slate-100 p-1 rounded-md"
                        onClick={closeMobileMenu}
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-4 mt-2">
                    <Link className={getLinkStyle("/dashboard")} href="/dashboard" onClick={closeMobileMenu}>
                        <LayoutDashboard size={16} />
                        Dashboard
                    </Link>

                    <Link className={getLinkStyle("/dashboard/cars")} href="/dashboard/cars" onClick={closeMobileMenu}>
                        <Car size={16} />
                        Daftar Mobil
                    </Link>

                    <Link className={getLinkStyle("/dashboard/cars/tambah")} href="/dashboard/cars/tambah" onClick={closeMobileMenu}>
                        <PlusCircle size={16} />
                        Tambah Mobil
                    </Link>

                    <div className="border-t border-slate-200"></div>

                    <Link className={getLinkStyle("/dashboard/report")} href="/dashboard/report" onClick={closeMobileMenu}>
                        <FileText size={16} />
                        Laporan
                    </Link>
                </nav>

                <div className="p-4 border-t">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 p-2 w-full text-red-500 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto bg-black/[0.02] w-full print:bg-white">
                <header className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-8 sticky top-0 z-10 print:hidden">
                    <div className="flex items-center gap-3">
                        <button
                            className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="font-semibold text-xl text-slate-700">Panel Admin</h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            {/* Menampilkan Nama Dinamis */}
                            <p className="text-sm font-medium text-slate-900 leading-none">{adminName}</p>
                        </div>

                        {/* Menampilkan Foto Dinamis atau Fallback Avatar */}
                        {adminFoto ? (
                            <Image
                                src={adminFoto}
                                alt="Profil Admin"
                                width={36}
                                height={36}
                                className="w-9 h-9 bg-slate-200 rounded-full border-[3px] border-primary object-cover"
                            />
                        ) : (
                            <div className="w-9 h-9 bg-slate-200 rounded-full border border-slate-300 flex items-center justify-center text-slate-500">
                                <User size={18} />
                            </div>
                        )}
                    </div>
                </header>

                <div className="bg-black/1 p-4 sm:p-8 print:p-0 print:bg-transparent">
                    {children}
                </div>
            </main>
        </div>
    );
}
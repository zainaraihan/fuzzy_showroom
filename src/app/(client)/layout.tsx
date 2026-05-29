import Navbar from "../../../components/client/navbar"

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col min-h-screen">
            {/* Navbar ditaruh di sini agar muncul di semua halaman client */}
            <Navbar />

            {/* Isi dari page.tsx masing-masing halaman akan muncul di {children} */}
            <main className="flex-grow">
                {children}
            </main>

            {/* Anda juga bisa tambah Footer di sini nanti */}
            <footer className="p-6 border-t text-center text-xs text-muted-foreground">
                © 2024 Showroom Mobil SPK. All rights reserved.
            </footer>
        </div>
    )
}
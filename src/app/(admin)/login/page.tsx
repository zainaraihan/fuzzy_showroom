import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { login } from "./actions";

// 1. Tambahkan 'async' dan ubah tipe searchParams menjadi Promise
export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ message?: string }>;
}) {
    // 2. Tambahkan await untuk membuka isi searchParams (Aturan baru Next.js 15)
    const resolvedSearchParams = await searchParams;

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <Card className="w-full max-w-md shadow-lg border-none">
                <CardHeader className="space-y-2 text-center pb-6">
                    <div className="flex justify-center mb-4 pt-4">
                        <Image
                            src="/logo.webp"
                            alt="Logo Showroom"
                            width={200}
                            height={32}
                            className="object-contain"
                        />
                    </div>
                    <CardTitle className="text-2xl font-bold text-slate-900">Login Admin</CardTitle>
                    <CardDescription>
                        Masukkan email dan password untuk masuk ke sistem SPK.
                    </CardDescription>
                </CardHeader>

                <form action={login}>
                    <CardContent className="space-y-4">
                        {/* 3. Gunakan resolvedSearchParams di sini */}
                        {resolvedSearchParams?.message && (
                            <div className="p-3 bg-red-100 text-red-600 text-sm rounded-md text-center font-medium">
                                {resolvedSearchParams.message}
                            </div>
                        )}

                        {/* Input Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="admin@showroom.com"
                                required
                            />
                        </div>

                        {/* Input Password */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                            </div>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </CardContent>

                    <CardFooter>
                        <Button type="submit" className="w-full text-base py-6" size="lg">
                            Masuk ke Dashboard
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
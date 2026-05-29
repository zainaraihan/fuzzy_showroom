"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export default function PrintButton() {
    return (
        <Button
            variant="outline"
            onClick={() => window.print()}
            className="flex justify-center gap-2 p-5 w-full sm:w-auto bg-white hover:bg-slate-50 print:hidden"
        >
            <Printer size={18} /> Cetak Laporan
        </Button>
    );
}
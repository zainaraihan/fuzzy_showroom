"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell, PieChart, Pie, Legend } from "recharts";

interface ChartProps {
    gradeData: { name: string; total: number }[];
    statusData: { name: string; value: number; color: string }[];
}

export default function ReportCharts({ gradeData, statusData }: ChartProps) {
    // Warna untuk bar chart Grade
    const gradeColors: Record<string, string> = {
        "Grade A": "#009966",
        "Grade B": "#155dfc",
        "Grade C": "#e78d33",
        "Belum SPK": "#cbd5e1"
    };

    const statusColors: Record<string, string> = {
        "Tersedia": "#b2914e",
        "Terjual": "#cbd5e1",
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
            {/* BAR CHART: Distribusi Grade */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base text-slate-700">Distribusi Kualitas Unit (Grade)</CardTitle>
                    <CardDescription>Berdasarkan hasil penilaian SPK Tsukamoto</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={gradeData}>
                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                <Tooltip
                                    cursor={{ fill: '#f1f5f9' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                                    {gradeData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={gradeColors[entry.name] || "#94a3b8"} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* PIE CHART: Status Kendaraan */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base text-slate-700">Proporsi Status Kendaraan</CardTitle>
                    <CardDescription>Perbandingan unit tersedia, terjual, dan ditunda</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={statusColors[entry.name] || "#94a3b8"} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
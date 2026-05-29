// src/lib/fuzzy-logic.ts

export const calculateFuzzyTsukamoto = (values: number[]) => {
    // 1. Fuzzifikasi: Menghitung nilai keanggotaan (μ)
    const members = values.map(x => ({
        standar: (100 - x) / 20, // Kurva Turun
        prima: (x - 75) / 20,    // Kurva Naik
    }));

    let totalAlphaZ = 0;
    let totalAlpha = 0;

    // 2. Rule Base (16 Aturan): 2 Himpunan ^ 4 Variabel
    for (let i = 0; i < 16; i++) {
        const combination = [
            (i >> 3) & 1, // Kriteria 1 (0: Standar, 1: Prima)
            (i >> 2) & 1,
            (i >> 1) & 1,
            (i >> 0) & 1,
        ];

        // Alpha (α) = Nilai keanggotaan terkecil dalam satu aturan
        const alpha = Math.min(
            combination[0] ? members[0].prima : members[0].standar,
            combination[1] ? members[1].prima : members[1].standar,
            combination[2] ? members[2].prima : members[2].standar,
            combination[3] ? members[3].prima : members[3].standar
        );

        // Konsekuensi Aturan (Z): Jika Prima >= 3 maka Istimewa, else Standar
        const primaCount = combination.filter(v => v === 1).length;
        let z = 0;

        if (primaCount >= 3) {
            // THEN Istimewa (Kurva Naik): Z = 75 + (α * 20)
            z = 75 + (alpha * 20);
        } else {
            // THEN Standar (Kurva Turun): Z = 100 - (α * 20)
            z = 100 - (alpha * 20);
        }

        totalAlphaZ += alpha * z;
        totalAlpha += alpha;
    }

    // 3. Defuzzifikasi
    return totalAlpha === 0 ? 75 : totalAlphaZ / totalAlpha;
};
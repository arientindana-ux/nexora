// Tarif dalam basis point (250 = 2,5%). Angka contoh, bukan kesepakatan nyata.
export const RATE_BPS = 250;
export const commission = (price: number) => Math.floor((price * RATE_BPS) / 10000);

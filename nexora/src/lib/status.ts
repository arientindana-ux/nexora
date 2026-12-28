// Perpindahan status yang diizinkan.
export const NEXT: Record<string, string[]> = {
  PENDING: ["PAID", "EXPIRED"],
  PAID: ["PROCESSING", "REFUNDING"],
  PROCESSING: ["SUCCESS", "FAILED", "UNKNOWN"],
  UNKNOWN: ["SUCCESS", "FAILED"],
  SUCCESS: ["REFUNDING"],
  FAILED: ["REFUNDING"],
  REFUNDING: ["REFUNDED"],
};


// Nama status untuk ditampilkan. Nilai di database tetap memakai kode aslinya.
const LABEL: Record<string, string> = {
  PENDING: "Menunggu pembayaran",
  PAID: "Dibayar",
  PROCESSING: "Diproses",
  SUCCESS: "Berhasil",
  FAILED: "Gagal",
  UNKNOWN: "Perlu dicek",
  EXPIRED: "Kedaluwarsa",
  REFUNDING: "Refund diproses",
  REFUNDED: "Dana kembali",
};
export const statusLabel = (s: string) => LABEL[s] ?? s;

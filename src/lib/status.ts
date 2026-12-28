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

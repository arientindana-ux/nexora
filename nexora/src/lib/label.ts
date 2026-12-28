import { games } from "@/providers/mock";

export function productName(id: string) {
  for (const g of games) {
    const p = g.products.find((x) => x.id === id);
    if (p) return `${g.name}, ${p.label}`;
  }
  return id;
}

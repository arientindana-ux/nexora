// SIMULASI: bukan supplier asli. Harga dalam rupiah (integer).
export type Product = { id: string; label: string; price: number };
export type Game = { id: string; name: string; category: string; needsServer: boolean; products: Product[] };

const g = (id: string, name: string, category: string, unit: string, needsServer = false): Game => ({
  id, name, category, needsServer,
  products: [[86, 20000], [172, 39000], [429, 96000]].map(([n, price]) => ({ id: `${id}-${n}`, label: `${n} ${unit}`, price })),
});

export const games: Game[] = [
  g("mlbb", "Mobile Legends", "MOBA", "Diamond", true),
  g("hok", "Honor of Kings", "MOBA", "Token"),
  g("ff", "Free Fire", "Battle Royale", "Diamond"),
  g("pubg", "PUBG Mobile", "Battle Royale", "UC"),
  g("genshin", "Genshin Impact", "RPG", "Crystal", true),
  g("hsr", "Honkai: Star Rail", "RPG", "Shard", true),
  g("roblox", "Roblox", "Gaming Currency", "Robux"),
  g("steam", "Steam Wallet", "Gaming Currency", "Poin"),
];

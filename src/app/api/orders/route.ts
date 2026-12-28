import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { games } from "@/providers/mock";

// Kunci rahasia hanya dipakai di server.
function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

const schema = z.object({
  gameId: z.string(), productId: z.string(), key: z.string().uuid(),
  playerId: z.string().trim().regex(/^[A-Za-z0-9_]{4,20}$/),
  serverId: z.string().trim().max(10).optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("ID pemain harus 4-20 huruf atau angka.", 400);
  const d = parsed.data;
  const game = games.find((x) => x.id === d.gameId);
  const product = game?.products.find((p) => p.id === d.productId);
  if (!game || !product) return fail("Produk tidak ditemukan.", 404);
  if (game.needsServer && !d.serverId) return fail("Isi ID server.", 400);
  const client = db();
  if (!client) return fail("Database belum disetel di .env.local.", 503);

  // Pengguna dikenali dari token yang diverifikasi server, bukan dari isian browser.
  let userId: string | null = null;
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (token) {
    const { data: auth } = await client.auth.getUser(token);
    if (!auth.user) return fail("Sesi habis. Silakan masuk lagi.", 401);
    userId = auth.user.id;
  }
  const ref = `SIM-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
  const { error } = await client.from("orders").insert({
    ref, user_id: userId, product_id: product.id, player_id: d.playerId, server_id: d.serverId || null,
    price_idr: product.price, idempotency_key: d.key,
  });
  // 23505 = kunci sudah ada, jadi kembalikan order yang lama.
  if (error && error.code !== "23505") { console.error(error); return fail("Gagal menyimpan order.", 500); }
  const { data } = await client.from("orders").select("ref, price_idr, status").eq("idempotency_key", d.key).single();
  if (!data) return fail("Gagal membaca order.", 500);
  return NextResponse.json({ ref: data.ref, price: data.price_idr, status: data.status });
}

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref")?.trim().toUpperCase();
  if (!ref) return fail("Isi nomor order.", 400);
  const client = db();
  if (!client) return fail("Database belum disetel di .env.local.", 503);
  const { data, error } = await client.from("orders").select("ref, product_id, price_idr, status, created_at").eq("ref", ref).maybeSingle();
  if (error) { console.error(error); return fail("Gagal membaca database.", 500); }
  return data ? NextResponse.json(data) : fail("Order tidak ditemukan.", 404);
}

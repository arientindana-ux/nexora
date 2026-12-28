import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { NEXT } from "@/lib/status";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// Setiap request diperiksa di server: token valid DAN is_admin.
async function adminDb(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!url || !key || !token) return null;
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await db.auth.getUser(token);
  if (!data.user) return null;
  const { data: profile } = await db.from("profiles").select("is_admin").eq("id", data.user.id).single();
  return profile?.is_admin ? db : null;
}

export async function GET(req: Request) {
  const db = await adminDb(req);
  if (!db) return fail("Khusus admin. Masuk dulu lewat halaman Akun.", 403);
  const orders = await db.from("orders").select("ref, product_id, price_idr, status").order("created_at", { ascending: false }).limit(100);
  const ledger = await db.from("commission_ledger").select("amount_idr, kind").limit(1000);
  if (orders.error || ledger.error) return fail("Gagal membaca database.", 500);
  const commission = ledger.data.reduce((sum, x) => sum + (x.kind === "EARNED" ? x.amount_idr : -x.amount_idr), 0);
  return NextResponse.json({ orders: orders.data, commission });
}

const schema = z.object({ ref: z.string(), from: z.string(), to: z.string() });

export async function PATCH(req: Request) {
  const db = await adminDb(req);
  if (!db) return fail("Khusus admin.", 403);
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success || !NEXT[p.data.from]?.includes(p.data.to)) return fail("Perubahan status tidak diizinkan.", 400);
  // Hanya berubah kalau status di database masih sama dengan yang dilihat admin.
  const { data, error } = await db.from("orders").update({ status: p.data.to }).eq("ref", p.data.ref).eq("status", p.data.from).select("ref");
  if (error) { console.error(error); return fail("Gagal mengubah status.", 500); }
  if (!data.length) return fail("Status sudah berubah. Data dimuat ulang.", 409);
  return NextResponse.json({ ok: true });
}

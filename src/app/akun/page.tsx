"use client";
import { productName } from "@/lib/label";
import { useEffect, useState } from "react";
import { browserDb } from "@/lib/supabase";

type Order = { ref: string; product_id: string; price_idr: number; status: string };

export default function Akun() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const db = browserDb();
    if (!db) return setMsg("Publishable key belum diisi di .env.local.");
    const { data } = await db.auth.getSession();
    setUser(data.session?.user.email ?? null);
    if (!data.session) return setOrders([]);
    const res = await db.from("orders").select("ref, product_id, price_idr, status").order("created_at", { ascending: false });
    if (res.error) return setMsg(res.error.message);
    setOrders(res.data);
  }
  useEffect(() => { void load(); }, []);

  async function auth(mode: "masuk" | "daftar") {
    const db = browserDb();
    if (!db) return;
    setMsg("Memproses");
    const { data, error } = mode === "masuk"
      ? await db.auth.signInWithPassword({ email, password })
      : await db.auth.signUp({ email, password });
    if (error) return setMsg(error.message);
    setPassword("");
    setMsg(data.session ? "" : "Cek email kamu untuk konfirmasi, lalu masuk.");
    await load();
  }

  async function logout() {
    await browserDb()?.auth.signOut();
    setMsg("");
    await load();
  }

  return (
    <main>
      <a href="/" style={{ color: "inherit" }}>Kembali</a>
      <section className="panel">
        <h2>{user ? "Akun saya" : "Masuk atau daftar"}</h2>
        {user ? (
          <>
            <p>{user}</p>
            <button className="cta" onClick={logout}>Keluar</button>
            <h3>Riwayat order</h3>
            {orders.map((o) => (
              <div className="item" key={o.ref}>
                <div><b>{productName(o.product_id)}</b><small>{o.ref}, Rp{o.price_idr.toLocaleString("id-ID")}</small></div>
                <span className={`badge ${o.status}`}>{o.status}</span>
              </div>
            ))}
            {!orders.length && <p>Belum ada order di akun ini.</p>}
          </>
        ) : (
          <>
            <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password (minimal 6 karakter)<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="cta" onClick={() => auth("masuk")}>Masuk</button>
            <button className="cta" onClick={() => auth("daftar")}>Daftar</button>
          </>
        )}
        <p aria-live="polite">{msg}</p>
      </section>
    </main>
  );
}

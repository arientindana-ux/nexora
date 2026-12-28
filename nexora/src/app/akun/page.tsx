"use client";
import { productName } from "@/lib/label";
import { useEffect, useState } from "react";
import { browserDb } from "@/lib/supabase";
import Nav from "@/components/Nav";
import Status from "@/components/Status";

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
    <main className="page">
      <Nav current="akun" />
      <section className="wrap narrow">
        <h1>{user ? "Akun saya" : "Masuk atau daftar"}</h1>
        {user ? (
          <>
            <div className="who"><span>{user}</span><button className="quiet" onClick={logout}>Keluar</button></div>
            <h2>Riwayat order</h2>
            <div className="list">
              {orders.map((o) => (
                <div className="item" key={o.ref}>
                  <div><b>{productName(o.product_id)}</b><small className="num">{o.ref}</small></div>
                  <div className="end"><span className="num">Rp{o.price_idr.toLocaleString("id-ID")}</span><Status value={o.status} /></div>
                </div>
              ))}
              {!orders.length && <p className="empty">Belum ada order di akun ini.</p>}
            </div>
          </>
        ) : (
          <form className="panel" onSubmit={(e) => { e.preventDefault(); void auth("masuk"); }}>
            <label>Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password<input type="password" autoComplete="current-password" aria-describedby="pw" value={password} onChange={(e) => setPassword(e.target.value)} /><small id="pw">Minimal 6 karakter</small></label>
            <button className="cta">Masuk</button>
            <button className="quiet" type="button" onClick={() => auth("daftar")}>Daftar</button>
          </form>
        )}
        <p className="msg" aria-live="polite">{msg}</p>
      </section>
    </main>
  );
}

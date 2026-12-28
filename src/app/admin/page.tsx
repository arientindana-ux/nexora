"use client";
import { productName } from "@/lib/label";
import { useEffect, useState } from "react";
import { browserDb } from "@/lib/supabase";
import { NEXT } from "@/lib/status";

type Order = { ref: string; product_id: string; price_idr: number; status: string };
const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function Admin() {
  const [data, setData] = useState<{ orders: Order[]; commission: number } | null>(null);
  const [msg, setMsg] = useState("Memuat");

  async function call(init?: RequestInit) {
    const token = (await browserDb()?.auth.getSession())?.data.session?.access_token;
    const r = await fetch("/api/admin", { ...init, headers: { Authorization: `Bearer ${token ?? ""}` } });
    const body = await r.json();
    if (!r.ok) throw new Error(body.error);
    return body;
  }
  async function load() {
    try { setData(await call()); setMsg(""); } catch (e) { setMsg((e as Error).message); }
  }
  async function change(o: Order, to: string) {
    let note = "";
    try { await call({ method: "PATCH", body: JSON.stringify({ ref: o.ref, from: o.status, to }) }); }
    catch (e) { note = (e as Error).message; }
    await load();
    if (note) setMsg(note);
  }
  useEffect(() => { void load(); }, []);

  const count = (s: string) => data?.orders.filter((o) => o.status === s).length ?? 0;

  return (
    <main>
      <style>{`
        .stats,.row{display:grid;gap:12px}
        .stats{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
        .box,.row{padding:18px;border-radius:18px;border:1px solid #a99fce33;background:linear-gradient(150deg,#232748cc,#15172a);box-shadow:0 12px 30px #0006}
        .box b{display:block;font-size:1.7rem}
        .row{margin-top:12px}
        .row button{margin:0 8px 0 0;padding:8px 14px;border-radius:99px;border:1px solid #8fd3dc66;background:none;color:inherit;font:inherit;font-size:.8rem;cursor:pointer}
      `}</style>
      <a href="/" style={{ color: "inherit" }}>Kembali</a>
      <h1>Admin</h1>
      <p aria-live="polite">{msg}</p>
      {data && (
        <>
          <div className="stats">
            <div className="box">Order terakhir<b>{data.orders.length}</b></div>
            <div className="box">Pending<b>{count("PENDING")}</b></div>
            <div className="box">Sukses<b>{count("SUCCESS")}</b></div>
            <div className="box">Komisi simulasi<b>{rp(data.commission)}</b></div>
          </div>
          {data.orders.map((o) => (
            <div className="row" key={o.ref}>
              <div><b>{productName(o.product_id)}</b> <span className={`badge ${o.status}`}>{o.status}</span><br /><small>{o.ref}, {rp(o.price_idr)}</small></div>
              <div>{(NEXT[o.status] ?? []).map((s) => <button key={s} onClick={() => change(o, s)}>Jadikan {s}</button>)}</div>
            </div>
          ))}
          {!data.orders.length && <p>Belum ada order.</p>}
        </>
      )}
    </main>
  );
}

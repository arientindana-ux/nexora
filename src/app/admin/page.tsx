"use client";
import { productName } from "@/lib/label";
import { useEffect, useState } from "react";
import { browserDb } from "@/lib/supabase";
import { NEXT, statusLabel } from "@/lib/status";
import Nav from "@/components/Nav";
import Status from "@/components/Status";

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
    <main className="page">
      <Nav />
      <div className="wrap">
        <h1>Admin</h1>
        <p className="msg" aria-live="polite">{msg}</p>
        {data && (
          <>
            <dl className="stats">
              <div><dt>Order terakhir</dt><dd>{data.orders.length}</dd></div>
              <div><dt>Menunggu pembayaran</dt><dd>{count("PENDING")}</dd></div>
              <div><dt>Berhasil</dt><dd>{count("SUCCESS")}</dd></div>
              <div><dt>Komisi simulasi</dt><dd>{rp(data.commission)}</dd></div>
            </dl>
            <div className="list">
              {data.orders.map((o) => (
                <div className="item admin" key={o.ref}>
                  <div><b>{productName(o.product_id)}</b><small className="num">{o.ref}</small></div>
                  <span className="num price">{rp(o.price_idr)}</span>
                  <Status value={o.status} />
                  <div className="actions">{NEXT[o.status] && <small>Ubah ke</small>}{(NEXT[o.status] ?? []).map((s) => <button className="quiet" key={s} onClick={() => change(o, s)}>{statusLabel(s)}</button>)}</div>
                </div>
              ))}
              {!data.orders.length && <p className="empty">Belum ada order.</p>}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

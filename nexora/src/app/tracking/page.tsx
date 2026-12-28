"use client";
import { productName } from "@/lib/label";
import { useEffect, useState } from "react";
import Cloud from "@/components/Cloud";
import Nav from "@/components/Nav";
import Status from "@/components/Status";

type Order = { ref: string; product_id: string; price_idr: number; status: string };

export default function Tracking() {
  const [ref, setRef] = useState("");
  const [msg, setMsg] = useState("");
  const [order, setOrder] = useState<Order | null>(null);

  // Nomor dari struk ikut terisi, pembeli tinggal menekan tombol.
  useEffect(() => { setRef(new URLSearchParams(window.location.search).get("ref") ?? ""); }, []);

  async function check() {
    setOrder(null);
    setMsg("Mencari order");
    try {
      const r = await fetch(`/api/orders?ref=${encodeURIComponent(ref)}`);
      const d = await r.json();
      if (r.ok) setOrder(d);
      setMsg(r.ok ? "" : d.error);
    } catch { setMsg("Koneksi gagal. Coba lagi."); }
  }

  return (
    <main className="page">
      <Nav current="tracking" />
      <section className="wrap narrow">
        <h1>Lacak order</h1>
        <form className="panel" onSubmit={(e) => { e.preventDefault(); void check(); }}>
          <label>Nomor order<input className="num" autoComplete="off" value={ref} placeholder="SIM-" onChange={(e) => setRef(e.target.value)} /></label>
          <button className="cta">Cek status</button>
        </form>
        <div aria-live="polite">
          <p className="msg">{msg}</p>
          {order && (
            <div className="slip">
              <div className="slip-head"><Cloud size={32} /><span>Struk order<small>Simulasi</small></span></div>
              <dl>
                <div><dt>Nomor order</dt><dd className="num">{order.ref}</dd></div>
                <div><dt>Produk</dt><dd>{productName(order.product_id)}</dd></div>
                <div><dt>Status</dt><dd><Status value={order.status} /></dd></div>
              </dl>
              <div className="total"><span>Total</span><b className="num">Rp{order.price_idr.toLocaleString("id-ID")}</b></div>
              {order.status === "PENDING" && <p>Order sudah tercatat, tapi belum dibayar atau diproses.</p>}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

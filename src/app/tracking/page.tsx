"use client";
import { productName } from "@/lib/label";
import { useState } from "react";

export default function Tracking() {
  const [ref, setRef] = useState("");
  const [msg, setMsg] = useState("");

  async function check() {
    setMsg("Mencari order");
    try {
      const r = await fetch(`/api/orders?ref=${encodeURIComponent(ref)}`);
      const d = await r.json();
      setMsg(r.ok ? `${d.ref}: ${productName(d.product_id)}, Rp${d.price_idr.toLocaleString("id-ID")}, status ${d.status}.` : d.error);
    } catch { setMsg("Koneksi gagal. Coba lagi."); }
  }

  return (
    <main>
      <a href="/" style={{ color: "inherit" }}>Kembali</a>
      <section className="panel">
        <h2>Lacak order</h2>
        <label>Nomor order<input value={ref} placeholder="SIM-..." onChange={(e) => setRef(e.target.value)} /></label>
        <button className="cta" onClick={check}>Cek status</button>
        <p aria-live="polite">{msg}</p>
        <p>PENDING berarti order tercatat, tapi belum dibayar atau diproses.</p>
      </section>
    </main>
  );
}

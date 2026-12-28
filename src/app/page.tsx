"use client";
import { useRef, useState } from "react";
import { games, type Game } from "@/providers/mock";
import { play } from "@/lib/sound";
import { browserDb } from "@/lib/supabase";
import GameIcon from "@/components/GameIcon";
import Cloud from "@/components/Cloud";
import Nav from "@/components/Nav";
import Status from "@/components/Status";
import Link from "next/link";

// Tiap sampul memakai potongan lukisan hero yang berbeda, diwarnai satu warna per game.
const art: Record<string, [color: string, position: string]> = {
  mlbb: ["#3f5f9e", "74% 22%"], hok: ["#94703a", "88% 10%"], ff: ["#a04f3a", "40% 62%"], pubg: ["#6b7440", "52% 40%"],
  genshin: ["#2f7f78", "66% 70%"], hsr: ["#54508f", "44% 6%"], roblox: ["#69707f", "98% 34%"], steam: ["#2f6a8c", "92% 92%"],
};
const cats = ["Semua", ...new Set(games.map((g) => g.category))];
const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function Home() {
  const [q, setQ] = useState("");
  const [game, setGame] = useState<Game | null>(null);
  const [productId, setProductId] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [serverId, setServerId] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState<{ ref: string; price: number; status: string } | null>(null);
  const slip = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const attempt = useRef({ sig: "", key: "" });
  const [cat, setCat] = useState("Semua");
  const product = game?.products.find((p) => p.id === productId);
  const vol = muted ? 0 : volume;
  const list = games.filter((g) => (cat === "Semua" || g.category === cat) && `${g.name} ${g.category}`.toLowerCase().includes(q.toLowerCase()));

  function pick(g: Game) {
    play("pick", vol);
    setGame(g); setProductId(g.products[0].id); setMsg(""); setServerId(""); setDone(null);
    // Di layar sempit struk ada di bawah daftar, jadi bawa pembeli ke sana.
    if (window.matchMedia("(max-width: 959px)").matches) slip.current?.scrollIntoView({ block: "start" });
  }

  async function order() {
    if (!game) return;
    play("tap", vol);
    setBusy(true); setMsg("");
    const body = { gameId: game.id, productId, playerId, serverId };
    const sig = JSON.stringify(body);
    // Coba ulang dengan isian sama memakai kunci sama, jadi order tidak dobel.
    if (attempt.current.sig !== sig) attempt.current = { sig, key: "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)) };
    try {
      const session = (await browserDb()?.auth.getSession())?.data.session;
      const r = await fetch("/api/orders", { method: "POST", headers: session ? { Authorization: `Bearer ${session.access_token}` } : {}, body: JSON.stringify({ ...body, key: attempt.current.key }) });
      if (r.ok) attempt.current.sig = "";
      const d = await r.json();
      play(r.ok ? "ok" : "fail", vol);
      if (r.ok) setDone(d); else setMsg(d.error);
    } catch {
      play("fail", vol);
      setMsg("Koneksi gagal. Coba lagi.");
    }
    setBusy(false);
  }

  return (
    <main className="home">
      <Nav>
        <div className="sound">
          <button aria-label={muted ? "Nyalakan suara" : "Matikan suara"} title={muted ? "Nyalakan suara" : "Matikan suara"} onClick={() => { setMuted(!muted); play("tap", muted ? volume : 0); }}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" /><path d={muted ? "m16 9.500 5 5M21 9.500l-5 5" : "M15.500 8.500a5 5 0 0 1 0 7M18.500 5.500a9 9 0 0 1 0 13"} /></svg>
          </button>
          <input type="range" aria-label="Volume" min="0" max="1" step="0.1" value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
        </div>
      </Nav>

      <header className="hero">
        <div className="wrap">
          <h1>Top up game, pantau sampai masuk</h1>
          <p>Pilih game, isi ID, lalu simpan nomor ordernya. NEXORA masih prototipe, jadi belum ada uang asli yang diproses.</p>
          <div className="search">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <input type="search" aria-label="Cari game" placeholder="Cari game" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
      </header>

      <div className="wrap shop">
        <section aria-label="Daftar game">
          <div className="chips">
            {cats.map((c) => <button key={c} aria-pressed={cat === c} onClick={() => { play("tap", vol); setCat(c); }}>{c}</button>)}
          </div>
          <div className="grid">
            {list.map((g) => (
              <button key={g.id} className="card" aria-pressed={game?.id === g.id} onClick={() => pick(g)}>
                <span className="cover" style={{ backgroundColor: art[g.id][0], backgroundPosition: art[g.id][1] }}><GameIcon id={g.id} /></span>
                <b>{g.name}</b><small>{g.category}</small>
              </button>
            ))}
            {!list.length && <p className="empty">Game tidak ditemukan. Coba kata lain.</p>}
          </div>
        </section>

        <section className="slip" ref={slip} aria-label="Struk order">
          <div className="slip-head"><Cloud size={32} /><span>Struk order<small>Simulasi</small></span></div>
          {!game && <p className="slip-empty">Pilih game dulu. Nominal dan totalnya akan tercatat di sini.</p>}
          {game && !done && (
            <form onSubmit={(e) => { e.preventDefault(); void order(); }}>
              <h2>{game.name}</h2>
              <fieldset>
                <legend>Nominal</legend>
                {game.products.map((p) => (
                  <label className="option" key={p.id}>
                    <input type="radio" name="product" value={p.id} checked={productId === p.id} onChange={() => { play("tap", vol); setProductId(p.id); }} />
                    <span>{p.label}</span><span className="num">{rp(p.price)}</span>
                  </label>
                ))}
              </fieldset>
              <div className={game.needsServer ? "ids two" : "ids"}>
                <label>ID pemain<input autoComplete="off" value={playerId} onChange={(e) => setPlayerId(e.target.value)} /></label>
                {game.needsServer && <label>ID server<input autoComplete="off" value={serverId} onChange={(e) => setServerId(e.target.value)} /></label>}
              </div>
              <div className="total"><span>Total</span><b className="num">{product && rp(product.price)}</b></div>
              <button className="cta" disabled={busy}>{busy ? "Membuat order" : "Buat order simulasi"}</button>
            </form>
          )}
          {game && done && (
            <div className="slip-done">
              <h2>Order tercatat</h2>
              <dl>
                <div><dt>Nomor order</dt><dd className="num">{done.ref}</dd></div>
                <div><dt>Produk</dt><dd>{game.name}, {product?.label}</dd></div>
                <div><dt>Status</dt><dd><Status value={done.status} /></dd></div>
              </dl>
              <div className="total"><span>Total</span><b className="num">{rp(done.price)}</b></div>
              <p>Simpan nomor order ini untuk mengecek statusnya nanti.</p>
              <Link className="cta" href={`/tracking?ref=${done.ref}`}>Lacak order</Link>
              <button className="quiet" onClick={() => setDone(null)}>Buat order lain</button>
            </div>
          )}
          <p className="msg" aria-live="polite">{msg}</p>
        </section>
      </div>

      <section className="wrap how">
        <h2>Cara kerja</h2>
        <ol>
          <li><b>Pilih produk</b>Tentukan game dan nominalnya</li>
          <li><b>Isi ID</b>Periksa lagi ID pemain dan server</li>
          <li><b>Lacak status</b>Simpan nomor SIM, lalu cek kapan saja</li>
        </ol>
      </section>
      <section className="wrap faq">
        <h2>Pertanyaan umum</h2>
        <div>
          <details><summary>Apakah diamond benar-benar dikirim?</summary><p>Tidak. Ini prototipe, semua order hanya simulasi.</p></details>
          <details><summary>Apa arti menunggu pembayaran?</summary><p>Order sudah tercatat, tapi belum dibayar atau diproses.</p></details>
          <details><summary>Salah memasukkan ID?</summary><p>Di prototipe ini cukup buat order baru.</p></details>
        </div>
      </section>
      <footer className="wrap">Harga dan produk hanya contoh. NEXORA belum bermitra dengan publisher atau supplier mana pun.</footer>
    </main>
  );
}

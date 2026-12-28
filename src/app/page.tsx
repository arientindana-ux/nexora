"use client";
import { useRef, useState } from "react";
import { games, type Game } from "@/providers/mock";
import { play } from "@/lib/sound";
import { browserDb } from "@/lib/supabase";
import GameIcon from "@/components/GameIcon";
import Cloud from "@/components/Cloud";

const art: Record<string, string> = {
  mlbb: "#4b5fc4,#8a5fb8", hok: "#b8874b,#6d4a8f", ff: "#c4654b,#5a3f7a", pubg: "#8a8f4b,#3f4f6d",
  genshin: "#4bb0a8,#5a5fb0", hsr: "#6a4bc4,#2f3f7f", roblox: "#9a9fb5,#4a4f70", steam: "#3f7fa8,#27305c",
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
  const [busy, setBusy] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const attempt = useRef({ sig: "", key: "" });
  const [cat, setCat] = useState("Semua");
  const vol = muted ? 0 : volume;
  const list = games.filter((g) => (cat === "Semua" || g.category === cat) && `${g.name} ${g.category}`.toLowerCase().includes(q.toLowerCase()));

  function pick(g: Game) {
    play("pick", vol);
    setGame(g); setProductId(g.products[0].id); setMsg(""); setServerId("");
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
      setMsg(r.ok ? `Order simulasi ${d.ref} dibuat. Total ${rp(d.price)}, status ${d.status}.` : d.error);
    } catch {
      play("fail", vol);
      setMsg("Koneksi gagal. Coba lagi.");
    }
    setBusy(false);
  }

  return (
    <main>
      <nav>
        <strong>NEXORA</strong>
        <a href="/tracking" style={{ color: "inherit" }}>Lacak order</a>
        <a href="/akun" style={{ color: "inherit" }}>Akun</a>
        <div className="sound">
          <button onClick={() => { setMuted(!muted); play("tap", muted ? volume : 0); }}>{muted ? "Nyalakan suara" : "Matikan suara"}</button>
          <input type="range" aria-label="Volume" min="0" max="1" step="0.1" value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
        </div>
      </nav>
      <header className="hero">
        <div className="ridge far" /><div className="ridge near" />
        <div>
          <span className="eyebrow">Prototipe, mode simulasi</span>
          <h1>Malam tenang, <em>diamond datang.</em></h1>
          <p>Pilih game, masukkan ID, lalu ikuti status ordermu. Belum ada uang asli yang diproses.</p>
          <input aria-label="Cari game" placeholder="Cari game atau kategori" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Cloud />
      </header>

      <div className="chips">
        {cats.map((c) => <button key={c} aria-pressed={cat === c} onClick={() => { play("tap", vol); setCat(c); }}>{c}</button>)}
      </div>
      <section className="grid">
        {list.map((g) => (
          <button key={g.id} className={game?.id === g.id ? "card on" : "card"} onClick={() => pick(g)}>
            <span className="cover" style={{ background: `radial-gradient(circle at 75% 15%,#ffffff33,transparent 45%), linear-gradient(140deg,${art[g.id]})` }}><GameIcon id={g.id} /></span>
            <b>{g.name}</b><small>{g.category}</small>
          </button>
        ))}
        {!list.length && <p>Game tidak ditemukan. Coba kata lain.</p>}
      </section>

      {game && (
        <section className="panel">
          <h2>{game.name}</h2>
          <label>Nominal
            <select value={productId} onChange={(e) => { play("tap", vol); setProductId(e.target.value); }}>
              {game.products.map((p) => <option key={p.id} value={p.id}>{p.label}, {rp(p.price)}</option>)}
            </select>
          </label>
          <label>ID pemain<input value={playerId} onChange={(e) => setPlayerId(e.target.value)} /></label>
          {game.needsServer && <label>ID server<input value={serverId} onChange={(e) => setServerId(e.target.value)} /></label>}
          <button className="cta" disabled={busy} onClick={order}>{busy ? "Membuat order" : "Buat order simulasi"}</button>
          <p aria-live="polite">{msg}</p>
        </section>
      )}
      <section className="how">
        <h2>Cara kerja</h2>
        <ol>
          <li><b>Pilih produk</b>Tentukan game dan nominalnya.</li>
          <li><b>Isi ID</b>Periksa lagi ID pemain dan server.</li>
          <li><b>Lacak status</b>Simpan nomor SIM lalu cek kapan saja.</li>
        </ol>
      </section>
      <section className="faq">
        <h2>Pertanyaan umum</h2>
        <details><summary>Apakah diamond benar-benar dikirim?</summary><p>Tidak. Ini prototipe, semua order hanya simulasi.</p></details>
        <details><summary>Apa arti PENDING?</summary><p>Order sudah tercatat, tapi belum dibayar atau diproses.</p></details>
        <details><summary>Salah memasukkan ID?</summary><p>Di prototipe ini cukup buat order baru.</p></details>
      </section>
      <footer>Harga dan produk hanya contoh. NEXORA belum bermitra dengan publisher atau supplier mana pun.</footer>
    </main>
  );
}

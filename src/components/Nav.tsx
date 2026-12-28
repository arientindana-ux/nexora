import Link from "next/link";
import Cloud from "./Cloud";

export default function Nav({ current, children }: { current?: "tracking" | "akun"; children?: React.ReactNode }) {
  return (
    <nav className="nav" aria-label="Utama">
      <Link href="/" className="brand"><Cloud />NEXORA</Link>
      <Link href="/tracking" aria-current={current === "tracking" ? "page" : undefined}>Lacak order</Link>
      <Link href="/akun" aria-current={current === "akun" ? "page" : undefined}>Akun</Link>
      {children}
    </nav>
  );
}

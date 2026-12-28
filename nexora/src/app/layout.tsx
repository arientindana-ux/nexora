import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const ui = Figtree({ subsets: ["latin"], variable: "--font-ui" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });

export const metadata = { title: "NEXORA", description: "Prototipe toko produk game" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="id" className={`${ui.variable} ${display.variable}`}><body>{children}</body></html>);
}

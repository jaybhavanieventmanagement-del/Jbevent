import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "JB Event | Event Gallery",
  description: "Explore birthday, wedding and event photos and videos."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <header className="topbar">
      <div className="container" style={{height:70,display:"flex",alignItems:"center",justifyContent:"space-between",gap:18}}>
        <Link href="/" className="brand">JB <span>Event</span></Link>
        <nav style={{display:"flex",alignItems:"center",gap:22}}>
          <Link className="navlink" href="/">Catalog</Link>
          <Link className="navlink" href="/admin">Admin</Link>
        </nav>
      </div>
    </header>
    {children}
    <footer className="footer"><div className="container">© {new Date().getFullYear()} JB Event · Celebrations & Memories</div></footer>
  </body></html>;
}

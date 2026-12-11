import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "JB Event | Event Equipment & Stage Solutions",
  description: "Explore event equipment, browse product categories, view photos and watch demonstration videos from JB Event.",
  applicationName: "JB Event",
  openGraph: {
    title: "JB Event | Event Equipment & Stage Solutions",
    description: "Explore event equipment, photos and demonstration videos.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <header className="topbar">
      <div className="container" style={{height:70,display:"flex",alignItems:"center",justifyContent:"space-between",gap:18}}>
        <Link href="/" className="brand" aria-label="JB Event home">JB <span>EVENT</span></Link>
        <nav style={{display:"flex",alignItems:"center",gap:22}}>
          <Link className="navlink" href="/">Catalog</Link>
        </nav>
      </div>
    </header>
    {children}
    <footer className="footer"><div className="container">© {new Date().getFullYear()} JB Event · Event Equipment &amp; Stage Solutions</div></footer>
  </body></html>;
}

import Link from "next/link";
import { getDb } from "@/lib/db";
import Catalog from "./ui/Catalog";

export const dynamic = "force-dynamic";

async function dbCategories() {
  const db = await getDb();
  const rows = await db.collection("categories").find({}).sort({name:1}).toArray();
  return rows.map((x:any) => x.name as string);
}
async function getItems() {
  const db = await getDb();
  const rows = await db.collection("media").find({}).sort({ createdAt: -1 }).limit(300).toArray();
  return rows.map((x:any) => ({ ...x, _id: x._id.toString(), createdAt: x.createdAt?.toISOString?.() || new Date().toISOString() }));
}
export default async function Home() {
  const items=await getItems();
  const saved=await dbCategories();
  const categories=Array.from(new Set([...saved,...items.map((x:any)=>x.category).filter(Boolean)])) as string[];
  return <>
    <section className="hero">
      <div className="hero-decor hero-flower-a">✿</div><div className="hero-decor hero-flower-b">❀</div>
      <div className="hero-sparkle s1">✦</div><div className="hero-sparkle s2">✧</div><div className="hero-sparkle s3">✦</div>
      <div className="container hero-inner">
        <div className="eyebrow">JB EVENT · CELEBRATIONS · MEMORIES</div>
        <h1>Your moments deserve a <em>beautiful place.</em></h1>
        <p className="hero-copy">Birthday smiles, wedding vows, engagement celebrations and every little moment in between — collected into elegant albums that are easy to explore and share.</p>
        <div className="hero-actions"><a className="btn btn-primary" href="#catalog">Explore celebrations <span>↓</span></a><Link className="btn btn-glass" href="/admin">Manage gallery</Link></div>
        <div className="hero-note"><span>✦</span> Photos · Videos · Albums · WhatsApp enquiry</div>
      </div>
    </section>

    <main className="container home-main" id="catalog">
      <Catalog items={items} categories={categories}/>
      <section className="about-strip">
        <div className="about-mark">JB</div>
        <div><div className="eyebrow">THE JB EVENT EXPERIENCE</div><h2>One place for every celebration.</h2><p className="muted">Start with a celebration cover, open its album, browse photos and videos in a clean horizontal gallery, and contact us directly from any memory. The exact item link travels with your WhatsApp enquiry for easy follow-up.</p></div>
      </section>
    </main>
  </>;
}

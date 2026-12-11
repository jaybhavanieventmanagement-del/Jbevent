import Link from "next/link";
import { getDb } from "@/lib/db";
import { ObjectId } from "mongodb";
import Catalog from "./ui/Catalog";

export const dynamic = "force-dynamic";

async function getItems() {
  const db = await getDb();
  const rows = await db.collection("media").find({}).sort({ createdAt: -1 }).limit(300).toArray();
  return rows.map((x:any) => ({ ...x, _id: x._id.toString(), createdAt: x.createdAt?.toISOString?.() || new Date().toISOString() }));
}

export default async function Home() {
  const items = await getItems();
  const categories = Array.from(new Set(items.map((x:any) => x.category).filter(Boolean))) as string[];
  return <>
    <section className="hero"><div className="container">
      <div className="eyebrow">EVENT EQUIPMENT · PHOTOS · VIDEOS</div>
      <h1>Explore the equipment.<br/><span style={{color:"#a99eff"}}>See it in action.</span></h1>
      <p className="muted" style={{fontSize:17,maxWidth:600,lineHeight:1.7}}>A simple catalog for event fog machines, stage effects and equipment. Browse photos, watch demonstrations and contact us on WhatsApp.</p>
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:25}}>
        <a className="btn btn-primary" href="#catalog">Explore catalog ↓</a>
        <Link className="btn btn-secondary" href="/admin">Admin upload</Link>
      </div>
    </div></section>
    <main className="container" id="catalog" style={{paddingTop:32}}>
      <Catalog items={items} categories={categories}/>
    </main>
  </>;
}

import Link from "next/link";
import { getDb } from "@/lib/db";
import { ObjectId } from "mongodb";
import Catalog from "./ui/Catalog";

export const dynamic = "force-dynamic";

async function dbCategories() {
  const db = await getDb();
  const rows = await db.collection("categories").find({}).toArray();
  return rows.map((x:any) => x.name as string);
}

async function getItems() {
  const db = await getDb();
  const rows = await db.collection("media").find({}).sort({ createdAt: -1 }).limit(300).toArray();
  return rows.map((x:any) => ({ ...x, _id: x._id.toString(), createdAt: x.createdAt?.toISOString?.() || new Date().toISOString() }));
}

export default async function Home() {
  const items = await getItems();
  const savedCategories = await dbCategories();
  const categories = Array.from(new Set([...savedCategories, ...items.map((x:any) => x.category).filter(Boolean)])) as string[];
  return <>
    <section className="hero"><div className="container">
      <div className="eyebrow">JB EVENT · CELEBRATIONS · MEMORIES</div>
      <h1>Every celebration.<br/><span style={{color:"#a99eff"}}>One beautiful gallery.</span></h1>
      <p className="muted" style={{fontSize:17,maxWidth:600,lineHeight:1.7}}>Explore birthday parties, weddings, engagements and other events. Browse event photos and videos in their own categories and albums.</p>
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:25}}>
        <a className="btn btn-primary" href="#catalog">Explore galleries ↓</a>
        <Link className="btn btn-secondary" href="/admin">Admin panel</Link>
      </div>
    </div></section>
    <main className="container" id="catalog" style={{paddingTop:32}}>
      <Catalog items={items} categories={categories}/>
    </main>
  </>;
}

import { getDb } from "@/lib/db";
import Catalog from "./ui/Catalog";

export const dynamic = "force-dynamic";

async function getItems() {
  const db = await getDb();
  const rows = await db.collection("media").find({}).sort({ createdAt: -1 }).limit(300).toArray();
  return rows.map((x: any) => ({
    ...x,
    _id: x._id.toString(),
    createdAt: x.createdAt?.toISOString?.() || new Date().toISOString()
  }));
}

export default async function Home() {
  const items = await getItems();
  const categories = Array.from(new Set(items.map((x: any) => x.category).filter(Boolean))) as string[];

  return <>
    <section className="hero">
      <div className="container">
        <div className="eyebrow">JB EVENT · EQUIPMENT · PHOTOS · VIDEOS</div>
        <h1>Make every event<br/><span style={{color:"#a99eff"}}>unforgettable.</span></h1>
        <p className="muted" style={{fontSize:17,maxWidth:620,lineHeight:1.7}}>
          Explore event equipment, browse categories, view product photos and watch demonstration videos.
          Contact JB Event on WhatsApp for enquiries.
        </p>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:25}}>
          <a className="btn btn-primary" href="#catalog">Explore equipment ↓</a>
        </div>
      </div>
    </section>
    <main className="container" id="catalog" style={{paddingTop:32}}>
      <Catalog items={items} categories={categories}/>
    </main>
  </>;
}

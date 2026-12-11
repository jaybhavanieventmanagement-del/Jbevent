import { getDb } from "@/lib/db";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import type { MediaItem } from "@/lib/types";
import CategoryMusic from "@/app/ui/CategoryMusic";

async function getCategory(name:string) {
  const db = await getDb();
  const rows:any[] = await db.collection("media").find({category:name}).sort({createdAt:-1}).limit(300).toArray();
  return rows.map(x=>({...x,_id:x._id.toString(),createdAt:x.createdAt?.toISOString?.()||""})) as MediaItem[];
}

function waLink(item:MediaItem) {
  const phone=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||"";
  const base=process.env.NEXT_PUBLIC_SITE_URL||"";
  const url=`${base}/item/${item._id}`;
  const message=`Hello, I am interested in this event item.\nName: ${item.title}\nCategory: ${item.category}\nAlbum: ${item.album||"General"}\nPreview: ${url}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export async function generateMetadata({params}:{params:Promise<{name:string}>}):Promise<Metadata>{
  const {name}=await params;
  const items=await getCategory(decodeURIComponent(name));
  if(!items.length) return {title:"Event album | JB Event"};
  const first=items[0];
  const image=first.thumbnail||first.url;
  return {title:`${decodeURIComponent(name)} | JB Event`,description:`Browse photos and videos from ${decodeURIComponent(name)} events.`,openGraph:{title:`${decodeURIComponent(name)} | JB Event`,description:`Browse photos and videos from this celebration.`,images:image?[{url:image}]:[]}};
}

function MediaCard({item}:{item:MediaItem}) {
  return <div className="media-row-card">
    <Link href={`/item/${item._id}`} className="media-click">
      <div className="media-thumb-wrap">
        <img className="media-thumb" src={item.thumbnail||item.url} alt={item.title} loading="lazy"/>
        {item.kind==="video" && <span className="video-badge">▶ VIDEO</span>}
        <span className="view-badge">Open ↗</span>
      </div>
      <div className="media-card-copy">
        <strong>{item.title}</strong>
        <span>{item.kind==="video"?"Video":"Photo"} · {item.album||"General"}</span>
      </div>
    </Link>
    <a className="media-wa" href={waLink(item)} target="_blank" rel="noreferrer" aria-label={`WhatsApp enquiry for ${item.title}`} title="Ask about this item on WhatsApp">
      <svg viewBox="0 0 32 32"><path fill="currentColor" d="M16 3.2A12.7 12.7 0 0 0 5.1 22.4L3.2 28.8l6.6-1.9A12.8 12.8 0 1 0 16 3.2Zm0 23.1c-2 0-3.9-.5-5.6-1.6l-.4-.2-3.9 1.1 1.1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.3Zm5.8-7.9c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2c-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-2.1-1-3.5-2.8-3.9-3.3-.3-.5-.7-.5-.9-.1-.2.2-.5.7-.7 1-.2.3-.1.6 0 .8.1.2.9 1.5 2.1 2.5 1.2 1.1 2.3 1.5 2.7 1.7.4.2.7.2 1 .1.3-.1 1.1-.5 1.3-1 .2-.5.2-.9.1-1.1-.1-.2-.3-.3-.6-.4Z"/></svg>
    </a>
  </div>
}

export default async function CategoryPage({params}:{params:Promise<{name:string}>}) {
  const {name}=await params;
  const category=decodeURIComponent(name);
  const items=await getCategory(category);
  if(!items.length) notFound();
  const albums=Array.from(new Set(items.map(x=>x.album||"General")));
  const categoryDoc:any = await (await getDb()).collection("categories").findOne({name:category});
  const hero=items[0];
  return <main>
    <section className="album-hero">
      <div className="firework f1">✦</div><div className="firework f2">✧</div><div className="firework f3">✦</div>
      <div className="flower flower-left">❀</div><div className="flower flower-right">✿</div>
      <div className="container album-hero-inner">
        <Link href="/" className="back-link">← All celebrations</Link>
        <div className="album-chip">✦ CELEBRATION ALBUM ✦</div>
        <h1>{category}</h1>
        <p>{hero.description || `A beautiful collection of photos and videos from this ${category.toLowerCase()} celebration.`}</p>
        <div className="album-stats"><span>{items.length} memories</span><span>{albums.length} {albums.length===1?"album":"albums"}</span><span>Photos & videos</span></div>
        <CategoryMusic src={categoryDoc?.musicUrl} title={categoryDoc?.musicTitle} />
      </div>
    </section>

    <section className="container album-content">
      {albums.map(album => {
        const media=items.filter(x=>(x.album||"General")===album);
        return <div className="album-section" key={album}>
          <div className="row-heading"><div><div className="eyebrow">MEMORIES</div><h2>{album}</h2></div><span>{media.length} items</span></div>
          <div className="media-row">{media.map(item=><MediaCard key={item._id} item={item}/>)}</div>
        </div>
      })}

      <div className="story-card">
        <div className="story-flower">❀</div>
        <div>
          <div className="eyebrow">ABOUT THIS COLLECTION</div>
          <h2>Made for memories, not just files.</h2>
          <p className="muted">JB Event brings your celebration photos and videos together in one colourful, easy-to-share gallery. Open any memory for a larger view, then use the WhatsApp button to enquire about that exact item. WhatsApp receives the item link, so supported chats can show its photo preview.</p>
        </div>
      </div>
    </section>
  </main>;
}

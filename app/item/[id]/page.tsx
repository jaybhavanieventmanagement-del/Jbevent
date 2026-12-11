import { getDb } from "@/lib/db";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

async function getItem(id:string) {
  if(!ObjectId.isValid(id)) return null;
  const x:any=await (await getDb()).collection("media").findOne({_id:new ObjectId(id)});
  if(!x) return null;
  return {...x,_id:x._id.toString(),createdAt:x.createdAt?.toISOString?.()||""};
}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
  const {id}=await params; const x=await getItem(id);
  if(!x) return {title:"Catalog item | JB Event"};
  const image=x.thumbnail|| (x.kind==="image"?x.url:undefined);
  return {title:`${x.title} | JB Event`,description:x.description||`View ${x.title} in the JB Event catalog.`,openGraph:{title:x.title,description:x.description||"View this item in JB Event.",images:image?[{url:image}]:[],type:"website"}};
}
export default async function ItemPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params; const item=await getItem(id); if(!item) notFound();
  const phone=process.env.NEXT_PUBLIC_WHATSAPP_NUMBER||"";
  const message=`Hello, I am interested in this item.\nName: ${item.title}\nCategory: ${item.category}\nAlbum: ${item.album||"General"}\nView details: ${process.env.NEXT_PUBLIC_SITE_URL||""}/item/${item._id}\nPlease share more information.`;
  const wa=`https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  return <main className="container" style={{paddingTop:36,maxWidth:920}}>
    <a href="/" className="muted">← Back to catalog</a>
    <div className="card" style={{marginTop:20,padding:18}}>
      <div className="pill">{item.category}</div><h1 style={{fontSize:"clamp(28px,4vw,42px)",margin:"14px 0 8px"}}>{item.title}</h1>
      <p className="muted" style={{lineHeight:1.7}}>{item.description}</p>
      {item.kind==="video"?<video controls playsInline preload="metadata" poster={item.thumbnail||undefined} style={{width:"100%",maxHeight:600,background:"#05070c",borderRadius:13}} src={item.url}>Your browser does not support video playback.</video>:
       item.kind==="image"?<img src={item.url} alt={item.title} style={{width:"100%",maxHeight:700,objectFit:"contain",background:"#070a12",borderRadius:13}}/>:
       <a className="btn btn-secondary" href={item.url} target="_blank" rel="noreferrer">Open document</a>}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:20}}>
        <a className="btn btn-primary" href={item.url} download target="_blank" rel="noreferrer">↓ Download</a>
        <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noreferrer">WhatsApp enquiry</a>
      </div>
    </div>
  </main>;
}

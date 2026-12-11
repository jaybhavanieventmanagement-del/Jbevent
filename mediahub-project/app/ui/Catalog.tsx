"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { MediaItem } from "@/lib/types";

export default function Catalog({items,categories}:{items:MediaItem[],categories:string[]}) {
  const [q,setQ]=useState(""); const [cat,setCat]=useState("All"); const [kind,setKind]=useState("All");
  const filtered=useMemo(()=>items.filter(x=>(cat==="All"||x.category===cat)&&(kind==="All"||x.kind===kind)&&(`${x.title} ${x.description} ${x.category}`.toLowerCase().includes(q.toLowerCase()))),[items,cat,kind,q]);
  return <>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:15,flexWrap:"wrap",marginBottom:20}}>
      <div><div className="eyebrow">DISCOVER</div><div className="section-title">Browse catalog</div><div className="muted" style={{marginTop:5}}>{items.length} items available</div></div>
      <input className="field" style={{maxWidth:320}} placeholder="Search machines, videos, photos..." value={q} onChange={e=>setQ(e.target.value)}/>
    </div>
    <div style={{display:"flex",gap:9,flexWrap:"wrap",marginBottom:14}}>
      {["All",...categories].map(c=><button key={c} className={`btn ${cat===c?"btn-primary":"btn-secondary"}`} style={{padding:"9px 14px",minHeight:38}} onClick={()=>setCat(c)}>{c}</button>)}
    </div>
    <div style={{display:"flex",gap:8,marginBottom:24}}>
      {["All","image","video","document"].map(k=><button key={k} className={`btn ${kind===k?"btn-primary":"btn-secondary"}`} style={{padding:"8px 13px",minHeight:36}} onClick={()=>setKind(k)}>{k==="All"?"All media":k[0].toUpperCase()+k.slice(1)+"s"}</button>)}
    </div>
    {filtered.length===0?<div className="card" style={{padding:35,textAlign:"center"}}><h3>No catalog items yet</h3><p className="muted">The administrator can add photos, videos and documents from the Admin page.</p></div>:
      <div className="grid-cards">{filtered.map(item=><Link href={`/item/${item._id}`} className="card" key={item._id}>
        {item.kind==="video"?<div style={{position:"relative"}}><img className="thumb" src={item.thumbnail||`https://res.cloudinary.com/demo/video/upload/so_0/${item.publicId}.jpg`} alt={item.title} loading="lazy"/><span className="pill" style={{position:"absolute",left:12,bottom:12}}>▶ VIDEO</span></div>:
        item.kind==="image"?<img className="thumb" src={item.thumbnail||item.url} alt={item.title} loading="lazy"/>:
        <div className="thumb" style={{display:"grid",placeItems:"center",fontSize:46}}>📄</div>}
        <div className="card-copy" style={{padding:16}}><div className="muted" style={{fontSize:12,marginBottom:7}}>{item.category} · {item.kind}</div><div style={{fontWeight:800,fontSize:16}}>{item.title}</div><p className="muted" style={{fontSize:13,lineHeight:1.5,marginBottom:0}}>{item.description?.slice(0,90)}</p></div>
      </Link>)}</div>}
  </>;
}

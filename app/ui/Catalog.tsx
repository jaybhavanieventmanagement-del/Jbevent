"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { MediaItem } from "@/lib/types";
export default function Catalog({items,categories}:{items:MediaItem[],categories:string[]}) {
 const [q,setQ]=useState(""); const [cat,setCat]=useState("All"); const [album,setAlbum]=useState("All"); const [kind,setKind]=useState("All");
 const albums=useMemo(()=>Array.from(new Set(items.filter(x=>cat==="All"||x.category===cat).map(x=>x.album||"General"))).sort(),[items,cat]);
 const filtered=useMemo(()=>items.filter(x=>(cat==="All"||x.category===cat)&&(album==="All"||(x.album||"General")===album)&&(kind==="All"||x.kind===kind)&&(`${x.title} ${x.description} ${x.category} ${x.album||""}`.toLowerCase().includes(q.toLowerCase()))),[items,cat,album,kind,q]);
 const counts=(name:string)=>items.filter(x=>x.category===name).length;
 return <>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:15,flexWrap:"wrap",marginBottom:22}}><div><div className="eyebrow">OUR COLLECTIONS</div><div className="section-title">Explore event categories</div><div className="muted" style={{marginTop:5}}>Choose an event to see its photos and videos.</div></div><input className="field" style={{maxWidth:320}} placeholder="Search photos, videos, albums..." value={q} onChange={e=>setQ(e.target.value)}/></div>
  <div className="category-grid">
   <button className={`category-card ${cat==="All"?"selected":""}`} onClick={()=>{setCat("All");setAlbum("All")}}><span className="category-icon">✦</span><b>All Events</b><small>{items.length} photos & videos</small></button>
   {categories.map((c,i)=><button key={c} className={`category-card ${cat===c?"selected":""}`} onClick={()=>{setCat(c);setAlbum("All")}}><span className="category-icon">{["🎂","💍","🥂","🎉","🎊","✨"][i%6]}</span><b>{c}</b><small>{counts(c)} photos & videos</small></button>)}
  </div>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",margin:"28px 0 16px"}}><div><div className="eyebrow">{cat==="All"?"LATEST MEMORIES":cat.toUpperCase()}</div><div className="section-title">{cat==="All"?"Photo & video gallery":`${cat} gallery`}</div></div>
   <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><select className="field" style={{width:"auto",minWidth:150}} value={album} onChange={e=>setAlbum(e.target.value)}><option value="All">All albums</option>{albums.map(a=><option key={a}>{a}</option>)}</select><select className="field" style={{width:"auto"}} value={kind} onChange={e=>setKind(e.target.value)}><option value="All">All media</option><option value="image">Photos</option><option value="video">Videos</option></select></div>
  </div>
  {filtered.length===0?<div className="card" style={{padding:35,textAlign:"center"}}><h3>No photos or videos yet</h3><p className="muted">This gallery will show media uploaded to this category.</p></div>:<div className="grid-cards">{filtered.map(item=><Link href={`/item/${item._id}`} className="card" key={item._id}>
   {item.kind==="video"?<div style={{position:"relative"}}><img className="thumb" src={item.thumbnail||item.url} alt={item.title} loading="lazy"/><span className="pill" style={{position:"absolute",left:12,bottom:12}}>▶ VIDEO</span></div>:<img className="thumb" src={item.thumbnail||item.url} alt={item.title} loading="lazy"/>}
   <div className="card-copy" style={{padding:16}}><div className="muted" style={{fontSize:12,marginBottom:7}}>{item.category} · {item.album||"General"}</div><div style={{fontWeight:800,fontSize:16}}>{item.title}</div><p className="muted" style={{fontSize:13,lineHeight:1.5,marginBottom:0}}>{item.description?.slice(0,90)}</p></div>
  </Link>)}</div>}
 </>;
}

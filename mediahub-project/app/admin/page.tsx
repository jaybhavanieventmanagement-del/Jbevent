"use client";
import { useEffect, useState } from "react";
type Item={_id:string,title:string,category:string,kind:string};
export default function Admin(){
 const [key,setKey]=useState(""); const [saved,setSaved]=useState(false); const [title,setTitle]=useState(""); const [category,setCategory]=useState("Event Fog Machines"); const [description,setDescription]=useState(""); const [kind,setKind]=useState("video"); const [file,setFile]=useState<File|null>(null); const [status,setStatus]=useState(""); const [items,setItems]=useState<Item[]>([]);
 useEffect(()=>{const k=sessionStorage.getItem("mh_admin_key");if(k){setKey(k);setSaved(true);}},[]);
 async function load(){const r=await fetch("/api/public-media");if(r.ok)setItems(await r.json());}
 useEffect(()=>{load();},[]);
 async function upload(e:React.FormEvent){e.preventDefault();if(!file){setStatus("Choose a file first.");return;}setStatus("Preparing secure upload…");
  try{
   const sig=await fetch("/api/admin/signature",{method:"POST",headers:{"Content-Type":"application/json","x-admin-key":key},body:JSON.stringify({})});const s=await sig.json();if(!sig.ok)throw new Error(s.error||"Admin key is incorrect.");
   const form=new FormData();form.append("file",file);form.append("api_key",s.apiKey);form.append("timestamp",String(s.timestamp));form.append("folder",s.folder);form.append("signature",s.signature);
   setStatus("Uploading file…");const cloud=await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/${kind==="video"?"video":"image"}/upload`,{method:"POST",body:form});const c=await cloud.json();if(!cloud.ok)throw new Error(c.error?.message||"Cloud upload failed.");
   const data={title,category,description,kind,url:c.secure_url,publicId:c.public_id,format:c.format,thumbnail:kind==="video"?c.secure_url.replace("/upload/","/upload/so_0/").replace(/\.[^.]+$/,".jpg"):c.secure_url};
   const saved=await fetch("/api/media",{method:"POST",headers:{"Content-Type":"application/json","x-admin-key":key},body:JSON.stringify(data)});const result=await saved.json();if(!saved.ok)throw new Error(result.error||"Could not save media details.");
   setStatus("Upload complete!");setTitle("");setDescription("");setFile(null);(document.getElementById("mediafile") as HTMLInputElement).value="";await load();
  }catch(err:any){setStatus(err.message||"Upload failed.");}
 }
 async function remove(id:string){if(!confirm("Delete this catalog item and its uploaded file?"))return;const r=await fetch("/api/media",{method:"DELETE",headers:{"Content-Type":"application/json","x-admin-key":key},body:JSON.stringify({id})});const d=await r.json();if(!r.ok){setStatus(d.error);return;}setStatus("Deleted.");load();}
 return <main className="container" style={{padding:"38px 0",maxWidth:900}}>
  <div className="eyebrow">CONTENT MANAGEMENT</div><h1 style={{fontSize:38,margin:"8px 0"}}>Admin dashboard</h1><p className="muted">Upload event equipment photos, demonstration videos and documents.</p>
  <div className="card" style={{padding:20,marginTop:22}}>
   <h2 style={{marginTop:0}}>Admin access</h2><label className="muted">Admin key</label><input className="field" type="password" value={key} onChange={e=>setKey(e.target.value)} placeholder="Enter ADMIN_KEY from .env.local" style={{margin:"8px 0 12px"}}/>
   <button className="btn btn-secondary" onClick={()=>{sessionStorage.setItem("mh_admin_key",key);setSaved(true);setStatus("Admin key saved for this browser session.");}}>Save admin key</button>
   {saved&&<span className="muted" style={{marginLeft:10}}>Key saved for this session</span>}
  </div>
  <form className="card" onSubmit={upload} style={{padding:20,marginTop:18,display:"grid",gap:13}}>
   <h2 style={{margin:"0 0 4px"}}>Upload new media</h2>
   <div><label className="muted">Title *</label><input className="field" required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Low lying fog machine"/></div>
   <div><label className="muted">Category *</label><input className="field" required value={category} onChange={e=>setCategory(e.target.value)} placeholder="e.g. DJ Fog Machines"/></div>
   <div><label className="muted">Description</label><textarea className="field" rows={4} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Explain the machine, features and event uses."/></div>
   <div><label className="muted">Media type</label><select className="field" value={kind} onChange={e=>setKind(e.target.value)}><option value="video">Video</option><option value="image">Photo</option><option value="document">Document (upload as image/file not yet supported)</option></select></div>
   <div><label className="muted">Choose file *</label><input id="mediafile" className="field" type="file" required accept={kind==="video"?"video/*":kind==="image"?"image/*":"*/*"} onChange={e=>setFile(e.target.files?.[0]||null)}/><small className="muted">Large video upload limits depend on your Cloudinary plan.</small></div>
   <button className="btn btn-primary" type="submit">↑ Upload to catalog</button>
   {status&&<p className="muted" role="status">{status}</p>}
  </form>
  <div style={{marginTop:28}}><h2>Uploaded items ({items.length})</h2>{items.map(x=><div key={x._id} className="card" style={{padding:13,display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginBottom:9}}><div><b>{x.title}</b><div className="muted" style={{fontSize:12}}>{x.category} · {x.kind}</div></div><button className="btn btn-secondary" onClick={()=>remove(x._id)}>Delete</button></div>)}</div>
 </main>;
}

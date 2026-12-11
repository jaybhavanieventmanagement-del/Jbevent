"use client";
import { useEffect, useState } from "react";

type Item = { _id: string; title: string; category: string; kind: string };

export default function Admin() {
  const [key, setKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Event Fog Machines");
  const [description, setDescription] = useState("");
  const [kind, setKind] = useState<"video" | "image">("video");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<Item[]>([]);

  async function validateKey(candidate: string) {
    setChecking(true);
    setStatus("Checking admin access…");
    try {
      const response = await fetch("/api/admin/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": candidate },
        body: JSON.stringify({})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Incorrect admin key.");
      setKey(candidate);
      setAuthenticated(true);
      sessionStorage.setItem("jbevent_admin_key", candidate);
      setStatus("Admin access granted.");
      await loadItems();
    } catch (error: any) {
      setAuthenticated(false);
      setStatus(error.message || "Could not verify admin access.");
    } finally {
      setChecking(false);
    }
  }

  async function loadItems() {
    const response = await fetch("/api/public-media", { cache: "no-store" });
    if (response.ok) setItems(await response.json());
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("jbevent_admin_key");
    if (saved) void validateKey(saved);
  }, []);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    if (!file) { setStatus("Choose a photo or video first."); return; }
    setStatus("Preparing secure upload…");
    try {
      const signatureResponse = await fetch("/api/admin/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify({})
      });
      const signatureData = await signatureResponse.json();
      if (!signatureResponse.ok) throw new Error(signatureData.error || "Admin access expired. Unlock again.");

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signatureData.apiKey);
      form.append("timestamp", String(signatureData.timestamp));
      form.append("folder", signatureData.folder);
      form.append("signature", signatureData.signature);

      setStatus("Uploading file…");
      const cloudResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/${kind === "video" ? "video" : "image"}/upload`,
        { method: "POST", body: form }
      );
      const cloudData = await cloudResponse.json();
      if (!cloudResponse.ok) throw new Error(cloudData.error?.message || "Cloud upload failed.");

      const payload = {
        title, category, description, kind,
        url: cloudData.secure_url,
        publicId: cloudData.public_id,
        format: cloudData.format,
        thumbnail: kind === "video"
          ? cloudData.secure_url.replace("/upload/", "/upload/so_0/").replace(/\.[^.]+$/, ".jpg")
          : cloudData.secure_url
      };
      const saveResponse = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": key },
        body: JSON.stringify(payload)
      });
      const saved = await saveResponse.json();
      if (!saveResponse.ok) throw new Error(saved.error || "Could not save media details.");

      setStatus("Upload complete!");
      setTitle("");
      setDescription("");
      setFile(null);
      const input = document.getElementById("mediafile") as HTMLInputElement | null;
      if (input) input.value = "";
      await loadItems();
    } catch (error: any) {
      setStatus(error.message || "Upload failed.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this catalog item and its uploaded file?")) return;
    const response = await fetch("/api/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "x-admin-key": key },
      body: JSON.stringify({ id })
    });
    const result = await response.json();
    if (!response.ok) { setStatus(result.error || "Delete failed."); return; }
    setStatus("Deleted.");
    await loadItems();
  }

  function lockAdmin() {
    sessionStorage.removeItem("jbevent_admin_key");
    setKey("");
    setAuthenticated(false);
    setItems([]);
    setStatus("Admin panel locked.");
  }

  if (!authenticated) {
    return <main className="container" style={{ padding: "54px 0", maxWidth: 480 }}>
      <div className="eyebrow">JB EVENT · PRIVATE AREA</div>
      <h1 style={{ fontSize: 36, margin: "8px 0" }}>Admin access</h1>
      <p className="muted">This area is for authorized JB Event administrators only.</p>
      <form className="card" style={{ padding: 22, marginTop: 22 }} onSubmit={event => { event.preventDefault(); void validateKey(key); }}>
        <label className="muted" htmlFor="admin-key">Admin password</label>
        <input id="admin-key" className="field" type="password" value={key} onChange={event => setKey(event.target.value)} placeholder="Enter your admin key" autoComplete="current-password" style={{ margin: "8px 0 14px" }} required />
        <button className="btn btn-primary" type="submit" disabled={checking} style={{ width: "100%" }}>{checking ? "Verifying…" : "Unlock admin panel"}</button>
        {status && <p className="muted" role="status">{status}</p>}
      </form>
    </main>;
  }

  return <main className="container" style={{ padding: "38px 0", maxWidth: 900 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <div><div className="eyebrow">JB EVENT · PRIVATE CONTENT MANAGEMENT</div><h1 style={{ fontSize: 38, margin: "8px 0" }}>Admin dashboard</h1><p className="muted">Manage public categories, product photos and demonstration videos.</p></div>
      <button className="btn btn-secondary" onClick={lockAdmin}>Lock admin</button>
    </div>
    <form className="card" onSubmit={upload} style={{ padding: 20, marginTop: 18, display: "grid", gap: 13 }}>
      <h2 style={{ margin: "0 0 4px" }}>Upload new media</h2>
      <div><label className="muted" htmlFor="title">Title *</label><input id="title" className="field" required value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Low lying fog machine" /></div>
      <div><label className="muted" htmlFor="category">Category *</label><input id="category" className="field" required value={category} onChange={event => setCategory(event.target.value)} placeholder="e.g. DJ Fog Machines" /></div>
      <div><label className="muted" htmlFor="description">Description</label><textarea id="description" className="field" rows={4} value={description} onChange={event => setDescription(event.target.value)} placeholder="Explain the machine, features and event uses." /></div>
      <div><label className="muted" htmlFor="kind">Media type</label><select id="kind" className="field" value={kind} onChange={event => setKind(event.target.value as "video" | "image")}><option value="video">Video</option><option value="image">Photo</option></select></div>
      <div><label className="muted" htmlFor="mediafile">Choose file *</label><input id="mediafile" className="field" type="file" required accept={kind === "video" ? "video/*" : "image/*"} onChange={event => setFile(event.target.files?.[0] || null)} /><small className="muted">Upload limits depend on your Cloudinary plan.</small></div>
      <button className="btn btn-primary" type="submit">↑ Upload to catalog</button>
      {status && <p className="muted" role="status">{status}</p>}
    </form>
    <section style={{ marginTop: 28 }}>
      <h2>Published items ({items.length})</h2>
      {items.map(item => <div key={item._id} className="card" style={{ padding: 13, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 9 }}>
        <div><b>{item.title}</b><div className="muted" style={{ fontSize: 12 }}>{item.category} · {item.kind}</div></div>
        <button className="btn btn-secondary" onClick={() => void remove(item._id)}>Delete</button>
      </div>)}
    </section>
  </main>;
}

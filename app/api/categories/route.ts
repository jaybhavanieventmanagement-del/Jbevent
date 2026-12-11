import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { cloudinary } from "@/lib/cloudinary";
export const dynamic = "force-dynamic";
export async function GET() {
  const rows = await (await getDb()).collection("categories").find({}).sort({ name: 1 }).toArray();
  return NextResponse.json(rows.map((x:any) => ({ _id:x._id.toString(), name:x.name, musicUrl:x.musicUrl||"", musicTitle:x.musicTitle||"" })));
}
export async function PATCH(req:Request) {
  if (!process.env.ADMIN_KEY || req.headers.get("x-admin-key") !== process.env.ADMIN_KEY)
    return NextResponse.json({error:"Unauthorized"},{status:401});
  const {name,musicUrl,musicTitle} = await req.json();
  const clean = String(name || "").trim().slice(0,60);
  if (!clean) return NextResponse.json({error:"Category name is required."},{status:400});
  const db = await getDb();
  const result = await db.collection("categories").updateOne({name:clean}, {$set:{musicUrl:String(musicUrl||"").slice(0,2000), musicTitle:String(musicTitle||"").slice(0,120), updatedAt:new Date()}});
  if (!result.matchedCount) return NextResponse.json({error:"Category not found."},{status:404});
  return NextResponse.json({ok:true,name:clean,musicUrl:String(musicUrl||""),musicTitle:String(musicTitle||"")});
}
export async function POST(req:Request) {
  if (!process.env.ADMIN_KEY || req.headers.get("x-admin-key") !== process.env.ADMIN_KEY)
    return NextResponse.json({error:"Unauthorized"},{status:401});
  const {name} = await req.json();
  const clean = String(name || "").trim().replace(/\s+/g," ").slice(0,60);
  if (!clean) return NextResponse.json({error:"Enter a category name."},{status:400});
  const db = await getDb();
  const exists = await db.collection("categories").findOne({name:{$regex:`^${clean.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}$`, $options:"i"}});
  if (exists) return NextResponse.json({error:"This category already exists."},{status:409});
  const result = await db.collection("categories").insertOne({name:clean,createdAt:new Date()});
  return NextResponse.json({_id:result.insertedId.toString(),name:clean});
}

export async function DELETE(req:Request) {
  if (!process.env.ADMIN_KEY || req.headers.get("x-admin-key") !== process.env.ADMIN_KEY)
    return NextResponse.json({error:"Unauthorized"},{status:401});
  let body:any;
  try { body = await req.json(); } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
  const clean = String(body.name || "").trim().replace(/\s+/g," ").slice(0,60);
  if (!clean) return NextResponse.json({error:"Category name is required."},{status:400});
  const db = await getDb();
  const category = await db.collection("categories").findOne({name:clean});
  if (!category) return NextResponse.json({error:"Category not found."},{status:404});
  const media = await db.collection("media").find({category:clean}).toArray();
  const outcomes = await Promise.allSettled(media.map((item:any) =>
    cloudinary.uploader.destroy(item.publicId,{resource_type:item.kind === "video" ? "video" : "image"})
  ));
  await db.collection("media").deleteMany({category:clean});
  await db.collection("categories").deleteOne({_id:category._id});
  const failed = outcomes.filter(x => x.status === "rejected").length;
  return NextResponse.json({ok:true,deletedMedia:media.length,cloudinaryFailures:failed});
}

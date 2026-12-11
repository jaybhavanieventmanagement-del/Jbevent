import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { cloudinary } from "@/lib/cloudinary";
import { ObjectId } from "mongodb";
export const runtime = "nodejs";
export async function POST(req:Request){
  if(req.headers.get("x-admin-key")!==process.env.ADMIN_KEY) return NextResponse.json({error:"Unauthorized"},{status:401});
  const b=await req.json();
  if(!b.title||!b.category||!b.url||!b.publicId||!["image","video"].includes(b.kind)) return NextResponse.json({error:"Missing required fields"},{status:400});
  const doc={title:String(b.title).slice(0,120),description:String(b.description||"").slice(0,2000),category:String(b.category).slice(0,80),album:String(b.album||"General").trim().slice(0,80),kind:b.kind,url:b.url,publicId:b.publicId,format:b.format||"",thumbnail:b.thumbnail||"",createdAt:new Date()};
  const result=await (await getDb()).collection("media").insertOne(doc);
  return NextResponse.json({_id:result.insertedId.toString(),...doc});
}
export async function DELETE(req:Request){
  if(req.headers.get("x-admin-key")!==process.env.ADMIN_KEY) return NextResponse.json({error:"Unauthorized"},{status:401});
  const b=await req.json(); if(!ObjectId.isValid(b.id)) return NextResponse.json({error:"Invalid ID"},{status:400});
  const db=await getDb(); const item:any=await db.collection("media").findOne({_id:new ObjectId(b.id)});
  if(!item) return NextResponse.json({error:"Not found"},{status:404});
  await cloudinary.uploader.destroy(item.publicId,{resource_type:item.kind==="video"?"video":"image"});
  await db.collection("media").deleteOne({_id:new ObjectId(b.id)});
  return NextResponse.json({ok:true});
}

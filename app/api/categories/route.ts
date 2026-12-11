import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const rows = await (await getDb()).collection("categories").find({}).sort({ name: 1 }).toArray();
  return NextResponse.json(rows.map((x:any) => ({ _id:x._id.toString(), name:x.name })));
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

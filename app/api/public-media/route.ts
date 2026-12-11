import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
export const dynamic="force-dynamic";
export async function GET(){
 const rows=await (await getDb()).collection("media").find({}).sort({createdAt:-1}).limit(300).toArray();
 return NextResponse.json(rows.map((x:any)=>({...x,_id:x._id.toString(),createdAt:x.createdAt?.toISOString?.()||""})));
}

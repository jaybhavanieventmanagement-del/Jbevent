import { NextResponse } from "next/server";
import { cloudinary } from "@/lib/cloudinary";
export const runtime = "nodejs";
export async function POST(req:Request){
  if(req.headers.get("x-admin-key")!==process.env.ADMIN_KEY) return NextResponse.json({error:"Unauthorized"},{status:401});
  const body=await req.json(); const timestamp=Math.round(Date.now()/1000); const folder="mediahub";
  const signature=cloudinary.utils.api_sign_request({timestamp,folder},process.env.CLOUDINARY_API_SECRET!);
  return NextResponse.json({timestamp,folder,signature,apiKey:process.env.CLOUDINARY_API_KEY,cloudName:process.env.CLOUDINARY_CLOUD_NAME});
}

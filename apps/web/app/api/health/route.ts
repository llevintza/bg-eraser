import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "bg-eraser-web",
    time: new Date().toISOString(),
  });
}

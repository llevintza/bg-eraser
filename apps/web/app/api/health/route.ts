import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "unlistd-web",
    time: new Date().toISOString(),
  });
}

import { NextRequest, NextResponse } from "next/server";
import { cleanupExpiredPhotosSqlite } from "@/utils/db/sqlite";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hoursParam = searchParams.get("hours");
    const hours = hoursParam ? parseInt(hoursParam, 10) : 72;

    const result = cleanupExpiredPhotosSqlite(hours);

    return NextResponse.json({
      success: true,
      message: `${hours} saatlik otomatik imha motoru çalıştırıldı.`,
      result,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Cleanup error";
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

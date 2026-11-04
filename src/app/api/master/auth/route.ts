import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { master_password } = await request.json();
    const correctPassword = process.env.MASTER_ADMIN_PASSWORD || "admin2026";

    if (!master_password || master_password !== correctPassword) {
      return NextResponse.json(
        { error: "Geçersiz Yönetici Master Şifresi!" },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true, message: "Giriş başarılı." });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sunucu hatası";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

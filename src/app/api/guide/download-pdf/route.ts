import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

// Chrome executable paths to check on MacOS / Linux
const POSSIBLE_CHROME_PATHS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

function findChromePath(): string | null {
  for (const p of POSSIBLE_CHROME_PATHS) {
    if (fs.existsSync(/*turbopackIgnore: true*/ p)) {
      return p;
    }
  }
  return null;
}

export async function GET(req: NextRequest) {
  const filename = "Etsy_Siparis_Teslimat_Rehberi.pdf";
  const staticPdfPath = path.join(process.cwd(), "public", "docs", filename);

  const url = new URL(req.url);
  const forceFresh = url.searchParams.get("fresh") === "1";

  // 1. Önce hazır ve kusursuz static PDF varsa doğrudan ve ışık hızında sun
  if (!forceFresh && fs.existsSync(staticPdfPath)) {
    try {
      const staticBuffer = fs.readFileSync(staticPdfPath);
      return new NextResponse(staticBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Content-Length": staticBuffer.length.toString(),
          "Cache-Control": "public, max-age=3600",
        },
      });
    } catch (readErr) {
      console.warn("Static PDF read error, falling back to dynamic generation:", readErr);
    }
  }

  let tempPdfPath = "";
  let tempUserDataDir = "";

  try {
    const chromePath = findChromePath();
    if (!chromePath) {
      // Eğer Chrome yoksa ve static dosya varsa ona dön
      if (fs.existsSync(staticPdfPath)) {
        const staticBuffer = fs.readFileSync(staticPdfPath);
        return new NextResponse(staticBuffer, {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename}"`,
            "Content-Length": staticBuffer.length.toString(),
          },
        });
      }

      return NextResponse.json(
        {
          error: "PDF belgesi bulunamadı. Lütfen sistem yöneticisi ile iletişime geçin.",
        },
        { status: 404 }
      );
    }

    // PDF oluşturulacak geçici dosya yolu
    tempPdfPath = path.join(
      os.tmpdir(),
      `etsy_delivery_${Date.now()}_${Math.random().toString(36).substring(7)}.pdf`
    );

    // Chrome user data dir for isolated execution
    tempUserDataDir = path.join(
      os.tmpdir(),
      `chrome_pdf_profile_${Date.now()}_${Math.random().toString(36).substring(7)}`
    );

    // Kılavuz URL'i (teslimat belgesi)
    const host = req.headers.get("host") || "etsy-event-photo-saas-production.up.railway.app";
    const protocol = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
    const targetUrl = `${protocol}://${host}/delivery-pdf`;

    // Chrome headless ile linkleri ve vektörel elementleri koruyarak PDF üret
    await new Promise<void>((resolve, reject) => {
      const child = spawn(/*turbopackIgnore: true*/ chromePath, [
        "--headless",
        "--no-sandbox",
        "--disable-gpu",
        `--user-data-dir=${tempUserDataDir}`,
        "--no-pdf-header-footer",
        "--virtual-time-budget=2500",
        `--print-to-pdf=${tempPdfPath}`,
        targetUrl,
      ]);

      const timer = setTimeout(() => {
        try { child.kill("SIGKILL"); } catch {}
        reject(new Error("PDF oluşturma zaman aşımına uğradı (20s)."));
      }, 20000);

      child.on("close", (code) => {
        clearTimeout(timer);
        if (fs.existsSync(tempPdfPath) && fs.statSync(tempPdfPath).size > 0) {
          resolve();
        } else {
          reject(new Error(`PDF dosyası oluşturulamadı (Exit code: ${code}).`));
        }
      });

      child.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });

    const pdfBuffer = fs.readFileSync(tempPdfPath);

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": pdfBuffer.length.toString(),
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "PDF oluşturma sırasında bilinmeyen hata.";
    console.error("PDF generation error:", errorMsg);

    // Dinamik üretim hata verirse son kale olarak static dosyaya bak
    if (fs.existsSync(staticPdfPath)) {
      const staticBuffer = fs.readFileSync(staticPdfPath);
      return new NextResponse(staticBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Content-Length": staticBuffer.length.toString(),
        },
      });
    }

    return NextResponse.json({ error: errorMsg }, { status: 500 });
  } finally {
    // Geçici dosyaları temizle
    try {
      if (tempPdfPath && fs.existsSync(tempPdfPath)) fs.unlinkSync(tempPdfPath);
      if (tempUserDataDir && fs.existsSync(tempUserDataDir)) {
        fs.rmSync(tempUserDataDir, { recursive: true, force: true });
      }
    } catch {
      // ignore
    }
  }
}

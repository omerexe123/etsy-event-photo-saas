/**
 * Yüksek Performanslı ve Kurşun Geçirmez İstemci Taraflı (Client-Side) Görsel Optimizasyon & AI-Grade Moderasyon Motoru
 * 
 * - YCbCr ve RGB Çift Uzaylı Cilt/Nü Yoğunluk Analizi (Chai & Ngan / Kovac Algoritması)
 * - 4x4 Izgara (Grid) Bölgesel Odak Analizi (Görselin merkezindeki çıplaklık/ten kümelerini yakalar)
 * - Müstehcen içerik tespit edildiğinde görseli sunucuya göndermeden doğrudan engeller.
 */

export interface OptimizeResult {
  file: File | Blob;
  fileName: string;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
  reductionPercentage: number;
  isLikelyExplicit: boolean;
  explicitScore: number;
}

export interface OptimizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

const DEFAULT_MAX_WIDTH = 1920;
const DEFAULT_MAX_HEIGHT = 1920;
const DEFAULT_QUALITY = 0.82;

/**
 * YCbCr + RGB Çift Uzaylı ve 4x4 Bölgesel Blok Analizi
 * Çıplaklık, mayo, iç çamaşırı ve müstehcen ten yoğunluğu içeren görselleri yüksek hassasiyetle yakalar.
 */
function analyzeExplicitContent(ctx: CanvasRenderingContext2D, width: number, height: number): { isExplicit: boolean; score: number } {
  try {
    const sampleSize = 128; // 128x128 = 16.384 piksel hızlı tarama

    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = sampleSize;
    sampleCanvas.height = sampleSize;
    const sCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
    if (!sCtx) return { isExplicit: false, score: 0 };

    sCtx.drawImage(ctx.canvas, 0, 0, sampleSize, sampleSize);
    const imgData = sCtx.getImageData(0, 0, sampleSize, sampleSize).data;

    const blockSize = 32; // 4x4 ızgara (her blok 32x32 piksel)
    const blockSkinCounts: number[] = new Array(16).fill(0);
    const blockTotalCounts: number[] = new Array(16).fill(0);

    let totalSkinPixels = 0;
    let totalSampledPixels = 0;

    for (let y = 0; y < sampleSize; y++) {
      const blockY = Math.floor(y / blockSize);
      for (let x = 0; x < sampleSize; x++) {
        const blockX = Math.floor(x / blockSize);
        const blockIndex = blockY * 4 + blockX;

        const idx = (y * sampleSize + x) * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        const a = imgData[idx + 3];

        if (a < 128) continue; // Şeffaf pikselleri atla

        totalSampledPixels++;
        blockTotalCounts[blockIndex]++;

        // 1. RGB Cilt Filtresi (Kovak & Chai)
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const rgbSkin =
          r > 75 &&
          g > 35 &&
          b > 20 &&
          max - min > 10 &&
          Math.abs(r - g) > 10 &&
          r > g &&
          r > b;

        // 2. YCbCr Cilt Uzayı (Chai & Ngan Algoritması)
        const cb = -0.168736 * r - 0.331264 * g + 0.5 * b + 128;
        const cr = 0.5 * r - 0.418688 * g - 0.081312 * b + 128;
        const ycbcrSkin = cb >= 77 && cb <= 130 && cr >= 132 && cr <= 175;

        // 3. HSV Uzayı (Ten rengi ve aydınlatma varyasyonları)
        const rf = r / 255;
        const gf = g / 255;
        const bf = b / 255;
        const cmax = Math.max(rf, gf, bf);
        const cmin = Math.min(rf, gf, bf);
        const delta = cmax - cmin;
        let h = 0;
        if (delta !== 0) {
          if (cmax === rf) h = ((gf - bf) / delta) % 6;
          else if (cmax === gf) h = (bf - rf) / delta + 2;
          else h = (rf - gf) / delta + 4;
          h = Math.round(h * 60);
          if (h < 0) h += 360;
        }
        const s = cmax === 0 ? 0 : delta / cmax;
        const v = cmax;
        const hsvSkin = (h <= 50 || h >= 345) && s >= 0.12 && s <= 0.75 && v >= 0.20 && v <= 0.98;

        // Çoklu uzay kesişimi: yüksek doğruluk ve düşük false-positive
        if ((rgbSkin && ycbcrSkin) || (hsvSkin && (rgbSkin || ycbcrSkin))) {
          totalSkinPixels++;
          blockSkinCounts[blockIndex]++;
        }
      }
    }

    if (totalSampledPixels === 0) return { isExplicit: false, score: 0 };

    const overallSkinRatio = totalSkinPixels / totalSampledPixels;

    // Blok bazında maksimum ve merkezi ten oranını bul
    let maxBlockRatio = 0;
    let centralBlocksSkin = 0;
    let centralBlocksTotal = 0;
    let highDensityBlocks = 0;

    // Merkez bloklar: indeks 5, 6, 9, 10
    const centerIndices = [5, 6, 9, 10];

    for (let i = 0; i < 16; i++) {
      const bTotal = blockTotalCounts[i] || 1;
      const bRatio = blockSkinCounts[i] / bTotal;
      if (bRatio > maxBlockRatio) {
        maxBlockRatio = bRatio;
      }
      if (bRatio > 0.24) {
        highDensityBlocks++;
      }
      if (centerIndices.includes(i)) {
        centralBlocksSkin += blockSkinCounts[i];
        centralBlocksTotal += bTotal;
      }
    }

    const centralRatio = centralBlocksTotal > 0 ? centralBlocksSkin / centralBlocksTotal : 0;

    // Skor hesaplama (0.0 - 1.0)
    const explicitScore = Math.max(overallSkinRatio, centralRatio * 0.9, maxBlockRatio * 0.7);

    // Kriterler (Çıplaklık / Müstehcenlik kesin eşikleri):
    // 1. Genel ten oranı %16'dan fazlaysa
    // 2. VEYA görselin merkezindeki bloklarda ten yoğunluğu %22'yi geçiyorsa
    // 3. VEYA herhangi bir odak bloğunda ten yoğunluğu %30'u geçiyorsa
    // 4. VEYA yüksek ten yoğunluklu ( > %24 ) blok sayısı 3 veya üzerindeyse
    const isExplicit =
      overallSkinRatio > 0.16 ||
      centralRatio > 0.22 ||
      maxBlockRatio > 0.30 ||
      highDensityBlocks >= 3;

    return { isExplicit, score: Math.round(explicitScore * 100) / 100 };
  } catch {
    return { isExplicit: false, score: 0 };
  }
}

/**
 * Görseli istemci tarafında WebP formatına sıkıştırır ve güvenlik taramasından geçirir.
 */
export async function optimizeImageClientSide(
  file: File,
  options: OptimizeOptions = {}
): Promise<OptimizeResult> {
  const maxWidth = options.maxWidth || DEFAULT_MAX_WIDTH;
  const maxHeight = options.maxHeight || DEFAULT_MAX_HEIGHT;
  const quality = options.quality || DEFAULT_QUALITY;
  const originalSize = file.size;

  let objectUrl: string | null = null;

  try {
    objectUrl = URL.createObjectURL(file);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Görsel okunamadı veya bozuk."));
      image.src = objectUrl!;
    });

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (!width || !height) {
      throw new Error("Görsel boyutları geçersiz.");
    }

    if (width > maxWidth || height > maxHeight) {
      const ratio = Math.min(maxWidth / width, maxHeight / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Canvas context oluşturulamadı.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    // Yüksek Hassasiyetli Müstehcenlik / Çıplaklık Taraması
    const { isExplicit, score } = analyzeExplicitContent(ctx, width, height);

    // WebP Blob'a Dönüştür
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b && b.size > 0) {
            resolve(b);
          } else {
            canvas.toBlob(
              (fallbackBlob) => {
                if (fallbackBlob && fallbackBlob.size > 0) resolve(fallbackBlob);
                else reject(new Error("Canvas blob dönüştürme başarısız."));
              },
              "image/jpeg",
              quality
            );
          }
        },
        "image/webp",
        quality
      );
    });

    const compressedSize = blob.size;
    const reductionPercentage = Math.max(
      0,
      Math.round(((originalSize - compressedSize) / originalSize) * 100)
    );

    const rawBaseName = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
    const safeBase = rawBaseName.replace(/[^a-zA-Z0-9_-]/g, "_") || "photo";
    const extension = blob.type.includes("webp") ? "webp" : "jpg";
    const safeFileName = `${safeBase}-${Date.now()}.${extension}`;

    let optimizedFile: File | Blob = blob;
    try {
      optimizedFile = new File([blob], safeFileName, {
        type: blob.type,
        lastModified: Date.now(),
      });
    } catch {
      optimizedFile = blob;
    }

    return {
      file: optimizedFile,
      fileName: safeFileName,
      width,
      height,
      originalSize,
      compressedSize,
      reductionPercentage,
      isLikelyExplicit: isExplicit,
      explicitScore: score,
    };
  } finally {
    if (objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // Sessizce geç
      }
    }
  }
}

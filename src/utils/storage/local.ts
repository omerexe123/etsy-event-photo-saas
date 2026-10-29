import fs from "node:fs";
import path from "node:path";

export async function saveFileLocally(
  eventId: string,
  file: File
): Promise<string> {
  const uploadDir = path.join(process.cwd(), "public", "uploads", eventId);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const fileExt = file.name.split(".").pop() || "jpg";
  const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = path.join(uploadDir, uniqueName);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  fs.writeFileSync(filePath, buffer);

  return `/uploads/${eventId}/${uniqueName}`;
}


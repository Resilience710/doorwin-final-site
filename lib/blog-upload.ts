import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

export const BLOG_UPLOAD_DIR = path.join(process.cwd(), "public", "blog");
export const MAX_BLOG_IMAGE_BYTES = 8 * 1024 * 1024;
export const ALLOWED_BLOG_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export function ensureBlogUploadDir() {
  if (!fs.existsSync(BLOG_UPLOAD_DIR)) {
    fs.mkdirSync(BLOG_UPLOAD_DIR, { recursive: true });
  }
}

export function validateBlogImageFile(file: Pick<File, "name" | "size" | "type">) {
  if (!file.name) {
    throw new Error("Dosya adi eksik.");
  }

  if (!ALLOWED_BLOG_IMAGE_TYPES.has(file.type)) {
    throw new Error("Sadece JPEG, PNG, WebP veya AVIF gorseller yuklenebilir.");
  }

  if (file.size > MAX_BLOG_IMAGE_BYTES) {
    throw new Error("Gorsel boyutu 8 MB limitini asamaz.");
  }
}

export async function saveBlogImage(file: File) {
  validateBlogImageFile(file);
  ensureBlogUploadDir();

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeName = file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 50) || "blog-image";
  const filename = `${safeName}-${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  const filePath = path.join(BLOG_UPLOAD_DIR, filename);
  const buffer = Buffer.from(await file.arrayBuffer());

  fs.writeFileSync(filePath, buffer);

  return {
    filename,
    filePath,
    url: `/blog/${filename}`,
  };
}

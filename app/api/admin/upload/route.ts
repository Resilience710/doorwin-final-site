import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/admin-auth";
import { saveBlogImage } from "@/lib/blog-upload";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Dosya bulunamadi" }, { status: 400 });
    }

    const saved = await saveBlogImage(file);
    return NextResponse.json({ success: true, url: saved.url, filename: saved.filename });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";

    console.error("[admin/upload]", error);

    return NextResponse.json(
      { error: message },
      { status: message === "Upload failed" ? 500 : 400 }
    );
  }
}

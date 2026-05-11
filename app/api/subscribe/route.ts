import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { rateLimit, rateLimitResponse, requireAuth } from "@/lib/admin-auth";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

const SUBSCRIBERS_FILE = path.join(process.cwd(), "data", "subscribers.json");

function ensureDataDir() {
  const dir = path.dirname(SUBSCRIBERS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(SUBSCRIBERS_FILE)) fs.writeFileSync(SUBSCRIBERS_FILE, "[]", "utf-8");
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!rateLimit(ip, 5, 60)) return rateLimitResponse();
  try {
    const body = await request.json();
    const { email, source } = body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    // Save to Supabase (preferred)
    if (isSupabaseConfigured()) {
      const supabase = getSupabase();
      await supabase.from("subscribers").upsert(
        { email, source: source || "unknown" },
        { onConflict: "email", ignoreDuplicates: true }
      );
    } else {
      // Fallback to local JSON file
      ensureDataDir();
      const subscribers = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, "utf-8"));
      if (!subscribers.some((s: { email: string }) => s.email === email)) {
        subscribers.push({
          email,
          source: source || "unknown",
          date: new Date().toISOString(),
        });
        fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2), "utf-8");
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const { data } = await supabase
      .from("subscribers")
      .select("*")
      .order("created_at", { ascending: false });
    return NextResponse.json({ subscribers: data || [], total: data?.length || 0 });
  }

  ensureDataDir();
  const subscribers = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, "utf-8"));
  return NextResponse.json({ subscribers, total: subscribers.length });
}

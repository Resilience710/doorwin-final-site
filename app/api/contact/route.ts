import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { rateLimit, rateLimitResponse, requireAuth } from "@/lib/admin-auth";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

const CONTACTS_FILE = path.join(process.cwd(), "data", "contacts.json");

function ensureDataDir() {
  const dir = path.dirname(CONTACTS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(CONTACTS_FILE)) fs.writeFileSync(CONTACTS_FILE, "[]", "utf-8");
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!rateLimit(ip, 3, 60)) return rateLimitResponse();
  try {
    const { name, email, message } = await request.json();

    if (!email || !message) {
      return NextResponse.json({ error: "Email and message are required" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabase();
      await supabase.from("contacts").insert({
        name: name || "",
        email,
        message,
      });
    } else {
      ensureDataDir();
      const contacts = JSON.parse(fs.readFileSync(CONTACTS_FILE, "utf-8"));
      contacts.push({
        name: name || "",
        email,
        message,
        date: new Date().toISOString(),
      });
      fs.writeFileSync(CONTACTS_FILE, JSON.stringify(contacts, null, 2), "utf-8");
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
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });
    return NextResponse.json({ contacts: data || [] });
  }

  ensureDataDir();
  const contacts = JSON.parse(fs.readFileSync(CONTACTS_FILE, "utf-8"));
  return NextResponse.json({ contacts });
}

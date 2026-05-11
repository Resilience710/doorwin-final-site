/**
 * Database abstraction layer.
 *
 * Uses Supabase when configured, falls back to local JSON files.
 * This ensures the app works in local dev (no Supabase needed)
 * and production (Supabase for persistent storage).
 */

import { isSupabaseConfigured, getSupabase } from "./supabase";
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

function ensureFile(filename: string) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const fp = path.join(DATA_DIR, filename);
  if (!fs.existsSync(fp)) fs.writeFileSync(fp, "[]", "utf-8");
  return fp;
}

// ── Subscribers ──

export async function addSubscriber(email: string, source: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await getSupabase()
      .from("subscribers")
      .upsert({ email, source }, { onConflict: "email" });
    return !error;
  }

  // Fallback: local file
  const fp = ensureFile("subscribers.json");
  const list = JSON.parse(fs.readFileSync(fp, "utf-8"));
  if (list.some((s: { email: string }) => s.email === email)) return true;
  list.push({ email, source, date: new Date().toISOString() });
  fs.writeFileSync(fp, JSON.stringify(list, null, 2), "utf-8");
  return true;
}

export async function getSubscribers() {
  if (isSupabaseConfigured()) {
    const { data } = await getSupabase()
      .from("subscribers")
      .select("*")
      .order("created_at", { ascending: false });
    return data || [];
  }

  const fp = ensureFile("subscribers.json");
  return JSON.parse(fs.readFileSync(fp, "utf-8"));
}

// ── Contacts ──

export async function addContact(name: string, email: string, message: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await getSupabase()
      .from("contacts")
      .insert({ name, email, message });
    return !error;
  }

  const fp = ensureFile("contacts.json");
  const list = JSON.parse(fs.readFileSync(fp, "utf-8"));
  list.push({ name, email, message, date: new Date().toISOString() });
  fs.writeFileSync(fp, JSON.stringify(list, null, 2), "utf-8");
  return true;
}

export async function getContacts() {
  if (isSupabaseConfigured()) {
    const { data } = await getSupabase()
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });
    return data || [];
  }

  const fp = ensureFile("contacts.json");
  return JSON.parse(fs.readFileSync(fp, "utf-8"));
}

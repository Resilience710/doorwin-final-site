import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/admin-auth";
import {
  getSeoPageOverrides,
  writeSeoPageOverrides,
} from "@/lib/seo-page-registry";

type OverrideType = "keywordPages" | "geoPages" | "geoToolPages";

function isOverrideType(value: string): value is OverrideType {
  return ["keywordPages", "geoPages", "geoToolPages"].includes(value);
}

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  return NextResponse.json(getSeoPageOverrides());
}

export async function POST(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const body = await request.json();
  const { type, entry } = body as { type?: string; entry?: { id?: string } };

  if (!type || !entry?.id || !isOverrideType(type)) {
    return NextResponse.json(
      { error: "type and entry.id are required" },
      { status: 400 }
    );
  }

  const overrides = getSeoPageOverrides();
  const current = overrides[type] || [];
  const next = current.filter((item) => item.id !== entry.id);
  next.push(entry as never);
  overrides[type] = next;
  writeSeoPageOverrides(overrides);

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const type = request.nextUrl.searchParams.get("type");
  const id = request.nextUrl.searchParams.get("id");

  if (!type || !id || !isOverrideType(type)) {
    return NextResponse.json(
      { error: "type and id are required" },
      { status: 400 }
    );
  }

  const overrides = getSeoPageOverrides();
  overrides[type] = (overrides[type] || []).filter((item) => item.id !== id);
  writeSeoPageOverrides(overrides);

  return NextResponse.json({ success: true });
}

/** Dashboard user management — proxies to /api/admin/users (Supabase Auth). */

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/admin-auth";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.admin.listUsers();
    if (error) throw error;

    const users = data.users.map((u) => ({
      id: u.id,
      email: u.email,
      name: (u.user_metadata as { name?: string } | null)?.name || u.email,
      role: (u.user_metadata as { role?: string } | null)?.role || "ADMIN",
      isActive: !u.banned_until,
      lastLogin: u.last_sign_in_at,
      createdAt: u.created_at,
    }));

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch users";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const { email, password, name, role } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password required" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name: name || "", role: role || "ADMIN" },
    });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: { id: data.user.id, email: data.user.email, name, role },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create user";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const { id, email, name, role, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "User id required" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const updateData: Parameters<typeof supabase.auth.admin.updateUserById>[1] = {};
    if (email) updateData.email = email;
    if (name !== undefined || role !== undefined) {
      updateData.user_metadata = { name, role };
    }
    if (isActive === false) {
      updateData.ban_duration = "876000h"; // ~100 years
    } else if (isActive === true) {
      updateData.ban_duration = "none";
    }

    const { data, error } = await supabase.auth.admin.updateUserById(id, updateData);
    if (error) throw error;

    return NextResponse.json({ success: true, data: { id: data.user.id, email: data.user.email } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update user";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const userId = request.nextUrl.searchParams.get("id");
  if (!userId) {
    return NextResponse.json({ success: false, error: "id required" }, { status: 400 });
  }

  try {
    const supabase = getSupabase();
    const { error } = await supabase.auth.admin.deleteUser(userId);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete user";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

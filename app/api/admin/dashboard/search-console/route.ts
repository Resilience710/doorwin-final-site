/** Google Search Console verilerini döndürür */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/admin-auth';
import { fetchSearchConsoleData, isConfigured } from '@/lib/api/googleSearchConsole';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    if (!isConfigured()) {
      return NextResponse.json({
        success: false,
        error: 'Search Console yapılandırılmamış. GSC_SITE_URL gerekli; auth için servis hesabı veya OAuth 2.0 ayarlanmalı.',
        configured: false,
      });
    }

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') ?? '30', 10);

    const data = await fetchSearchConsoleData(days);

    if (!data) {
      return NextResponse.json({
        success: false,
        error: 'Search Console verileri alınamadı. OAuth hesabınızın veya servis hesabının property erişimini kontrol edin.',
        configured: true,
      });
    }

    return NextResponse.json({ success: true, data, configured: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Bilinmeyen hata';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

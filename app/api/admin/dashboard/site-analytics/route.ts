/** Site analytics (GA4) verilerini döndürür */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/admin-auth';
import { fetchSiteAnalytics, isConfigured } from '@/lib/api/googleAnalytics';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    if (!isConfigured()) {
      return NextResponse.json({
        success: false,
        error: 'GA4 yapılandırılmamış. GA4_PROPERTY_ID gerekli; auth için servis hesabı veya OAuth 2.0 ayarlanmalı.',
        configured: false,
      });
    }

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') ?? '30', 10);

    const data = await fetchSiteAnalytics(days);

    if (!data) {
      return NextResponse.json({
        success: false,
        error: 'GA4 verileri alınamadı. OAuth hesabınızın veya servis hesabının GA4 property erişimini kontrol edin.',
        configured: true,
      });
    }

    return NextResponse.json({ success: true, data, configured: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Bilinmeyen hata';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

/**
 * Server-side Export Endpoint
 *
 * Büyük veri setleri için sunucu tarafında CSV/Excel oluşturur.
 *
 * GET /api/admin/dashboard/export?format=csv&type=all
 * GET /api/admin/dashboard/export?format=xlsx&type=downloads
 * GET /api/admin/dashboard/export?format=xlsx&type=revenue
 * GET /api/admin/dashboard/export?format=xlsx&type=reviews
 */

import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { requireAuth } from "@/lib/admin-auth";
import { getAnalyticsFromSupabase } from "@/lib/sync/syncWorker";
import type { AnalyticsData } from "@/types/analytics";

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") ?? "csv";
    const type = searchParams.get("type") ?? "all";

    const data = (await getAnalyticsFromSupabase()) as AnalyticsData;
    const timestamp = new Date().toISOString().split("T")[0];

    if (format === "csv") {
      let csvContent = "\uFEFF";
      const filename = `doorwin-${type}-${timestamp}`;

      if (type === "downloads" || type === "all") {
        csvContent += "Tarih;iOS;Android;Toplam\n";
        data.downloads.daily.forEach((d) => {
          csvContent += `${d.date};${d.ios};${d.android};${d.total}\n`;
        });
      }

      if (type === "revenue" || type === "all") {
        if (type === "all") csvContent += "\nGELİR\n";
        csvContent += "Tarih;Gelir (₺);iOS;Android\n";
        data.revenue.daily.forEach((d) => {
          csvContent += `${d.date};${d.revenue};${d.ios};${d.android}\n`;
        });
      }

      if (type === "reviews" || type === "all") {
        if (type === "all") csvContent += "\nYORUMLAR\n";
        csvContent += "Tarih;Yazar;Puan;Başlık;Yorum;Platform;Ülke\n";
        data.reviews.recentReviews.forEach((r) => {
          csvContent += `${r.date};${r.author};${r.rating};"${r.title}";"${r.body}";${r.platform};${r.country}\n`;
        });
      }

      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}.csv"`,
        },
      });
    }

    // Excel format via exceljs (replaces vulnerable xlsx)
    const wb = new ExcelJS.Workbook();
    wb.creator = "Doorwin";
    wb.created = new Date();

    function styleHeader(ws: ExcelJS.Worksheet) {
      const headerRow = ws.getRow(1);
      headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFF6B2C" },
      };
    }

    if (type === "downloads" || type === "all") {
      const ws = wb.addWorksheet("İndirmeler");
      ws.columns = [
        { header: "Tarih", key: "date", width: 12 },
        { header: "iOS", key: "ios", width: 10 },
        { header: "Android", key: "android", width: 10 },
        { header: "Toplam", key: "total", width: 10 },
      ];
      data.downloads.daily.forEach((d) =>
        ws.addRow({ date: d.date, ios: d.ios, android: d.android, total: d.total })
      );
      styleHeader(ws);
    }

    if (type === "revenue" || type === "all") {
      const ws = wb.addWorksheet("Gelir");
      ws.columns = [
        { header: "Tarih", key: "date", width: 12 },
        { header: "Gelir (₺)", key: "revenue", width: 14 },
        { header: "iOS", key: "ios", width: 12 },
        { header: "Android", key: "android", width: 12 },
      ];
      data.revenue.daily.forEach((d) =>
        ws.addRow({ date: d.date, revenue: d.revenue, ios: d.ios, android: d.android })
      );
      styleHeader(ws);
    }

    if (type === "reviews" || type === "all") {
      const ws = wb.addWorksheet("Yorumlar");
      ws.columns = [
        { header: "Tarih", key: "date", width: 12 },
        { header: "Yazar", key: "author", width: 20 },
        { header: "Puan", key: "rating", width: 8 },
        { header: "Başlık", key: "title", width: 30 },
        { header: "Yorum", key: "body", width: 50 },
        { header: "Platform", key: "platform", width: 10 },
        { header: "Ülke", key: "country", width: 12 },
      ];
      data.reviews.recentReviews.forEach((r) =>
        ws.addRow({
          date: r.date,
          author: r.author,
          rating: r.rating,
          title: r.title,
          body: r.body,
          platform: r.platform,
          country: r.country,
        })
      );
      styleHeader(ws);
    }

    if (type === "all") {
      const ws = wb.addWorksheet("Ülkeler");
      ws.columns = [
        { header: "Ülke", key: "country", width: 24 },
        { header: "Kod", key: "code", width: 8 },
        { header: "İndirmeler", key: "downloads", width: 12 },
        { header: "Pay (%)", key: "percentage", width: 10 },
      ];
      data.downloads.byCountry.forEach((c) =>
        ws.addRow({
          country: c.country,
          code: c.countryCode,
          downloads: c.downloads,
          percentage: c.percentage,
        })
      );
      styleHeader(ws);
    }

    const buf = await wb.xlsx.writeBuffer();

    return new NextResponse(Buffer.from(buf), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="doorwin-${type}-${timestamp}.xlsx"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Export hatası";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

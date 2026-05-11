/**
 * Export Sistemi
 *
 * İki mod:
 * 1. Client-side: Tarayıcıda CSV/Excel oluşturur (küçük veri setleri, anında indirme)
 * 2. Server-side: /api/admin/dashboard/export endpoint'i (büyük veri, streaming)
 *
 * NOTE: Migrated from `xlsx` (vulnerable: GHSA-4r6h-8v6p-xvw6) to `exceljs`.
 */

import ExcelJS from "exceljs";
import type { DailyData, DailyRevenueData, Review, CountryData } from "@/types/analytics";

// ─── Client-side CSV Export ───────────────────────────────────────

export function exportToCSV(data: Record<string, string | number>[], filename: string): void {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvRows = [
    "\uFEFF" + headers.join(";"),
    ...data.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? "");
          return val.includes(";") || val.includes('"') || val.includes("\n")
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        })
        .join(";")
    ),
  ];

  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, `${filename}.csv`);
}

// ─── Client-side Excel Export (via exceljs) ──────────────────────

export async function exportToExcel(
  sheets: { name: string; data: Record<string, string | number>[] }[],
  filename: string
): Promise<void> {
  const wb = new ExcelJS.Workbook();

  sheets.forEach((sheet) => {
    if (sheet.data.length === 0) return;

    const ws = wb.addWorksheet(sheet.name.slice(0, 31));
    const headers = Object.keys(sheet.data[0]);

    // Header row with styling
    ws.columns = headers.map((h) => ({
      header: h,
      key: h,
      width: Math.min(
        Math.max(h.length + 2, ...sheet.data.map((row) => String(row[h] ?? "").length + 2)),
        40
      ),
    }));

    sheet.data.forEach((row) => ws.addRow(row));

    // Bold header
    const headerRow = ws.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFF6B2C" },
    };
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  });

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  downloadBlob(blob, `${filename}.xlsx`);
}

// ─── Blob İndirme ─────────────────────────────────────────────────

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Veri Formatlama ──────────────────────────────────────────────

export function formatDownloadsForExport(data: DailyData[]): Record<string, string | number>[] {
  return data.map((d) => ({
    Tarih: d.date,
    iOS: d.ios,
    Android: d.android,
    Toplam: d.total,
  }));
}

export function formatRevenueForExport(data: DailyRevenueData[]): Record<string, string | number>[] {
  return data.map((d) => ({
    Tarih: d.date,
    "Gelir (₺)": d.revenue,
    "iOS Gelir": d.ios,
    "Android Gelir": d.android,
  }));
}

export function formatReviewsForExport(data: Review[]): Record<string, string | number>[] {
  return data.map((r) => ({
    Tarih: r.date,
    Yazar: r.author,
    Puan: r.rating,
    Başlık: r.title,
    Yorum: r.body,
    Platform: r.platform === "ios" ? "iOS" : "Android",
    Ülke: r.country,
    Duygu: r.sentiment === "positive" ? "Olumlu" : r.sentiment === "negative" ? "Olumsuz" : "Nötr",
    Yanıtlandı: r.replied ? "Evet" : "Hayır",
  }));
}

export function formatCountriesForExport(data: CountryData[]): Record<string, string | number>[] {
  return data.map((c) => ({
    Ülke: c.country,
    Kod: c.countryCode,
    İndirmeler: c.downloads,
    "Pay (%)": c.percentage,
  }));
}

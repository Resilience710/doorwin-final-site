import { NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { buildBlogFeed } from "@/lib/feed";

export async function GET(
  _request: Request,
  { params }: { params: { locale: string } }
) {
  const locale = params.locale as Locale;

  if (!routing.locales.includes(locale)) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(buildBlogFeed(locale), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}

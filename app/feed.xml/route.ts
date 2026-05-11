import { NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { buildBlogFeed } from "@/lib/feed";

export async function GET() {
  return new NextResponse(buildBlogFeed(routing.defaultLocale), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}

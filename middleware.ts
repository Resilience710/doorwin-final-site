import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip: api routes, admin, Next.js internals, static files, feed.xml, sitemap.xml
  matcher: ["/((?!api|admin|_next|_vercel|feed\\.xml|sitemap\\.xml|.*\\..*).*)"],
};

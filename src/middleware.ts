import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const rootDomain = (process.env.PLATFORM_ROOT_DOMAIN || "edupulse.app").toLowerCase();
  const url = req.nextUrl.clone();

  // Skip localhost and primary root domain
  if (!host || host === "localhost" || host === "127.0.0.1" || host === rootDomain || host === `www.${rootDomain}`) {
    return NextResponse.next();
  }

  // Subdomain routing: e.g. himalaya.edupulse.app -> /schools/himalaya
  if (host.endsWith(`.${rootDomain}`)) {
    const slug = host.replace(`.${rootDomain}`, "");
    if (!url.pathname.startsWith(`/schools/${slug}`)) {
      url.pathname = `/schools/${slug}${url.pathname === "/" ? "" : url.pathname}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

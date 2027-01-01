import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host")?.split(":")[0].toLowerCase() ?? "";
  const isOwnerHost =
    hostname.startsWith("owner.") ||
    hostname === "owner.localhost";

  if (!isOwnerHost) return NextResponse.next();

  if (request.nextUrl.pathname === "/") {
    return NextResponse.rewrite(new URL("/admin", request.url));
  }

  const publicOnlyPaths = ["/properties", "/services", "/dashboard"];
  if (publicOnlyPaths.some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`))) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/properties/:path*", "/services/:path*", "/dashboard/:path*", "/admin/:path*", "/login/:path*", "/owner/:path*"],
};

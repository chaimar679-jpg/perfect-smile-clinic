import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const INTERNAL = "/ps-7k9v2q-access";

export function middleware(request: NextRequest) {
  const adminPath = (process.env.ADMIN_PATH || INTERNAL).replace(/\/+$/, "") || INTERNAL;
  const { pathname } = request.nextUrl;

  // Block old/common admin paths
  const lower = pathname.toLowerCase();
  if (lower === "/admin" || lower.startsWith("/admin/") || lower === "/dashboard" || lower.startsWith("/dashboard/")) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // Rewrite configured ADMIN_PATH to internal route folder
  if (adminPath !== INTERNAL) {
    if (pathname === adminPath || pathname.startsWith(adminPath + "/")) {
      const url = request.nextUrl.clone();
      url.pathname = INTERNAL + pathname.slice(adminPath.length);
      return NextResponse.rewrite(url);
    }
    // hide internal path when custom is configured
    if (pathname === INTERNAL || pathname.startsWith(INTERNAL + "/")) {
      return new NextResponse("Not Found", { status: 404 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};

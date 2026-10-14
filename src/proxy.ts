import { NextResponse, type NextRequest } from "next/server";
import { getEnabledModules } from "@/config/modules";
import { MODULES } from "@/constants/modules";
import { findModuleForPath } from "@/utils/modules";

// Blocks routes of modules that are not listed in ENABLED_MODULES.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const enabled = getEnabledModules();

  // With exactly one module enabled, the root goes straight to it.
  if (pathname === "/" && enabled.length === 1) {
    return NextResponse.redirect(
      new URL(MODULES[enabled[0]].basePath, request.url),
    );
  }

  const moduleId = findModuleForPath(pathname);
  if (moduleId && !enabled.includes(moduleId)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

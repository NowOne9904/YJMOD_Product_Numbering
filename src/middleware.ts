import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth";

// 로그인 없이 열리는 경로: 로그인 화면, 로그인 처리, PWA 아이콘/매니페스트/서비스워커.
const PUBLIC_PATHS = ["/login", "/api/login", "/manifest.json", "/favicon.ico", "/icon-192x192.png", "/icon-512x512.png", "/sw.js"];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (PUBLIC_PATHS.includes(pathname) || /^\/workbox-[\w-]+\.js$/.test(pathname)) {
    return NextResponse.next();
  }

  const ok = await verifySessionToken(req.cookies.get(AUTH_COOKIE)?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ success: false, error: "로그인이 필요합니다." }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

// _next/static(JS 번들)까지 막아서, 로그인하지 않은 사람에게는 앱 코드 자체가 내려가지 않게 한다.
export const config = {
  matcher: ["/((?!_next/image).*)"],
};

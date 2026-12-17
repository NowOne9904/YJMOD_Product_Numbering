import { NextResponse } from "next/server";
import { AUTH_COOKIE, SESSION_MAX_AGE_SEC, checkPassword, createSessionToken, isAuthConfigured } from "@/lib/auth";

function safeNext(raw: unknown): string {
  // 같은 사이트 안의 경로로만 돌려보낸다 (외부 주소로 튕기는 오픈 리다이렉트 방지).
  return typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
}

export async function POST(req: Request) {
  const form = await req.formData();
  const password = String(form.get("password") || "");
  const next = safeNext(form.get("next"));

  if (!isAuthConfigured() || !(await checkPassword(password))) {
    // 비밀번호 대입을 느리게 만든다.
    await new Promise(r => setTimeout(r, 800));
    const url = new URL("/login", req.url);
    url.searchParams.set("error", "1");
    if (next !== "/") url.searchParams.set("next", next);
    return NextResponse.redirect(url, 303);
  }

  const res = NextResponse.redirect(new URL(next, req.url), 303);
  res.cookies.set(AUTH_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
  return res;
}

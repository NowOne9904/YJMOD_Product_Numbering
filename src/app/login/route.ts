import { isAuthConfigured } from "@/lib/auth";

// 로그인 화면은 앱 JS 번들 없이 순수 HTML 폼으로만 그린다 (번들은 로그인 뒤에만 내려간다).
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const error = params.get("error");
  const next = params.get("next") || "/";
  const configured = isAuthConfigured();

  const message = !configured
    ? "관리자가 아직 접속 비밀번호(APP_PASSWORD)를 설정하지 않았습니다."
    : error
      ? "비밀번호가 올바르지 않습니다."
      : "";

  const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

  const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>영재컴퓨터 넘버링 · 로그인</title><meta name="robots" content="noindex">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif;background:radial-gradient(circle at 20% 20%,#1e3a8a 0,#020617 60%);color:#e2e8f0}
.card{width:min(360px,92vw);padding:32px 28px;border-radius:24px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(18px);box-shadow:0 24px 60px rgba(0,0,0,.45)}
.logo{width:44px;height:44px;border-radius:14px;background:#2563eb;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;color:#fff;margin-bottom:18px}
h1{font-size:18px;margin:0 0 6px}p{margin:0 0 22px;font-size:13px;color:#94a3b8}
label{display:block;font-size:12px;font-weight:700;color:#cbd5e1;margin-bottom:8px}
input{width:100%;padding:13px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:rgba(2,6,23,.6);color:#fff;font-size:15px;outline:none}
input:focus{border-color:#3b82f6;box-shadow:0 0 0 3px rgba(59,130,246,.25)}
button{margin-top:16px;width:100%;padding:13px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-weight:800;font-size:14px;cursor:pointer}
button:disabled{opacity:.5;cursor:not-allowed}
.err{margin:0 0 16px;padding:10px 12px;border-radius:10px;background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.35);color:#fecaca;font-size:13px}
</style></head><body>
<form class="card" method="post" action="/api/login">
<div class="logo">Y</div><h1>영재컴퓨터 넘버링</h1><p>직원 전용입니다. 접속 비밀번호를 입력하세요.</p>
${message ? `<div class="err">${esc(message)}</div>` : ""}
<label for="pw">비밀번호</label>
<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus ${configured ? "" : "disabled"}>
<input type="hidden" name="next" value="${esc(next)}">
<button type="submit" ${configured ? "" : "disabled"}>로그인</button>
</form></body></html>`;

  return new Response(html, {
    status: configured ? 200 : 503,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

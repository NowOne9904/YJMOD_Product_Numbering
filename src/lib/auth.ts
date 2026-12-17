// 직원 공용 비밀번호 로그인용 세션 토큰.
// 토큰 형식: "<만료시각(ms)>.<HMAC-SHA256 서명(hex)>". Web Crypto만 써서 미들웨어(엣지)와 API(노드) 양쪽에서 동작한다.

export const AUTH_COOKIE = "yj_auth";
export const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30일

function getSecret(): string | null {
  // AUTH_SECRET이 있으면 그것으로 서명하고, 없으면 APP_PASSWORD로 서명한다.
  // 비밀번호를 바꾸면 기존 로그인은 모두 풀린다.
  return process.env.AUTH_SECRET || process.env.APP_PASSWORD || null;
}

async function hmacHex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function isAuthConfigured(): boolean {
  return !!process.env.APP_PASSWORD;
}

export async function createSessionToken(): Promise<string> {
  const secret = getSecret();
  if (!secret) throw new Error("APP_PASSWORD is not configured");
  const expires = String(Date.now() + SESSION_MAX_AGE_SEC * 1000);
  return `${expires}.${await hmacHex(expires, secret)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  const secret = getSecret();
  if (!secret || !token) return false;
  const [expires, sig] = token.split(".");
  if (!expires || !sig || !/^\d+$/.test(expires)) return false;
  if (Number(expires) < Date.now()) return false;
  return safeEqual(sig, await hmacHex(expires, secret));
}

export async function checkPassword(input: string): Promise<boolean> {
  const expected = process.env.APP_PASSWORD;
  if (!expected || typeof input !== "string") return false;
  // 길이 차이로 정보가 새지 않도록 양쪽 다 해시한 뒤 비교한다.
  const salt = "yj-login";
  return safeEqual(await hmacHex(input, salt), await hmacHex(expected, salt));
}

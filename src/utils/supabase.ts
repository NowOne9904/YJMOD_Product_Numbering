import { createClient } from '@supabase/supabase-js';

// 서버 전용 Supabase 클라이언트. 브라우저 코드에서는 import하지 않는다 (DB 접근은 모두 /api 경유).
// SUPABASE_SERVICE_ROLE_KEY가 있으면 그 키를 쓰고(DB 잠금 후 필수), 없으면 기존 anon 키로 동작한다.
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase URL or key is missing. Check the environment variables.');
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('SUPABASE_SERVICE_ROLE_KEY is not set; falling back to the anon key.');
}

export const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

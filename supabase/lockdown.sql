-- 넘버링 앱 DB 잠금 (Supabase 대시보드 → SQL Editor에서 실행)
--
-- 반드시 순서를 지킬 것:
--   1) Netlify 환경변수에 SUPABASE_SERVICE_ROLE_KEY 를 넣고
--   2) 로그인 기능이 들어간 코드를 배포해서 정상 동작을 확인한 뒤
--   3) 이 SQL을 실행한다.
-- 1~2 전에 실행하면 앱이 DB를 읽지 못한다 (서버가 아직 anon 키를 쓰기 때문).
--
-- 효과: 브라우저 번들에 노출됐던 anon 키로는 더 이상 표를 읽거나 지울 수 없다.
--       서버(service_role 키)만 DB에 접근한다. service_role은 RLS를 무시한다.

do $$
declare
  t record;
  pol record;
  f record;
begin
  -- 앱이 쓰는 표: product_codes, sync_logs, 그리고 동기화 잠금 표(sync_lock*)
  for t in
    select tablename from pg_tables
    where schemaname = 'public'
      and (tablename in ('product_codes', 'sync_logs') or tablename like 'sync_lock%')
  loop
    -- 기존의 '모두 허용' 같은 정책을 지운다 (정책이 남아 있으면 RLS를 켜도 anon이 접근 가능)
    for pol in select policyname from pg_policies where schemaname = 'public' and tablename = t.tablename loop
      execute format('drop policy %I on public.%I', pol.policyname, t.tablename);
    end loop;
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on table public.%I from anon, authenticated', t.tablename);
    raise notice 'locked table: %', t.tablename;
  end loop;

  -- 동기화 잠금 함수도 anon이 직접 부르지 못하게 한다
  for f in
    select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('acquire_sync_lock', 'release_sync_lock')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to service_role', f.sig);
    raise notice 'locked function: %', f.sig;
  end loop;
end $$;

-- 확인: 아래 결과에서 rowsecurity 가 모두 true 이고 정책이 0개여야 한다.
select c.relname as table_name, c.relrowsecurity as rowsecurity,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as policies
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
  and (c.relname in ('product_codes', 'sync_logs') or c.relname like 'sync_lock%');

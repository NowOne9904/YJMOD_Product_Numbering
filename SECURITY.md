# 접속 보안 설정

이 앱은 직원 공용 비밀번호로 로그인해야 쓸 수 있습니다. 로그인하지 않으면 화면, 앱 코드, 모든 `/api` 요청이 막힙니다.
DB(Supabase)에는 서버만 접근하고, 브라우저는 `/api`를 통해서만 데이터를 읽고 씁니다.

## 환경변수 (Netlify → Site configuration → Environment variables)

| 이름 | 필수 | 설명 |
|---|---|---|
| `APP_PASSWORD` | 필수 | 직원 공용 접속 비밀번호. 없으면 아무도 로그인할 수 없습니다. 바꾸면 모든 로그인이 풀립니다. |
| `AUTH_SECRET` | 권장 | 로그인 쿠키 서명용 긴 임의 문자열(32자 이상). 없으면 `APP_PASSWORD`로 서명합니다. |
| `SUPABASE_SERVICE_ROLE_KEY` | DB 잠금 시 필수 | Supabase → Project Settings → API Keys의 service_role 키. 서버 전용, 절대 `NEXT_PUBLIC_`을 붙이지 않습니다. |
| `NEXT_PUBLIC_SUPABASE_URL` | 기존 그대로 | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 기존 그대로 | 서비스 키가 없을 때만 서버에서 대신 사용합니다. |

## 적용 순서

1. Netlify에 `APP_PASSWORD`, `AUTH_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`를 추가합니다.
2. 이 브랜치를 `master`에 합치고 배포합니다.
3. 로그인 → 목록 조회 → 발급 → 단축 스캔이 정상인지 확인합니다.
4. Supabase SQL Editor에서 `supabase/lockdown.sql`을 실행합니다. 마지막 확인 쿼리에서 모든 표가 `rowsecurity = true`, `policies = 0`이어야 합니다.
5. 다시 3번을 확인합니다.

## 그 밖의 변경

- `/api/reset-db`는 로그인 후에도 `{"confirm":"FULL_MIRROR"}` 값이 있어야만 동작합니다 (전체 미러링 버튼만 이 값을 보냅니다).
- 상단의 로그아웃 버튼으로 로그아웃할 수 있습니다. 로그인은 30일 동안 유지됩니다.

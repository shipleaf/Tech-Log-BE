# BE-020: sync-secret-guard

- Status: active
- Branch: `BE-020-sync-secret-guard`
- Created: 2026-05-24

## 1. 목표

`POST /posts/sync` 엔드포인트에 `X-Sync-Secret` 헤더 가드를 추가해, MDX 발행 훅 외부에서 임의 호출로 slug 주입·재발행이 일어나지 못하게 한다. (전체 인증 시스템 도입이 아니라 이 엔드포인트 1개에 한정된 최소 가드.)

## 2. 영향 범위

- 신설:
  - `src/post/guards/sync-secret.guard.ts` (NestJS `CanActivate` — 헤더 검사)
  - `src/post/guards/sync-secret.guard.spec.ts` (가드 단위 테스트)
- 수정:
  - `src/post/post.controller.ts` — `POST /posts/sync` 핸들러에 `@UseGuards(SyncSecretGuard)`
  - `src/post/post.module.ts` — 가드 provider 등록 (필요 시)
  - `src/config/env.validation.ts` — `SYNC_SECRET` 필수 환경변수 추가
  - `.env.example` — `SYNC_SECRET=` 항목 추가
  - `docs/ops/environment.md` — `SYNC_SECRET` 항목 문서화
  - `test/post.e2e-spec.ts` (있다면) — sync 엔드포인트 e2e에 헤더 케이스 추가

## 3. 접근 방식

- NestJS `CanActivate` 기반 가드를 만든다. `ConfigService.get('SYNC_SECRET')` 값을 요청 헤더 `X-Sync-Secret` 와 **timing-safe** 비교(`crypto.timingSafeEqual`)한다.
- 환경변수가 비어 있으면(잘못된 부팅 상태) 가드 생성 시점에 명시적으로 거부 — 의도치 않은 무가드 통과 방지. (env.validation 에서 필수화하면 부팅 단계에서 막힌다.)
- 헤더 불일치/누락 → `UnauthorizedException('invalid sync secret')`.
- 컨트롤러에는 `@UseGuards(SyncSecretGuard)` 데코레이터 1줄로 부착.

## 4. 테스트 계획

- 가드 단위 테스트 (`sync-secret.guard.spec.ts`):
  - 헤더가 환경변수와 일치 → 통과
  - 헤더 누락 → `UnauthorizedException`
  - 헤더 불일치 → `UnauthorizedException`
  - 길이 다른 헤더 → `UnauthorizedException` (timing-safe 비교 우회 케이스)
- (있으면) 컨트롤러 e2e — sync 엔드포인트가 헤더 없이 호출 시 401, 헤더 포함 시 200/201.

## 5. 검증 체크리스트

- [ ] pnpm lint
- [ ] pnpm build
- [ ] pnpm test

## 6. 결정·트레이드오프

- **선택**: 공유 시크릿 헤더 가드 (단일 엔드포인트 한정).
  - 이유: MVP 범위 밖인 전체 인증 시스템 없이도 즉시 적용 가능. 발행 훅 측은 환경변수만 공유하면 됨.
- **버린 안**:
  - IP allow-list — 발행 훅의 IP 가 안정적이지 않음(서버리스/CI 환경 가능성).
  - 서명 기반(HMAC over body) — 더 안전하지만 발행 훅 측 수정 비용이 큼. MVP 보안 minimum 으로는 과함.
- **timing-safe 비교**: 짧은 시크릿이라 큰 의미는 없지만 표준 안전 패턴이라 유지.

## 7. 비고

- 파생 출처: TODO-001 (BE-011 Phase 3 post 모듈에서 파생된 보안 후속 과제)
- 관련 구현 파일: `src/post/post.controller.ts`

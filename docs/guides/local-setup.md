# 로컬 개발 환경 세팅

> 이 절차가 반복적·정형화되면 Skill로 승격하는 것을 고려한다.

## 사전 요구사항

- Node.js 20+ (개발 검증: v24)
- pnpm
- PostgreSQL 13+ (도커 컨테이너 권장 — `gen_random_uuid()` 사용)

## 절차

```bash
pnpm install
cp .env.example .env   # DB 접속 정보를 환경에 맞게 수정

pnpm db:up             # PostgreSQL 컨테이너 기동 (docker-compose.yml)
pnpm migration:run     # 스키마 적용 — 6개 테이블 생성
pnpm start:dev
```

> `docker-compose.yml`은 `.env`의 `DB_*` 값을 읽어 컨테이너를 구성한다.
> 데이터는 named volume(`techlog-db-data`)에 보존돼 컨테이너를 지워도 유지된다.
> 컨테이너 중지는 `pnpm db:down`.

## 검증

```bash
docker compose exec db psql -U postgres -d techlog -c "\dt"
```

테이블 6개(posts·visitors·post_views·post_likes·comments·comment_likes)와
`migrations` 테이블이 보이면 정상이다.

## 자주 쓰는 명령

| 목적 | 명령 |
|------|------|
| 개발 서버(watch) | `pnpm start:dev` |
| 빌드 | `pnpm build` |
| 린트 | `pnpm lint` |
| 테스트 | `pnpm test` |
| DB 컨테이너 기동/중지 | `pnpm db:up` / `pnpm db:down` |
| 마이그레이션 적용/되돌리기 | `pnpm migration:run` / `pnpm migration:revert` |

## 관련 문서

- 환경변수: [../ops/environment.md](../ops/environment.md)
- DB 마이그레이션: [db-migration.md](db-migration.md)

# DB 마이그레이션

> DB 스키마를 바꾸는 작업 전에 반드시 읽는다.
> DB는 PostgreSQL, ORM은 TypeORM이다 — [ADR 0002](../architecture/decisions/0002-use-postgresql.md)·[0003](../architecture/decisions/0003-use-typeorm.md).

## 원칙

- 스키마 변경은 **항상 마이그레이션 파일**로 한다. 수동 DDL 금지.
- 마이그레이션은 한 방향으로 누적(append-only). 머지된 마이그레이션은 수정하지 않는다.
- 스키마를 바꾸면 [../domain/erd.md](../domain/erd.md)도 갱신한다.

## 절차 (TypeORM)

엔티티를 수정한 뒤 마이그레이션을 생성·검토·적용한다.

```bash
# 1. 엔티티 변경분으로 마이그레이션 파일 생성
pnpm migration:generate src/migrations/<이름>

# 2. 생성된 SQL을 검토 (TypeORM의 diff가 의도와 다를 수 있다 — 반드시 확인)

# 3. 적용
pnpm migration:run

# 되돌리기 (머지 전 로컬 검증용)
pnpm migration:revert
```

> ADR 0003 기준: 생성된 마이그레이션은 항상 사람이 검토한 뒤 머지한다.

- 마이그레이션 파일은 `src/migrations/`에 둔다.
- CLI는 `src/database/data-source.ts`의 DataSource를 사용하며, 접속 정보는
  `.env`에서 읽는다 — `migration:*` 실행 전 `.env`가 채워져 있어야 한다.

## 체크리스트

- [ ] 마이그레이션 파일 생성·검토
- [ ] 로컬에서 up/down 동작 확인
- [ ] ERD 문서 갱신
- [ ] 영향받는 엔티티/DTO 반영

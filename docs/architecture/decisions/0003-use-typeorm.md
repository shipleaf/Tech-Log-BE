# 0003. ORM으로 TypeORM 채택

- 상태: 채택
- 날짜: 2026-05-22

## 배경

NestJS + PostgreSQL([0002](0002-use-postgresql.md)) 환경에서 영속성 계층을
다룰 ORM이 필요하다. 후보는 TypeORM과 Prisma였다.

데이터 모델은 관계가 단순하고(포스트-댓글-방문자, 자기참조 대댓글) JSON·배열
중심이 아닌 전형적인 관계형 구조다. `docs/architecture/overview.md`의 레이어
규칙은 `Controller → Service → Repository → DB`로 **Repository 레이어를 명시**
하고 있다.

## 결정

**TypeORM**을 사용한다.

선택 근거:

- **NestJS 레이어 구조와의 정합성** — `@nestjs/typeorm`의 `Repository` 추상화가
  overview.md의 Repository 레이어와 그대로 맞물린다. 데코레이터 기반 엔티티가
  Nest 모듈 구조와 자연스럽다.
- **모델 구조의 단순함** — 이 ERD는 관계가 단순해 Prisma의 강점(복잡한 타입
  추론, schema diff)이 결정적이지 않다.

## 대안

- **Prisma** — 타입 안정성과 마이그레이션 도구 품질이 우수하다. 그러나 NestJS
  공식 ORM이 아니라 Repository 레이어를 직접 코드로 구성해야 하고, overview.md의
  레이어 규칙과의 매핑이 TypeORM보다 덜 직접적이다.

## 결과

- 엔티티·Repository가 Nest 모듈 구조에 그대로 녹아들어 레이어 규칙을 강제하기
  쉽다.
- 마이그레이션은 `migration:generate`로 처리하되, 엔티티-DB 동기화가 어긋날
  여지가 있어 생성된 마이그레이션을 항상 검토한다. 절차는
  [db-migration.md](../../guides/db-migration.md)에 둔다.
- 앱 메모리에서 `find` 후 `save`하는 read-modify-write는 동시성 문제(lost
  update)를 유발하므로 카운터 증가는 원자적 `increment`를 쓴다 —
  [0005](0005-view-tracking-strategy.md) 참고.

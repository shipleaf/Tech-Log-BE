# 아키텍처 개요

> 이 문서는 시스템의 큰 그림과 **레이어 규칙**을 담는다. 세부 구현이 아니라
> "에이전트/신규 개발자가 코드를 읽기 전에 알아야 할 것"을 적는다.

## 시스템 한 줄 요약

MDX로 작성·배포되는 기술 블로그의 **동적 데이터**(포스트별 조회수·좋아요,
댓글, 익명 방문자)를 담당하는 백엔드 API. 글 본문·태그 등 콘텐츠는 MDX 파일이
정답이며 이 백엔드는 다루지 않는다.

## 모듈 맵

NestJS 모듈 단위로 책임을 적는다. (코드가 생기면 채운다)

| 모듈 | 책임 | 주요 의존 |
|------|------|-----------|
| AppModule | 루트 조립 | ConfigModule, DatabaseModule |
| ConfigModule (전역) | 환경변수 로드·검증 | - |
| DatabaseModule | TypeORM 연결 구성 | ConfigModule |
| (도메인 모듈) | post / visitor / post-view / post-like / comment / comment-like — Phase 3에서 module/service/controller 추가 예정. 현재는 `entities/`만 존재 | DatabaseModule |

## 레이어 규칙

요청 흐름과 각 레이어가 할 수 있는 일/할 수 없는 일을 명시한다.

```
Controller → Service → Repository → DB
```

- **Controller** — HTTP 입출력만. 비즈니스 로직 금지. DTO 검증, 응답 매핑.
- **Service** — 비즈니스 로직. 트랜잭션 경계. 다른 모듈 호출은 Service 레벨에서만.
- **Repository/Entity** — 영속성. 도메인 규칙 금지.
- **공통(Guard·Interceptor·Pipe·Filter)** — 횡단 관심사. TODO: 적용 정책.

> 위반 예시를 적어두면 에이전트가 같은 실수를 안 한다.
> 예: "Controller에서 직접 Repository 주입 금지 — Service 경유."

## 외부 의존성

| 대상 | 용도 | 비고 |
|------|------|------|
| PostgreSQL | 동적 데이터 영속성 | TypeORM으로 접근. [ADR 0002](decisions/0002-use-postgresql.md) |
| MDX 발행 파이프라인 | 새 글 발행 시 slug를 `posts`에 upsert | 빌드 훅이 백엔드로 호출. [ADR 0004](decisions/0004-db-scope-and-post-registry.md) |
| Google Analytics | 사이트 전체 트래픽 집계 | 프론트엔드 스크립트로 집계, DB 미사용. [ADR 0005](decisions/0005-view-tracking-strategy.md) |

## 관련 문서

- 결정 배경: [decisions/](decisions/)
- 코드 규약: [../conventions/coding-style.md](../conventions/coding-style.md)

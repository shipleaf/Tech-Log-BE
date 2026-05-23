# CONTEXT_MAP

이 저장소의 컨텍스트 자료 **지도**다. 작업을 시작하기 전에 아래 표에서
"지금 하려는 작업"에 해당하는 행을 찾아 **그 문서를 먼저 읽는다**.

> 규칙: `docs/` 아래에 문서를 추가·이동·삭제하면 **이 파일도 같이 갱신**한다.

## 라우팅 테이블

| 작업 상황 | 먼저 읽을 문서 |
|-----------|----------------|
| 새 코드 작업 시작 (계획서 작성 규칙) | [docs/exec-plans/README.md](docs/exec-plans/README.md) |
| 전체 구조·모듈 경계·레이어 규칙이 궁금 | [docs/architecture/overview.md](docs/architecture/overview.md) |
| "왜 이렇게 설계했지?" 의문 | [docs/architecture/decisions/](docs/architecture/decisions/) (ADR) |
| 도메인 모델·테이블 관계 파악 | [docs/domain/erd.md](docs/domain/erd.md) |
| 용어 정의 확인 | [docs/domain/glossary.md](docs/domain/glossary.md) |
| 새 모듈/파일 추가, 네이밍·DTO 패턴 | [docs/conventions/coding-style.md](docs/conventions/coding-style.md) |
| 엔드포인트 추가, 응답·에러 형식 | [docs/conventions/api.md](docs/conventions/api.md) |
| 테스트 작성 | [docs/conventions/testing.md](docs/conventions/testing.md) |
| API 스펙(엔드포인트·DTO 스키마) 확인 | [docs/api/README.md](docs/api/README.md) |
| 로컬 개발 환경 세팅 | [docs/guides/local-setup.md](docs/guides/local-setup.md) |
| DB 스키마 변경·마이그레이션 | [docs/guides/db-migration.md](docs/guides/db-migration.md) |
| 환경변수·설정 값 | [docs/ops/environment.md](docs/ops/environment.md) |
| 배포 절차 | [docs/ops/deployment.md](docs/ops/deployment.md) |

## 디렉터리 구조

```
docs/
├── architecture/      # 시스템 구조 — 안정적, 손으로 작성
│   ├── overview.md
│   └── decisions/     # ADR (append-only)
├── domain/            # 도메인 지식
│   ├── erd.md
│   └── glossary.md
├── conventions/       # 코드/API/테스트 규약
│   ├── coding-style.md
│   ├── api.md
│   └── testing.md
├── api/               # API 계약 — openapi.yaml 자동 생성(드리프트 금지)
│   └── README.md
├── guides/            # 반복 절차 레시피
│   ├── local-setup.md
│   └── db-migration.md
├── ops/               # 운영
│   ├── environment.md
│   └── deployment.md
└── exec-plans/        # 작업 1건당 계획서 1개
    ├── README.md
    ├── active/        # 진행 중
    └── completed/     # 완료된 계획 보관
```

## 자료 성격 구분

- **자동 생성(손대지 말 것):** `docs/api/openapi.yaml`, ERD 다이어그램 — 코드에서 파생
- **안정적(가끔 갱신):** architecture, conventions
- **append-only:** `architecture/decisions/` — 기존 결정은 수정 대신 superseded 표기

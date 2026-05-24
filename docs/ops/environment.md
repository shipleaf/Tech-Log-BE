# 환경변수 / 설정

> 실제 비밀값은 절대 여기 적지 않는다. **변수의 존재와 의미**만 적는다.

## 환경변수 목록

| 변수 | 용도 | 필수 | 기본값 |
|------|------|------|--------|
| `PORT` | HTTP 포트 | 아니오 | 3000 |
| `NODE_ENV` | 실행 환경 (`development`/`production`/`test`) | 아니오 | development |
| `DB_HOST` | PostgreSQL 호스트 | 예 | - |
| `DB_PORT` | PostgreSQL 포트 | 예 | - |
| `DB_USERNAME` | DB 접속 계정 | 예 | - |
| `DB_PASSWORD` | DB 접속 비밀번호 (빈 값 허용) | 예 | - |
| `DB_NAME` | 데이터베이스 이름 | 예 | - |
| `SYNC_SECRET` | `POST /posts/sync` 공유 시크릿 (MDX 발행 훅과 공유). 32자 이상. | 예 | - |

## 관리 방식

- 로컬: `.env` (gitignore 대상). 저장소의 `.env.example`을 복사해 채운다.
- NestJS `ConfigModule`을 전역(`isGlobal`)으로 적용한다. 부팅 시
  `src/config/env.validation.ts`의 스키마(`class-validator`)로 검증하며,
  누락·형식 오류가 있으면 기동이 즉시 중단된다.

## 환경 구분

| 환경 | 설명 |
|------|------|
| development | 로컬 개발 |
| TODO | TODO |

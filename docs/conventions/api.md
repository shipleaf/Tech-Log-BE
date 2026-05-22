# API 규약

> 엔드포인트의 *목록*은 OpenAPI 스펙이 정답이다([../api/README.md](../api/README.md)).
> 이 문서는 스펙이 표현 못 하는 **공통 규약**을 정한다.

## URL / 메서드

- 리소스는 복수 명사: `/posts`, `/comments`
- 표준 매핑: `GET` 조회 / `POST` 생성 / `PATCH` 부분수정 / `DELETE` 삭제
- 버저닝: MVP는 prefix 없음. 호환성 깨는 변경이 필요해지면 `/v1` 도입.

## 응답 형식

모든 응답은 공통 envelope로 감싼다. 성공·실패의 모양을 일정하게 해 클라이언트가
응답 구조를 예측할 수 있게 한다.

```jsonc
// 성공 — 단일 리소스
{ "data": { /* ... */ } }

// 성공 — 목록(커서 페이지네이션)
{ "data": [ /* ... */ ], "meta": { "nextCursor": "<id|null>", "hasNext": true } }

// 실패
{ "error": { "code": "POST_NOT_FOUND", "message": "..." } }
```

- 컨트롤러는 **날것의 데이터만 반환**한다. envelope 씌우기는 중앙에서 강제한다:
  - 성공 → 전역 **Interceptor**가 `{ data }`(목록은 `meta` 포함)로 감싼다.
  - 실패 → 전역 **Exception Filter**가 `{ error }`로 변환한다.

## 에러 코드

| HTTP | 상황 | code |
|------|------|------|
| 400 | 검증 실패 (DTO 위반·미허용 필드) | `VALIDATION_FAILED` |
| 404 | 리소스 없음 | `<RESOURCE>_NOT_FOUND` (`POST_NOT_FOUND`, `COMMENT_NOT_FOUND`) |
| 409 | 상태 충돌 | `<RESOURCE>_CONFLICT` |
| 500 | 서버 오류 | `INTERNAL_ERROR` |

> 인증 체계가 없으므로(아래 참고) 401·403은 현재 쓰지 않는다.

## 페이지네이션 / 정렬

- **커서 기반**을 쓴다. 쿼리 파라미터: `?cursor=<id>&limit=<n>`.
  - `limit` 기본 20, 최대 100.
  - `cursor` 생략 시 첫 페이지.
  - 응답 `meta.nextCursor`로 다음 페이지를 잇는다(끝이면 `null`, `hasNext: false`).
- 댓글 목록 정렬은 `created_at` 기준.

## 인증

- MVP는 **인증 체계가 없다** — 댓글은 완전 익명([ADR 0004](../architecture/decisions/0004-db-scope-and-post-registry.md)).
- 방문자 식별은 클라이언트가 생성한 `visitor_id`로 한다. 전달 위치(헤더 등)는
  Phase 3 구현에서 확정한다.

## 관련 문서

- 코드 규약: [coding-style.md](coding-style.md)
- 스펙: [../api/README.md](../api/README.md)

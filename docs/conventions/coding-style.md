# 코드 규약

> ESLint/Prettier가 잡아주는 것은 여기 적지 않는다. 도구가 강제 못 하는
> **패턴·구조 약속**만 적는다.

## 디렉터리 / 파일 구조

기능(도메인) 단위로 모듈을 나눈다.

```
src/
└── <도메인>/
    ├── <도메인>.module.ts
    ├── <도메인>.controller.ts
    ├── <도메인>.service.ts
    ├── dto/
    │   ├── create-<도메인>.dto.ts
    │   └── update-<도메인>.dto.ts
    └── entities/
        └── <도메인>.entity.ts
```

## 네이밍

| 대상 | 규칙 | 예 |
|------|------|----|
| 파일 | kebab-case + 역할 접미사 | `create-post.dto.ts` |
| 클래스 | PascalCase + 역할 접미사 | `PostService`, `CreatePostDto` |
| 변수/함수 | camelCase | `findById` |
| 모듈 디렉터리 | 단수 명사 | `post/`, `user/` |

## DTO

- 입력은 **항상 DTO**로 받고 `class-validator` 데코레이터로 검증한다.
- 응답도 별도 DTO/직렬화로 내보낸다. 엔티티를 그대로 반환하지 않는다.
- `ValidationPipe`를 전역 적용한다. 옵션은 다음 셋을 켠다:
  - `whitelist` — DTO에 없는 필드 제거
  - `forbidNonWhitelisted` — DTO에 없는 필드가 오면 400으로 거부
  - `transform` — 타입 변환 + DTO 클래스 인스턴스화
- 쿼리·파라미터 DTO의 타입 변환은 속성에 `@Type()`을 명시한다
  (`enableImplicitConversion`은 예상 밖 변환이 있어 쓰지 않는다).

## 그 외 약속

- 에러는 NestJS 예외 클래스(`NotFoundException`, `BadRequestException` 등)로
  던진다. 전역 Exception Filter가 이를 `{ error }` envelope로 변환한다([api.md](api.md)).
- 비동기는 `async/await`로 쓴다. 콜백·`.then()` 체이닝은 지양한다.

## 관련 문서

- 레이어 규칙: [../architecture/overview.md](../architecture/overview.md)
- API 규약: [api.md](api.md)

# 테스트 규약

## 테스트 종류

| 종류 | 위치 | 대상 |
|------|------|------|
| 단위(unit) | `src/**/*.spec.ts` | Service 로직, 순수 함수 |
| e2e | `test/**/*.e2e-spec.ts` | HTTP 엔드포인트 전체 흐름 |

## 실행

```bash
pnpm test          # 단위 테스트
pnpm test:e2e      # e2e 테스트
pnpm test:cov      # 커버리지
```

## 작성 원칙

- Service 단위 테스트는 의존성을 mock 한다(`Test.createTestingModule`).
- e2e는 실제 앱 인스턴스를 띄운다. TODO: 테스트 DB 전략(컨테이너/인메모리).
- 1 테스트 = 1 동작. 테스트 이름은 "무엇을 하면 무엇이 된다"로.
- TODO: 커버리지 기준선, CI에서 강제 여부.

## 관련 문서

- 레이어 규칙: [../architecture/overview.md](../architecture/overview.md)

# API 스펙

API의 **계약(엔드포인트·DTO 스키마)** 은 손으로 쓰지 않고 코드에서
자동 생성한다. 코드와의 드리프트를 원천 차단하기 위해서다.

## 단일 진실 공급원(SSOT)

- 엔드포인트·요청/응답 스키마 → `@nestjs/swagger`가 데코레이터에서 생성
- 이 디렉터리의 `openapi.yaml` → 생성 결과물. **직접 편집 금지.**
- 공통 규약(응답 envelope·에러 코드 등) → [../conventions/api.md](../conventions/api.md)

## 셋업 (아직 미적용 — TODO)

```bash
pnpm add @nestjs/swagger
```

`src/main.ts`에서:

```ts
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const config = new DocumentBuilder()
  .setTitle('TechLog API')
  .setVersion('1.0')
  .build();
const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('docs', app, document); // GET /docs 에서 Swagger UI
```

스펙 파일을 저장소에 떨어뜨리려면 빌드/CI 스텝에서
`document`를 `docs/api/openapi.yaml`로 직렬화해 커밋하거나 아티팩트로 남긴다.

## 확인 방법

- 로컬: 앱 실행 후 `http://localhost:<PORT>/docs`

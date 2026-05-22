import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { Paginated } from '../dto/paginated';

/** 성공 응답 공통 envelope — api.md. */
interface SuccessEnvelope {
  data: unknown;
  meta?: { nextCursor: string | null; hasNext: boolean };
}

/**
 * 컨트롤러가 반환한 날것의 값을 `{ data }` envelope로 감싼다.
 * `Paginated`를 반환하면 `{ data, meta }`(커서 페이지네이션)로 변환한다.
 *
 * 컨트롤러는 envelope를 신경 쓰지 않고 데이터만 반환한다 — api.md.
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<SuccessEnvelope> {
    return next.handle().pipe(
      map((payload: unknown): SuccessEnvelope => {
        if (payload instanceof Paginated) {
          return {
            data: payload.items,
            meta: {
              nextCursor: payload.nextCursor,
              hasNext: payload.nextCursor !== null,
            },
          };
        }
        return { data: payload };
      }),
    );
  }
}

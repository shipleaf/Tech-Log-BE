import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

/** 익명 방문자 식별자를 담는 요청 헤더 이름. */
export const VISITOR_ID_HEADER = 'x-visitor-id';

/**
 * 요청 헤더 `X-Visitor-Id`에서 익명 방문자 식별자를 꺼낸다.
 *
 * 클라이언트가 생성한 uuid를 보낸다 — 인증 체계는 없다(ADR 0004).
 * 헤더가 없거나 비면 `undefined`. 방문자가 필수인 엔드포인트(조회·좋아요·
 * 댓글 작성)는 서비스 계층에서 누락을 검증한다.
 *
 * @example
 * findComments(@VisitorId() visitorId?: string) { ... }
 */
export const VisitorId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string | undefined => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const header = request.headers[VISITOR_ID_HEADER];
    return typeof header === 'string' && header.length > 0
      ? header
      : undefined;
  },
);

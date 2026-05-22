import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

/** 실패 응답 공통 envelope — api.md. */
interface ErrorEnvelope {
  error: { code: string; message: string };
}

const FALLBACK_MESSAGE = '요청을 처리할 수 없습니다';

/**
 * 모든 예외를 `{ error: { code, message } }` envelope로 변환한다 — api.md.
 *
 * - `HttpException`은 status를 살리고, 응답 본문에 도메인 `code`가 있으면
 *   그것을, 없으면 status 기반 기본 code를 쓴다(`AppException` 참고).
 * - 그 외 예외는 500/`INTERNAL_ERROR`로 처리하고 내부 정보를 노출하지 않는다.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = '서버 오류가 발생했습니다';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const extracted = this.extract(status, exception.getResponse());
      code = extracted.code;
      message = extracted.message;
    }

    // 5xx는 원인 추적을 위해 로깅한다. 4xx는 클라이언트 잘못이라 로깅하지 않는다.
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ErrorEnvelope = { error: { code, message } };
    response.status(status).json(body);
  }

  /** HttpException 응답 본문에서 code·message를 추출한다. */
  private extract(
    status: number,
    body: string | object,
  ): { code: string; message: string } {
    if (typeof body === 'string') {
      return { code: this.defaultCode(status), message: body };
    }

    const obj = body as Record<string, unknown>;
    const code =
      typeof obj.code === 'string' ? obj.code : this.defaultCode(status);

    // ValidationPipe는 message를 문자열 배열로 준다 — 합쳐서 한 줄로 만든다.
    const rawMessage = obj.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : FALLBACK_MESSAGE;

    return { code, message };
  }

  /** 도메인 code가 없을 때 HTTP status로 유추하는 기본 code — api.md. */
  private defaultCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDATION_FAILED';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      default:
        return 'INTERNAL_ERROR';
    }
  }
}

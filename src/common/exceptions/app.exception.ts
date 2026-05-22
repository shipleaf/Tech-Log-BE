import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * 도메인 예외의 베이스. HTTP status와 도메인 에러 `code`를 함께 싣는다.
 *
 * 전역 `AllExceptionsFilter`가 code/message를 꺼내 `{ error }` envelope로
 * 변환한다. 에러 code 목록과 규약은 docs/conventions/api.md 참고.
 *
 * @example
 * throw new AppException('POST_NOT_FOUND', '글을 찾을 수 없습니다', HttpStatus.NOT_FOUND);
 */
export class AppException extends HttpException {
  constructor(code: string, message: string, status: HttpStatus) {
    super({ code, message }, status);
  }
}

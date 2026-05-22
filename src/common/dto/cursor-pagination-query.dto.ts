import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * 커서 페이지네이션 공통 쿼리 — `?cursor=<id>&limit=<n>`.
 *
 * 쿼리스트링은 항상 문자열이라 `limit`은 `@Type`으로 명시 변환한다
 * (coding-style.md: enableImplicitConversion 미사용).
 */
export class CursorPaginationQueryDto {
  /** 다음 페이지 시작 커서. 생략 시 첫 페이지. */
  @IsOptional()
  @IsString()
  cursor?: string;

  /** 페이지 크기. 기본 20, 최대 100 — api.md. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}

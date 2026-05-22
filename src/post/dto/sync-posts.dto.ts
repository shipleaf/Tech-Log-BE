import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsString,
  Matches,
} from 'class-validator';

/** slug 형식 — 소문자·숫자와 하이픈만, 하이픈으로 시작·끝나지 않음. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * MDX 발행 훅 요청 — 빌드 파이프라인이 현재 발행된 글의 slug 목록을 보낸다.
 */
export class SyncPostsDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(1000)
  @IsString({ each: true })
  @Matches(SLUG_PATTERN, {
    each: true,
    message: 'slug는 소문자·숫자·하이픈만 쓸 수 있습니다',
  })
  slugs: string[];
}

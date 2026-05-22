import { Post } from '../entities/post.entity';

/**
 * 글 메타 응답. 내부 식별자(`id`)·발행취소 시각은 노출하지 않고,
 * 공개 식별자 `slug`와 카운터만 내보낸다 — coding-style.md.
 */
export class PostResponseDto {
  slug: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: Date | null;

  static from(post: Post): PostResponseDto {
    const dto = new PostResponseDto();
    dto.slug = post.slug;
    dto.viewCount = post.viewCount;
    dto.likeCount = post.likeCount;
    dto.commentCount = post.commentCount;
    dto.publishedAt = post.publishedAt;
    return dto;
  }
}

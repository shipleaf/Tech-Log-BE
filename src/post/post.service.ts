import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { AppException } from '../common/exceptions/app.exception';
import { Post } from './entities/post.entity';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
  ) {}

  /**
   * MDX 발행 훅. 주어진 slug들을 레지스트리에 upsert한다.
   *
   * - 새 slug → 삽입(`published_at` = 현재).
   * - 이미 있는 slug → 발행 상태로 되돌린다(`deleted_at` = null).
   *   카운터·`published_at` 등 기존 값은 보존한다(ADR 0004).
   */
  async syncPosts(slugs: string[]): Promise<{ synced: number }> {
    const uniqueSlugs = [...new Set(slugs)];
    await this.postRepository
      .createQueryBuilder()
      .insert()
      .into(Post)
      .values(
        uniqueSlugs.map((slug) => ({
          slug,
          publishedAt: new Date(),
          deletedAt: null,
        })),
      )
      // slug 충돌 시 deleted_at만 갱신 — 카운터·발행일은 건드리지 않는다.
      .orUpdate(['deleted_at'], ['slug'])
      .execute();
    return { synced: uniqueSlugs.length };
  }

  /**
   * 발행 중인 글을 slug로 찾는다. 없거나 발행 취소됐으면 404.
   *
   * 조회·좋아요·댓글 모듈이 "유효한 글인지" 검증할 때도 이 메서드를 쓴다.
   */
  async findActiveBySlug(slug: string): Promise<Post> {
    const post = await this.postRepository.findOne({
      where: { slug, deletedAt: IsNull() },
    });
    if (!post) {
      throw new AppException(
        'POST_NOT_FOUND',
        `글을 찾을 수 없습니다: ${slug}`,
        HttpStatus.NOT_FOUND,
      );
    }
    return post;
  }
}

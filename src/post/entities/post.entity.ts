import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * MDX 글의 얇은 레지스트리. 본문·제목·태그는 MDX가 정답이라 두지 않는다.
 * row는 MDX 발행 훅으로만 생성한다 — ADR 0004.
 */
@Entity('posts')
export class Post {
  /** 내부 안정 식별자. 모든 FK는 이 id를 참조한다. */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** 외부 공개 식별자. 가변 — 변경돼도 FK(id)는 영향받지 않는다. */
  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  /** 비정규화 카운터. 관련 쓰기와 같은 트랜잭션에서 동기화한다 — ADR 0005. */
  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount: number;

  @Column({ name: 'like_count', type: 'int', default: 0 })
  likeCount: number;

  @Column({ name: 'comment_count', type: 'int', default: 0 })
  commentCount: number;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  /** null이면 발행 중. 값이 있으면 발행 취소(soft delete). */
  @Column({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}

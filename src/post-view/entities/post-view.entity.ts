import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Post } from '../../post/entities/post.entity';
import { Visitor } from '../../visitor/entities/visitor.entity';

/**
 * 포스트 조회 기록. 일단위 중복제거 — 같은 (post, visitor, view_date)는 1행.
 * 새 행이 실제로 삽입될 때만 posts.view_count를 증가시킨다 — ADR 0005.
 */
@Entity('post_views')
@Unique('uq_post_views_post_visitor_date', ['postId', 'visitorId', 'viewDate'])
@Index('idx_post_views_post', ['postId'])
export class PostView {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'post_id', type: 'uuid' })
  postId: string;

  @Column({ name: 'visitor_id', type: 'uuid' })
  visitorId: string;

  /** 중복제거 키. 날짜만 보관(시각 아님). */
  @Column({ name: 'view_date', type: 'date' })
  viewDate: string;

  @CreateDateColumn({ name: 'viewed_at', type: 'timestamptz' })
  viewedAt: Date;

  @ManyToOne(() => Post, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'post_id' })
  post: Post;

  @ManyToOne(() => Visitor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visitor_id' })
  visitor: Visitor;
}

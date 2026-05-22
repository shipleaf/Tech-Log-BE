import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Post } from '../../post/entities/post.entity';
import { Visitor } from '../../visitor/entities/visitor.entity';

/**
 * 포스트 좋아요. 한 방문자는 한 글에 1회만 — (post, visitor) 유니크.
 * 좋아요/취소 시 posts.like_count를 같은 트랜잭션에서 동기화한다.
 */
@Entity('post_likes')
@Unique('uq_post_likes_post_visitor', ['postId', 'visitorId'])
export class PostLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'post_id', type: 'uuid' })
  postId: string;

  @Column({ name: 'visitor_id', type: 'uuid' })
  visitorId: string;

  @CreateDateColumn({ name: 'liked_at', type: 'timestamptz' })
  likedAt: Date;

  @ManyToOne(() => Post, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'post_id' })
  post: Post;

  @ManyToOne(() => Visitor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visitor_id' })
  visitor: Visitor;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Comment } from '../../comment/entities/comment.entity';
import { Visitor } from '../../visitor/entities/visitor.entity';

/**
 * 댓글 좋아요. 한 방문자는 한 댓글에 1회만 — (comment, visitor) 유니크.
 * 좋아요/취소 시 comments.like_count를 같은 트랜잭션에서 동기화한다.
 */
@Entity('comment_likes')
@Unique('uq_comment_likes_comment_visitor', ['commentId', 'visitorId'])
export class CommentLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'comment_id', type: 'uuid' })
  commentId: string;

  @Column({ name: 'visitor_id', type: 'uuid' })
  visitorId: string;

  @CreateDateColumn({ name: 'liked_at', type: 'timestamptz' })
  likedAt: Date;

  @ManyToOne(() => Comment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'comment_id' })
  comment: Comment;

  @ManyToOne(() => Visitor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'visitor_id' })
  visitor: Visitor;
}

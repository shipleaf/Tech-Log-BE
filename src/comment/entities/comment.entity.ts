import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Post } from '../../post/entities/post.entity';
import { Visitor } from '../../visitor/entities/visitor.entity';

/**
 * 익명 댓글. 대댓글은 1단계만 — parent_id가 있는 댓글은 다시 부모가 될 수 없다.
 * soft delete: deleted_at이 설정되면 본문을 "[삭제된 댓글]"로 표시하되,
 * 자식이 있으면 row는 유지한다. MVP에서 작성자의 수정/삭제 기능은 없다 — ADR 0004.
 */
@Entity('comments')
@Index('idx_comments_post_created', ['postId', 'createdAt'])
@Index('idx_comments_parent', ['parentId'])
export class Comment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'post_id', type: 'uuid' })
  postId: string;

  @Column({ name: 'author_visitor_id', type: 'uuid' })
  authorVisitorId: string;

  /** null이면 최상위 댓글. 값이 있으면 대댓글(깊이 1단계). */
  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId: string | null;

  @Column({ type: 'text' })
  content: string;

  /** 익명 작성자 표시 이름. 빈 값이면 서비스 계층에서 "익명"으로 채운다. */
  @Column({ name: 'author_name', type: 'varchar', length: 255 })
  authorName: string;

  @Column({ name: 'like_count', type: 'int', default: 0 })
  likeCount: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => Post, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'post_id' })
  post: Post;

  @ManyToOne(() => Visitor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'author_visitor_id' })
  author: Visitor;

  @ManyToOne(() => Comment, (comment) => comment.replies, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'parent_id' })
  parent: Comment | null;

  @OneToMany(() => Comment, (comment) => comment.parent)
  replies: Comment[];
}

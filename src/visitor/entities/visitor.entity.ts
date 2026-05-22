import { CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * 익명 방문자. 클라이언트가 생성한 uuid를 쿠키/localStorage에 보관한다.
 * 인증은 없으며 visitor_id는 위·변조 가능 — 어뷰징 방어는 MVP 범위 밖(ADR 0004).
 */
@Entity('visitors')
export class Visitor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

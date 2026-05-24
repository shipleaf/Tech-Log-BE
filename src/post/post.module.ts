import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Post } from './entities/post.entity';
import { SyncSecretGuard } from './guards/sync-secret.guard';
import { PostController } from './post.controller';
import { PostService } from './post.service';

@Module({
  imports: [TypeOrmModule.forFeature([Post])],
  controllers: [PostController],
  providers: [PostService, SyncSecretGuard],
  // 조회·좋아요·댓글 모듈이 글 유효성 검증에 PostService를 쓴다.
  exports: [PostService],
})
export class PostModule {}

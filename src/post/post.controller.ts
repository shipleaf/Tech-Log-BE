import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PostResponseDto } from './dto/post-response.dto';
import { SyncPostsDto } from './dto/sync-posts.dto';
import { SyncSecretGuard } from './guards/sync-secret.guard';
import { PostService } from './post.service';

@Controller('posts')
export class PostController {
  constructor(private readonly postService: PostService) {}

  /**
   * MDX 발행 훅. 빌드 파이프라인이 발행된 글의 slug 목록을 보낸다.
   *
   * 리소스를 새로 만드는 의미가 아니라 레지스트리 동기화라 200으로 응답한다.
   */
  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SyncSecretGuard)
  syncPosts(@Body() dto: SyncPostsDto): Promise<{ synced: number }> {
    return this.postService.syncPosts(dto.slugs);
  }

  /** 글 메타(카운터) 조회. */
  @Get(':slug')
  async getPost(@Param('slug') slug: string): Promise<PostResponseDto> {
    const post = await this.postService.findActiveBySlug(slug);
    return PostResponseDto.from(post);
  }
}

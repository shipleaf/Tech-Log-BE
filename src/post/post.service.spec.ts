import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppException } from '../common/exceptions/app.exception';
import { Post } from './entities/post.entity';
import { PostService } from './post.service';

describe('PostService', () => {
  let service: PostService;
  let repository: jest.Mocked<Pick<Repository<Post>, 'findOne'>>;

  beforeEach(async () => {
    repository = { findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        { provide: getRepositoryToken(Post), useValue: repository },
      ],
    }).compile();

    service = module.get<PostService>(PostService);
  });

  describe('findActiveBySlug', () => {
    it('발행 중인 글이 있으면 그 글을 반환한다', async () => {
      const post = { slug: 'hello', deletedAt: null } as Post;
      repository.findOne.mockResolvedValue(post);

      await expect(service.findActiveBySlug('hello')).resolves.toBe(post);
    });

    it('글이 없으면 POST_NOT_FOUND 예외를 던진다', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findActiveBySlug('missing')).rejects.toThrow(
        AppException,
      );
    });
  });
});

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import type { Request } from 'express';

/**
 * POST /posts/sync 의 단일 엔드포인트 가드.
 *
 * MDX 발행 훅과 공유한 SYNC_SECRET 을 X-Sync-Secret 헤더로 받아 검증한다.
 * 전체 인증 체계가 아닌, 이 엔드포인트 1개를 외부 무차별 호출에서 막는 최소 장치다.
 *
 * 비교는 timing-safe — 길이가 다르면 즉시 거부, 같으면 timingSafeEqual 로 비교.
 */
@Injectable()
export class SyncSecretGuard implements CanActivate {
  private readonly expected: Buffer;

  constructor(config: ConfigService) {
    // env.validation 에서 MinLength(32) 로 강제하므로 여기 도달 시점에는 값이 있다.
    const secret = config.get<string>('SYNC_SECRET');
    if (!secret) {
      throw new Error('SYNC_SECRET is not configured');
    }
    this.expected = Buffer.from(secret, 'utf8');
  }

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const header = req.header('x-sync-secret');

    if (typeof header !== 'string' || header.length === 0) {
      throw new UnauthorizedException('invalid sync secret');
    }

    const provided = Buffer.from(header, 'utf8');
    if (provided.length !== this.expected.length) {
      throw new UnauthorizedException('invalid sync secret');
    }

    if (!timingSafeEqual(provided, this.expected)) {
      throw new UnauthorizedException('invalid sync secret');
    }

    return true;
  }
}

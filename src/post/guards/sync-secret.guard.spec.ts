import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SyncSecretGuard } from './sync-secret.guard';

const SECRET = 'a'.repeat(40);

function ctxWithHeader(value: string | undefined): ExecutionContext {
  const req = {
    header: (name: string) =>
      name.toLowerCase() === 'x-sync-secret' ? value : undefined,
  };
  return {
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

function buildGuard(secret: string | undefined): SyncSecretGuard {
  const config = { get: () => secret } as unknown as ConfigService;
  return new SyncSecretGuard(config);
}

describe('SyncSecretGuard', () => {
  it('헤더가 환경변수와 정확히 일치하면 통과한다', () => {
    const guard = buildGuard(SECRET);
    expect(guard.canActivate(ctxWithHeader(SECRET))).toBe(true);
  });

  it('헤더가 누락되면 UnauthorizedException 을 던진다', () => {
    const guard = buildGuard(SECRET);
    expect(() => guard.canActivate(ctxWithHeader(undefined))).toThrow(
      UnauthorizedException,
    );
  });

  it('헤더가 빈 문자열이면 UnauthorizedException 을 던진다', () => {
    const guard = buildGuard(SECRET);
    expect(() => guard.canActivate(ctxWithHeader(''))).toThrow(
      UnauthorizedException,
    );
  });

  it('헤더 값이 다르면 UnauthorizedException 을 던진다', () => {
    const guard = buildGuard(SECRET);
    expect(() => guard.canActivate(ctxWithHeader('b'.repeat(40)))).toThrow(
      UnauthorizedException,
    );
  });

  it('헤더 길이가 다르면 UnauthorizedException 을 던진다 (timing-safe 비교 우회 케이스)', () => {
    const guard = buildGuard(SECRET);
    expect(() => guard.canActivate(ctxWithHeader('a'.repeat(10)))).toThrow(
      UnauthorizedException,
    );
  });

  it('SYNC_SECRET 이 미설정이면 생성 시점에 Error 를 던진다', () => {
    expect(() => buildGuard(undefined)).toThrow(
      'SYNC_SECRET is not configured',
    );
  });
});

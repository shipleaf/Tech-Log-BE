import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

/**
 * 앱이 기대하는 환경변수 스키마. ConfigModule이 부팅 시 이 클래스로 검증해
 * 누락·형식 오류가 있으면 즉시 기동을 중단시킨다.
 */
class EnvVars {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  DB_HOST: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT: number;

  @IsString()
  @IsNotEmpty()
  DB_USERNAME: string;

  // 비밀번호는 빈 문자열을 허용한다(로컬 DB 등).
  @IsString()
  DB_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  DB_NAME: string;

  // POST /posts/sync 의 공유 시크릿. MDX 발행 훅이 X-Sync-Secret 헤더로 보낸다.
  // 짧은 값은 추측 공격에 약하므로 최소 32자 강제.
  @IsString()
  @MinLength(32)
  SYNC_SECRET: string;
}

export function validateEnv(config: Record<string, unknown>): EnvVars {
  const validated = plainToInstance(EnvVars, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`환경변수 검증 실패:\n${errors.toString()}`);
  }
  return validated;
}

import 'dotenv/config';
import { join } from 'node:path';
import { DataSource, DataSourceOptions } from 'typeorm';

/**
 * TypeORM 연결 옵션을 환경변수 맵에서 만든다.
 * NestJS(`DatabaseModule`)와 마이그레이션 CLI가 함께 쓴다 — 설정을 한 곳에 둔다.
 */
export function buildDataSourceOptions(
  env: NodeJS.ProcessEnv,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST ?? 'localhost',
    port: Number(env.DB_PORT ?? 5432),
    username: env.DB_USERNAME ?? 'postgres',
    password: env.DB_PASSWORD ?? 'postgres',
    database: env.DB_NAME ?? 'techlog',
    entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
    migrations: [join(__dirname, '..', 'migrations', '*.{ts,js}')],
    // 스키마 변경은 항상 마이그레이션으로 한다 — db-migration.md, ADR 0003.
    synchronize: false,
  };
}

/**
 * 마이그레이션 CLI 전용 DataSource.
 * `package.json`의 migration:* 스크립트가 `-d`로 이 파일을 가리킨다.
 */
export default new DataSource(buildDataSourceOptions(process.env));

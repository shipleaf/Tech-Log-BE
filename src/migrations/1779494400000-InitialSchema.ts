import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 초기 스키마 — posts / visitors / post_views / post_likes / comments /
 * comment_likes. ERD는 docs/domain/erd.md, 설계 배경은 ADR 0004·0005 참고.
 *
 * uuid 기본값은 gen_random_uuid()를 쓴다. PostgreSQL 13+ 코어에 포함돼 있고,
 * 그 이전 버전을 위해 pgcrypto 확장을 함께 보장한다.
 */
export class InitialSchema1779494400000 implements MigrationInterface {
  name = 'InitialSchema1779494400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    await queryRunner.query(`
      CREATE TABLE "posts" (
        "id"            uuid        NOT NULL DEFAULT gen_random_uuid(),
        "slug"          varchar(255) NOT NULL,
        "view_count"    integer     NOT NULL DEFAULT 0,
        "like_count"    integer     NOT NULL DEFAULT 0,
        "comment_count" integer     NOT NULL DEFAULT 0,
        "published_at"  timestamptz,
        "deleted_at"    timestamptz,
        CONSTRAINT "pk_posts" PRIMARY KEY ("id"),
        CONSTRAINT "uq_posts_slug" UNIQUE ("slug")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "visitors" (
        "id"         uuid        NOT NULL DEFAULT gen_random_uuid(),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_visitors" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "post_views" (
        "id"         uuid        NOT NULL DEFAULT gen_random_uuid(),
        "post_id"    uuid        NOT NULL,
        "visitor_id" uuid        NOT NULL,
        "view_date"  date        NOT NULL,
        "viewed_at"  timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_post_views" PRIMARY KEY ("id"),
        CONSTRAINT "uq_post_views_post_visitor_date" UNIQUE ("post_id", "visitor_id", "view_date"),
        CONSTRAINT "fk_post_views_post" FOREIGN KEY ("post_id") REFERENCES "posts" ("id") ON DELETE CASCADE,
        CONSTRAINT "fk_post_views_visitor" FOREIGN KEY ("visitor_id") REFERENCES "visitors" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_post_views_post" ON "post_views" ("post_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "post_likes" (
        "id"         uuid        NOT NULL DEFAULT gen_random_uuid(),
        "post_id"    uuid        NOT NULL,
        "visitor_id" uuid        NOT NULL,
        "liked_at"   timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_post_likes" PRIMARY KEY ("id"),
        CONSTRAINT "uq_post_likes_post_visitor" UNIQUE ("post_id", "visitor_id"),
        CONSTRAINT "fk_post_likes_post" FOREIGN KEY ("post_id") REFERENCES "posts" ("id") ON DELETE CASCADE,
        CONSTRAINT "fk_post_likes_visitor" FOREIGN KEY ("visitor_id") REFERENCES "visitors" ("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "comments" (
        "id"                uuid        NOT NULL DEFAULT gen_random_uuid(),
        "post_id"           uuid        NOT NULL,
        "author_visitor_id" uuid        NOT NULL,
        "parent_id"         uuid,
        "content"           text        NOT NULL,
        "author_name"       varchar(255) NOT NULL,
        "like_count"        integer     NOT NULL DEFAULT 0,
        "created_at"        timestamptz NOT NULL DEFAULT now(),
        "updated_at"        timestamptz NOT NULL DEFAULT now(),
        "deleted_at"        timestamptz,
        CONSTRAINT "pk_comments" PRIMARY KEY ("id"),
        CONSTRAINT "fk_comments_post" FOREIGN KEY ("post_id") REFERENCES "posts" ("id") ON DELETE CASCADE,
        CONSTRAINT "fk_comments_visitor" FOREIGN KEY ("author_visitor_id") REFERENCES "visitors" ("id") ON DELETE CASCADE,
        CONSTRAINT "fk_comments_parent" FOREIGN KEY ("parent_id") REFERENCES "comments" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_comments_post_created" ON "comments" ("post_id", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_comments_parent" ON "comments" ("parent_id")`,
    );

    await queryRunner.query(`
      CREATE TABLE "comment_likes" (
        "id"         uuid        NOT NULL DEFAULT gen_random_uuid(),
        "comment_id" uuid        NOT NULL,
        "visitor_id" uuid        NOT NULL,
        "liked_at"   timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_comment_likes" PRIMARY KEY ("id"),
        CONSTRAINT "uq_comment_likes_comment_visitor" UNIQUE ("comment_id", "visitor_id"),
        CONSTRAINT "fk_comment_likes_comment" FOREIGN KEY ("comment_id") REFERENCES "comments" ("id") ON DELETE CASCADE,
        CONSTRAINT "fk_comment_likes_visitor" FOREIGN KEY ("visitor_id") REFERENCES "visitors" ("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "comment_likes"`);
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(`DROP TABLE "post_likes"`);
    await queryRunner.query(`DROP TABLE "post_views"`);
    await queryRunner.query(`DROP TABLE "visitors"`);
    await queryRunner.query(`DROP TABLE "posts"`);
  }
}

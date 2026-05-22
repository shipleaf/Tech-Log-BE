# 도메인 모델 / ERD

> 가능하면 이 다이어그램은 **엔티티 정의에서 생성**한다(드리프트 방지).
> 생성 도구를 붙이기 전까지는 손으로 유지하되, 코드와 어긋나면 코드가 정답.

블로그 글 본문·제목·태그는 **MDX 파일이 정답**이며 DB에 두지 않는다. DB는
조회수·좋아요·댓글 같은 **동적 데이터**만 다룬다 — 배경은
[0004](../architecture/decisions/0004-db-scope-and-post-registry.md),
[0005](../architecture/decisions/0005-view-tracking-strategy.md) 참고.

## ERD

```mermaid
erDiagram
    posts {
        uuid        id PK
        varchar     slug UK "외부 공개 식별자(가변)"
        int         view_count "비정규화 카운터"
        int         like_count
        int         comment_count
        timestamptz published_at
        timestamptz deleted_at "null=발행중"
    }
    visitors {
        uuid        id PK "익명 방문자, 클라이언트 생성 uuid"
        timestamptz created_at
    }
    post_views {
        uuid        id PK
        uuid        post_id FK
        uuid        visitor_id FK
        date        view_date "일단위 중복제거 키"
        timestamptz viewed_at
    }
    post_likes {
        uuid        id PK
        uuid        post_id FK
        uuid        visitor_id FK
        timestamptz liked_at
    }
    comments {
        uuid        id PK
        uuid        post_id FK
        uuid        author_visitor_id FK
        uuid        parent_id FK "대댓글, null=최상위"
        text        content
        varchar     author_name
        int         like_count
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    comment_likes {
        uuid        id PK
        uuid        comment_id FK
        uuid        visitor_id FK
        timestamptz liked_at
    }

    posts        ||--o{ post_views    : ""
    posts        ||--o{ post_likes    : ""
    posts        ||--o{ comments      : ""
    visitors     ||--o{ post_views    : ""
    visitors     ||--o{ post_likes    : ""
    visitors     ||--o{ comments      : ""
    visitors     ||--o{ comment_likes : ""
    comments     ||--o{ comment_likes : ""
    comments     ||--o{ comments      : "parent"
```

### 유니크 제약 / 인덱스

| 테이블 | 제약 | 의미 |
|--------|------|------|
| `posts` | `UNIQUE(slug)` | slug는 공개 식별자, 중복 불가 |
| `post_views` | `UNIQUE(post_id, visitor_id, view_date)` | 같은 날 같은 방문자의 재조회는 1행 |
| `post_likes` | `UNIQUE(post_id, visitor_id)` | 한 사람은 한 글에 좋아요 1회 |
| `comment_likes` | `UNIQUE(comment_id, visitor_id)` | 한 사람은 한 댓글에 좋아요 1회 |
| `post_views` | `INDEX(post_id)` | 포스트별 조회 집계 |
| `comments` | `INDEX(post_id, created_at)`, `INDEX(parent_id)` | 포스트별 댓글 목록·대댓글 조회 |

## 엔티티별 설명

| 엔티티 | 의미 | 주요 불변식 |
|--------|------|-------------|
| `posts` | MDX 글의 얇은 레지스트리. 콘텐츠를 복제하지 않고 식별자와 카운터만 보관 | row는 MDX 발행 훅으로만 생성. `id`는 불변, `slug`는 가변. 카운터(`view_count`·`like_count`·`comment_count`)는 0 이상, 관련 쓰기와 같은 트랜잭션에서 동기화 |
| `visitors` | 익명 방문자. 클라이언트가 생성한 uuid를 쿠키/localStorage에 보관 | 인증 없음. `visitor_id`는 위·변조 가능 — 어뷰징 방어는 MVP 범위 밖 |
| `post_views` | 포스트 조회 기록. 일단위 중복제거 | 같은 `(post_id, visitor_id, view_date)`는 1행. 새 행이 실제로 삽입될 때만 `posts.view_count` 증가 |
| `post_likes` | 포스트 좋아요 | `(post_id, visitor_id)`당 1행. 좋아요/취소 시 `posts.like_count` 동기화 |
| `comments` | 익명 댓글. 1단계 대댓글 지원 | `parent_id`가 있는 댓글(=대댓글)은 다시 부모가 될 수 없다(깊이 1단계). soft delete: `deleted_at`이 설정되면 본문을 "[삭제된 댓글]"로 표시하되 자식이 있으면 row는 유지. `author_name`이 비면 "익명". MVP에서 작성자의 수정/삭제 기능은 없음 |
| `comment_likes` | 댓글 좋아요 | `(comment_id, visitor_id)`당 1행. 좋아요/취소 시 `comments.like_count` 동기화 |

> 사이트 전체 접속수는 DB가 아니라 Google Analytics로 집계한다 — `main_views`
> 테이블 없음([0005](../architecture/decisions/0005-view-tracking-strategy.md)).
> 태그는 MDX frontmatter가 정답이라 `tags`/`post_tags` 테이블을 두지 않는다
> ([0004](../architecture/decisions/0004-db-scope-and-post-registry.md)).

## 관련 문서

- 용어: [glossary.md](glossary.md)
- 스키마 변경 절차: [../guides/db-migration.md](../guides/db-migration.md)

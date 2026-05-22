# Architecture Decision Records (ADR)

중요한 설계 결정을 **시간순으로 기록**한다. 코드만 봐서는 알 수 없는
"왜 이렇게 했는가"를 남기는 곳이다.

## 규칙

- 파일명: `NNNN-제목-슬러그.md` (4자리 번호, 1씩 증가)
- **append-only** — 기존 ADR은 수정하지 않는다. 결정이 바뀌면 새 ADR을 쓰고
  옛 ADR 상단에 `> Superseded by [NNNN](NNNN-....md)` 를 표기한다.
- 한 ADR = 한 결정.

## 템플릿

```markdown
# NNNN. 결정 제목

- 상태: 제안 | 채택 | 폐기 | superseded by NNNN
- 날짜: YYYY-MM-DD

## 배경
어떤 문제·제약 때문에 결정이 필요했는가.

## 결정
무엇을 하기로 했는가.

## 대안
검토했으나 채택하지 않은 선택지와 그 이유.

## 결과
이 결정으로 생기는 좋은 점/감수해야 할 점.
```

## 목록

| 번호 | 제목 | 상태 |
|------|------|------|
| [0001](0001-record-architecture-decisions.md) | ADR 도입 | 채택 |
| [0002](0002-use-postgresql.md) | 데이터베이스로 PostgreSQL 채택 | 채택 |
| [0003](0003-use-typeorm.md) | ORM으로 TypeORM 채택 | 채택 |
| [0004](0004-db-scope-and-post-registry.md) | DB 범위와 posts 레지스트리 | 채택 |
| [0005](0005-view-tracking-strategy.md) | 조회수·상호작용 집계 전략 | 채택 |

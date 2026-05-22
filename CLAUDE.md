# CLAUDE.md

## 컨텍스트 파악 (필수 규칙)

작업을 시작하기 전에, 루트의 [`CONTEXT_MAP.md`](CONTEXT_MAP.md)에서
지금 하려는 작업에 해당하는 행을 찾아 **그 문서를 먼저 읽는다.**

- `CONTEXT_MAP.md`는 `docs/` 자료의 지도다. 컨텍스트는 `docs/` 안에 있고,
  CLAUDE.md에는 두지 않는다.
- `docs/` 아래 문서를 추가·이동·삭제하면 `CONTEXT_MAP.md`도 함께 갱신한다.
- API 스펙·ERD 등 코드에서 파생 가능한 자료는 손으로 쓰지 말고 생성물을 쓴다.

## 노션 티켓 기록 (필수 규칙)

사용자가 명령한 **모든 작업**(코드 작성·수정, 파일 변경, 설정 등)을 **완료한 직후**,
`notion-ticket` 스킬을 호출해 절차대로 Notion 티켓을 1건 생성한다.

- 코드·파일 변경이 없는 단순 질문/조회만 있는 요청은 티켓 생성을 생략할 수 있다.
- 티켓 생성 후 사용자에게 **티켓 링크**를 알려준다.
- 티켓 형식, DB 위치, 번호 채번 규칙, 속성 값 서식 등 상세는 모두 `notion-ticket` 스킬(`.claude/skills/notion-ticket/SKILL.md`)에 정의돼 있다.

### 동작 방식

- `UserPromptSubmit` 훅(`.claude/hooks/notion-ticket-reminder.js`)이 매 요청마다 위 규칙을 리마인더로 주입한다.
- 리마인더는 `notion-ticket` 스킬을 호출하도록 지시한다.
- 이 CLAUDE.md 규칙은 그 리마인더를 보강하는 이중 안전장치다.

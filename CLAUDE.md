# CLAUDE.md

## 컨텍스트 파악 (필수 규칙)

작업을 시작하기 전에, 루트의 [`CONTEXT_MAP.md`](CONTEXT_MAP.md)에서
지금 하려는 작업에 해당하는 행을 찾아 **그 문서를 먼저 읽는다.**

- `CONTEXT_MAP.md`는 `docs/` 자료의 지도다. 컨텍스트는 `docs/` 안에 있고,
  CLAUDE.md에는 두지 않는다.
- `docs/` 아래 문서를 추가·이동·삭제하면 `CONTEXT_MAP.md`도 함께 갱신한다.
- API 스펙·ERD 등 코드에서 파생 가능한 자료는 손으로 쓰지 말고 생성물을 쓴다.

## 코드 작업 절차 (필수 규칙)

코드·파일 변경이 필요한 요청은 아래 순서를 지킨다. 단순 질문/조회는 해당 없음.

1. **티켓 번호 채번 + 계획서 작성 (작업 전)** — 작업을 시작하기 전에
   `notion-ticket` 규칙대로 Notion DB를 조회해 새 티켓 번호를 먼저 확보한다
   (예: `BE-019`). 그리고 `docs/exec-plans/active/BE-XXX-<slug>.md` 에 계획서를
   작성한다. 계획서 없이 코드 수정에 들어가지 않는다.
   - `/start-work` 를 쓰면 1·2단계와 계획서 생성을 한 번에 처리한다 (권장).
2. **작업 브랜치 생성** — `git switch -c BE-XXX-<요약-slug>` 로 작업 브랜치를 만든다.
   (`BE-XXX`는 1에서 채번한 번호, `<요약-slug>`는 작업을 요약한 영문 케밥케이스.)
3. **작업 수행 — 테스트 동반 필수** — 그 작업 브랜치에서 코드·파일을 수정한다.
   `src/` 변경이 있으면 같은 작업에서 `*.spec.ts` 또는 `*.e2e-spec.ts` 도 작성·갱신한다.
   `commit-guard` 훅이 커밋 시 자동 검사한다.
4. **자동 커밋 + 검증 게이트** — 작업 완료 후 변경 사항을 커밋한다. 사용자의 별도
   요청이 없어도 커밋한다. 커밋 메시지 첫 줄은 `BE-XXX: <한 줄 요약>` 형식.
   - 커밋 직전 `commit-guard` 훅이 `pnpm lint` → `pnpm build` →
     `pnpm test --passWithNoTests` 를 자동 실행한다. 하나라도 실패하면 커밋이 거부된다.
   - **머지·푸시·PR 생성은 하지 않는다** (사용자가 직접 한다).
5. **티켓 갱신 + 계획서 보관** — `notion-ticket` 스킬을 호출한다. 티켓 번호는 1에서
   채번한 번호를 그대로 쓰고, `작업 브랜치`에는 2의 브랜치명을 기록한다.
   `/start-work` 로 시작한 작업이면 이미 '진행 중' 빈 티켓이 있으니, **생성 대신
   업데이트**한다. 같은 단계에서 `docs/exec-plans/active/<branch>.md` 를
   `completed/` 로 `git mv` 한다(스킬에 분기 정의됨).
6. **오류 기록** — 작업 중 진행을 막은 오류가 있었다면 `error-log` 스킬로
   '에러 목록' DB에 기록한다. 막힌 오류가 없으면 생략한다.

- 새 코드 요청을 시작할 때 작업 브랜치(이전 작업)에 있다면, 이전 변경이 커밋된 것을
  확인하고 `main`으로 돌아간 뒤 1~2를 수행한다. (1요청 = 1브랜치 = 1계획 = 1커밋 = 1티켓)
- 이 절차는 Claude Code 기본 동작("커밋은 사용자가 요청할 때만")을 의도적으로
  덮어쓴다 — 이 프로젝트에서는 코드 작업 후 커밋이 자동이다.

### 권장 — worktree에서 작업 시작

병렬 작업이 필요하거나 main 디렉터리를 깨끗하게 유지하고 싶다면, 위 1~2단계 대신
`/start-work [slug]` 슬래시 커맨드를 호출한다. 이 커맨드가 한 번에 처리한다:

- 채번 (BE-XXX 확보)
- `docs/exec-plans/active/BE-XXX-<slug>.md` 템플릿 생성 + main 에 선커밋
- worktree 생성 (저장소 밖, `<프로젝트 루트의 부모>/<프로젝트 이름>-worktrees/BE-XXX-<slug>/`,
  로컬 `main` 기준 — 방금 만든 PLAN.md 가 포함된다)
- 작업 브랜치 생성 (`BE-XXX-<slug>`)
- `.worktreeinclude` 파일 복사 (`.env` 등)
- 빈 노션 티켓 생성 ('진행 중' 상태)
- 사용자에게 `cd` 경로·IDE·`pnpm install` 안내

작업이 끝나면 그 worktree 안에서 커밋(`commit-guard` 검증 통과)한 뒤,
5단계(`notion-ticket`)가 빈 티켓을 **업데이트**해 완료로 만들고 PLAN.md 를
`completed/` 로 옮긴다. 작업·머지가 끝난 worktree들은 `/clean-worktrees` 로
일괄 정리한다 (`SessionEnd` 훅이 사실상 빈 worktree는 자동 정리해주기도 한다).

오버헤드가 아까운 1줄 수정·문서 오타 같은 작업은 worktree 없이 위 1~2단계로 가도 된다.
그 경우에도 PLAN.md 는 필요하다 — `docs/exec-plans/active/BE-XXX-<slug>.md` 를
손으로 만든다 (`plan-guard` 훅이 검사한다).

### 동작 방식 — 가드 훅

저장소 내 파일을 수정하는 모든 `Edit`/`Write`/`NotebookEdit` 호출 직전에 두 가드가
순서대로 실행된다:

1. **`branch-guard.js`** — 메인 디렉터리에서 보호 브랜치(`main`/`master`)면 거부.
   → 작업 브랜치(또는 worktree)로 이동하라는 사유 반환.
2. **`plan-guard.js`** — worktree 안인데 `docs/exec-plans/active/<branch>.md` 가
   없으면 거부. → `/start-work` 로 다시 시작하거나 PLAN.md 를 먼저 만들라는 사유 반환.

그리고 `Bash` 호출 중 `git commit` 명령은 별도 가드를 거친다:

3. **`commit-guard.js`** — `src/` 변경 시 spec 동반 검사, 이후 `pnpm lint` →
   `pnpm build` → `pnpm test --passWithNoTests` 순차 실행. 하나라도 실패하면 거부.

저장소 밖 파일(예: 메모리 디렉터리)은 검사 대상이 아니다. 가드는 안전장치이며,
평소에는 이 절차를 선제적으로 따른다.

## 계획서 (필수 규칙)

코드·파일 변경 1건당 `docs/exec-plans/active/<티켓>-<slug>.md` 1개. 작업이 끝나면
`completed/` 로 옮긴다. 라이프사이클·템플릿·구조는 [`docs/exec-plans/README.md`](docs/exec-plans/README.md) 와
`/start-work` 커맨드(`.claude/commands/start-work.md`)에 정의돼 있다.

- 계획 없이 코드 수정 X. `plan-guard` 훅이 이를 강제한다.
- 1줄 수정·오타 같은 작업도 PLAN.md 를 만든다 (분량은 한 줄짜리여도 OK).
- 완료 시 `git mv` 로 `completed/` 로 이동 — `notion-ticket` 스킬이 자동 수행.

## 테스트 동반 (필수 규칙)

`src/` 변경 시 같은 작업에서 `*.spec.ts` 또는 `*.e2e-spec.ts` 도 작성·갱신한다.
- `commit-guard` 훅이 커밋 시 staged 파일을 검사해 강제.
- 테스트 규약은 [docs/conventions/testing.md](docs/conventions/testing.md).

## 커밋 전 검증 (필수 규칙)

`git commit` 직전 `commit-guard` 훅이 다음을 순차 실행한다:

1. **테스트 동반** — `src/` 변경 시 spec 변경도 있어야 함
2. **eslint (staged 만)** — 이번 커밋의 `.ts` 파일에 한해 eslint 실행
   (lint-staged 패턴 — 기존 코드의 lint 부채에 막히지 않음)
3. **`pnpm build`** — TS 컴파일 전체 통과
4. **`pnpm test --passWithNoTests`** — 단위 테스트 전체 통과

하나라도 실패하면 커밋이 거부된다. `--no-verify` 로 우회하지 않는다
(사용자가 명시적으로 요청한 경우에만 예외).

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

## 오류 기록 (필수 규칙)

코드 작업 중 **진행을 막은 오류**(훅·권한 거부, 리소스 접근 불가, 빌드·테스트 실패,
외부 API 오류, 잘못된 코드·가정으로 인한 재작업 등)가 있었다면, 작업을 마치고
티켓을 생성할 때 `error-log` 스킬로 Notion '에러 목록' DB에 함께 기록한다.

- 원인이 환경이든 외부든 **Claude 자신의 실수든 모두** 기록한다.
- 재시도로 즉시 통과한 일시적 실패, 사소한 즉시 수정, 하네스가 설계대로 동작한
  것(예: 브랜치 가드의 정상 거부)은 기록하지 않는다.
- 막힌 오류가 없으면 생략한다. 기록 후 사용자에게 건수와 링크를 알려준다.
- 기록 대상 기준, DB 위치, 속성 스키마, 값 서식 등 상세는 모두 `error-log`
  스킬(`.claude/skills/error-log/SKILL.md`)에 정의돼 있다.

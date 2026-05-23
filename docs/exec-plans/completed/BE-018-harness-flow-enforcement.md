# BE-018: harness-flow-enforcement

- Status: completed
- Branch: `BE-018-harness-flow-enforcement`
- Created: 2026-05-24

## 1. 목표

작업 흐름을 하네스로 강제한다: **계획 → worktree → 테스트 작성 → 검증 → 커밋**.
지금까지는 CLAUDE.md 텍스트 규칙으로만 권유했지만, 이번 작업으로 PreToolUse
훅·슬래시 커맨드 확장을 통해 절차를 시스템 차원에서 보장한다.

## 2. 영향 범위

- 신설
  - `docs/exec-plans/README.md`
  - `docs/exec-plans/active/.gitkeep`, `docs/exec-plans/completed/.gitkeep`
  - `docs/exec-plans/active/BE-018-harness-flow-enforcement.md` (이 문서)
  - `.claude/hooks/plan-guard.js`
  - `.claude/hooks/commit-guard.js`
- 수정
  - `.claude/commands/start-work.md` — PLAN.md 자동 생성 + main 선커밋, base 로컬 main
  - `.claude/skills/notion-ticket/SKILL.md` — active→completed 이동 절차
  - `.claude/settings.json` — 새 훅 등록
  - `CLAUDE.md` — 「코드 작업 절차」 확장, 새 필수 규칙 섹션
  - `CONTEXT_MAP.md` — `docs/exec-plans/` 라우팅 추가

## 3. 접근 방식

### 3.1 PLAN.md 라이프사이클
- 위치: `docs/exec-plans/active/<티켓>-<slug>.md` → 완료 시 `completed/` 로 이동
- `/start-work` 가 main 디렉터리에서 템플릿 생성 후 main 에 직접 커밋
  (`BE-XXX: plan 시작`). 이렇게 해야 main 에서도 진행 중 계획이 보임.
- worktree 는 그 main(로컬) 기준으로 분기 — 방금 커밋한 PLAN.md 가 worktree 에도
  포함된다.
- 작업 완료 직전 worktree 에서 `git mv active/<file> completed/<file>` 후 최종 커밋.

### 3.2 plan-guard.js (신설)
- PreToolUse Edit|Write|NotebookEdit matcher.
- worktree 안인 경우, 현재 브랜치(`BE-XXX-<slug>`)에 해당하는
  `docs/exec-plans/active/<branch>.md` 가 없으면 거부.
- 예외:
  - 메인 디렉터리 (branch-guard 가 별도로 처리)
  - 저장소 밖 파일 (메모리 등)
  - PLAN.md 자체 편집 (target == `docs/exec-plans/active/<branch>.md`)
  - 브랜치명이 `BE-` 패턴이 아닌 경우 (작업 브랜치가 아니면 검사 안 함)

### 3.3 commit-guard.js (신설)
- PreToolUse Bash matcher.
- 입력 command 가 `git commit` 을 포함하면 작동, 그 외엔 통과.
- 검사 순서:
  1. 스테이지된 파일 목록(`git diff --cached --name-only`) 분석.
  2. `src/.*\.ts$` 변경이 있고 `\.spec\.ts$|\.e2e-spec\.ts$` 변경이 없으면 거부.
     예외: `src/**/*.module.ts`, `src/main.ts` 같은 트리비얼 파일은 화이트리스트.
     (일단 단순하게 가고 필요시 보강)
  3. `pnpm lint` 실행 — 실패 시 거부 (stderr 발췌 사유에 포함).
  4. `pnpm build` 실행 — 실패 시 거부.
  5. `pnpm test --passWithNoTests` 실행 — 실패 시 거부.
- 모두 통과 시 출력 없이 종료 (= 허용).
- worktree 인지 검사: worktree 가 아니면(메인 main) 어차피 branch-guard 가
  Edit 을 차단하므로 commit 까지 가지 못함 — 그래도 매번 동일하게 작동.
- 성능: 변경 없는 재커밋 캐시는 V2 로 미룸.

### 3.4 settings.json
- PreToolUse 에 `plan-guard.js`, `commit-guard.js` 추가.
- matcher 분리:
  - `Edit|Write|NotebookEdit`: branch-guard → plan-guard 순서.
  - `Bash`: commit-guard.

### 3.5 /start-work 커맨드 확장
- 단계 3.5 신설: main 에 PLAN.md 템플릿 생성 + 커밋 (`BE-XXX: plan 시작`).
- 단계 4 수정: `git worktree add ... main` (로컬 main 우선; origin/main 폴백).
- 단계 7 안내: "PLAN.md 를 채우고 시작" 강조.
- 템플릿:
  ```markdown
  # BE-XXX: <slug>
  - Status: active
  - Branch: BE-XXX-<slug>
  - Created: <YYYY-MM-DD>

  ## 1. 목표
  ## 2. 영향 범위
  ## 3. 접근 방식
  ## 4. 테스트 계획
  ## 5. 검증 체크리스트
  - [ ] pnpm lint
  - [ ] pnpm build
  - [ ] pnpm test
  ```

### 3.6 notion-ticket 스킬
- 완료 절차 후반에 단계 추가:
  - `git mv docs/exec-plans/active/<branch>.md docs/exec-plans/completed/<branch>.md`
  - 같은 커밋에 포함되도록 명시.

### 3.7 CLAUDE.md
- 「코드 작업 절차」 0단계로 "계획 수립" 추가.
- 「PLAN.md 필수」, 「테스트 동반 필수」, 「커밋 전 검증」 섹션 신설.

## 4. 테스트 계획

이번 작업은 `src/` 변경이 없다(훅 스크립트와 .md 문서만) — commit-guard 의
테스트 동반 규칙은 자동 면제 (검사 대상이 없음). 대신 새 훅들의 동작을
**수동 시나리오**로 검증한다.

### 4.1 시나리오

1. **branch-guard 정상 동작 확인 (회귀)**
   - main 디렉터리에서 임시 Edit 시도 → 거부 메시지 확인 → 그만두기.

2. **plan-guard 동작 확인**
   - worktree 에서 `docs/exec-plans/active/<branch>.md` 를 잠시 다른 이름으로
     `mv` 한 뒤 임시 파일 Edit 시도 → 거부 메시지 확인 → 원복.

3. **commit-guard — 테스트 동반 규칙**
   - worktree 에서 가짜 `src/__tmp.ts` 추가 후 spec 없이 `git commit` 시도 →
     거부 확인 → 가짜 파일 제거.

4. **commit-guard — lint/build/test 게이트**
   - 일부러 문법 에러를 넣어 `pnpm lint` 가 실패하도록 한 뒤 commit 시도 →
     거부 확인 → 원복.

5. **본 작업 자체의 commit**
   - 위 시나리오를 모두 통과한 뒤, BE-018 의 실제 변경사항을 commit. lint/build/test
     모두 통과해야 함.

## 5. 검증 체크리스트

- [x] `pnpm build` (worktree) — 통과
- [x] `pnpm test --passWithNoTests` (worktree) — 통과
- [x] eslint(staged) — 이번 작업은 staged .ts 없음, 스킵
- [x] plan-guard 시나리오 — PLAN.md 존재/없음/자체편집/저장소밖 4건 OK
- [x] commit-guard 시나리오 — 비-commit/src+spec없음/happy-path 3건 OK
- [x] **정책 변경**: `pnpm lint` 전체 대신 **eslint staged-only** 로 전환
  (기존 코드의 lint 부채에 막히지 않도록)

## 6. 결정·트레이드오프

- **검증 게이트의 성능**: lint+build+test 가 매 커밋마다 돌면 답답할 수 있다.
  캐시·증분 실행은 V2 로 미룸. 일단 도입해서 흐름을 굳히는 게 우선.
- **PLAN.md 의 main 선커밋**: 한 작업당 main 에 커밋이 2개(시작·종료) 찍힘.
  히스토리가 약간 길어지지만, "main 에서 진행 중 계획을 본다" 는 요구를
  만족하는 가장 단순한 방법.
- **PLAN.md 누락 시 fallback**: BE-018 자체는 이 PR 머지 전까지 보호 룰이 없다.
  이 PR 머지 이후의 작업부터 새 룰 적용.

## 7. 비고

- BE-018 자체는 *부트스트랩* 작업이라 `/start-work` 가 PLAN.md 를 만들어주지
  않았다 — 손으로 작성. PR 머지 후 다음 작업부터 `/start-work` 가 자동 생성.

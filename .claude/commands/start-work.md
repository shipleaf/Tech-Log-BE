---
description: 새 코드 작업을 worktree에서 시작한다 — 채번 + 계획서 + worktree + 브랜치 + 빈 노션 티켓
argument-hint: <요약-slug> (영문 케밥케이스, 비우면 사용자에게 물어봄)
allowed-tools: Bash, Read, Write, Edit, mcp__notion__notion-fetch, mcp__notion__notion-search, mcp__notion__notion-create-pages
---

# /start-work — 코드 작업을 worktree에서 시작

`$ARGUMENTS` 를 작업 슬러그로 사용한다. 비어 있으면 먼저 사용자에게 한 줄 요약을
물어 영문 케밥케이스 슬러그를 만든다 (예: "worktree 하네스 도입" → `worktree-harness`).

이 커맨드는 CLAUDE.md「코드 작업 절차」의 0~2단계를 한 번에 처리한다.
- **단일 작업/한 줄 수정**처럼 worktree 오버헤드가 아까운 경우엔 이 커맨드 대신
  CLAUDE.md 원래 절차(작업 브랜치만 만들어 main 디렉터리에서 작업)를 따른다.

## 절차

1. **사전 검사**
   - `git status --short` 가 비어있는지 확인. 미커밋 변경이 있으면 중단하고 사용자에게 알려준다.
   - 현재 디렉터리가 프로젝트 루트(`git rev-parse --show-toplevel`)와 같은지 확인.
     worktree 안에서 또 worktree를 만들지 못하도록 안내한다 (이미 worktree면 main으로 가라).
   - 현재 브랜치가 `main`(또는 `master`)인지 확인. 아니면 `git switch main` 하라고 안내한다.

2. **슬러그 결정**
   - `$ARGUMENTS` 가 비어 있으면 사용자에게 "작업 슬러그(영문 케밥)를 알려달라"고 묻는다.
   - 슬러그가 결정되면 `<slug>` 변수로 사용한다.

3. **티켓 번호 채번**
   - `mcp__notion__notion-search` 로 `🎫 작업 목록` 데이터 소스
     (`collection://3684ad79-b21a-80b0-a30c-000bca64f5d5`)에서 `BE-` 쿼리.
   - 결과에서 가장 큰 `BE-XXX` 번호를 찾아 +1 한다. 새 번호를 `<ticket>` 변수에 저장
     (예: `BE-018`).

4. **PLAN.md 템플릿 main에 선커밋** *(이 단계가 끝나야 worktree가 PLAN.md를 포함한다)*
   - 프로젝트 루트: `ROOT=$(git rev-parse --show-toplevel)`
   - 디렉터리 보장: `mkdir -p "$ROOT/docs/exec-plans/active"`
   - 파일 경로: `PLAN="$ROOT/docs/exec-plans/active/<ticket>-<slug>.md"`
   - 오늘 날짜: `TODAY=$(date +%F)`
   - 템플릿 작성 (heredoc):
     ```bash
     cat > "$PLAN" <<EOF
     # <ticket>: <slug>

     - Status: active
     - Branch: \`<ticket>-<slug>\`
     - Created: $TODAY

     ## 1. 목표

     (이 작업으로 무엇을 달성하는가)

     ## 2. 영향 범위

     - 신설: …
     - 수정: …

     ## 3. 접근 방식

     (어떻게 풀 것인가 — 핵심 결정·구조)

     ## 4. 테스트 계획

     (어떤 단위/통합 테스트를 추가할 것인가. \`src/\` 변경 시 필수)

     ## 5. 검증 체크리스트

     - [ ] pnpm lint
     - [ ] pnpm build
     - [ ] pnpm test

     ## 6. 결정·트레이드오프

     (선택한 안의 이유, 버린 안)

     ## 7. 비고

     (참고 문서 링크 등)
     EOF
     ```
   - 커밋:
     ```bash
     git add "$PLAN"
     git commit -m "<ticket>: plan 시작 — <slug>"
     ```
   - **이 커밋은 main 에 직접 들어간다.** branch-guard 훅은 Bash 작업이 아닌
     Edit/Write/NotebookEdit 만 막으므로 통과한다. push 는 하지 않는다.

5. **worktree 생성**
   - worktree 경로: `WT=$(dirname "$ROOT")/$(basename "$ROOT")-worktrees/<ticket>-<slug>`
   - 명령 (로컬 main 기준 — 방금 만든 PLAN.md 커밋이 포함되도록):
     ```bash
     git worktree add "$WT" -b "<ticket>-<slug>" main
     ```

6. **`.worktreeinclude` 처리**
   - 프로젝트 루트의 `.worktreeinclude` 가 존재하면 한 줄씩 읽어 파일을 복사한다:
     ```bash
     while IFS= read -r f; do
       [ -z "$f" ] && continue
       case "$f" in \#*) continue ;; esac
       [ -e "$ROOT/$f" ] && cp -p "$ROOT/$f" "$WT/$f"
     done < "$ROOT/.worktreeinclude"
     ```
   - 없으면 이 단계는 생략한다.

7. **빈 노션 티켓 생성 (진행 중 상태)**
   - `mcp__notion__notion-create-pages` 로 `🎫 작업 목록` 데이터 소스
     (`collection://3684ad79-b21a-80b0-a30c-000bca64f5d5`) 에 페이지 1개를 만든다.
   - 속성:
     - `작업명`(title): `[진행중] <slug>` — 작업 완료 시 정식 작업명으로 업데이트된다.
     - `티켓`(text): ``**`<ticket>`**``  (볼드+인라인 코드)
     - `작업 브랜치`(text): ``**`<ticket>-<slug>`**``
     - `유형`(select): 비워둔다 (완료 시 정확히 분류).
     - `변경 파일 수`(text): 비워둔다. 이 속성의 빈 값이 **"진행 중"** 표식이다.
   - 본문:
     ```markdown
     ### 요청 내용
     (작업 시작 시점 — 완료 시 업데이트 예정)

     ### 수행한 작업
     (진행 중)

     ### 변경된 파일
     (진행 중)

     ### 결과 / 상태
     진행 중
     ```
   - 생성된 페이지 URL을 `<ticket-url>` 변수에 저장한다.

8. **사용자에게 안내**
   - 다음을 출력한다:
     ```
     ✓ 작업 준비 완료
       티켓:     <ticket>  →  <ticket-url>
       브랜치:   <ticket>-<slug>
       worktree: <WT>
       PLAN.md:  docs/exec-plans/active/<ticket>-<slug>.md  (main 에 선커밋됨)

     다음에 할 것:
       1. 새 터미널을 열어 그 디렉터리로 이동:
          cd <WT>
       2. 먼저 PLAN.md 를 채워 작업 윤곽을 잡는다:
          $EDITOR docs/exec-plans/active/<ticket>-<slug>.md
       3. (선택) IDE 를 그 디렉터리로 열기:
          code <WT>
       4. (선택) 의존성 설치:
          pnpm install
       5. 작업 → 테스트 작성 → 커밋.
          commit-guard 훅이 src 변경 시 테스트 동반·lint·build·test 를 자동 검증.
       6. 완료 시 노션 티켓을 마무리 업데이트한다. notion-ticket 스킬이
          PLAN.md 를 active → completed 로 옮기고 진행중 → 완료로 바꾼다.

     정리:
       작업·머지가 끝나면  /clean-worktrees  로 일괄 정리.
     ```

## 주의

- worktree 위치는 **저장소 밖**(`<프로젝트 루트의 부모>/<프로젝트 이름>-worktrees/`)이다.
  저장소 안(`.claude/worktrees/`)은 빌드·검색·IDE 인덱스가 worktree들을 같이 빨아들이므로 피한다.
- 의존성 설치는 **자동 실행하지 않는다.** 안내만 한다.
- 4단계에서 PLAN.md 가 main 에 한 번 커밋된다. 작업이 *취소*되면 이 커밋과 빈
  티켓이 남는다. 이 경우 사용자에게 알리고 `git revert <PLAN커밋>` + 노션 티켓
  삭제를 안내한다.
- 5단계는 **로컬** `main` 을 base 로 한다 — 4단계 커밋이 포함되어야 하므로
  `origin/main` 은 쓰지 않는다.

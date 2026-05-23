---
description: 새 코드 작업을 worktree에서 시작한다 — 채번 + worktree 생성 + 브랜치 + 빈 노션 티켓
argument-hint: <요약-slug> (영문 케밥케이스, 비우면 사용자에게 물어봄)
allowed-tools: Bash, Read, Write, Edit, mcp__notion__notion-fetch, mcp__notion__notion-search, mcp__notion__notion-create-pages
---

# /start-work — 코드 작업을 worktree에서 시작

`$ARGUMENTS` 를 작업 슬러그로 사용한다. 비어 있으면 먼저 사용자에게 한 줄 요약을
물어 영문 케밥케이스 슬러그를 만든다 (예: "worktree 하네스 도입" → `worktree-harness`).

이 커맨드는 CLAUDE.md「코드 작업 절차」의 1~2단계를 worktree 버전으로 대체한다.
- **단일 작업/한 줄 수정**처럼 worktree 오버헤드가 아까운 경우엔 이 커맨드 대신
  CLAUDE.md 원래 절차(작업 브랜치만 만들어 main 디렉터리에서 작업)를 따른다.

## 절차

1. **사전 검사**
   - `git status --short` 가 비어있는지 확인. 미커밋 변경이 있으면 중단하고 사용자에게 알려준다.
   - 현재 디렉터리가 프로젝트 루트(`git rev-parse --show-toplevel`)와 같은지 확인.
     worktree 안에서 또 worktree를 만들지 못하도록 안내한다 (이미 worktree면 main으로 가라).

2. **슬러그 결정**
   - `$ARGUMENTS` 가 비어 있으면 사용자에게 "작업 슬러그(영문 케밥)를 알려달라"고 묻는다.
   - 슬러그가 결정되면 `<slug>` 변수로 사용한다.

3. **티켓 번호 채번**
   - `mcp__notion__notion-search` 로 `🎫 작업 목록` 데이터 소스
     (`collection://3684ad79-b21a-80b0-a30c-000bca64f5d5`)에서 `BE-` 쿼리.
   - 결과에서 가장 큰 `BE-XXX` 번호를 찾아 +1 한다. 새 번호를 `<ticket>` 변수에 저장
     (예: `BE-017`).

4. **worktree 생성**
   - 프로젝트 루트: `ROOT=$(git rev-parse --show-toplevel)`
   - worktree 경로: `WT=$(dirname "$ROOT")/$(basename "$ROOT")-worktrees/<ticket>-<slug>`
   - 명령:
     ```bash
     git worktree add "$WT" -b "<ticket>-<slug>" origin/main
     ```
   - origin이 없거나 `origin/main`이 없으면 `main` 로 폴백한다.

5. **`.worktreeinclude` 처리**
   - 프로젝트 루트의 `.worktreeinclude` 가 존재하면 한 줄씩 읽어 파일을 복사한다:
     ```bash
     while IFS= read -r f; do
       [ -z "$f" ] && continue
       case "$f" in \#*) continue ;; esac
       [ -e "$ROOT/$f" ] && cp -p "$ROOT/$f" "$WT/$f"
     done < "$ROOT/.worktreeinclude"
     ```
   - 없으면 이 단계는 생략한다.

6. **빈 노션 티켓 생성 (진행 중 상태)**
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

7. **사용자에게 안내**
   - 다음을 출력한다:
     ```
     ✓ worktree 준비 완료
       경로:     <WT>
       브랜치:   <ticket>-<slug>
       티켓:     <ticket>  →  <ticket-url>

     다음에 할 것:
       1. 새 터미널을 열어 그 디렉터리로 이동:
          cd <WT>
       2. (선택) IDE 를 그 디렉터리로 열기:
          code <WT>     # VS Code
       3. (선택) 의존성 설치:
          pnpm install
       4. 작업이 끝나면 그 worktree 안에서 커밋하고, 메인 세션에서 노션 티켓을
          마무리 업데이트하라 (notion-ticket 스킬이 진행중 → 완료로 업데이트).

     정리:
       작업·머지가 끝나면  /clean-worktrees  로 일괄 정리.
     ```

## 주의

- worktree 위치는 **저장소 밖**(`<프로젝트 루트의 부모>/<프로젝트 이름>-worktrees/`)이다.
  저장소 안(`.claude/worktrees/`)은 빌드·검색·IDE 인덱스가 worktree들을 같이 빨아들이므로 피한다.
- 의존성 설치는 **자동 실행하지 않는다.** 안내만 한다.
- 빈 티켓을 만들고 나서 작업을 *취소*하면 빈 티켓이 노션에 남는다. 이 경우 사용자에게
  알리고 `notion-update-page` 또는 노션 UI에서 삭제하도록 안내한다.

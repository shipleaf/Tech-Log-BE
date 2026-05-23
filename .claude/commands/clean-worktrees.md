---
description: 머지·푸시가 끝났고 변경 없는 worktree를 일괄 정리한다
allowed-tools: Bash
---

# /clean-worktrees — worktree 일괄 정리

`git worktree list` 의 결과를 돌면서, **안전한 것만** 제거한다.

## 안전 기준 (모두 충족해야 제거)

1. 현재 디렉터리에서 사용 중인 worktree가 **아니다** (`git worktree list --porcelain`에서
   `HEAD` 다음 줄에 `bare` 가 없고, 경로가 `pwd`와 다르다).
2. **미커밋 변경 없음** — `cd <wt> && git status --porcelain` 가 비어 있다.
3. **미푸시 커밋 없음** — 브랜치가 origin에 푸시되어 있고 `@{u}..HEAD`가 비어 있다.
   (origin이 없으면 머지 여부로 대체 — 다음 항목 참고)
4. **머지 완료** — 브랜치가 `main`(또는 `origin/main`)에 머지됐다
   (`git branch --merged main` 또는 `git branch --merged origin/main` 결과에 포함).

## 절차

1. 프로젝트 루트로 이동: `ROOT=$(git rev-parse --show-toplevel) && cd "$ROOT"`
2. `git worktree list --porcelain` 으로 모든 worktree 목록을 가져온다.
3. 메인 worktree(첫 번째 항목)는 건너뛴다.
4. 각 worktree마다 위 4가지 기준을 확인한다:
   - 미커밋 변경 있음 → 건너뛰고 "변경 있음으로 보존" 출력
   - 미푸시 커밋 있음 → 건너뛰고 "미푸시 커밋 있음으로 보존" 출력
   - 머지 안 됨 → 건너뛰고 "아직 머지 안 됨으로 보존" 출력
   - 모두 통과 → 다음 단계
5. 안전한 worktree는 제거:
   ```bash
   BRANCH=$(git -C "<wt>" rev-parse --abbrev-ref HEAD)
   git worktree remove "<wt>"
   git branch -d "$BRANCH"   # -D 는 쓰지 않는다 (안전 기준이 머지 보장)
   ```
6. 마지막에 요약 출력:
   ```
   정리됨:    N개  (<목록>)
   보존됨:    M개  (<목록 + 사유>)
   ```

## 출력 예시

```
정리됨: 2개
  - BE-014-something (머지·푸시 완료)
  - BE-015-other (머지·푸시 완료)

보존됨: 1개
  - BE-016-error-log-skill : 아직 main에 머지 안 됨
```

## 주의

- `git branch -d` 가 실패하면 (origin이 없거나 push 추적이 깨졌을 수 있음) 사용자에게
  알리고 worktree만 제거한 채 멈춘다. 강제 삭제(`-D`)는 안 한다.
- worktree 경로가 부모 디렉터리(예: `Tech-Log-BE-worktrees/`)에 마지막으로 남으면
  부모 디렉터리도 비어 있으면 안내만 한다 (자동 삭제하지 않는다).

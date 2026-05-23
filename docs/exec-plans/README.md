# 실행 계획 (exec-plans)

코드 작업 1건 = 계획서 1건. 작업 시작 시 만들고, 완료 시 보관 디렉터리로 이동한다.

## 구조

```
docs/exec-plans/
├── active/                              # 진행 중 계획
│   └── BE-XXX-<slug>.md
└── completed/                           # 완료된 계획
    └── BE-XXX-<slug>.md
```

- `active/`: 진행 중. `/start-work` 가 작업 시작 시 main 에 직접 커밋한다.
- `completed/`: 완료. 작업 완료 시 `git mv` 로 옮긴다.
- 파일명: `<티켓>-<slug>.md` (예: `BE-018-harness-flow-enforcement.md`)

## 라이프사이클

1. `/start-work <slug>` 호출.
2. main 에 `active/BE-XXX-<slug>.md` 템플릿이 커밋된다 (`BE-XXX: plan 시작`).
3. 같은 커맨드가 그 main 상태에서 worktree 를 만든다 → worktree 에도 파일이 있다.
4. worktree 에서 PLAN.md 를 채워나가며 작업한다.
5. 작업 완료 시 worktree 안에서 `git mv active/<file> completed/<file>` 한 뒤 최종 커밋.
6. worktree 브랜치를 main 에 머지하면 `active/` 는 비고 `completed/` 에만 남는다.

## 진행 중 계획 조회

```bash
ls docs/exec-plans/active/                # 디렉터리 직접 확인
git log -- docs/exec-plans/active/        # 시작 커밋 이력
```

## 템플릿

`/start-work` 가 자동 생성한다. 손으로 만들 일은 없다. 형식은
[../../.claude/commands/start-work.md](../../.claude/commands/start-work.md) 의
"PLAN.md 템플릿" 섹션을 참고.

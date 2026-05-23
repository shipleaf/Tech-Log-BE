/**
 * PreToolUse 훅 — 계획서(PLAN.md) 가드
 *
 * Edit / Write / NotebookEdit 호출 직전에 하네스가 이 스크립트를 실행한다.
 * worktree (= 추가 worktree, 메인 디렉터리가 아닌 곳) 안에서 코드 작업을
 * 하려는데 해당 작업의 active PLAN.md (`docs/exec-plans/active/<branch>.md`)
 * 가 없으면 호출을 거부한다.
 *
 * 의도: "계획 없이는 작업 없다" 를 시스템 차원에서 강제한다.
 *
 * 통과 조건 (모두 만족 시 통과):
 *   - 저장소 밖 파일 수정 (예: ~/.claude 메모리)
 *   - 메인 디렉터리 (branch-guard 가 별도로 차단)
 *   - 현재 브랜치가 BE-/FE-/... 형식이 아닌 경우 (작업 브랜치 아님)
 *   - 수정 대상이 active PLAN.md 자체 (계획 작성·갱신은 항상 허용)
 *   - active PLAN.md 가 존재
 *
 * 거부 사유는 Claude 에게 그대로 전달되어, Claude 가 PLAN.md 를 생성하거나
 * /start-work 로 다시 시작하도록 유도한다.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/** 작업 브랜치로 인정할 prefix — 채번 체계가 확장되면 여기에 추가 */
const WORK_BRANCH_RE = /^(BE|FE|INFRA|OPS)-\d+/;

function sh(cmd) {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function allow() {
  process.exit(0);
}

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}

// --- 입력 파싱 ----------------------------------------------------------
let payload = {};
try {
  payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {
  allow();
}

const filePath = payload.tool_input && payload.tool_input.file_path;
if (!filePath) allow();

// --- git 저장소 안인지 확인 ---------------------------------------------
const repoRoot = sh('git rev-parse --show-toplevel');
if (!repoRoot) allow();

// --- 저장소 밖이면 통과 -------------------------------------------------
const resolved = path.resolve(filePath);
const inRepo =
  resolved === repoRoot || resolved.startsWith(repoRoot + path.sep);
if (!inRepo) allow();

// --- 메인 디렉터리는 branch-guard 영역. 여기서는 통과 --------------------
// 메인 worktree: .git 가 디렉터리. 추가 worktree: .git 가 파일.
const gitMeta = fs.statSync(path.join(repoRoot, '.git'), {
  throwIfNoEntry: false,
});
if (!gitMeta || gitMeta.isDirectory()) allow();

// --- 작업 브랜치인지 확인 -----------------------------------------------
const branch = sh('git rev-parse --abbrev-ref HEAD');
if (!branch || !WORK_BRANCH_RE.test(branch)) allow();

// --- active PLAN.md 경로 ------------------------------------------------
const planRel = `docs/exec-plans/active/${branch}.md`;
const planAbs = path.join(repoRoot, planRel);

// --- 수정 대상이 PLAN.md 자체면 통과 ------------------------------------
if (path.resolve(planAbs) === resolved) allow();

// --- PLAN.md 존재 확인 --------------------------------------------------
if (fs.existsSync(planAbs)) allow();

// --- 그 외는 거부 -------------------------------------------------------
deny(
  [
    `이 worktree(브랜치 '${branch}')의 계획서가 없습니다:`,
    `  ${planRel}`,
    '',
    'CLAUDE.md「코드 작업 절차」를 따르세요:',
    '  - /start-work 로 새 작업을 시작하면 PLAN.md 가 자동 생성됩니다.',
    '  - 이미 진행 중인 작업이면, 위 경로에 계획서를 먼저 작성하세요.',
    '    (이 파일 자체의 편집은 항상 허용됩니다.)',
  ].join('\n'),
);

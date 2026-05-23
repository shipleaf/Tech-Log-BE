/**
 * SessionEnd 훅 — worktree 정리 안내
 *
 * 세션이 worktree 안에서 끝났다면:
 *   - 사실상 비어있는 worktree (변경 없음 + 커밋 없음) 는 자동 제거.
 *   - 그 외에는 안내만 출력하고 보존. 실제 제거는 사용자가 `/clean-worktrees` 로.
 *
 * 메인 디렉터리에서 끝난 세션이라면 아무 일도 하지 않는다.
 *
 * 출력은 stderr — Claude Code 가 사용자 터미널에 그대로 표시한다.
 */

const { execSync } = require('child_process');
const path = require('path');

function sh(cmd, opts = {}) {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'], ...opts })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function note(msg) {
  process.stderr.write(msg + '\n');
}

// --- git 저장소 안인지 확인 ----------------------------------------------
const repoRoot = sh('git rev-parse --show-toplevel');
if (!repoRoot) process.exit(0); // 저장소 밖이면 종료

// --- worktree 여부 판별 --------------------------------------------------
//   주 worktree (메인 디렉터리) 는 .git 가 디렉터리.
//   추가 worktree 는 .git 가 파일이고 'gitdir: ...' 한 줄을 담는다.
const gitMeta = sh(`test -d "${repoRoot}/.git" && echo dir || echo file`);
if (gitMeta !== 'file') process.exit(0); // 메인 디렉터리면 정리 대상 아님

// --- worktree 상태 검사 --------------------------------------------------
const branch = sh('git rev-parse --abbrev-ref HEAD');
const dirty = sh('git status --porcelain');
const hasChanges = dirty && dirty.length > 0;

// 베이스 대비 커밋이 있는지 — origin/main 또는 main 과 비교
const base =
  sh('git rev-parse --verify --quiet origin/main') ||
  sh('git rev-parse --verify --quiet main') ||
  '';
const aheadCount = base
  ? Number(sh(`git rev-list --count ${base}..HEAD`) || '0')
  : 0;

const isEmpty = !hasChanges && aheadCount === 0;

const worktreeRel = path.relative(path.dirname(repoRoot), repoRoot);

if (isEmpty) {
  // 자동 제거 안전 — 사실상 비어있는 worktree
  const parent = sh(`git -C "${repoRoot}/.." rev-parse --show-toplevel`);
  if (parent && parent !== repoRoot) {
    sh(`git -C "${parent}" worktree remove "${repoRoot}" --force`);
    // 브랜치도 정리 — 베이스와 같으니 안전
    if (branch && branch !== 'HEAD') {
      sh(`git -C "${parent}" branch -D "${branch}"`);
    }
    note(`[worktree-cleanup] 비어있는 worktree 자동 정리: ${worktreeRel}`);
  }
} else {
  // 보존 + 안내
  const reasons = [];
  if (hasChanges) reasons.push('미커밋 변경 있음');
  if (aheadCount > 0) reasons.push(`${aheadCount}개 커밋 (베이스 대비)`);
  note(
    `[worktree-cleanup] 보존: ${worktreeRel}\n` +
      `  사유: ${reasons.join(', ')}\n` +
      `  머지·푸시 완료 후 /clean-worktrees 로 일괄 정리하세요.`,
  );
}

process.exit(0);

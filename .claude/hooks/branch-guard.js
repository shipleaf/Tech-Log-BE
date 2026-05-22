/**
 * PreToolUse 훅 — 브랜치 가드
 *
 * Edit / Write / NotebookEdit 호출 직전에 하네스가 이 스크립트를 실행한다.
 * 현재 git 브랜치가 보호 브랜치(main/master)이면 호출을 '거부'하여,
 * 모든 코드 작업이 별도 작업 브랜치에서 이뤄지도록 강제한다.
 *
 * 거부 사유(permissionDecisionReason)는 Claude에게 그대로 전달된다.
 * Claude는 CLAUDE.md「코드 작업 절차」에 따라 작업 브랜치를 만든 뒤 재시도한다.
 *
 * 허용은 출력 없이 종료하는 것으로 표현한다 — 가드는 안전장치일 뿐,
 * 평소에는 Claude가 절차를 선제적으로 따른다.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROTECTED_BRANCHES = ['main', 'master'];

function sh(cmd) {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

/** 출력 없이 종료 = 도구 호출 허용 */
function allow() {
  process.exit(0);
}

/** 도구 호출 거부 + 사유를 Claude에게 전달 */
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

// --- 훅 입력 파싱 ---------------------------------------------------------
let payload = {};
try {
  payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {
  allow(); // 입력을 못 읽으면 막지 않는다
}

// --- git 저장소가 아니면 통과 -------------------------------------------
const repoRoot = sh('git rev-parse --show-toplevel');
if (!repoRoot) allow();

// --- 수정 대상이 저장소 밖이면 통과 (예: ~/.claude 메모리 파일) ----------
const filePath = payload.tool_input && payload.tool_input.file_path;
if (filePath) {
  const resolved = path.resolve(filePath);
  const inRepo =
    resolved === repoRoot || resolved.startsWith(repoRoot + path.sep);
  if (!inRepo) allow();
}

// --- 보호 브랜치 검사 ----------------------------------------------------
const branch = sh('git rev-parse --abbrev-ref HEAD');
if (!branch || !PROTECTED_BRANCHES.includes(branch)) allow();

deny(
  [
    `보호 브랜치 '${branch}' 에서는 저장소 내 파일을 직접 수정할 수 없습니다.`,
    '',
    'CLAUDE.md「코드 작업 절차」를 따르세요:',
    '  1) notion-ticket 규칙대로 새 티켓 번호를 먼저 채번한다 (BE-XXX).',
    '  2) `git switch -c BE-XXX-<요약-slug>` 로 작업 브랜치를 만든다.',
    '  3) 그 작업 브랜치에서 이 수정을 다시 시도한다.',
  ].join('\n'),
);

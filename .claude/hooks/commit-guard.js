/**
 * PreToolUse 훅 — 커밋 가드 (테스트 동반 + lint/build/test 게이트)
 *
 * Bash 도구 호출 직전에 실행. command 가 `git commit` 을 포함하지 않으면 통과.
 * 포함하면 아래 순서로 검사:
 *
 *   1. 스테이지된 변경에 `src/**\/*.ts` 가 있고 spec 변경이 없으면 거부.
 *      (테스트 동반 필수 규칙)
 *   2. **staged 된 .ts 파일에 한해** eslint — 실패 시 거부.
 *      (lint-staged 패턴 — 기존 코드의 lint 부채에 막히지 않게 함)
 *   3. pnpm build — TS 컴파일 전체. 실패 시 거부.
 *   4. pnpm test --passWithNoTests — 단위 테스트 전체. 실패 시 거부.
 *
 * 통과 시 출력 없이 종료 (= 허용).
 *
 * 명령 식별:
 *   - `git commit ...` 형태를 정규식으로 잡되, `--amend` 도 동일하게 검사.
 *   - 쉘 변수 치환·`&&` 체이닝·heredoc 도 포함되므로 단순 substring 으로 잡고
 *     단어 경계만 확인한다.
 *   - `--no-verify` 가 들어있으면 별도로 거부하지 않는다 — 사용자가 명시적으로
 *     수동 우회한 케이스로 본다 (Claude 가 단독 판단으로 사용해선 안 됨).
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');

const SRC_TS_RE = /^src\/.*\.ts$/;
const SPEC_RE = /\.spec\.ts$|\.e2e-spec\.ts$/;
const COMMIT_RE = /\bgit\s+commit\b/;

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

function note(msg) {
  process.stderr.write(msg + '\n');
}

/**
 * 검증용 pnpm 스크립트 실행. 실패 시 마지막 80줄 stderr+stdout 을 사유에 포함.
 */
function runVerify(label, args, cwd) {
  note(`[commit-guard] ${label} 실행…`);
  const r = spawnSync('pnpm', args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, CI: '1' },
  });
  if (r.status === 0) {
    note(`[commit-guard] ${label} 통과`);
    return null;
  }
  const out = (r.stdout || '') + (r.stderr || '');
  const tail = out.split('\n').slice(-80).join('\n');
  return `${label} 실패:\n${tail}`;
}

// --- 입력 파싱 ----------------------------------------------------------
let payload = {};
try {
  payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
} catch {
  allow();
}

const command = (payload.tool_input && payload.tool_input.command) || '';
if (!COMMIT_RE.test(command)) allow();

// --- git 저장소 확인 ----------------------------------------------------
const repoRoot = sh('git rev-parse --show-toplevel');
if (!repoRoot) allow();

// --- 스테이지된 파일 목록 -----------------------------------------------
//   commit -a 를 위해 unstaged 도 포함 가능하나, 1차 구현은 staged 만 검사.
const stagedRaw = sh('git diff --cached --name-only --diff-filter=ACMR');
const staged = stagedRaw ? stagedRaw.split('\n').filter(Boolean) : [];

// --- 1. 테스트 동반 검사 ------------------------------------------------
const srcChanged = staged.filter((p) => SRC_TS_RE.test(p) && !SPEC_RE.test(p));
const specChanged = staged.filter((p) => SPEC_RE.test(p));

if (srcChanged.length > 0 && specChanged.length === 0) {
  deny(
    [
      'src 변경에 테스트(*.spec.ts / *.e2e-spec.ts) 변경이 동반되지 않았습니다.',
      '',
      '변경된 src 파일:',
      ...srcChanged.map((p) => `  - ${p}`),
      '',
      '관련 테스트를 작성·갱신해 같은 커밋에 포함하세요.',
      '진짜 테스트가 불필요한 경우(타입 정의만 등)에도 의식적으로 spec 을 추가해',
      '회귀를 가둬두는 게 이 프로젝트의 정책입니다.',
    ].join('\n'),
  );
}

// --- 2. lint (staged .ts 파일만) -----------------------------------------
const stagedTs = staged.filter((p) => p.endsWith('.ts'));
if (stagedTs.length > 0) {
  note(`[commit-guard] eslint (staged ${stagedTs.length}개) 실행…`);
  const r = spawnSync(
    'pnpm',
    ['exec', 'eslint', '--no-warn-ignored', ...stagedTs],
    { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, CI: '1' } },
  );
  if (r.status !== 0) {
    const out = (r.stdout || '') + (r.stderr || '');
    const tail = out.split('\n').slice(-80).join('\n');
    deny(`eslint (staged) 실패:\n${tail}`);
  }
  note('[commit-guard] eslint (staged) 통과');
}

// --- 3~4. build / test 게이트 (전체) ------------------------------------
const stages = [
  { label: 'pnpm build', args: ['build'] },
  { label: 'pnpm test', args: ['test', '--passWithNoTests'] },
];

for (const s of stages) {
  const err = runVerify(s.label, s.args, repoRoot);
  if (err) deny(err);
}

allow();

/**
 * UserPromptSubmit 훅 — 노션 티켓 기록 리마인더
 *
 * 사용자가 메시지를 보낼 때마다 Claude Code 하네스가 이 스크립트를 실행한다.
 * 출력한 JSON의 additionalContext 가 Claude의 입력에 자동으로 주입되어,
 * Claude가 작업 완료 후 Notion MCP로 티켓을 만들도록 매번 상기시킨다.
 *
 * 참고: 훅은 셸 스크립트라 노션 API를 직접 호출하지 않는다.
 *       실제 티켓 생성은 Claude가 Notion MCP 도구로 수행한다.
 */

const reminder = [
  '[자동 리마인더 — 노션 티켓 기록]',
  '이번 사용자 요청에 대한 작업을 모두 마친 뒤, `notion-ticket` 스킬을 호출해 작업 티켓을 1건 생성하라.',
  '- `notion-ticket` 스킬에 티켓 형식·DB 위치·번호 채번 규칙·속성 값 서식이 모두 정의돼 있다.',
  '- 코드·파일 변경이 없는 단순 질문/조회 요청은 티켓 생성을 생략해도 된다.',
  '- 티켓 생성 후 사용자에게 티켓 링크를 알려준다.',
].join('\n');

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'UserPromptSubmit',
      additionalContext: reminder,
    },
  }),
);

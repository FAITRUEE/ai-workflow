# 팀원이 AI(Claude · Copilot)로 이 노션을 읽게 하기

2026-10-27 머신러닝 프로젝트에서 실제로 깔아 본 절차. 결론부터: **게스트는 OAuth 방식으로 못 붙는다.
내부 통합 토큰을 써야 한다.**

## 왜 토큰이어야 하나

노션 공식 문서(developers.notion.com/guides/mcp)에 "Only workspace members can connect Notion MCP"라고
적혀 있다. 게스트가 연결을 시도하면 인증이 거부된다. **플랜을 올려도 안 되는 멤버십 규칙**이다.

멤버로 올리면 각자 붙을 수 있지만 무료 플랜은 멤버 2명 이상이면 블록 수 제한이 걸리고,
Plus는 멤버당 월 ₩14,000이다. 교육 무료 Plus는 1인 워크스페이스 한정이라 팀에는 못 쓴다.

내부 통합 토큰은 사람이 아니라 **봇의 권한**이라 멤버십과 무관하다. 토큰 받은 사람은
게스트든 계정이 없든 통합에 연결된 페이지를 읽고 쓴다.

| | OAuth (호스티드 MCP) | 내부 통합 토큰 |
|---|---|---|
| 게스트 | ❌ | ⭕ |
| 보이는 범위 | 그 사람 권한대로 | 통합에 연결된 페이지 |
| 누가 만드나 | 각자 | 워크스페이스 소유자만 (무료 플랜은 소유자 고정) |

## 절차 (소유자가 한다)

1. `notion.so/profile/integrations` → ＋ 새 API 통합
   - 이름은 **팀/조직 이름**으로. 이 이름이 노션 편집 기록에 찍힌다.
   - 연결된 워크스페이스를 반드시 확인한다. 다른 사람 워크스페이스가 목록에 같이 뜬다.
2. 권한은 **콘텐츠 읽기 · 업데이트 · 삽입** 세 개.
   - 댓글은 안 쓰면 끈다.
   - **사용자 정보 읽기**는 선택이다. 켜면 담당자(people) 속성을 Claude가 지정할 수 있지만,
     토큰 가진 사람이 `/v1/users`로 팀원 이메일을 조회할 수 있다. 트레이드오프를 사용자에게 말하고 고르게 한다.
3. **「프로젝트 홈」 한 곳만 연결한다.** 하위 문서·DB는 상속된다.
   - 페이지 ··· → 연결(Connections) → 통합 선택, 또는 통합 설정의 액세스(Access) 탭.
   - **이 단계를 빼먹으면 토큰은 멀쩡한데 아무것도 안 읽힌다.** AI 쪽 연결 목록(`claude mcp list` 등)에는 Connected로
     떠서 제일 헷갈린다. 반드시 아래 검증을 돌린다.
4. `scripts/verify_notion_integration.py`로 확인한다.
5. 토큰은 DM으로 배포한다. 공개 채널에 평문으로 올리면 나중에 채널을 나간 사람도 계속 쓴다.
6. Claude Code나 Codex를 쓰는 팀원은 `team-collab` 스킬로 붙이는 것이 가장 쉽다. 아래는 직접 붙일 때의 명령이다 (Node.js가 있어야 `npx`가 돈다).
   - **Claude Code** — 윈도우 `claude mcp add notion --scope user --env NOTION_TOKEN=받은토큰 -- cmd /c npx -y @notionhq/notion-mcp-server`
     · 맥 · 리눅스 `claude mcp add notion --scope user --env NOTION_TOKEN=받은토큰 -- npx -y @notionhq/notion-mcp-server`
   - **GitHub Copilot CLI** — `copilot mcp add notion --env NOTION_TOKEN=받은토큰 -- npx -y @notionhq/notion-mcp-server`
     (설정은 `~/.copilot/mcp-config.json`에 저장된다)
   - **VS Code의 Copilot** — 저장소에 `.vscode/mcp.json`을 두면 팀원 모두 같은 설정을 쓴다. 토큰은 파일에 적지 않고 열 때 묻게 한다.
     ```json
     {
       "inputs": [{ "type": "promptString", "id": "notion_token", "description": "노션 토큰", "password": true }],
       "servers": {
         "notion": {
           "command": "npx",
           "args": ["-y", "@notionhq/notion-mcp-server"],
           "env": { "NOTION_TOKEN": "${input:notion_token}" }
         }
       }
     }
     ```
   - 어느 AI로 붙였든 연결 확인은 아래 검증 스크립트로 한다. 연결 목록에 Connected로 떠도 문서가 0건일 수 있다.
7. **토큰이 새어 나가면 바로 새로 발급한다.** 통합 설정에서 「새로 고침(Refresh)」을 누르면 새 토큰이 나오고 예전 토큰은 못 쓰게 된다.
   팀원 모두 새 토큰으로 다시 등록해야 한다.
8. **프로젝트가 끝나면 통합을 삭제한다.** 그러면 모두의 연결이 끊긴다.

## 검증

```bash
python <skill>/scripts/verify_notion_integration.py <토큰파일경로> [홈페이지ID]
```

토큰은 채팅에 붙이게 하지 말고 파일에 저장하게 한다. 저장 위치는 **스크래치패드**(세션 임시 폴더).
프로젝트 폴더가 git 저장소 안에 있으면 토큰 파일이 커밋될 수 있다.

쓰기까지 확인하려면 `--write <할일보드DB_ID>`를 붙인다. 테스트 카드를 만들었다 바로 휴지통에 넣는다.
실제로 보드에 카드가 잠깐 생기는 일이라 **사용자에게 먼저 물어보고** 돌린다.

## 알려줄 것

- 편집 이력이 전부 통합 이름으로 찍혀서 **누가 썼는지 구분이 안 된다.**
  일지·실험 기록의 담당 칸은 본인 이름으로 직접 채우라고 공지에 넣는다.
- 통합에 연결한 페이지는 토큰 가진 전원이 읽고 쓴다. **권한 분리가 안 된다.**
- `@notionhq/notion-mcp-server`의 README에는 더 이상 유지보수하지 않으며 Remote MCP(OAuth)를
  권장한다고 적혀 있다. 동작은 한다. 짧은 프로젝트면 괜찮다고 보되, 사용자에게 사실은 말한다.

## 노션에도 페이지로 남긴다

슬랙 공지만 하면 스크롤에 묻히고, 나중에 합류한 사람은 못 찾는다. 같은 내용을 **홈 아래 페이지**로도
만들어 둔다(「Claude 노션 연결 (선택)」). 팀원 안내 페이지의 '일하는 방식' 끝과 '첫날 전 체크리스트'에서
링크를 걸어 두면 처음 온 사람이 알아서 찾아간다. 체크리스트에는 `(선택)`을 붙인다 — 개발을 모르는 팀원이
필수로 오해하면 첫날부터 막힌다.

**토큰은 그 페이지에도 적지 않는다.** 페이지를 공개하거나 복제하면 토큰도 함께 나가고, 토큰 하나로 연결된 문서를 전부
읽고 고칠 수 있다. 페이지에는 "토큰은 팀장에게 DM으로 받기"라고만 적는다.

## 슬랙 공지 틀

`references/slack-notice.md`에 전체 문구가 있다. 핵심은 네 토막이다 —
왜 하는지 / 토큰은 DM으로 / 1·2·3단계 명령어 / 막혔을 때.
자주 나오는 질문 두 개를 미리 넣어 둔다: 윈도우 `spawn npx ENOENT`(= `cmd /c` 빠뜨림),
"연결은 됐는데 문서가 안 읽힌다"(= 새 세션을 안 열었거나 페이지 연결이 안 된 것).

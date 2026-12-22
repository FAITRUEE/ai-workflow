# 슬랙 공지 틀

`<>` 안을 프로젝트에 맞게 바꾼다. 토큰은 **본문에 넣지 말고** DM으로 보낸다.

---

📌 노션 문서를 Claude가 직접 읽게 하는 설정법 공유합니다.  @everyone

[이걸 왜 하냐면]
프로젝트 홈에 연결을 걸어뒀습니다. 이제 Claude한테
"노션에서 <문서이름> 읽고 ~해줘" 하면 바로 읽어옵니다.
문서 내용 복붙해서 넣어줄 필요가 없어집니다.

읽고 쓸 수 있는 문서:
<문서 목록>
+ <DB 목록>

[준비물]
토큰은 제가 DM으로 보내드립니다.
⚠️ 채널이나 깃허브에 다시 붙여넣지 마세요. 토큰 하나로 위 문서 전부 열립니다.


■ 1단계 — Node.js 설치 (안 깔린 사람만)

nodejs.org 접속 → LTS 버튼 눌러서 설치
터미널(맥) 또는 PowerShell(윈도우)에서 아래 입력:

   node -v

버전 숫자가 뜨면 성공입니다. 이미 깔려있으면 넘어가세요.


■ 2단계 — 명령어 한 줄 실행

아래에서 본인이 쓰는 AI · OS 것만 복사해서 터미널에 붙여넣으세요.
'받은토큰' 자리에 DM으로 받은 토큰을 그대로 붙여넣으면 됩니다.

Claude Code — 윈도우:
   claude mcp add notion --scope user --env NOTION_TOKEN=받은토큰 -- cmd /c npx -y @notionhq/notion-mcp-server

Claude Code — 맥 · 리눅스:
   claude mcp add notion --scope user --env NOTION_TOKEN=받은토큰 -- npx -y @notionhq/notion-mcp-server

GitHub Copilot CLI (OS 공통):
   copilot mcp add notion --env NOTION_TOKEN=받은토큰 -- npx -y @notionhq/notion-mcp-server

VS Code의 Copilot:
   저장소에 들어 있는 .vscode/mcp.json을 열고 위쪽 「Start」를 누르면 토큰을 묻습니다.
   (저장소에 이 파일이 없으면 저에게 말해 주세요)


■ 3단계 — 확인

Claude Code는  claude mcp list  에서  notion: ... - ✅ Connected  가 보이면 끝입니다.
Copilot은 채팅 창의 도구 목록에 notion이 보이면 됩니다.

AI를 새 창(새 세션)으로 열고 "노션에서 <문서이름> 찾아줘" 해보세요.
※ 이미 열려있던 세션에는 안 붙습니다. 꼭 새로 여세요.


■ 두 가지만 지켜주세요

1) 일일진행일지 · 실험 기록에 '담당' 칸은 본인 이름으로 직접 채워주세요.
   이 방식은 전원이 같은 봇 권한으로 붙어서, 노션 편집 기록에는
   누가 썼는지 안 남습니다.

2) 문서를 고치면 버전을 올리고 맨 아래 「변경 이력」에
   날짜 · 작성자 · 수정 사항을 한 줄 남겨주세요. (v0.1 → v0.2)


─────────────────────────────
여기까지가 전부입니다. 아래는 막혔을 때만 보세요.
─────────────────────────────

● "spawn npx ENOENT" 에러가 난다 (윈도우)
  → cmd /c 를 빼먹은 경우입니다. 2단계 명령어를 그대로 쓰세요.

● 데스크톱 채팅 앱에서도 쓰고 싶다
  → 설정 → 개발자 → 설정 편집 → claude_desktop_config.json 열고
    맨 앞 { 바로 다음에 아래를 넣으세요.

    "mcpServers": {
      "notion": {
        "command": "cmd",
        "args": ["/c", "npx", "-y", "@notionhq/notion-mcp-server"],
        "env": { "NOTION_TOKEN": "받은토큰" }
      }
    },

    맥은 "command": "npx" / "args": ["-y", "@notionhq/notion-mcp-server"] 로 바꾸세요.

● 설정을 저장했는데 자꾸 사라진다
  → 앱이 켜진 상태로 고치면 앱이 덮어씁니다. 완전 종료 → 수정 → 실행 순서로 하세요.

● 연결은 됐는데 특정 문서가 안 읽힌다
  → 그 페이지에 연결이 안 걸린 겁니다. 저한테 페이지 이름 알려주세요.

안 되면 저한테 DM 주세요.

[← README로](../README.md)

# 설치

| 쓰는 도구 | 추천 방법 |
|---|---|
| Claude Code | [플러그인으로 전부 설치](#claude-code) |
| GitHub Copilot | [`gh skill`로 골라 설치](#github-copilot) |
| Codex, 또는 스킬 하나만 | [`npx` 한 줄](#한-줄로-하나만-설치-claude-code--codex) |

## Claude Code

두 줄이면 스킬이 모두 설치됩니다.

```text
/plugin marketplace add FAITRUEE/ai-workflow
/plugin install ai-workflow@ai-workflow
```

## GitHub Copilot

GitHub CLI(2.90 이상)의 `gh skill`로 설치합니다. 저장소를 고르면 스킬 목록이 나옵니다.

```bash
gh skill preview FAITRUEE/ai-workflow assumption-check   # 설치 전에 내용 보기
gh skill install FAITRUEE/ai-workflow                    # 목록에서 골라 설치
gh skill install FAITRUEE/ai-workflow assumption-check   # 하나만 바로 설치
```

## 한 줄로 하나만 설치 (Claude Code · Codex)

[Node.js](https://nodejs.org) 18 이상과 [git](https://git-scm.com)이 있으면 터미널에서 스킬 하나를 바로 넣습니다. 다시 실행하면 최신 내용으로 바뀝니다.

```bash
npx -y github:FAITRUEE/ai-workflow team-collab
```

팀 프로젝트에 합류했다면 이것부터입니다. 상황별로 뭐라고 말하면 되는지는 **[team-collab 사용법](../skills/team-collab/README.md)** 에 있습니다.

설치가 끝나면 **평소 말투로 부탁하기만 하면** 맞는 스킬이 알아서 켜집니다.<br>
(예: *"이거 진짜 되는 거 맞아? 확인해 봐"*)

## 업데이트

```text
/plugin marketplace update ai-workflow      # Claude Code
gh skill update --all                       # GitHub Copilot
```

## 삭제

```text
/plugin uninstall ai-workflow@ai-workflow   # Claude Code
/skills remove assumption-check             # GitHub Copilot CLI
```

## 폴더에 직접 넣어 쓰기

필요한 스킬 폴더만 복사합니다. 넣는 곳은 쓰는 도구에 따라 다릅니다.

```bash
git clone https://github.com/FAITRUEE/ai-workflow.git
cp -r ai-workflow/skills/assumption-check ~/.claude/skills/    # Claude Code, 모든 프로젝트
cp -r ai-workflow/skills/assumption-check ~/.copilot/skills/   # GitHub Copilot, 모든 프로젝트
cp -r ai-workflow/skills/assumption-check .github/skills/      # Copilot, 이 저장소에서만 (팀원 모두에게 적용)
```

`.claude/skills/`에 넣어 두면 Claude Code와 Copilot이 둘 다 읽습니다.

## 필요한 것

- Claude Code, 또는 GitHub Copilot(CLI · 클라우드 에이전트 · VS Code)
- 스크립트가 든 스킬만 Python 3
  - `oof-error-analysis` → `numpy` · `pandas`
  - `notion-team-hub` · `workspace-cleanup` → 표준 라이브러리만 (추가 설치 없음)
- `team-collab`과 `npx` 설치는 Node.js 18 이상

## 설치 전에 볼 것

- 스킬은 AI에게 일하는 방식을 알려 주는 문서이고, 일부는 **스크립트를 실행합니다.**<br>
  설치 전에 `scripts/`를 한 번 읽어 보세요.
- `verify_notion_integration.py`는 노션 토큰을 **명령줄이 아니라 파일 경로로** 받습니다.<br>
  - 토큰 파일은 git 저장소 밖에 두세요.
  - 쓰기 확인(`--write`)은 보드에 테스트 카드를 잠깐 만들었다 지우는 **실제 변경**입니다.

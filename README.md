<p align="center">
  <img src="docs/images/banner.svg" alt="혼자 잘 쓰던 AI를, 모두가 쓰는 방식으로. AI에게 맡기고, 직접 재 보고, 확인한 것만 남깁니다." width="100%">
</p>

<p align="center">
  <a href="https://faitruee.github.io/ai-workflow/"><img src="docs/images/btn-site.svg" alt="소개 페이지 보기" height="40"></a>
  <a href="docs/install.md"><img src="docs/images/btn-install.svg" alt="설치" height="40"></a>
  <a href="docs/skills.md"><img src="docs/images/btn-skills.svg" alt="스킬 자세히" height="40"></a>
  <a href="docs/how-i-work.md"><img src="docs/images/btn-how.svg" alt="일하는 방식" height="40"></a>
</p>

<br>

AI는 코드를 빨리 써 줍니다. 그만큼 **확인하지 않은 예상이 사실처럼 적히기도 쉽습니다.**<br>
이 저장소는 프로젝트에서 그 문제를 겪으며 굳힌 규칙을, AI가 매번 따르도록 옮긴 **스킬 15종과 양식 2종**입니다.

## 우리 팀의 협업 방식을, 다른 팀도 한 줄로 설치하게

<img src="docs/images/journey.svg" alt="1. 해커톤에서 같은 기능을 두 사람이 만드는 일이 두 번 생겼다. 2. 5인 팀 프로젝트 첫날 팀원 4명에게 스킬로 나눴다. 3. 우리 팀 전용 내용을 빼고 어느 팀이나 한 줄로 설치하게 공개했다." width="100%">

```bash
npx -y github:FAITRUEE/ai-workflow team-collab
```

*"프로젝트 세팅해줘"* 로 한 번 연결해 두고 *"작업 시작하자"* 라고 하면, AI가 **슬랙 · 노션 · GitHub에서 팀원이 한 일을 먼저 읽고** 팀 규칙대로 일합니다.

<a href="skills/team-collab/README.md"><img src="docs/images/team-day-top.jpg" alt="우리 팀은 이렇게 일해요. 읽기, 알리기, 만들기, 기록하기, 정리하기 다섯 단계와 단계마다 AI에게 하는 말" width="100%"></a>

<p align="center"><a href="skills/team-collab/README.md"><b>전체 그림과 사용법 보기 →</b></a></p>

<details>
<summary><b>슬랙에 공유한 글 보기</b> (2026.12.22, 이름과 사진은 바꿈)</summary>

<br>

<a href="docs/shots/slack-share.png"><img src="docs/shots/slack-share.png" alt="슬랙에 올린 '저의 팀 협업 노하우 쉐어드립니다' 글. 팀장이 팀 공간을 만드는 방법, 팀원이 AI를 연결하는 방법, 평소에 하는 말을 정리했다." width="100%"></a>

</details>

## AI가 "됐다"고 한 것, 직접 확인해 보니

<img src="docs/images/proof.svg" alt="캐시를 쓰면 배포가 42초 빨라진다고 믿었지만 20초 느려졌다. 노션 명세가 코드와 맞는다고 믿었지만 문서 4개가 모두 낡았다. 권한 문제로 403이 난다고 믿었지만 한글이 깨진 것이었다." width="100%">

<sub>모두 실제 프로젝트 기록입니다. 배포 시간은 구간마다 한 번씩 잰 값입니다. → [어떤 프로젝트였는지 보기](docs/how-i-work.md#프로젝트에서-실제로-한-것)</sub>

## 설치

Claude Code에서 두 줄이면 됩니다.

```text
/plugin marketplace add FAITRUEE/ai-workflow
/plugin install ai-workflow@ai-workflow
```

그다음엔 평소 말투로 부탁하면 됩니다. 예: *"이거 진짜 되는 거 맞아? 확인해 봐"*

**GitHub Copilot · Codex를 쓰거나 스킬 하나만 필요하면** → [설치 안내](docs/install.md)

## 스킬 15종

다 볼 필요는 없습니다. 지금 상황에 맞는 것부터 고르세요.

<img src="docs/images/group-verify.svg" alt="확인·검증" width="100%">

<table>
  <tr><th width="300" align="left">이럴 때</th><th width="210" align="left">스킬</th><th width="380" align="left">하는 일</th></tr>
  <tr><td>AI가 "됐다"는데 불안할 때</td><td><a href="docs/skills.md#assumption-check"><code>assumption-check</code></a></td><td>실제로 돌려 보고, 틀린 이유까지 적기</td></tr>
  <tr><td>백엔드를 고친 뒤</td><td><a href="docs/skills.md#api-verify"><code>api-verify</code></a></td><td>서버를 띄워 사용자 순서대로 API 호출</td></tr>
  <tr><td>문서가 지금 코드와 맞는지 모를 때</td><td><a href="docs/skills.md#doc-drift-check"><code>doc-drift-check</code></a></td><td>문서를 코드와 한 줄씩 대조</td></tr>
  <tr><td>분류 모델 점수가 안 오를 때</td><td><a href="docs/skills.md#oof-error-analysis"><code>oof-error-analysis</code></a></td><td>틀린 행을 구간 · 피처별로 분석</td></tr>
</table>

<img src="docs/images/group-setup.svg" alt="팀 처음 만들 때" width="100%">

<table>
  <tr><th width="300" align="left">이럴 때</th><th width="210" align="left">스킬</th><th width="380" align="left">하는 일</th></tr>
  <tr><td>팀 저장소를 처음 만들 때</td><td><a href="docs/skills.md#github-team-setup"><code>github-team-setup</code></a></td><td>PR 템플릿 · 자동 라벨 · 브랜치 규칙 세팅</td></tr>
  <tr><td>팀 슬랙을 처음 만들 때</td><td><a href="docs/skills.md#team-slack-setup"><code>team-slack-setup</code></a></td><td>채널 구성과 고정 글 세팅</td></tr>
  <tr><td>팀 노션을 처음 만들 때</td><td><a href="docs/skills.md#notion-team-hub"><code>notion-team-hub</code></a></td><td>문서 · 칸반 세팅, 게스트 팀원 AI 연결</td></tr>
</table>

<img src="docs/images/group-work.svg" alt="팀에서 일할 때" width="100%">

<table>
  <tr><th width="300" align="left">이럴 때</th><th width="210" align="left">스킬</th><th width="380" align="left">하는 일</th></tr>
  <tr><td>이미 있는 팀에 합류할 때</td><td><a href="docs/skills.md#team-collab"><code>team-collab</code></a></td><td>노션 · 슬랙 · GitHub에 내 AI를 연결</td></tr>
  <tr><td>슬랙에 올릴 글의 초안만 필요할 때</td><td><a href="docs/skills.md#slack-worklog"><code>slack-worklog</code></a></td><td>작업 시작 · 정리 초안 쓰기 (전송은 사람이)</td></tr>
  <tr><td>md 원고를 노션에 옮길 때</td><td><a href="docs/skills.md#notion-publish"><code>notion-publish</code></a></td><td>노션 현재 내용과 합쳐 반영</td></tr>
  <tr><td>PR을 합쳐도 되는지 모를 때</td><td><a href="docs/skills.md#pr-merge-check"><code>pr-merge-check</code></a></td><td>충돌 · CI · 리뷰 확인, 허락받고 병합</td></tr>
</table>

<img src="docs/images/group-record.svg" alt="기록·정리" width="100%">

<table>
  <tr><th width="300" align="left">이럴 때</th><th width="210" align="left">스킬</th><th width="380" align="left">하는 일</th></tr>
  <tr><td>팀 프로젝트를 서류에 쓸 때</td><td><a href="docs/skills.md#contribution-audit"><code>contribution-audit</code></a></td><td>커밋 기록으로 내가 한 것만 정리</td></tr>
  <tr><td>저장소를 남에게 보여 줄 때</td><td><a href="docs/skills.md#repo-showcase"><code>repo-showcase</code></a></td><td>데모 점검, 화면 캡처, README 정리</td></tr>
  <tr><td>발표가 코앞일 때</td><td><a href="docs/skills.md#presentation-review"><code>presentation-review</code></a></td><td>처음 듣는 사람 눈으로 장마다 점검</td></tr>
  <tr><td>파일과 문서가 쌓였을 때</td><td><a href="docs/skills.md#workspace-cleanup"><code>workspace-cleanup</code></a></td><td>필요 없는 파일과 겹친 문서 정리</td></tr>
</table>

## 저장소 구조

```text
skills/       스킬 15종. 폴더마다 SKILL.md 하나
templates/    복사해 쓰는 양식 (CLAUDE.md · COLLAB.md)
docs/         설치 · 스킬 · 일하는 방식 문서와 소개 페이지
```

나머지 `.claude-plugin/` · `bin.mjs` · `package.json`은 설치에 쓰는 파일입니다.

## 알아 둘 것

- 일부 스킬은 스크립트를 실행합니다. 설치 전에 [주의할 점](docs/install.md#설치-전에-볼-것)을 읽어 보세요.
- 제가 겪은 상황에 맞춘 스킬이라 한계가 있습니다. → [아직 못 하는 것](docs/skills.md#아직-못-하는-것)
- 새 스킬 PR은 받지 않습니다. 써 보고 막힌 점은 [이슈](https://github.com/FAITRUEE/ai-workflow/issues)로 남겨 주세요.

[MIT License](LICENSE)

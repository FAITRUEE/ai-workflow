# GitHub

먼저 `git remote -v`의 저장소가 설정 파일에 있는지 본다. 없으면 이 규칙을 적용하지 않는다.

저장소마다 무엇을 올리는지, 규칙 원문이 어디인지는 설정 파일의 「GitHub」에 있다. 저장소의 `CONTRIBUTING.md`와 `AGENTS.md`도 읽는다. 아래에서 `조직/저장소`는 설정 파일의 값으로 바꿔 쓴다.

## 팀원 작업 확인

작업 시작 전에 설정 파일의 저장소를 모두 본다.

```
gh pr list -R 조직/저장소 --state all --limit 50 --json number,title,author,state,updatedAt,url
```

내 작업과 이어지는 PR은 `gh pr view 번호 -R 저장소 --comments`로 내용까지 읽는다. 내 PR에 달린 리뷰도 본다. `gh`가 어떤 이유로든 안 되면(없음, 로그인 안 됨, 403) git만으로도 읽을 수 있다. 저장소를 받아 둔 폴더에서 한 줄씩 실행한다.

```
git fetch origin
git log origin/main --since="3 days ago" --format="%ad %an %s" --date=short
git branch -r --sort=-committerdate --format="%(committerdate:short) %(authorname) %(refname:short)"
```

첫 목록은 `main`에 들어간 작업이고(squash 병합이면 제목 끝에 PR 번호가 있다), 둘째 목록에서 `main`이 아닌 브랜치는 진행 중인 작업이다. 리뷰와 댓글은 이 방법으로 안 보이니 "확인 못 함"이라고 알리고, `https://github.com/조직/저장소/pulls`를 본인에게 준다.

## PR 나누기

PR 하나에는 한 가지 일만 담는다. 설정 파일에 나누는 기준이 있으면 그것을 따른다.

- 데이터와 모델: 전처리 하나마다, 실험 하나마다 PR을 따로 올린다. 날씨 전처리와 축제 목록 정리는 PR 2개다. LightGBM 실험과 TFT 실험도 PR 2개다. 어느 코드가 어느 결과를 냈는지 나중에 찾을 수 있어야 하기 때문이다.
- 여러 실험이 같이 쓰는 코드는 먼저 별도 PR로 올린다.
- 서비스: 화면이나 API 기능 하나마다 PR 하나.
- 이미 한 브랜치에 섞였으면 나누는 방법을 먼저 보여 주고 확인받는다. 섞인 브랜치는 그대로 두고, `main`에서 새 브랜치를 따서 `git restore --source=섞인브랜치 -- 파일`로 필요한 파일만 가져온다.
- 아직 병합 안 된 전처리에 기대는 실험이면 전처리 PR을 먼저 병합하고, 실험 브랜치를 최신 `main`에서 만든다. 급하면 PR 본문에 "#번호 다음에 병합"이라고 적는다.

## 이름

팀 규칙이나 최근 PR 제목의 방식이 있으면 따른다. 없으면 이렇게 쓴다.

PR 제목은 `말머리: 무엇을 했는지`다. 소문자로 쓰고 콜론 뒤에 한 칸 띄운다. 커밋 메시지도 같은 형식이다.

| 말머리 | 언제 | 예 |
|---|---|---|
| `feat` | 기능, 전처리, 실험 추가 | `feat(실험): LightGBM 일 단위 매출 예측` |
| `fix` | 버그 수정 | `fix: 결제 금액 합계 오류 수정` |
| `docs` | 문서만 수정 | `docs: 실행 방법 추가` |
| `refactor` | 동작은 그대로, 코드 정리 | `refactor: 전처리 함수 분리` |
| `test` | 테스트 추가 · 수정 | `test: 매출 집계 테스트 추가` |
| `chore` | 설정, 패키지 등 | `chore: 패키지 버전 고정` |

브랜치는 `말머리/영문-짧은-설명`이다. 예: `feat/weather-preprocess`, `feat/exp-lightgbm-daily`

## 순서

1. `git status`를 본다. 저장하지 않은 변경이 있으면 본인에게 먼저 알린다.
2. `git switch main`, `git pull`, `git switch -c 브랜치이름`을 한 줄씩 차례로 실행한다. 윈도우 기본 PowerShell에서는 `&&`로 이어 쓰면 오류가 난다.
3. 파일을 골라 `git add`한다. 커밋 전에 `git status`와 `git diff --staged`로 데이터, 키, 노트북 출력에 남은 데이터 행이 없는지 본다.
4. push하고 PR을 만든다. 본문은 저장소나 조직의 PR 템플릿이 있으면 채운다. 실제로 확인하지 않은 항목에는 체크하지 않는다. 연결할 이슈가 없으면 `closes #` 줄을 뺀다.
   - 전처리 PR: 입력 데이터와 출처, 처리 규칙, 결과 행 수와 결측, 결과 파일 링크
   - 실험 PR: 무엇을 비교했는지, 데이터 버전, 지표와 점수, 결론, 한계, 노션 실험 기록 링크
5. `gh pr checks`로 자동 검사가 통과했는지 본다. 제목 검사가 실패하면 `gh pr edit --title "..."`로 고친다. `gh`가 없으면 GitHub 웹에서 하는 순서를 알려 준다.
6. PR 링크를 할 일 표와 [작업정리]에 넣는다.
7. 병합은 본인이 시켰을 때만, 팀이 정한 방식으로 한다(`gh pr merge --squash` 또는 `--merge`). 승인이 필요한 팀이면 승인을 받았는지 먼저 본다. GitHub가 승인을 요구하며 막으면 우회하지 말고 본인에게 알린다.

## 하지 않는 것

- `main`에 직접 커밋하거나 push하지 않는다.
- `--admin`이나 force push로 검사를 건너뛰지 않는다.
- 원본 데이터, `.env`, API 키를 커밋하지 않는다. 공개 저장소는 한 번 올라가면 되돌리기 어렵다. `git add -f`로 `.gitignore`를 무시하지 않는다.

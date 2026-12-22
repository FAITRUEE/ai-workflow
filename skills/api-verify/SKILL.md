---
name: api-verify
description: 백엔드를 고친 뒤 "됐다"고 말하기 전에 서버를 실제로 띄우고 HTTP API를 처음부터 끝까지 호출해 확인할 때. "서버 띄워서 확인해 봐", "API 진짜 되는지 돌려 봐", "회원가입부터 끝까지 테스트", "검증해 줘" 등. Windows · macOS · Linux를 먼저 알아내 그 환경에 맞는 명령으로 띄우고, 필요한 도구가 없으면 설치 방법을 안내한다. 단위 테스트 통과만으로 끝내지 않고, 사용자가 실제로 밟는 흐름을 한 바퀴 돌린 뒤 정리까지 한다.
---

# 서버 띄워서 실제 API로 확인

단위 테스트가 통과해도 실제 서버에서는 인증 필터 · 직렬화 · 설정 때문에 다르게 동작한다.
1인 3일 프로젝트(NowWhat)에서 바뀐 것마다 이 순서로 확인했다. 프로젝트마다 2번의 칸을 채워
`.claude/skills/api-verify/`(Copilot은 `.github/skills/api-verify/`) 아래에 두면 AI가 매번 같은 방식으로 검증한다.

팀원마다 컴퓨터가 다르다. **명령을 쓰기 전에 0번으로 환경부터 확인한다.**

## 0. 환경 확인 — 무엇으로, 어디서 도는지

### 운영체제와 셸

| 확인 | 명령 | 결과 |
|---|---|---|
| macOS · Linux | `uname -s` | `Darwin` = macOS, `Linux` = 리눅스 |
| Windows PowerShell | `$PSVersionTable.PSVersion` | 값이 나오면 PowerShell |
| Windows Git Bash | `uname -s` | `MINGW64_NT-…` — 리눅스 명령을 쓰되 프로세스 종료는 Windows 방식 |

**셸에 맞는 명령만 쓴다.** PowerShell에 `&&` · `$(...)`를, Git Bash에 `Start-Process`를 섞지 않는다.

### 프로젝트 종류 → 띄우는 명령

| 저장소에 있는 파일 | 필요한 도구 | Windows | macOS · Linux |
|---|---|---|---|
| `gradlew` | JDK (`build.gradle`의 `sourceCompatibility` 버전) | `.\gradlew.bat bootRun` | `./gradlew bootRun` |
| `mvnw` | JDK | `.\mvnw.cmd spring-boot:run` | `./mvnw spring-boot:run` |
| `package.json` | Node.js (`engines` 버전) | `npm run dev` (또는 `start`) | 같음 |
| `pyproject.toml` · `requirements.txt` | Python + 가상환경 | `.venv\Scripts\activate` 뒤 `uvicorn app.main:app` | `source .venv/bin/activate` 뒤 같음 |

실제 실행 명령은 README · `package.json`의 `scripts` · 기존 CI 워크플로에 적힌 것을 먼저 따른다. 위 표는 그게 없을 때의 기본값이다.

### 도구가 있는지 — 없으면 설치 방법을 보여 주고 묻는다

```bash
java -version      # 또는 node -v / python3 --version (Windows는 python --version)
curl --version
```

없거나 버전이 다르면 **설치 명령을 보여 주고, 사용자가 좋다고 하면 실행한다.** 시스템에 설치하는 일이라 묻지 않고 하지 않는다.

| 도구 | Windows | macOS | Ubuntu · Debian |
|---|---|---|---|
| JDK 17 | `winget install EclipseAdoptium.Temurin.17.JDK` | `brew install openjdk@17` | `sudo apt install openjdk-17-jdk` |
| Node.js | `winget install OpenJS.NodeJS.LTS` | `brew install node` | `sudo apt install nodejs npm` |
| Python 3 | `winget install Python.Python.3.12` | `brew install python` | `sudo apt install python3 python3-venv` |

- macOS에서 `brew`로 JDK를 깔면 `JAVA_HOME`이 안 잡힐 수 있다 → `export JAVA_HOME=$(/usr/libexec/java_home -v 17)`.
- 여러 버전이 깔려 있으면 지금 쓰이는 버전부터 확인한다(`java -version`이 17이어도 Gradle이 다른 JDK를 잡을 수 있다 → 기동 로그의 Java 버전을 본다).

### macOS · Linux에서 자주 막히는 것

- `./gradlew: Permission denied` → `chmod +x gradlew` (Windows에서 커밋하면 실행 권한이 빠진다)
- `/usr/bin/env: 'sh\r': No such file or directory` → 줄 끝이 Windows 방식(CRLF). `sed -i 's/\r$//' gradlew` (macOS는 `sed -i '' 's/\r$//' gradlew`)
- 포트가 이미 쓰이는 중 → 아래 3번의 포트 확인으로 누가 쓰는지 보고, **내가 띄운 것이 아니면 끄지 말고 사용자에게 묻는다.**

## 1. 띄운다 — 백그라운드로, 로그와 PID를 파일로

**Windows PowerShell**
```powershell
Start-Process -FilePath ".\gradlew.bat" -ArgumentList "bootRun","--console=plain" `
  -RedirectStandardOutput "boot.log" -RedirectStandardError "boot.err.log" -NoNewWindow -PassThru |
  ForEach-Object { $_.Id } | Out-File -FilePath "boot.pid" -Encoding ascii
```

**macOS · Linux (bash · zsh)**
```bash
nohup ./gradlew bootRun --console=plain > boot.log 2>&1 &
echo $! > boot.pid
```

- 기동 완료 문구(예: `Started …Application in`, `Uvicorn running on`, `ready in`)가 로그에 뜰 때까지 기다린다. 기다리는 시간을 추측해 적지 않는다.
  ```bash
  for i in $(seq 1 60); do grep -q "Started .*Application" boot.log && break; sleep 2; done
  ```
  ```powershell
  for ($i = 0; $i -lt 60; $i++) { if (Select-String -Path boot.log -Pattern "Started .*Application" -Quiet) { break }; Start-Sleep 2 }
  ```
- DB가 메모리형이면 재시작마다 빈 상태라는 것을 기억한다. 시드 데이터가 필요하면 흐름 안에서 만든다.
- `.env`가 필요하면 `.env.example`을 보고 **값은 사용자에게 받는다.** 키를 지어내지 않는다.

## 2. 한 바퀴 돈다 (프로젝트마다 채울 칸)

> 사용자가 실제로 밟는 순서 그대로. 변경과 상관없어 보여도 매번 처음부터.

```
가입 → 로그인(토큰 받기) → 핵심 데이터 2개 이상 만들기 → 목록(정렬 · 점수 확인)
→ 설정 바꾸기 → 목록 다시(값이 바뀌는지) → 상태 바꾸기 → 기록 조회
→ AI 기능 호출(있다면) → 다른 사용자로 남의 데이터 조회(403이어야 함)
```

- **요청 본문은 JSON 파일로 보낸다** — OS와 상관없이 한글이 깨지지 않는다.
  ```bash
  curl -s -X POST http://localhost:8080/api/auth/signup \
    -H "Content-Type: application/json" --data-binary @signup.json
  ```
  PowerShell에서는 `curl`이 다른 명령의 별명일 수 있으니 `curl.exe`로 부른다.
- **권한 확인을 꼭 넣는다.** 두 번째 사용자로 첫 사용자의 데이터를 조회해 막히는지 본다.
- AI · 외부 호출 기능은 **실제로 호출이 일어나는 조건**인지 확인한다. 후보가 1개뿐이면 호출 없이 대체 동작으로 빠지는 식의 조건이 흔하다.
- 실패 시 대체 동작(폴백)이 있으면 **일부러 실패시켜서**(외부 서버를 끄거나 잘못된 주소로) 대체 동작과 로그를 본다.

## 3. 치운다 — 내가 띄운 것만

| 환경 | 종료 | 포트 확인 |
|---|---|---|
| Windows PowerShell | `taskkill /PID (Get-Content boot.pid) /T /F` | `Get-NetTCPConnection -LocalPort 8080` |
| Windows Git Bash | `taskkill //PID $(cat boot.pid) //T //F` | `netstat -ano \| grep :8080` |
| macOS · Linux | `pkill -P $(cat boot.pid); kill $(cat boot.pid)` | `lsof -i :8080` |

- Gradle · npm은 자식 프로세스로 서버를 띄운다. 부모만 끄면 포트가 남으니, 끈 뒤 **포트가 비었는지 확인한다.**
- `boot.log` · `boot.err.log` · `boot.pid` · 요청용 JSON을 지운다. 작업 트리에 남기지 않는다.

## 자주 걸린 함정

- **Windows Git Bash에서 `curl -d '...'`에 한글을 바로 넣으면 깨진다.** 서버는 JSON 해석 실패를 내고,
  오류 경로가 보안 필터에 막히면 400이 아니라 **본문 없는 403**으로 보여 권한 문제처럼 헷갈린다. → 2번처럼 파일로 보낸다.
- 증상(403)과 원인(직렬화 · DB 제약)이 다를 수 있다. **로그와 예외 경로부터** 본다.
- 예외를 삼키는 catch는 로그가 안 남아 대체 동작만 보인다. 원인을 모르면 외부 서버에 직접 요청해 본다.
- 기동 로그의 무해한 경고(예: 기본 보안 비밀번호 생성)는 실제 동작으로 확인한 뒤에만 "무해하다"고 적는다.

## 보고

어떤 환경(OS · 셸 · 런타임 버전)에서 돌렸는지 한 줄, 무엇을 호출했고 무엇이 나왔는지(상태 코드 · 핵심 값)를 표로.
확인하지 못한 경로는 "확인 못 함"으로 따로 적는다.

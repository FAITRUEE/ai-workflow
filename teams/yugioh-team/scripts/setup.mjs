// 유희왕 팀 세팅 도구 (Claude Code · Codex 공용)
//   node setup.mjs check            상태만 확인한다. 아무것도 바꾸지 않는다.
//   node setup.mjs install          이 스킬 폴더를 Claude Code · Codex의 스킬 자리에 복사한다.
//   node setup.mjs notion [토큰파일]  토큰을 확인하고 노션 MCP 서버를 등록한다. 노션 게스트도 된다.
// 토큰은 파일에서만 읽고 화면에 찍지 않는다.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const SKILL = "yugioh-team";
const OLD_SKILLS = ["yugioh-slack", "yugioh-github", "notion-connect"];
const MCP = "notion-yugioh";
const MCP_PACKAGE = "@notionhq/notion-mcp-server";
const BASE_DOC = "프로젝트 수행 계획";
const win = process.platform === "win32";
const home = homedir();
const here = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIRS = { claude: join(home, ".claude", "skills"), codex: join(home, ".agents", "skills") };
const LABEL = { claude: "Claude Code", codex: "Codex" };

// 바로 process.exit을 부르지 않고 맨 아래에서 받아 끝낸다. 윈도우에서 접속 직후 강제로 끝내면 오류가 섞여 나올 수 있다.
class Stop extends Error {}
function stop(message) {
  throw new Stop(message);
}

function run(cmd, args, timeout = 60_000) {
  const opts = { encoding: "utf8", timeout };
  const direct = spawnSync(cmd, args, opts);
  if (!win || direct.error?.code !== "ENOENT") return direct;
  // npm으로 설치한 윈도우 명령은 .cmd라서 PowerShell을 거친다. 인자는 환경 변수로 넘긴다.
  const env = { ...process.env };
  args.forEach((a, i) => (env[`YGO_ARG${i}`] = a));
  const names = args.map((_, i) => `$env:YGO_ARG${i}`).join(" ");
  const script = `if (-not (Get-Command ${cmd}.cmd -ErrorAction SilentlyContinue)) { exit 127 }; & ${cmd}.cmd ${names}; exit $LASTEXITCODE`;
  return spawnSync("powershell", ["-NoProfile", "-Command", script], { ...opts, env });
}
const ok = (r) => !r.error && r.status === 0;
const has = (cmd) => ok(run(cmd, ["--version"]));

// 노션에서 기준 문서를 제목으로 찾아본다. 되면 null, 안 되면 이유를 돌려준다.
async function notionProblem(token) {
  let res;
  try {
    res = await fetch("https://api.notion.com/v1/search", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
      body: JSON.stringify({ query: BASE_DOC, filter: { property: "object", value: "page" } }),
    });
  } catch {
    return "노션에 접속하지 못했습니다. 인터넷 연결을 확인하고, AI 도구가 인터넷 접속을 막고 있으면 허용해 주세요.";
  }
  if (res.status === 401) return "토큰이 유효하지 않습니다.";
  if (!res.ok) return `노션이 오류를 돌려줬습니다 (http ${res.status}). 잠시 뒤 다시 해 주세요.`;
  const { results = [] } = await res.json();
  const titleOf = (page) => Object.values(page.properties ?? {}).find((p) => p.type === "title")?.title.map((t) => t.plain_text).join("").trim();
  return results.some((page) => titleOf(page) === BASE_DOC) ? null : `토큰은 맞지만 「${BASE_DOC}」이 안 보입니다. 팀장에게 통합 연결을 확인해 달라고 하세요.`;
}

// 등록할 때 설정 파일에 저장된 토큰. 확인에만 쓰고 출력하지 않는다.
function savedToken(tool) {
  try {
    if (tool === "claude") return JSON.parse(readFileSync(join(process.env.CLAUDE_CONFIG_DIR ?? home, ".claude.json"), "utf8")).mcpServers?.[MCP]?.env?.NOTION_TOKEN;
    const toml = readFileSync(join(process.env.CODEX_HOME ?? join(home, ".codex"), "config.toml"), "utf8");
    const section = toml.split(/^\s*\[/m).find((part) => part.startsWith(`mcp_servers.${MCP}.env]`));
    return section?.match(/^\s*NOTION_TOKEN\s*=\s*"([^"]+)"/m)?.[1];
  } catch {
    return undefined;
  }
}

async function check() {
  const line = (good, name, note = "") => console.log(`${good ? "[됨]  " : "[할 일]"} ${name}${note ? ` - ${note}` : ""}`);
  line(true, "Node.js", process.version);
  const git = has("git");
  line(git, "git", git ? "" : "https://git-scm.com 에서 설치");
  if (git) line(ok(run("git", ["config", "--global", "user.email"])), "git 이름 · 이메일 설정");
  const gh = has("gh");
  line(gh && ok(run("gh", ["auth", "status", "--hostname", "github.com"])), "GitHub 로그인(gh)", gh ? "" : "gh 없음. 없으면 PR은 GitHub 웹에서 만든다");
  for (const tool of ["claude", "codex"]) {
    if (!has(tool)) {
      console.log(`[없음] ${LABEL[tool]} 명령 - 이 도구를 안 쓰면 넘어간다. 앱만 쓰면 setup.md의 「명령이 없을 때」를 본다`);
      continue;
    }
    const dir = SKILL_DIRS[tool];
    line(existsSync(join(dir, SKILL, "SKILL.md")), `${LABEL[tool]} 스킬`, join(dir, SKILL));
    const token = savedToken(tool);
    const problem = token ? await notionProblem(token) : "등록되지 않음";
    line(!problem, `${LABEL[tool]} 노션 연결`, problem ?? `「${BASE_DOC}」이 보임`);
    for (const old of OLD_SKILLS.filter((n) => existsSync(join(dir, n)))) console.log(`[참고] 예전 스킬이 있음: ${join(dir, old)}`);
  }
  console.log("[직접 확인] 슬랙은 AI 도구 안에서 연결을 확인한다.");
}

// cpSync는 일부 Node 버전에서 한글 경로(예: C:\\Users\\홍길동)에 문제가 있어 직접 복사한다.
function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const [a, b] = [join(from, entry.name), join(to, entry.name)];
    entry.isDirectory() ? copyDir(a, b) : copyFileSync(a, b);
  }
}

function install() {
  // 명령이 없어도 설정 폴더가 있으면 앱으로 쓰는 것이다. 둘 다 못 찾으면 양쪽에 넣어 둔다.
  const used = Object.keys(SKILL_DIRS).filter((t) => existsSync(join(home, `.${t}`)) || has(t));
  for (const tool of used.length ? used : Object.keys(SKILL_DIRS)) {
    const to = join(SKILL_DIRS[tool], SKILL);
    if (existsSync(to) && realpathSync(to) === realpathSync(here)) {
      console.log(`${LABEL[tool]}: 이미 이 폴더를 쓰고 있음`);
      continue;
    }
    // 기존 스킬을 옆으로 치워 두고 복사한다. 실패하면 되돌린다. 스킬 폴더 밖에 둬야 두 번 보이지 않는다.
    const backup = join(dirname(SKILL_DIRS[tool]), `${SKILL}.backup`);
    rmSync(backup, { recursive: true, force: true });
    const replaced = existsSync(to);
    if (replaced) renameSync(to, backup);
    try {
      copyDir(here, to);
    } catch (error) {
      rmSync(to, { recursive: true, force: true });
      if (replaced) renameSync(backup, to);
      stop(`${LABEL[tool]}: 설치하지 못했습니다. ${error.message}`);
    }
    rmSync(backup, { recursive: true, force: true });
    console.log(`${LABEL[tool]}: 설치함 ${to}`);
  }
  console.log('\n새 세션을 열고 "유희왕 세팅해줘"라고 말해 주세요.');
}

function readToken(file) {
  // 윈도우는 확장자를 숨겨서 메모장으로 만들면 .txt.txt가 되기 쉽다.
  const base = join(home, "yugioh-notion-token.txt");
  const path = (file ? [file] : [base, `${base}.txt`]).find((p) => existsSync(p));
  if (!path) stop(`토큰 파일을 찾지 못했습니다: ${file ?? base}`);
  const raw = readFileSync(path);
  const text = raw[0] === 0xff && raw[1] === 0xfe ? raw.toString("utf16le") : raw.toString("utf8");
  const token = text.replace(/^\uFEFF/, "").trim();
  // 형식을 제한해 두면 아래 명령에 넘길 때 특수문자 문제가 없다.
  if (!/^[A-Za-z0-9_-]+$/.test(token)) stop("토큰이 유효하지 않습니다: 파일에 토큰만 한 줄로 넣어 주세요.");
  return token;
}

async function notion(file) {
  const token = readToken(file);
  const tools = Object.keys(SKILL_DIRS).filter((t) => has(t));
  if (!tools.length) stop("등록하지 못했습니다: claude와 codex 명령을 찾지 못했습니다.");
  const problem = await notionProblem(token);
  if (problem) stop(problem);
  console.log(`「${BASE_DOC}」 찾기: 확인`);

  // 미리 받아 둔다. 처음 켤 때 내려받느라 시간이 초과되는 일을 막는다.
  if (!ok(run("npx", ["-y", MCP_PACKAGE, "--help"], 180_000))) stop("노션 서버를 내려받지 못했습니다. 터미널에서 npx --version이 되는지, 인터넷이 되는지 확인해 주세요.");

  const server = [...(win ? ["cmd", "/c"] : []), "npx", "-y", MCP_PACKAGE];
  const remove = { claude: ["mcp", "remove", MCP, "--scope", "user"], codex: ["mcp", "remove", MCP] };
  const add = {
    claude: ["mcp", "add", MCP, "--scope", "user", "--env", `NOTION_TOKEN=${token}`, "--", ...server],
    codex: ["mcp", "add", MCP, "--env", `NOTION_TOKEN=${token}`, "--", ...server],
  };
  let failed = false;
  for (const tool of tools) {
    run(tool, remove[tool]); // 다시 연결할 때 옛 토큰을 지운다. 없으면 그냥 실패한다.
    const added = run(tool, add[tool]);
    if (ok(added)) {
      console.log(`${LABEL[tool]}: ${MCP} 등록함`);
    } else {
      failed = true;
      const why = added.error?.message ?? `${added.stderr}${added.stdout}`;
      console.error(`${LABEL[tool]}: 등록하지 못했습니다. 전에 등록한 것이 있었다면 지워졌으니 다시 등록해야 합니다.\n${why.replaceAll(token, "(토큰)")}`);
    }
  }
  if (failed) stop("일부 도구에 등록하지 못했습니다.");
  console.log('새 세션을 열고 "노션에서 프로젝트 수행 계획 읽어줘"라고 해 보세요.');
}

const [command, arg] = process.argv.slice(2);
try {
  if (Number(process.versions.node.split(".")[0]) < 18) stop(`Node.js 18 이상이 필요합니다 (지금 ${process.version}). https://nodejs.org 에서 LTS를 설치해 주세요.`);
  if (command === "check") await check();
  else if (command === "install") install();
  else if (command === "notion") await notion(arg);
  else stop("사용법: node setup.mjs check | install | notion [토큰파일]");
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}

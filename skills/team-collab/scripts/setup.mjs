// 팀 협업 연결 도구 (Claude Code · Codex 공용)
//   node setup.mjs check  <팀설정.md>             상태만 확인한다. 아무것도 바꾸지 않는다.
//   node setup.mjs notion <팀설정.md> [토큰파일]    토큰을 확인하고 노션 MCP 서버를 등록한다. 노션 게스트도 된다.
// 토큰은 파일에서만 읽고 화면에 찍지 않는다. 설치는 저장소의 bin.mjs(npx)가 한다.
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const SKILL = "team-collab";
const MCP_PACKAGE = "@notionhq/notion-mcp-server";
const win = process.platform === "win32";
const home = homedir();
const SKILL_DIRS = { claude: join(home, ".claude", "skills"), codex: join(home, ".agents", "skills") };
const LABEL = { claude: "Claude Code", codex: "Codex" };

// 바로 process.exit을 부르지 않고 맨 아래에서 받아 끝낸다. 윈도우에서 접속 직후 강제로 끝내면 오류가 섞여 나올 수 있다.
class Stop extends Error {}
function stop(message) {
  throw new Stop(message);
}

// 팀 설정 파일 맨 위의 project · id · notion_doc을 읽는다.
let id, baseDoc, MCP, blanks;
function readTeam(file) {
  if (!file || !existsSync(file)) stop(`팀 설정 파일을 찾지 못했습니다: ${file ?? "(경로 없음)"}`);
  const text = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  blanks = text.split(/\r?\n/).flatMap((l, i) => (l.includes("○○○") ? [i + 1] : []));
  const head = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const value = (key) => head.match(new RegExp(`^${key}:[ \\t]*(.*?)[ \\t]*\\r?$`, "m"))?.[1].replace(/^(["'])(.*)\1$/, "$2");
  id = value("id") ?? "";
  // 등록 이름과 토큰 파일 이름에 쓰이므로 형식을 제한한다.
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) stop("팀 설정 파일 맨 위의 id를 영문 소문자, 숫자, -로 적어 주세요.");
  baseDoc = value("notion_doc");
  MCP = `notion-${id}`;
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
      body: JSON.stringify({ query: baseDoc, filter: { property: "object", value: "page" } }),
    });
  } catch {
    return "노션에 접속하지 못했습니다. 인터넷 연결을 확인하고, AI 도구가 인터넷 접속을 막고 있으면 허용해 주세요.";
  }
  if (res.status === 401) return "토큰이 유효하지 않습니다.";
  if (!res.ok) return `노션이 오류를 돌려줬습니다 (http ${res.status}). 잠시 뒤 다시 해 주세요.`;
  const { results = [] } = await res.json();
  const titleOf = (page) => Object.values(page.properties ?? {}).find((p) => p.type === "title")?.title.map((t) => t.plain_text).join("").trim();
  return results.some((page) => titleOf(page) === baseDoc) ? null : `토큰은 맞지만 기준 문서가 안 보입니다: 「${baseDoc}」. 설정 파일의 제목이 노션과 같은지 보고, 같으면 팀장에게 통합 연결을 확인해 달라고 하세요.`;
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
  line(!blanks.length, "팀 설정 파일", blanks.length ? `아직 ○○○가 남은 줄: ${blanks.join(", ")}` : `${id}`);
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
    if (!baseDoc) continue;
    const token = savedToken(tool);
    const problem = token ? await notionProblem(token) : "토큰으로 등록되지 않음. 커넥터로 쓰면 괜찮다";
    line(!problem, `${LABEL[tool]} 노션 연결`, problem ?? `기준 문서가 보임: ${baseDoc}`);
  }
  console.log("[직접 확인] 슬랙은 AI 도구 안에서 연결을 확인한다.");
}

function readToken(file) {
  // 윈도우는 확장자를 숨겨서 메모장으로 만들면 .txt.txt가 되기 쉽다.
  const base = join(home, `${id}-notion-token.txt`);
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
  if (!baseDoc) stop("팀 설정 파일 맨 위에 notion_doc(노션 기준 문서 제목)을 적어 주세요.");
  const token = readToken(file);
  const tools = Object.keys(SKILL_DIRS).filter((t) => has(t));
  if (!tools.length) stop("등록하지 못했습니다: claude와 codex 명령을 찾지 못했습니다.");
  const problem = await notionProblem(token);
  if (problem) stop(problem);
  console.log(`기준 문서 찾기: 확인 (${baseDoc})`);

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
  console.log(`새 세션을 열고 "노션에서 ${baseDoc} 읽어줘"라고 해 보세요.`);
}

const [command, team, tokenFile] = process.argv.slice(2);
try {
  if (Number(process.versions.node.split(".")[0]) < 18) stop(`Node.js 18 이상이 필요합니다 (지금 ${process.version}). https://nodejs.org 에서 LTS를 설치해 주세요.`);
  if (command !== "check" && command !== "notion") stop("사용법: node setup.mjs check <팀설정.md> | notion <팀설정.md> [토큰파일]");
  readTeam(team);
  if (command === "check") await check();
  else await notion(tokenFile);
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}

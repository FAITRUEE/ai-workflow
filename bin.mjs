#!/usr/bin/env node
// 스킬 설치 (Claude Code · Codex 공용): npx -y github:FAITRUEE/ai-workflow <이름>
//   <이름>이 skills/의 스킬이면 그 스킬을 넣는다. 다시 실행하면 최신 내용으로 바뀐다.
//   <이름>이 teams/의 팀이면 team-collab 스킬과 그 팀의 설정 파일을 함께 넣는다.
import { copyFileSync, existsSync, mkdirSync, readdirSync, realpathSync, renameSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const home = homedir();
const TOOLS = {
  "Claude Code": { cmd: "claude", config: ".claude", skills: join(home, ".claude", "skills") },
  Codex: { cmd: "codex", config: ".codex", skills: join(home, ".agents", "skills") },
};
const teamHome = join(home, ".team-collab");

const hasCommand = (cmd) => spawnSync(process.platform === "win32" ? "where" : "which", [cmd]).status === 0;

// cpSync는 일부 Node 버전에서 한글 경로(예: C:\\Users\\홍길동)에 문제가 있어 직접 복사한다.
function copyDir(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const [a, b] = [join(from, entry.name), join(to, entry.name)];
    entry.isDirectory() ? copyDir(a, b) : copyFileSync(a, b);
  }
}

function installSkill(name, label, skillsDir) {
  const from = join(root, "skills", name);
  const to = join(skillsDir, name);
  if (existsSync(to) && realpathSync(to) === realpathSync(from)) return console.log(`${label}: 이미 이 폴더를 쓰고 있음`);
  // 기존 스킬을 옆으로 치워 두고 복사한다. 실패하면 되돌린다. 스킬 폴더 밖에 둬야 두 번 보이지 않는다.
  const backup = join(dirname(skillsDir), `${name}.backup`);
  rmSync(backup, { recursive: true, force: true });
  const replaced = existsSync(to);
  if (replaced) renameSync(to, backup);
  try {
    copyDir(from, to);
  } catch (error) {
    rmSync(to, { recursive: true, force: true });
    if (replaced) renameSync(backup, to);
    throw error;
  }
  rmSync(backup, { recursive: true, force: true });
  console.log(`${label}: 설치함 ${to}`);
}

// 팀 이름과 같은 예전 전용 스킬이 남아 있으면 두 스킬이 함께 켜진다. 지우지 않고 옮겨 둔다.
function retireOldSkill(name, { cmd, skills }) {
  const old = join(skills, name);
  if (!existsSync(old)) return;
  const to = join(teamHome, "old", `${cmd}-${name}-${Date.now()}`);
  mkdirSync(dirname(to), { recursive: true });
  renameSync(old, to);
  console.log(`예전 스킬을 옮겨 둠: ${to}`);
}

const skills = readdirSync(join(root, "skills"));
const teams = readdirSync(join(root, "teams")).map((file) => file.replace(/\.md$/, ""));
const name = process.argv[2];
const isTeam = teams.includes(name);

if (!isTeam && !skills.includes(name)) {
  console.error(`설치할 이름을 붙여 주세요. 예: npx -y github:FAITRUEE/ai-workflow team-collab\n스킬: ${skills.join(", ")}`);
  process.exitCode = 1;
} else {
  try {
    // 명령이 없어도 설정 폴더가 있으면 앱으로 쓰는 것이다. 둘 다 못 찾으면 양쪽에 넣어 둔다.
    const all = Object.entries(TOOLS);
    const used = all.filter(([, tool]) => existsSync(join(home, tool.config)) || hasCommand(tool.cmd));
    const skill = isTeam ? "team-collab" : name;
    for (const [label, tool] of used.length ? used : all) {
      installSkill(skill, label, tool.skills);
      if (isTeam) retireOldSkill(name, tool);
    }
    if (isTeam) {
      mkdirSync(teamHome, { recursive: true });
      copyFileSync(join(root, "teams", `${name}.md`), join(teamHome, `${name}.md`));
      console.log(`팀 설정: ${join(teamHome, `${name}.md`)}`);
    }
    console.log(skill === "team-collab" ? '\n새 세션을 열고 "프로젝트 세팅해줘"라고 말해 주세요.' : "\n새 세션을 열면 쓸 수 있습니다.");
  } catch (error) {
    console.error(`설치하지 못했습니다. ${error.message}`);
    process.exitCode = 1;
  }
}

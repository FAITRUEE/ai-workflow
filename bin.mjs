#!/usr/bin/env node
// 팀 전용 스킬 설치: npx -y github:FAITRUEE/ai-workflow <스킬> [명령]
// 명령을 안 쓰면 install이다. 나머지는 teams/<스킬>/scripts/setup.mjs가 한다.
import { readdirSync } from "node:fs";

const teams = readdirSync(new URL("./teams/", import.meta.url));
const [skill, ...rest] = process.argv.slice(2);
if (teams.includes(skill)) {
  process.argv = [...process.argv.slice(0, 2), ...(rest.length ? rest : ["install"])];
  await import(`./teams/${skill}/scripts/setup.mjs`);
} else {
  console.error(`설치할 스킬 이름을 붙여 주세요: npx -y github:FAITRUEE/ai-workflow ${teams.join(" | ")}`);
  process.exitCode = 1;
}

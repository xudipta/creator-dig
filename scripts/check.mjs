// Checks skill details, versions and local links. No dependencies.
// Usage: node scripts/check.mjs [tag]   e.g. node scripts/check.mjs creator-dig-v0.3.0
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";

const errors = [];
const read = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const mainReadme = read("README.md");

const tag = process.argv[2];
if (tag && !readdirSync("plugins").some((plugin) => tag.startsWith(`${plugin}-v`)))
  errors.push(`Tag ${tag} must look like <plugin>-v<version>`);

for (const plugin of readdirSync("plugins")) {
  const root = `plugins/${plugin}`;
  const { version } = JSON.parse(read(`${root}/.claude-plugin/plugin.json`));
  const pluginReadme = read(`${root}/README.md`);

  // The newest changelog entry must match the plugin version.
  const latest = read(`${root}/CHANGELOG.md`).match(/^## (\d+\.\d+\.\d+)/m)?.[1];
  if (latest !== version) errors.push(`${root}/CHANGELOG.md starts at ${latest}, but plugin.json says ${version}`);
  if (tag?.startsWith(`${plugin}-v`) && tag !== `${plugin}-v${version}`) errors.push(`Tag ${tag} does not match ${plugin} version ${version}`);

  for (const skill of readdirSync(`${root}/skills`)) {
    const file = `${root}/skills/${skill}/SKILL.md`;
    if (!existsSync(file)) { errors.push(`${file} is missing`); continue; }
    const text = read(file);
    const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    const name = front.match(/^name: (.+)$/m)?.[1];
    const description = front.match(/^description: (.+)$/m)?.[1] ?? "";
    if (name !== skill) errors.push(`${file}: name "${name}" must match its folder`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skill) || skill.length > 64) errors.push(`${file}: invalid skill name`);
    if (!description || description.length > 1024) errors.push(`${file}: description must be 1 to 1024 characters`);
    for (const [, ref] of text.matchAll(/`(references\/[^`]+)`/g))
      if (!existsSync(join(dirname(file), ref))) errors.push(`${file}: ${ref} does not exist`);
    if (!mainReadme.includes(`\`${skill}\``)) errors.push(`README.md does not list ${skill}`);
    if (!pluginReadme.includes(`\`${skill}\``)) errors.push(`${root}/README.md does not list ${skill}`);
  }
}

// Links and images that point inside the repo must exist.
const docs = execFileSync("git", ["ls-files", "*.md"], { encoding: "utf8" })
  .split("\n").filter((f) => f && !f.startsWith("archive/"));
for (const file of docs) {
  const links = read(file).matchAll(/\]\(([^)\s]+)\)|(?:src|srcset|href)="([^"\s]+)"/g);
  for (const [, a, b] of links) {
    const target = (a ?? b).split("#")[0];
    if (!target || /^[a-z]+:/i.test(target)) continue;
    if (!existsSync(join(dirname(file), target))) errors.push(`${file}: broken link to ${target}`);
  }
}

for (const error of errors) console.log(`${process.env.CI ? "::error::" : "- "}${error}`);
if (errors.length) process.exit(1);
console.log("All checks passed");

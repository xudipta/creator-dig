import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const skill = "plugins/creator-studio/skills/brand";
const dir = mkdtempSync(join(tmpdir(), "brand-"));
const example = () => JSON.parse(readFileSync(`${skill}/SKILL.md`, "utf8").replace(/\r\n/g, "\n").match(/```json\n([\s\S]*?)```/)[1]);

function run(command, kit, script) {
  const kitPath = join(dir, "brand.json");
  const scriptPath = join(dir, "script.md");
  writeFileSync(kitPath, typeof kit === "string" ? kit : JSON.stringify(kit));
  if (script !== undefined) writeFileSync(scriptPath, script);
  const result = spawnSync(process.execPath, [`${skill}/scripts/brand.mjs`, command, kitPath, ...(script === undefined ? [] : [scriptPath])], { encoding: "utf8" });
  return { code: result.status, out: result.stdout };
}

test("the example in SKILL.md is a valid kit", () => assert.equal(run("check", example()).code, 0));

test("the card separates approved claims from unproven ones", () => {
  const { out } = run("card", example());
  assert.ok(out.indexOf("Yesterday's bread is half price.") < out.indexOf("We can't say yet"));
  assert.ok(out.indexOf("We throw nothing away.") > out.indexOf("We can't say yet"));
});

test("a claim without proof is a mistake", () => {
  const kit = example();
  delete kit.claims[0].proof;
  const { code, out } = run("check", kit);
  assert.equal(code, 1);
  assert.match(out, /say what proves it/);
});

test("an approved claim can't use a word to avoid", () => {
  const kit = example();
  kit.claims[0].text = "The best bread in town.";
  assert.match(run("check", kit).out, /uses "best"/);
});

test("broken files give a plain message", () => {
  const { code, out } = run("check", "{ nope");
  assert.equal(code, 2);
  assert.match(out, /Can't read/);
});

test("a script is checked for words, unproven claims and numbers", () => {
  const { code, out } = run("script", example(), "The BEST loaf.\nWe throw nothing away!\nLoved by 5,000 people.");
  assert.equal(code, 1);
  assert.match(out, /Line 1: uses "best"/);
  assert.match(out, /Line 2: says "We throw nothing away\."/);
  assert.match(out, /Line 3: 5,000 is not/);
});

test("timings, part-words and symbols don't cause false alarms", () => {
  const kit = example();
  kit.words_to_avoid.push("#1", "100%");
  const clean = run("script", kit, "**About 30 seconds, 70 words**\n| 0-3s | Bestow a loaf. |\n| 0:03–0:06 | Yesterday's bread is half price. |");
  assert.equal(clean.code, 0, clean.out);
  assert.match(run("script", kit, "We're #1, 100% sure").out, /"#1"[\s\S]*"100%"/);
});

test("what was tried shows on the card and in the script check", () => {
  const card = run("card", example()).out;
  assert.match(card, /Worth showing \(tried 2026-12-20\)\*\*\n- Yesterday's loaves/);
  assert.match(card, /Keep off camera\*\*\n- The pick-up time page: It showed/);
  const { code, out } = run("script", example(), "Yesterday's bread is half price.");
  assert.equal(code, 0, out);
  assert.match(out, /Keep these out, unless they were fixed after 2026-12-20:\n- The pick-up time page/);
});

test("a kit for a product nobody has tried has none of that", () => {
  const kit = example();
  delete kit.tried;
  assert.equal(run("check", kit).code, 0);
  assert.doesNotMatch(run("card", kit).out, /tried|off camera/);
});

test("what was tried needs a date and reasons", () => {
  const kit = example();
  kit.tried = { on: "last week", avoid: [{ what: "The basket" }] };
  const { code, out } = run("check", kit);
  assert.equal(code, 1);
  assert.match(out, /"tried" needs "on"/);
  assert.match(out, /needs "what" and "why"/);
});

test("an old try is pointed out, but isn't a mistake", () => {
  const kit = example();
  kit.tried.on = "2020-01-01";
  const { code, out } = run("check", kit);
  assert.equal(code, 0);
  assert.match(out, /last tried \d+ days ago/);
});

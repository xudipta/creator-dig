import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const skills = "plugins/creator-studio/skills";
const example = (skill) => JSON.parse(readFileSync(`${skills}/${skill}/SKILL.md`, "utf8").replace(/\r\n/g, "\n").match(/```json\n([\s\S]*?)```/)[1]);

function run(command, change = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), "video-test-"));
  const board = example("video");
  const kit = example("brand");
  writeFileSync(join(dir, "logo.svg"), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  writeFileSync(join(dir, "logo.mp4"), "not a real recording");
  change(board, kit);
  writeFileSync(join(dir, "board.json"), JSON.stringify(board));
  writeFileSync(join(dir, "brand.json"), JSON.stringify(kit));
  const out = join(dir, "out");
  const result = spawnSync(process.execPath, [`${skills}/video/scripts/video.mjs`, command, join(dir, "board.json"), join(dir, "brand.json"), out], { encoding: "utf8" });
  return { code: result.status, out: result.stdout + result.stderr, html: existsSync(join(out, "index.html")) ? readFileSync(join(out, "index.html"), "utf8") : "" };
}

const fails = (change, message) => {
  const { code, out } = run("check", change);
  assert.equal(code, 1, out);
  assert.match(out, message);
};

test("the examples in both skills work together", () => assert.equal(run("check").code, 0, run("check").out));

test("the build lasts as long as its scenes and has them all", () => {
  const { code, html, out } = run("build");
  assert.equal(code, 0, out);
  assert.match(html, /data-composition-id="main" data-start="0" data-duration="15"/);
  assert.equal(html.match(/<section /g).length, 4);
  assert.match(html, /assets\/logo\.svg/);
});

test("text is escaped", () => {
  const { html } = run("build", (board) => { board.scenes[0].text = "<script>alert()</script> & more"; delete board.scenes[0].highlight; });
  assert.ok(!html.includes("<script>alert"));
  assert.match(html, /&lt;script&gt;/);
});

test("text shown too briefly is caught", () => fails((board) => { board.scenes[0].seconds = 1; }, /too fast to read/));
test("long scenes are caught", () => fails((board) => { board.scenes[2].text = "word ".repeat(13); board.scenes[2].seconds = 9; }, /13 words/));
test("a staged chat needs a note", () => fails((board) => { delete board.scenes[1].note; }, /needs a "note"/));
test("hard to read colours are caught", () => fails((_, kit) => { kit.look.video.text = kit.look.video.background; }, /too close/));
test("missing colours are named", () => fails((_, kit) => { delete kit.look.video; }, /look\.video\.background/));
test("missing pictures are caught", () => fails((board) => { board.scenes[0].image = "nope.png"; }, /can't find nope\.png/));
test("the brand kit is enforced", () => fails((board) => { board.scenes[2].text = "The best loaf in town."; }, /uses "best"/));

const recording = (extra = {}) => (board) => {
  board.scenes[1] = { type: "screen", seconds: 4, clip: "logo.mp4", from: 1.5, focus: 100, caption: "Order before you leave", note: "Real app", ...extra };
};
test("a recording is timed on its own, from the right second", () => {
  const { code, html, out } = run("build", recording());
  assert.equal(code, 0, out);
  assert.match(html, /<div id="s2-shot" class="shot"><video [^>]*src="assets\/s2-logo\.mp4" data-start="3" data-duration="4" data-media-start="1\.5"[^>]* muted/);
  assert.match(html, /object-position:50% 100%/);
});
test("a recording needs a caption", () => fails(recording({ caption: "" }), /needs a "caption"/));
test("a missing recording is caught", () => fails(recording({ clip: "nope.mp4" }), /can't find nope\.mp4/));
test("a recording in another format is caught", () => fails(recording({ clip: "logo.svg" }), /mp4, mov or webm/));
test("a start point or focus that makes no sense is caught", () => {
  fails(recording({ from: -1 }), /"from" is the second/);
  fails(recording({ focus: 140 }), /"focus" goes from 0/);
});

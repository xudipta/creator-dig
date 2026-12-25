// Turns a storyboard and a brand kit into a HyperFrames project. Needs Node only.
//   node video.mjs check storyboard.json brand.json             find problems before building
//   node video.mjs build storyboard.json brand.json out-folder  write the video project
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [command, boardPath, kitPath, outDir] = process.argv.slice(2);
const TYPES = ["line", "chat", "screen", "end"];
const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => typeof value === "string" && value.trim() !== "";
const words = (value) => (text(value) ? value.trim().split(/\s+/).length : 0);
const escape = (value) => String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const round = (value) => Math.round(value * 1000) / 1000;

function stop(message) {
  console.log(message);
  process.exit(2);
}

function load(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  } catch (error) {
    return stop(`Can't read ${path}: ${error.message}`);
  }
}

// ---------- checks ----------

// How long a recording is, or 0 when that can't be found out.
function clipLength(path) {
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], { encoding: "utf8" });
  return Number.parseFloat(probe.stdout) || 0;
}

function rgb(hex) {
  const full = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join("") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}
function contrast(a, b) {
  const light = (hex) => {
    const [r, g, b2] = rgb(hex).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const readable = (background) => (contrast(background, "#ffffff") > contrast(background, "#111111") ? "#ffffff" : "#111111");

// How long a viewer needs to read a scene.
const readTime = (scene) => {
  const said = words(scene.text) + words(scene.caption) + list(scene.messages).reduce((sum, m) => sum + words(m.text), 0);
  return round(0.8 + said * 0.28);
};

function checkBoard(board, kit, here) {
  const errors = [];
  const look = kit.look?.video ?? {};
  for (const name of ["background", "text", "accent"])
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(look[name] ?? "")) errors.push(`The brand kit needs look.video.${name}, a colour such as #1a6b4d`);
  if (!errors.length && contrast(look.background, look.text) < 4.5) errors.push("The text colour is too close to the background to read");
  for (const file of [look.font_file, kit.look?.logo].filter(Boolean)) if (!existsSync(join(here.kit, file))) errors.push(`Can't find ${file}, named in the brand kit`);
  const scenes = list(board.scenes);
  if (!scenes.length) errors.push('"scenes" needs at least one scene');
  scenes.forEach((scene, i) => {
    const at = `Scene ${i + 1}`;
    if (!TYPES.includes(scene.type)) errors.push(`${at}: type must be ${TYPES.join(", ")}`);
    if (!(scene.seconds > 0)) errors.push(`${at}: needs "seconds"`);
    else if (scene.seconds < readTime(scene)) errors.push(`${at}: too fast to read. Give it ${readTime(scene)} seconds or cut words`);
    const said = !["chat", "screen"].includes(scene.type);
    if (said && !text(scene.text)) errors.push(`${at}: needs "text"`);
    if (said && words(scene.text) > 12) errors.push(`${at}: ${words(scene.text)} words. Keep it to 12, or split it`);
    if (text(scene.highlight) && !String((said ? scene.text : scene.caption) ?? "").includes(scene.highlight)) errors.push(`${at}: "${scene.highlight}" is not in its text`);
    if (scene.type === "chat") {
      if (!list(scene.messages).length || list(scene.messages).length > 4) errors.push(`${at}: a chat needs 1 to 4 messages`);
      if (words(scene.caption) > 8) errors.push(`${at}: keep the caption to 8 words`);
      if (!text(scene.note)) errors.push(`${at}: a staged chat needs a "note", such as "Illustrative"`);
    }
    if (scene.type === "screen") {
      if (!text(scene.caption)) errors.push(`${at}: a recording needs a "caption", because many people watch without sound`);
      else if (scene.caption.length > 36) errors.push(`${at}: keep the caption to 36 letters`);
      if (scene.from !== undefined && !(scene.from >= 0)) errors.push(`${at}: "from" is the second to start at, such as 1.5`);
      if (scene.focus !== undefined && !(scene.focus >= 0 && scene.focus <= 100)) errors.push(`${at}: "focus" goes from 0 (top of the screen) to 100 (bottom)`);
      if (!/\.(mp4|mov|webm)$/i.test(scene.clip ?? "")) errors.push(`${at}: "clip" must be an mp4, mov or webm recording`);
      else if (!existsSync(join(here.board, scene.clip))) errors.push(`${at}: can't find ${scene.clip}`);
      else {
        const length = clipLength(join(here.board, scene.clip));
        const end = (scene.from ?? 0) + scene.seconds;
        if (length && end > length + 0.05) errors.push(`${at}: needs ${round(end)} seconds of ${scene.clip}, but it is ${round(length)} seconds long`);
      }
    }
    if (text(scene.image) && !existsSync(join(here.board, scene.image))) errors.push(`${at}: can't find ${scene.image}`);
  });
  const total = scenes.reduce((sum, scene) => sum + (scene.seconds || 0), 0);
  if (total > 60) errors.push(`The video is ${round(total)} seconds. Keep it to 60`);
  return errors;
}

function onScreen(board) {
  return list(board.scenes)
    .map((s) => [s.caption, s.text, s.link, ...list(s.messages).map((m) => m.text), s.note].filter(text).join(" / "))
    .join("\n");
}

function checkBrand(board) {
  const checker = join(dirname(fileURLToPath(import.meta.url)), "../../brand/scripts/brand.mjs");
  if (!existsSync(checker)) return { ok: true, out: "The brand check was not found, so claims were not checked." };
  const dir = mkdtempSync(join(tmpdir(), "video-"));
  writeFileSync(join(dir, "script.txt"), onScreen(board));
  const result = spawnSync(process.execPath, [checker, "script", kitPath, join(dir, "script.txt")], { encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  return { ok: result.status === 0, out: result.stdout.replace(/^- Line /gm, "- Scene ").trim() };
}

// ---------- building ----------

const size = (value, steps) => steps.find(([max]) => value.length <= max)?.[1] ?? steps.at(-1)[1];

function wordSpans(value, highlight, id) {
  const from = highlight ? value.indexOf(highlight) : -1;
  let position = 0;
  return value.split(/(\s+)/).map((part) => {
    const start = position;
    position += part.length;
    if (!part.trim()) return " ";
    const hot = from >= 0 && start < from + highlight.length && start + part.length > from;
    return `<span class="w ${id}-w${hot ? " hot" : ""}">${escape(part)}</span>`;
  }).join("");
}

function build(board, kit, here) {
  const look = kit.look.video;
  const assets = join(outDir, "assets");
  mkdirSync(assets, { recursive: true });
  const asset = (folder, file, prefix = "") => {
    copyFileSync(join(folder, file), join(assets, prefix + basename(file)));
    return `assets/${prefix}${basename(file)}`;
  };
  const font = look.font_file ? `@font-face { font-family: "Brand"; src: url("${asset(here.kit, look.font_file)}"); font-weight: 300 800; }` : "";
  const family = look.font_file ? '"Brand", Inter' : "Inter";
  const tones = {
    plain: { background: look.background, text: look.text, hot: contrast(look.background, look.accent) >= 3 ? look.accent : look.text },
    accent: { background: look.accent, text: readable(look.accent), hot: readable(look.accent) },
  };
  const html = [];
  const moves = [];
  let clock = 0;

  board.scenes.forEach((scene, i) => {
    const id = `s${i + 1}`;
    const tone = tones[scene.tone === "accent" ? "accent" : "plain"];
    const at = round(clock);
    const image = scene.image ? asset(here.board, scene.image) : scene.type === "end" && kit.look.logo ? asset(here.kit, kit.look.logo) : "";
    const parts = [];
    if (scene.type === "chat") {
      if (text(scene.caption)) {
        parts.push(`<h2 class="caption" style="font-size:${size(scene.caption, [[18, 80], [30, 68], [99, 60]])}px">${wordSpans(scene.caption, scene.highlight, id)}</h2>`);
        moves.push(`words(".${id}-w", ${round(at + 0.05)});`);
      }
      const room = Math.max(0.8, scene.seconds - 1.6);
      const gap = room / scene.messages.length;
      const bubbles = scene.messages.map((message, n) => {
        const side = message.from === "me" ? "me" : message.from === kit.name ? "brand" : "them";
        const when = round(at + 0.45 + n * gap);
        const bubble = `${id}-m${n}`;
        const typed = message.typed === true;
        const body = typed ? [...message.text].map((c) => `<span class="${bubble}-c">${escape(c)}</span>`).join("") : escape(message.text);
        moves.push(`pop("#${bubble}", ${when});`);
        if (typed) moves.push(`tl.fromTo(".${bubble}-c", { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: ${round(Math.min(0.05, (gap * 0.7) / message.text.length))} }, ${round(when + 0.2)});`);
        return `<div id="${bubble}" class="bubble ${side}">${side === "me" ? "" : `<b>${escape(message.from)}</b>`}<p>${body}</p></div>`;
      });
      parts.push(`<div id="${id}-chat" class="chat"><div class="bar"><i></i><i></i><span>${escape(scene.title ?? "Group chat")}</span></div>${bubbles.join("")}</div>`);
      moves.push(`rise("#${id}-chat", ${at});`);
    } else if (scene.type === "screen") {
      parts.push(`<h2 class="caption" style="font-size:${size(scene.caption, [[18, 76], [36, 62]])}px">${wordSpans(scene.caption, scene.highlight, id)}</h2>`);
      if (i > 0) moves.push(`words(".${id}-w", ${round(at + 0.05)});`);
    } else {
      if (image) {
        parts.push(`<img id="${id}-img" class="${scene.type === "end" ? "logo" : "art"}" src="${image}" alt="">`);
        // The first frame is the thumbnail, so everything in it is already there.
        if (i > 0) moves.push(`pop("#${id}-img", ${round(at + 0.05)});`);
        moves.push(`hop("#${id}-img", ${round(at + scene.seconds * 0.45)});`);
      }
      parts.push(`<h1 style="font-size:${size(scene.text, image ? [[12, 116], [30, 98], [48, 88], [99, 76]] : [[12, 132], [30, 108], [48, 100], [99, 84]])}px">${wordSpans(scene.text, scene.highlight, id)}</h1>`);
      if (i > 0) moves.push(`words(".${id}-w", ${round(at + 0.1)});`);
      if (text(scene.link)) {
        parts.push(`<div id="${id}-link" class="link">${escape(scene.link)}</div>`);
        moves.push(`pop("#${id}-link", ${round(at + 0.7)});`);
      }
    }
    if (text(scene.note)) parts.push(`<div class="note">${escape(scene.note)}</div>`);
    if (scene.type === "screen") parts.push(`<div id="${id}-frame" class="frame"></div>`);
    html.push(`<section id="${id}" class="clip scene${scene.tone === "accent" ? " on-accent" : ""}" data-start="${at}" data-duration="${scene.seconds}" data-track-index="1" style="--bg:${tone.background};--fg:${tone.text};--hot:${tone.hot}">
  <div id="${id}-in" class="fill"><div id="${id}-dot" class="dot"></div><div class="safe${scene.type === "screen" ? " with-screen" : ""}">${parts.join("\n    ")}</div></div>
</section>`);
    if (scene.type === "screen") {
      // HyperFrames times the video itself, so it sits beside the scene, over its empty frame.
      html.push(`<div id="${id}-shot" class="shot"><video id="${id}-video" class="clip" src="${asset(here.board, scene.clip, `${id}-`)}" data-start="${at}" data-duration="${scene.seconds}" data-media-start="${scene.from ?? 0}" data-track-index="2" muted playsinline style="object-position:50% ${scene.focus ?? 0}%"></video></div>`);
      if (i > 0) moves.push(`tl.fromTo("#${id}-shot, #${id}-frame", { y: 120 }, { y: 0, duration: 0.45, ease: "power3.out" }, ${at});`);
    }
    if (i > 0) moves.push(`tl.fromTo("#${id}-in", { yPercent: 8, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.28, ease: "power3.out" }, ${at});`);
    moves.push(`tl.fromTo("#${id}-dot", { scale: 1, x: 0 }, { scale: 1.25, x: ${i % 2 ? 90 : -90}, duration: ${scene.seconds}, ease: "none" }, ${at});`);
    clock += scene.seconds;
  });

  writeFileSync(join(outDir, "index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=1080, height=1920">
<title>${escape(board.title ?? kit.name)}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
${font}
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${look.background}; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: ${family}, sans-serif; }
.scene { position: absolute; inset: 0; background: var(--bg); color: var(--fg); }
.fill { position: absolute; inset: 0; background: var(--bg); }
.dot { position: absolute; width: 1100px; height: 1100px; left: -260px; top: 980px; border-radius: 50%; background: var(--hot); opacity: 0.1; }
/* The area that Reels, Shorts and TikTok all leave clear. */
.safe { position: absolute; left: 120px; width: 660px; top: 288px; height: 960px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 44px; }
h1, h2 { font-weight: 700; line-height: 1.08; letter-spacing: -0.02em; text-wrap: balance; }
.w { display: inline-block; }
.hot { color: var(--hot); }
.on-accent .hot { box-shadow: inset 0 -0.16em 0 color-mix(in srgb, var(--fg) 45%, transparent); }
.art { height: 440px; max-width: 660px; object-fit: contain; }
.logo { height: 260px; max-width: 660px; object-fit: contain; }
.link { font-size: 54px; font-weight: 600; padding: 22px 40px; border-radius: 999px; background: var(--fg); color: var(--bg); }
.chat { width: 660px; border-radius: 44px; padding: 28px 30px 36px; background: #ffffff; color: #1d1d1f; display: flex; flex-direction: column; gap: 20px; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.22); }
.bar { display: flex; align-items: center; gap: 8px; padding-bottom: 18px; border-bottom: 2px solid #ececec; font-size: 32px; font-weight: 600; color: #55555a; }
.bar i { width: 34px; height: 34px; border-radius: 50%; background: #c9c9ce; }
.bar i + i { margin-left: -20px; background: #a9a9b0; border: 3px solid #fff; width: 40px; height: 40px; }
.bubble { max-width: 540px; padding: 18px 26px; border-radius: 30px; font-size: 42px; line-height: 1.25; align-self: flex-start; background: #ededf0; }
.bubble b { display: block; font-size: 28px; font-weight: 600; color: #6a6a70; }
.bubble.me { align-self: flex-end; background: ${look.accent}; color: ${readable(look.accent)}; }
.bubble.brand { background: #ffffff; border: 3px solid ${look.accent}; }
.with-screen { justify-content: flex-start; gap: 16px; }
.with-screen .caption { height: 140px; display: flex; flex-wrap: wrap; align-content: flex-end; column-gap: 0.26em; }
.frame, .shot { position: absolute; width: 660px; height: 740px; border-radius: 40px; }
.frame { left: 0; top: 220px; box-shadow: 0 30px 80px rgba(0, 0, 0, 0.28); }
.shot { left: 120px; top: 508px; overflow: hidden; }
.shot video { width: 100%; height: 100%; object-fit: cover; display: block; }
.note { font-size: 30px; font-weight: 500; opacity: 0.85; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${round(clock)}" data-width="1080" data-height="1920">
${html.join("\n")}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const words = (target, at) => tl.fromTo(target, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.34, stagger: 0.07, ease: "power3.out" }, at);
const pop = (target, at) => tl.fromTo(target, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: "back.out(1.8)" }, at);
const rise = (target, at) => tl.fromTo(target, { y: 120 }, { y: 0, duration: 0.5, ease: "power3.out" }, at);
const hop = (target, at) => tl.to(target, { y: -34, duration: 0.18, ease: "power2.out" }, at).to(target, { y: 0, duration: 0.3, ease: "bounce.out" }, at + 0.18);
${moves.join("\n")}
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
</body>
</html>
`);
  writeFileSync(join(outDir, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json" }, null, 2) + "\n");
  return clock;
}

if (!["check", "build"].includes(command) || !boardPath || !kitPath || (command === "build" && !outDir))
  stop("Usage: video.mjs check storyboard.json brand.json, or video.mjs build storyboard.json brand.json out-folder");

const board = load(boardPath);
const kit = load(kitPath);
const here = { board: dirname(resolve(boardPath)), kit: dirname(resolve(kitPath)) };
const errors = checkBoard(board, kit, here);
if (errors.length) {
  console.log(`Fix these first:\n${errors.map((error) => `- ${error}`).join("\n")}`);
  process.exit(1);
}
const brand = checkBrand(board);
console.log(brand.out);
if (!brand.ok) process.exit(1);
if (command === "check") console.log("The storyboard is ready to build.");
if (command === "build") console.log(`Built a ${round(build(board, kit, here))} second video project in ${outDir}`);

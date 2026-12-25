// Brand kit helper. Needs Node only.
//   node brand.mjs check  brand.json              find mistakes in the kit
//   node brand.mjs card   brand.json              print the one-page brand card
//   node brand.mjs script brand.json script.md    check a script against the kit
import { readFileSync } from "node:fs";

const [command, kitPath, scriptPath] = process.argv.slice(2);
const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => typeof value === "string" && value.trim() !== "";
const plain = (value) => value.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();

function stop(message) {
  console.log(message);
  process.exit(2);
}

function hasWord(haystack, word) {
  const safe = plain(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${safe}(?![\\p{L}\\p{N}])`, "u").test(plain(haystack));
}

function checkKit(kit) {
  const errors = [];
  for (const field of ["name", "what_it_is"]) if (!text(kit[field])) errors.push(`"${field}" is missing`);
  if (!Array.isArray(kit.claims) || !kit.claims.length) errors.push('"claims" needs at least one claim');
  for (const [i, claim] of list(kit.claims).entries()) {
    const label = text(claim.text) ? `"${claim.text}"` : `Claim ${i + 1}`;
    if (!text(claim.text)) errors.push(`${label} has no text`);
    if (!["approved", "not_yet"].includes(claim.status)) errors.push(`${label}: status must be approved or not_yet`);
    if (!text(claim.proof)) errors.push(`${label}: say what proves it${claim.status === "not_yet" ? ", or what would" : ""}`);
    if (claim.status === "approved" && text(claim.text))
      for (const word of list(kit.words_to_avoid))
        if (hasWord(claim.text, word)) errors.push(`${label}: approved, but uses "${word}" from words to avoid`);
  }
  for (const note of list(kit.disclaimers)) if (!text(note.when) || !text(note.text)) errors.push("Each disclaimer needs \"when\" and \"text\"");
  for (const [name, value] of Object.entries(kit.look?.colors ?? {}))
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) errors.push(`Colour "${name}" should look like #a8642a`);
  if (kit.tried !== undefined) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(kit.tried?.on ?? "") || Number.isNaN(Date.parse(kit.tried.on))) errors.push('"tried" needs "on", the date it was tried, such as 2026-12-20');
    for (const item of list(kit.tried?.avoid)) if (!text(item?.what) || !text(item?.why)) errors.push('Each thing to avoid needs "what" and "why"');
  }
  return errors;
}

const avoid = (kit) => list(kit.tried?.avoid).map((item) => `${item.what}: ${item.why}`);

function card(kit) {
  const out = [`# ${kit.name} brand card`, ""];
  const line = (label, value) => text(value) && out.push(`**${label}:** ${value}`);
  const block = (label, items) => items.length && out.push("", `**${label}**`, ...items.map((item) => `- ${item}`));
  const claims = (status) => list(kit.claims).filter((claim) => claim.status === status);
  line("Say it", kit.say_it);
  line("What it is", kit.what_it_is);
  line("For", kit.audience);
  line("Sounds", list(kit.tone?.is).join(", "));
  line("Never sounds", list(kit.tone?.is_not).join(", "));
  block("Lines that sound like us", list(kit.tone?.sounds_like));
  block("We can say (no further than this wording)", claims("approved").map((claim) => claim.text));
  block("We can't say yet", claims("not_yet").map((claim) => claim.text));
  block("Words to avoid", list(kit.words_to_avoid).length ? [list(kit.words_to_avoid).join(", ")] : []);
  block("Must be shown", list(kit.disclaimers).map((note) => `${note.when}: "${note.text}"`));
  block(`Worth showing (tried ${kit.tried?.on})`, list(kit.tried?.show));
  block("Keep off camera", avoid(kit));
  const look = [
    ...Object.entries(kit.look?.colors ?? {}).map(([name, value]) => `${name} ${value}`),
    ...Object.entries(kit.look?.fonts ?? {}).map(([use, font]) => `${use} in ${font}`),
  ];
  block("Look", look);
  block("Links", list(kit.links));
  return out.join("\n");
}

function checkScript(kit, script) {
  const problems = [];
  const approved = list(kit.claims).filter((claim) => claim.status === "approved").map((claim) => claim.text);
  const known = [...approved, kit.name, kit.what_it_is, ...list(kit.links), ...list(kit.disclaimers).map((note) => note.text)].join(" ");
  const numbers = (value) => value.match(/\d+(?:[.,]\d+)*/g) ?? [];
  const knownNumbers = new Set(numbers(known));
  for (const [i, line] of script.split(/\r?\n/).entries()) {
    for (const word of list(kit.words_to_avoid)) if (hasWord(line, word)) problems.push(`Line ${i + 1}: uses "${word}"`);
    for (const claim of list(kit.claims))
      if (claim.status === "not_yet" && plain(line).includes(plain(claim.text).replace(/[.!?]$/, "")))
        problems.push(`Line ${i + 1}: says "${claim.text}", which has no proof yet`);
    // Leave out timings such as 0-3s, 0:03–0:06 and "30 seconds".
    const spoken = line
      .replace(/\d+(?::\d+)?\s*s?\s*[-–]\s*\d+(?::\d+)?\s*s?(?![\p{L}\p{N}])/gu, " ")
      .replace(/\d+\s*(?:-second|seconds?|secs?|words)\b/gi, " ");
    for (const number of numbers(spoken)) if (!knownNumbers.has(number)) problems.push(`Line ${i + 1}: ${number} is not in an approved claim`);
  }
  return problems;
}

if (!["check", "card", "script"].includes(command) || !kitPath || (command === "script" && !scriptPath))
  stop("Usage: brand.mjs check|card brand.json, or brand.mjs script brand.json script.md");

let kit;
try {
  kit = JSON.parse(readFileSync(kitPath, "utf8").replace(/^\uFEFF/, ""));
} catch (error) {
  stop(`Can't read ${kitPath}: ${error.message}`);
}

const errors = checkKit(kit);
if (errors.length) {
  console.log(`The kit has ${errors.length} problem(s):\n${errors.map((error) => `- ${error}`).join("\n")}`);
  process.exit(1);
}
if (command === "check") {
  console.log("The kit looks complete.");
  const days = Math.floor((Date.now() - Date.parse(kit.tried?.on)) / 86400000);
  if (days > 60) console.log(`The product was last tried ${days} days ago. Try it again before filming.`);
}
if (command === "card") console.log(card(kit));
if (command === "script") {
  let script;
  try {
    script = readFileSync(scriptPath, "utf8");
  } catch (error) {
    stop(`Can't read ${scriptPath}: ${error.message}`);
  }
  const problems = checkScript(kit, script);
  console.log(problems.length ? problems.map((problem) => `- ${problem}`).join("\n") : "No words, numbers or unproven claims to fix.");
  if (list(kit.disclaimers).length) console.log(`Check these are shown where needed:\n${kit.disclaimers.map((note) => `- ${note.when}: "${note.text}"`).join("\n")}`);
  if (avoid(kit).length) console.log(`Keep these out, unless they were fixed after ${kit.tried.on}:\n${avoid(kit).map((item) => `- ${item}`).join("\n")}`);
  console.log("This can't judge meaning. Read each line against the approved claims too.");
  process.exit(problems.length ? 1 : 0);
}
